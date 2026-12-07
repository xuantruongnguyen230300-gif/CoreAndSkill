using System.Net;
using System.Text;
using System.Text.Json;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.CatalogKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.SeasonKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.TaskKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Quyền tệp đính kèm của phiếu thu mua đối với tài khoản nông hộ (PTM-BR-15, PTM-AC-04.6–04.8, KHO-BR-15; card document-attachments.md) — bổ sung cho DocumentAttachmentDatabaseTests, không lặp lại ca nó đã có
// (hộ tải được tệp phiếu Hoàn thành của mình, không tải tệp phiếu nháp / phiếu hộ khác, không ghi). Trọng tâm: khoá `read` phải ĐÚNG tài nguyên, phản hồi cho tệp hộ khác phải y hệt tệp không tồn tại (luật M7),
// phạm vi theo liên kết có hiệu lực ở lần tải kế tiếp (nối, gỡ nối, đổi hộ bán), quyền gỡ tệp của nhân viên, tệp của phiếu đã xoá. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class PurchaseOrderFileAccessEdgeTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private const string OrderPurpose = "nong-nghiep-purchase-order";

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    // ---- Dựng dữ liệu -----------------------------------------------------------------------------------------------------------------------------

    private static byte[] Pdf(string marker) => Encoding.ASCII.GetBytes($"%PDF-1.4\n1 0 obj\n<< /Marker ({marker}) >>\nendobj\n%%EOF\n");

    private async Task<(SeasonWorld World, Guid Season)> SeasonAsync()
    {
        var world = await Host.WorldAsync(Api, "1");
        return (world, await Api.RunningPastSeasonAsync(world, "Mua vu 1", mainProductId: world.ProductId));
    }

    private async Task<Guid> UploadAsync(string marker, NongNghiepApi? api = null)
    {
        var reply = await (api ?? Api).UploadFileAsync(Pdf(marker), $"{marker}.pdf", OrderPurpose);
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data.GetProperty("id").GetGuid();
    }

    private static object OrderBody(Guid season, Guid household, string name, IReadOnlyList<Guid>? attachmentIds, string? version = null)
        => new { seasonId = season, householdId = household, harvestRound = 1, name, quantity = 120m, unitPrice = 8500m, debtAmount = 0m, expiryDate = "2099-12-31", version, attachmentIds };

    private async Task<Guid> CreateOrderAsync(Guid season, Guid household, string name, params Guid[] files)
    {
        var reply = await Api.PostAsync("purchase-orders", OrderBody(season, household, name, files));
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<string> VersionAsync(Guid order)
    {
        var reply = await Api.GetAsync($"purchase-orders/{order}");
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data.GetProperty("version").GetString()!;
    }

    private async Task CompleteAsync(Guid order)
        => (await Api.PostAsync($"purchase-orders/{order}/complete", new { version = await VersionAsync(order) })).Status.ShouldBe(HttpStatusCode.OK);

    private async Task<NongNghiepApi> LinkedAsync(Guid household, params string[] keys)
    {
        var account = await Host.LoginWithPermissionsAndIdAsync("nong.ho", keys);
        await Host.LinkHouseholdAsync(household, account.UserId);
        return account.Api;
    }

    private static string ReadKey => Key("purchase-orders", "read");

    // Phần `error` của phong bì (không gồm traceId) — hai phản hồi "như nhau" khi mã, kiểu, câu và tham số đều trùng.
    private static string ErrorOf(ApiReply reply) => reply.Envelope.GetProperty("error").GetRawText();

    private async Task<(Guid Order, Guid File)> CompletedOrderWithFileAsync(Guid season, Guid household, string name)
    {
        var file = await UploadAsync(name);
        var order = await CreateOrderAsync(season, household, name, file);
        await CompleteAsync(order);
        return (order, file);
    }

    // ---- Khoá quyền ----------------------------------------------------------------------------------------------------------------------------

    // Hộ có đủ khoá của MỌI tài nguyên khác nhưng không có `purchase-orders.read` thì không tải được tệp phiếu của chính mình — khoá phải đúng tài nguyên chứ không phải "khoá nào cũng được".
    [Fact]
    public async Task ALinkedHousehold_WithEveryReadKeyExceptThePurchaseOrderOne_CannotDownloadItsOwnCompletedOrderFile_PTM_BR_15()
    {
        var (world, season) = await SeasonAsync();
        var (_, ownFile) = await CompletedOrderWithFileAsync(season, world.Household1, "ho-a");
        var (_, controlFile) = await CompletedOrderWithFileAsync(season, world.Household2, "ho-b");

        var withoutKey = await LinkedAsync(
            world.Household1, Key("procurement-plans", "read"), Key("sale-requests", "read"), Key("harvests", "read"), Key("material-receipts", "read"), Key("purchase-orders", "create"), Key("purchase-orders", "update"));
        var withKey = await LinkedAsync(world.Household2, ReadKey);

        var denied = await withoutKey.DownloadFileAsync(ownFile);
        denied.Status.ShouldBe(HttpStatusCode.NotFound, denied.Describe());
        denied.ErrorCode.ShouldBe("CORE.FILE.NOT_FOUND");
        (await withKey.DownloadFileAsync(controlFile)).Status.ShouldBe(HttpStatusCode.OK, "đối chứng: cùng loại tệp, hộ có khoá `read` thì tải được");
    }

    // ---- Luật M7: tệp hộ khác không phân biệt được với tệp không tồn tại ---------------------------------------------------------------

    [Fact]
    public async Task ForALinkedHousehold_AnotherHouseholdsFile_AnswersExactlyLikeAFileThatDoesNotExist_ForDownloadAndRemoval_KHO_BR_15()
    {
        var (world, season) = await SeasonAsync();
        var (theirDoneOrder, theirDone) = await CompletedOrderWithFileAsync(season, world.Household2, "ho-b-xong");
        var theirDraftFile = await UploadAsync("ho-b-nhap");
        var theirDraft = await CreateOrderAsync(season, world.Household2, "Nhap cua ho B", theirDraftFile);
        var household = await LinkedAsync(world.Household1, ReadKey, Key("purchase-orders", "update"));

        var missingDownload = await household.DownloadFileAsync(Guid.NewGuid());
        var missingRemove = await household.DeleteFileAsync(Guid.NewGuid());
        missingDownload.Status.ShouldBe(HttpStatusCode.NotFound, missingDownload.Describe());

        foreach (var theirs in new[] { theirDone, theirDraftFile })
        {
            var download = await household.DownloadFileAsync(theirs);
            download.Status.ShouldBe(missingDownload.Status);
            ErrorOf(download).ShouldBe(ErrorOf(missingDownload), "tải tệp của hộ khác không được lộ nó có tồn tại");

            var remove = await household.DeleteFileAsync(theirs);
            remove.Status.ShouldBe(missingRemove.Status);
            ErrorOf(remove).ShouldBe(ErrorOf(missingRemove), "gỡ tệp của hộ khác không được lộ nó có tồn tại");
        }

        var missingOrder = await household.GetAsync($"purchase-orders/{Guid.NewGuid()}");
        foreach (var theirOrder in new[] { theirDoneOrder, theirDraft })
        {
            var detail = await household.GetAsync($"purchase-orders/{theirOrder}");
            detail.Status.ShouldBe(missingOrder.Status);
            ErrorOf(detail).ShouldBe(ErrorOf(missingOrder), "chi tiết phiếu hộ khác cũng như phiếu không tồn tại");
        }
    }

    // ---- Phiếu nháp rồi hoàn thành: không có bộ nhớ đệm của lần từ chối -----------------------------------------------------------------------

    [Fact]
    public async Task AFileOfTheHouseholdsOwnDraft_IsHiddenUntilTheOrderIsCompleted_ThenOpensOnTheNextRequest_PTM_AC_04_3_04_6()
    {
        var (world, season) = await SeasonAsync();
        var file = await UploadAsync("nhap-roi-xong");
        var order = await CreateOrderAsync(season, world.Household1, "Nhap", file);
        var household = await LinkedAsync(world.Household1, ReadKey);

        (await household.DownloadFileAsync(file)).Status.ShouldBe(HttpStatusCode.NotFound, "phiếu nháp: hộ chưa thấy");

        await CompleteAsync(order);

        (await household.DownloadFileAsync(file)).Status.ShouldBe(HttpStatusCode.OK, "hoàn thành rồi thì thấy ngay, cùng phiên, không cần đăng nhập lại");
    }

    [Fact]
    public async Task AnOrderMovedToAnotherSellerWhileDraft_MovesFileAccessWithIt_ToTheNewSellerOnly()
    {
        var (world, season) = await SeasonAsync();
        var file = await UploadAsync("doi-hop-ban");
        var order = await CreateOrderAsync(season, world.Household1, "Thu mua", file);
        var seller1 = await LinkedAsync(world.Household1, ReadKey);
        var seller2 = await LinkedAsync(world.Household2, ReadKey);

        var moved = await Api.PutAsync($"purchase-orders/{order}", OrderBody(season, world.Household2, "Thu mua", [file], await VersionAsync(order)));
        moved.Status.ShouldBe(HttpStatusCode.OK, moved.Describe());
        await CompleteAsync(order);

        (await seller1.DownloadFileAsync(file)).Status.ShouldBe(HttpStatusCode.NotFound, "hộ bán cũ không còn là bên bán");
        (await seller2.DownloadFileAsync(file)).Status.ShouldBe(HttpStatusCode.OK, "hộ bán mới tải được");
    }

    // ---- Liên kết có hiệu lực ở lần tải kế tiếp --------------------------------------------------------------------------------------------------

    // LTK-AC-03.4 (ADR-0179): gỡ liên kết thì thành người dùng không liên kết — "thấy theo vai trò như nhân viên", vai trò không bị khoá. Với tệp phiếu thu mua điều đó nghĩa là tải được tệp của MỌI hộ.
    // Ca này khoá hai chiều: nối vào hộ thì hết thấy hộ khác NGAY (không cần đăng nhập lại, không nhớ phạm vi cũ), gỡ nối thì thấy lại.
    [Fact]
    public async Task LinkingAndUnlinkingTheAccount_ChangesWhichFilesItCanDownload_OnTheNextRequestWithoutRelogin_LTK_AC_03_4()
    {
        var (world, season) = await SeasonAsync();
        var (_, file1) = await CompletedOrderWithFileAsync(season, world.Household1, "ho-a");
        var (_, file2) = await CompletedOrderWithFileAsync(season, world.Household2, "ho-b");
        var account = await Host.LoginWithPermissionsAndIdAsync("nong.ho", ReadKey);
        var api = account.Api;

        (await api.DownloadFileAsync(file1)).Status.ShouldBe(HttpStatusCode.OK, "chưa liên kết: thấy theo vai trò");
        (await api.DownloadFileAsync(file2)).Status.ShouldBe(HttpStatusCode.OK, "chưa liên kết: thấy theo vai trò");

        await Host.LinkHouseholdAsync(world.Household1, account.UserId);

        (await api.DownloadFileAsync(file1)).Status.ShouldBe(HttpStatusCode.OK);
        (await api.DownloadFileAsync(file2)).Status.ShouldBe(HttpStatusCode.NotFound, "vừa nối vào hộ A: hết thấy tệp hộ B ngay");

        (await Host.Db.QueryAsync(
            "UPDATE nong_nghiep.household SET user_id = NULL WHERE id = @h RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("h", world.Household1))).ShouldHaveSingleItem();

        (await api.DownloadFileAsync(file2)).Status.ShouldBe(HttpStatusCode.OK, "gỡ liên kết: thấy lại theo vai trò (LTK-AC-03.4)");
    }

    // ---- Quyền gỡ tệp của nhân viên (đường Core, DELETE /core/files/{id}) -----------------------------------------------------------------------

    [Fact]
    public async Task StaffMayRemoveAFileOfADraftOrderOnlyWithTheUpdateKey_NeverOfACompletedOne_AndTheOrderStillOpensAfterwards()
    {
        var (world, season) = await SeasonAsync();
        var kept = await UploadAsync("giu-lai");
        var dropped = await UploadAsync("go-bo");
        var draft = await CreateOrderAsync(season, world.Household1, "Nhap", kept, dropped);
        var (_, doneFile) = await CompletedOrderWithFileAsync(season, world.Household2, "da-xong");
        var reader = await Host.LoginWithPermissionsAsync("nong.doc", ReadKey);
        var updater = await Host.LoginWithPermissionsAsync("nong.sua", ReadKey, Key("purchase-orders", "update"));

        (await reader.DeleteFileAsync(dropped)).Status.ShouldBe(HttpStatusCode.NotFound, "chỉ có khoá `read`: không gỡ được");
        (await Api.DownloadFileAsync(dropped)).Status.ShouldBe(HttpStatusCode.OK, "tệp còn nguyên");

        (await updater.DeleteFileAsync(doneFile)).Status.ShouldBe(HttpStatusCode.NotFound, "phiếu Hoàn thành khoá tệp, kể cả với khoá `update`");
        (await Api.DownloadFileAsync(doneFile)).Status.ShouldBe(HttpStatusCode.OK);

        var removed = await updater.DeleteFileAsync(dropped);
        removed.Status.ShouldBe(HttpStatusCode.OK, removed.Describe());
        (await Api.DownloadFileAsync(dropped)).Status.ShouldBe(HttpStatusCode.NotFound);

        // Cột `attachment_file_ids` của phiếu vẫn giữ id vừa gỡ ở Core: chi tiết và lần sửa kế tiếp phải bỏ qua nó chứ không hỏng.
        var detail = await Api.GetAsync($"purchase-orders/{draft}");
        detail.Status.ShouldBe(HttpStatusCode.OK, detail.Describe());
        detail.Data.GetProperty("attachments").EnumerateArray().Select(a => a.GetProperty("id").GetGuid()).ShouldBe([kept]);

        var edit = await Api.PutAsync($"purchase-orders/{draft}", new { seasonId = season, householdId = world.Household1, harvestRound = 1, name = "Nhap sua", quantity = 130m, unitPrice = 8500m, debtAmount = 0m, expiryDate = "2099-12-31", version = detail.Data.GetProperty("version").GetString() });
        edit.Status.ShouldBe(HttpStatusCode.OK, edit.Describe());
    }

    // Ca đã có chỉ thử gỡ tệp của phiếu HOÀN THÀNH — bị chặn bởi trạng thái chứ không bởi việc tài khoản là nông hộ. Phiếu NHÁP của chính hộ là ca duy nhất mà chỉ cờ "tài khoản liên kết" chặn được việc ghi (PTM-AC-04.7).
    [Fact]
    public async Task ALinkedHouseholdWithTheUpdateKey_CannotRemoveAFileOfItsOwnDraftOrder_PTM_AC_04_7()
    {
        var (world, season) = await SeasonAsync();
        var file = await UploadAsync("nhap-cua-ho");
        var draft = await CreateOrderAsync(season, world.Household1, "Nhap", file);
        var household = await LinkedAsync(world.Household1, ReadKey, Key("purchase-orders", "update"));

        var attempt = await household.DeleteFileAsync(file);

        attempt.Status.ShouldBe(HttpStatusCode.NotFound, attempt.Describe());
        (await Api.DownloadFileAsync(file)).Status.ShouldBe(HttpStatusCode.OK, "tệp còn nguyên");
        (await Api.GetAsync($"purchase-orders/{draft}")).Data.GetProperty("attachments").GetArrayLength().ShouldBe(1);
    }

    // ---- Tệp của phiếu đã xoá -----------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheFileOfADeletedDraftOrder_CannotBeDownloadedByAnyone_NotEvenAdmin_BecauseItsOwnerRecordIsGone()
    {
        var (world, season) = await SeasonAsync();
        var file = await UploadAsync("phieu-da-xoa");
        var order = await CreateOrderAsync(season, world.Household1, "Nhap", file);
        (await Api.DownloadFileAsync(file)).Status.ShouldBe(HttpStatusCode.OK, "đối chứng: trước khi xoá tải được");

        (await Api.DeleteAsync($"purchase-orders/{order}")).Status.ShouldBe(HttpStatusCode.OK);

        var after = await Api.DownloadFileAsync(file);
        after.Status.ShouldBe(HttpStatusCode.NotFound, after.Describe());
        after.ErrorCode.ShouldBe("CORE.FILE.NOT_FOUND");
    }
}
