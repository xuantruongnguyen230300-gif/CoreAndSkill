using System.Net;
using System.Text.Json;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.CatalogKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.OrganizationKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.ProcessKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.SeasonKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.TaskKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Nhật ký dịch bệnh, dịch hại qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/disease-diaries.md; nghiệp vụ spec/nong-nghiep/nhat-ky-dich-benh/business-rules.md (NKDB-AC-*): ghi nhật ký và các ràng buộc,
// danh sách lọc + tìm, quy định của mùa vụ cùng bệnh, yêu cầu cấp phát (chỉ ghi trạng thái), không sửa không xoá, phạm vi nông hộ, hộ Ngừng hoạt động, quyền từng khoá. Mùa vụ dùng ở đây BẮT ĐẦU TRONG QUÁ KHỨ
// (TaskKit.RunningPastSeasonAsync) vì ngày ghi nhận không ở tương lai và không trước ngày bắt đầu mùa vụ. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class DiseaseDiaryEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static string Key(string action) => CatalogKit.Key("disease-diaries", action);

    private static Dictionary<string, object?> Body(Guid season, Guid? household, Guid plot, Guid disease, string? date = null, string? description = "Lá có đốm nâu")
        => new()
        {
            ["seasonId"] = season,
            ["householdId"] = household ?? Guid.Empty,
            ["plotId"] = plot,
            ["diseaseId"] = disease,
            ["recordedDate"] = date ?? Iso(Today),
            ["description"] = description,
        };

    private async Task<Guid> CreateAsync(NongNghiepApi api, Dictionary<string, object?> body)
    {
        var reply = await api.PostAsync("disease-diaries", body);
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<NongNghiepApi> LinkedAsync(Guid householdId, params string[] actions)
    {
        var account = await Host.LoginWithPermissionsAndIdAsync("nong.ho", [.. actions.Select(Key)]);
        await Host.LinkHouseholdAsync(householdId, account.UserId);
        return account.Api;
    }

    // ---- Ghi nhật ký -----------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Create_SavesTheDiaryWithNoRequisition_AndReadsBackEveryField_NKDB_AC_02_1_02_7()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var disease = await Host.DiseaseAsync("BENH-1", "Bệnh đốm lá");

        var created = await Api.PostAsync("disease-diaries", Body(season, world.Household1, world.Plot1, disease, Iso(Today.AddDays(-2)), "  Lá có đốm nâu "));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/disease-diaries/{created.CreatedId}");
        var data = (await Api.GetAsync($"disease-diaries/{created.CreatedId}")).Data;
        data.GetProperty("seasonName").GetString().ShouldBe("Tía tô vụ quá khứ");
        (data.GetProperty("householdName").GetString(), data.GetProperty("plotName").GetString(), data.GetProperty("diseaseName").GetString()).ShouldBe(("Nông hộ A", "Vườn A", "Bệnh đốm lá"));
        data.GetProperty("diseaseCode").GetString().ShouldBe("BENH-1");
        data.GetProperty("recordedDate").GetString().ShouldBe(Iso(Today.AddDays(-2)), "chỉ có ngày, không giờ (P2-Q45)");
        data.GetProperty("description").GetString().ShouldBe("Lá có đốm nâu");
        data.GetProperty("requisitionStatus").GetString().ShouldBe("NONE");
        data.GetProperty("regulation").ValueKind.ShouldBe(JsonValueKind.Null, "mùa vụ không chọn quy định thì mục quy định trống, không lỗi (NKDB-AC-03.2)");
        (await Host.AuditCountAsync("nong-nghiep.disease-diary.create")).ShouldBe(1);
    }

    [Fact]
    public async Task Create_RefusesWhatTheSpecRefuses_WithTheFieldThatIsWrong_NKDB_AC_02_2_02_5_02_6()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var disease = await Host.DiseaseAsync("BENH-1");
        var inactive = await Host.DiseaseAsync("BENH-2", isActive: false);
        var notRunning = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Chưa chạy", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-15", harvestTo: "2099-09-15", lastLaunch: "2099-07-05"));
        var otherWorld = await Host.WorldAsync(Api, "2");

        var empty = await Api.PostAsync("disease-diaries", new { description = "x" });
        empty.Status.ShouldBe(HttpStatusCode.BadRequest, empty.Describe());
        foreach (var field in new[] { "SeasonId", "PlotId", "DiseaseId", "RecordedDate" })
            empty.FieldCodes(field).ShouldContain("CORE.VALIDATION.REQUIRED", field);

        (await Api.PostAsync("disease-diaries", Body(season, null, world.Plot1, disease))).FieldCodes("HouseholdId").ShouldContain("CORE.VALIDATION.REQUIRED", "người không bị giới hạn phải chọn nông hộ");
        (await Api.PostAsync("disease-diaries", Body(season, world.Household1, world.Plot1, disease, description: new string('a', 1001)))).FieldCodes("Description").ShouldContain("CORE.VALIDATION.MAX_LENGTH");
        (await Api.PostAsync("disease-diaries", Body(season, world.Household1, world.Plot1, disease, Iso(Today.AddDays(1))))).FieldCodes("RecordedDate").ShouldContain("NONGNGHIEP.DISEASE_DIARY.DATE_IN_FUTURE");
        (await Api.PostAsync("disease-diaries", Body(season, world.Household1, world.Plot1, disease, "2019-12-31"))).FieldCodes("RecordedDate").ShouldContain("NONGNGHIEP.DISEASE_DIARY.DATE_BEFORE_SEASON");
        (await Api.PostAsync("disease-diaries", Body(season, world.Household1, world.Plot2, disease))).FieldCodes("PlotId").ShouldContain("NONGNGHIEP.DISEASE_DIARY.PLOT_NOT_IN_SEASON", "vườn của hộ B không thuộc hộ A (NKDB-BR-03)");
        (await Api.PostAsync("disease-diaries", Body(season, world.Household1, otherWorld.Plot1, disease))).FieldCodes("PlotId").ShouldContain("NONGNGHIEP.DISEASE_DIARY.PLOT_NOT_IN_SEASON");
        (await Api.PostAsync("disease-diaries", Body(season, world.Household1, world.Plot1, Guid.NewGuid()))).FieldCodes("DiseaseId").ShouldContain("NONGNGHIEP.DISEASE_DIARY.DISEASE_NOT_FOUND");
        (await Api.PostAsync("disease-diaries", Body(season, world.Household1, world.Plot1, inactive))).FieldCodes("DiseaseId").ShouldContain("NONGNGHIEP.DISEASE_DIARY.DISEASE_INACTIVE");
        var closed = await Api.PostAsync("disease-diaries", Body(notRunning, world.Household1, world.Plot1, disease));
        closed.FieldCodes("SeasonId").ShouldContain("NONGNGHIEP.DISEASE_DIARY.SEASON_NOT_IN_SEASON");
        closed.FieldParam("SeasonId", "Status").ShouldBe("CREATED");
        (await Api.PostAsync("disease-diaries", Body(Guid.NewGuid(), world.Household1, world.Plot1, disease))).FieldCodes("SeasonId").ShouldContain("NONGNGHIEP.DISEASE_DIARY.SEASON_NOT_FOUND");
        (await Host.CountRowsAsync("disease_diary")).ShouldBe(0, "không có bản ghi nửa vời (NKDB-AC-02.9)");

        await CreateAsync(Api, Body(season, world.Household1, world.Plot1, disease, Iso(Today)));
        await CreateAsync(Api, Body(season, world.Household1, world.Plot1, disease, PastStart));
        (await Host.CountRowsAsync("disease_diary")).ShouldBe(2, "hôm nay và đúng ngày bắt đầu mùa vụ đều được");
    }

    [Fact]
    public async Task Create_InAClosedSeason_IsRefused_NKDB_AC_05_4()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var disease = await Host.DiseaseAsync("BENH-1");
        (await Api.CancelSeasonAsync(season)).Status.ShouldBe(HttpStatusCode.OK);

        var reply = await Api.PostAsync("disease-diaries", Body(season, world.Household1, world.Plot1, disease));

        reply.FieldCodes("SeasonId").ShouldContain("NONGNGHIEP.DISEASE_DIARY.SEASON_NOT_IN_SEASON");
        reply.FieldParam("SeasonId", "Status").ShouldBe("CANCELLED");
    }

    // ---- Danh sách -------------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheList_FiltersByEveryField_AndSearchesHouseholdPlotOrDisease_NKDB_AC_01_2_01_4_01_9()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var spot = await Host.DiseaseAsync("BENH-1", "Bệnh đốm lá");
        var rot = await Host.DiseaseAsync("BENH-2", "Bệnh thối rễ");
        var a1 = await CreateAsync(Api, Body(season, world.Household1, world.Plot1, spot, Iso(Today.AddDays(-5))));
        var a2 = await CreateAsync(Api, Body(season, world.Household1, world.Plot1, rot, Iso(Today.AddDays(-1))));
        var b1 = await CreateAsync(Api, Body(season, world.Household2, world.Plot2, spot, Iso(Today.AddDays(-3))));
        (await Api.PostAsync($"disease-diaries/{a2}/request-requisition")).Status.ShouldBe(HttpStatusCode.OK);

        IReadOnlyList<Guid> Ids(ApiReply reply) => reply.Data.GetProperty("items").Ids("id");

        Ids(await Api.GetAsync("disease-diaries")).ShouldBe([a2, b1, a1], "mặc định ngày ghi nhận giảm dần");
        Ids(await Api.GetAsync("disease-diaries?sortDescending=false")).ShouldBe([a1, b1, a2]);
        Ids(await Api.GetAsync($"disease-diaries?householdId={world.Household2}")).ShouldBe([b1]);
        Ids(await Api.GetAsync($"disease-diaries?plotId={world.Plot1}&sortDescending=false")).ShouldBe([a1, a2]);
        Ids(await Api.GetAsync($"disease-diaries?diseaseId={rot}")).ShouldBe([a2]);
        Ids(await Api.GetAsync($"disease-diaries?seasonId={season}")).Count.ShouldBe(3);
        Ids(await Api.GetAsync($"disease-diaries?seasonId={Guid.NewGuid()}")).ShouldBeEmpty("NKDB-AC-01.6");
        Ids(await Api.GetAsync($"disease-diaries?recordedFrom={Iso(Today.AddDays(-3))}&recordedTo={Iso(Today.AddDays(-1))}")).ToHashSet().SetEquals([a2, b1]).ShouldBeTrue("gồm cả hai biên");
        Ids(await Api.GetAsync("disease-diaries?requisitionStatus=PENDING")).ShouldBe([a2]);
        Ids(await Api.GetAsync("disease-diaries?requisitionStatus=PENDING&requisitionStatus=NONE")).Count.ShouldBe(3, "HOẶC trong cùng tiêu chí");
        Ids(await Api.GetAsync("disease-diaries?searchText=N%C3%B4ng%20h%E1%BB%99%20B")).ShouldBe([b1], "tên nông hộ");
        Ids(await Api.GetAsync("disease-diaries?searchText=vuon b")).ShouldBe([b1], "tên vườn, không phân biệt dấu");
        Ids(await Api.GetAsync("disease-diaries?searchText=thoi re")).ShouldBe([a2], "tên dịch bệnh");
        (await Api.GetAsync("disease-diaries?sortBy=diseaseName&sortDescending=false")).Data.GetProperty("items").Strings("diseaseName").Last().ShouldBe("Bệnh thối rễ");

        var byHousehold = (await Api.GetAsync("disease-diaries?sortBy=householdName&sortDescending=true")).Data.GetProperty("items").Strings("householdName");
        byHousehold.First().ShouldBe("Nông hộ B");
        (await Api.GetAsync("disease-diaries?sortBy=description")).Status.ShouldBe(HttpStatusCode.BadRequest);
        (await Api.GetAsync("disease-diaries?requisitionStatus=KHONG_CO")).Status.ShouldBe(HttpStatusCode.BadRequest);
        var reversed = await Api.GetAsync("disease-diaries?recordedFrom=2026-05-02&recordedTo=2026-05-01");
        reversed.FieldCodes("RecordedTo").ShouldContain("CORE.VALIDATION.DATE_RANGE_INVALID");
        (await Api.GetAsync("disease-diaries")).Data.GetProperty("items")[0].GetProperty("regulation").ValueKind.ShouldBe(JsonValueKind.Null, "danh sách không mang quy định");
    }

    [Fact]
    public async Task TheDetail_ShowsTheSeasonRegulation_OnlyWhenItIsOfTheSameDiseaseOrOfNoDisease_NKDB_AC_03_1_03_3()
    {
        var world = await Host.WorldAsync(Api);
        var spot = await Host.DiseaseAsync("BENH-1", "Bệnh đốm lá");
        var rot = await Host.DiseaseAsync("BENH-2", "Bệnh thối rễ");
        var regulationOfSpot = (await Api.PostAsync("disease-regulations", RegulationBody("Quy định đốm lá", world.SpeciesId, spot))).CreatedId;
        var regulationOfNone = (await Api.PostAsync("disease-regulations", RegulationBody("Quy định chung", world.SpeciesId))).CreatedId;

        // Hai mùa vụ cho hai vườn (không chồng thời gian giữ vườn), mỗi mùa vụ chọn một quy định.
        var withSpot = await Api.CreateSeasonAsync(PastSeasonBody(world, "Mùa có quy định đốm lá", [world.Plot1], regulationOfSpot));
        var withNone = await Api.CreateSeasonAsync(PastSeasonBody(world, "Mùa có quy định chung", [world.Plot2], regulationOfNone));

        var sameDisease = await CreateAsync(Api, Body(withSpot, world.Household1, world.Plot1, spot));
        var otherDisease = await CreateAsync(Api, Body(withSpot, world.Household1, world.Plot1, rot));
        var noDiseaseRegulation = await CreateAsync(Api, Body(withNone, world.Household2, world.Plot2, rot));

        var shown = (await Api.GetAsync($"disease-diaries/{sameDisease}")).Data.GetProperty("regulation");
        shown.GetProperty("id").GetGuid().ShouldBe(regulationOfSpot);
        shown.GetProperty("name").GetString().ShouldBe("Quy định đốm lá");
        shown.GetProperty("description").GetString().ShouldNotBeNullOrWhiteSpace();
        shown.GetProperty("isActive").GetBoolean().ShouldBeTrue();
        (await Api.GetAsync($"disease-diaries/{otherDisease}")).Data.GetProperty("regulation").ValueKind.ShouldBe(JsonValueKind.Null, "quy định khác bệnh thì không hiện (NKDB-AC-03.3)");
        (await Api.GetAsync($"disease-diaries/{noDiseaseRegulation}")).Data.GetProperty("regulation").GetProperty("id").GetGuid().ShouldBe(regulationOfNone, "quy định không gắn bệnh cụ thể thì hiện");
    }

    [Fact]
    public async Task ADiseaseThatHasADiary_CannotBeDeleted_ItIsInUse_NKDB_BR_01()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var disease = await Host.DiseaseAsync("BENH-1", "Bệnh đốm lá");
        var free = await Host.DiseaseAsync("BENH-2", "Bệnh thối rễ");
        await CreateAsync(Api, Body(season, world.Household1, world.Plot1, disease));

        var refused = await Api.DeleteAsync($"diseases/{disease}");

        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.DISEASE.IN_USE");
        refused.ErrorParam("DiseaseDiaryCount").ShouldBe("1");
        refused.ErrorParam("PesticideCount").ShouldBe("0");
        (await Api.DeleteAsync($"diseases/{free}")).Status.ShouldBe(HttpStatusCode.OK, "dịch bệnh chưa có nhật ký xoá được");
    }

    // ---- Yêu cầu cấp phát vật tư -----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task RequestRequisition_MovesNoneOrRejectedToPending_AndNeverCreatesASecondRequest_NKDB_AC_04_1_04_3_04_4_04_7()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var disease = await Host.DiseaseAsync("BENH-1");
        var diary = await CreateAsync(Api, Body(season, world.Household1, world.Plot1, disease));

        (await Api.PostAsync($"disease-diaries/{diary}/request-requisition")).Status.ShouldBe(HttpStatusCode.OK);
        var data = (await Api.GetAsync($"disease-diaries/{diary}")).Data;
        data.GetProperty("requisitionStatus").GetString().ShouldBe("PENDING");
        data.GetProperty("requisitionRequestedBy").GetString().ShouldBe(Host.Tenant.AdminUserName);
        data.GetProperty("requisitionRequestedAt").ValueKind.ShouldBe(JsonValueKind.String);
        (await Host.AuditCountAsync("nong-nghiep.disease-diary.request-requisition")).ShouldBe(1);

        var twice = await Api.PostAsync($"disease-diaries/{diary}/request-requisition");
        twice.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, twice.Describe());
        twice.ErrorCode.ShouldBe("NONGNGHIEP.DISEASE_DIARY.INVALID_REQUISITION_STATUS");
        twice.ErrorParam("Status").ShouldBe("PENDING");

        // Pha 3 sẽ đặt Từ chối/Đã phê duyệt từ phiếu; ở đây đặt thẳng trong database để kiểm đường tiếp theo.
        await SetRequisitionAsync(diary, "REJECTED");
        (await Api.PostAsync($"disease-diaries/{diary}/request-requisition")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync($"disease-diaries/{diary}")).Data.GetProperty("requisitionStatus").GetString().ShouldBe("PENDING", "Từ chối thì yêu cầu lại được");

        await SetRequisitionAsync(diary, "APPROVED");
        (await Api.PostAsync($"disease-diaries/{diary}/request-requisition")).ErrorCode.ShouldBe("NONGNGHIEP.DISEASE_DIARY.INVALID_REQUISITION_STATUS");
        (await Api.PostAsync($"disease-diaries/{Guid.NewGuid()}/request-requisition")).ErrorCode.ShouldBe("NONGNGHIEP.DISEASE_DIARY.NOT_FOUND");
    }

    private async Task SetRequisitionAsync(Guid diary, string status)
        => (await Host.Db.QueryAsync("UPDATE nong_nghiep.disease_diary SET requisition_status = @s WHERE id = @id RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("s", status), new NpgsqlParameter("id", diary))).ShouldHaveSingleItem();

    [Fact]
    public async Task ADiary_CannotBeEditedOrDeleted_BecauseNoRouteExists_NKDB_AC_05_1_05_2()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var disease = await Host.DiseaseAsync("BENH-1");
        var diary = await CreateAsync(Api, Body(season, world.Household1, world.Plot1, disease));

        var put = await Api.PutAsync($"disease-diaries/{diary}", Body(season, world.Household1, world.Plot1, disease, description: "Sửa lén"));
        var delete = await Api.DeleteAsync($"disease-diaries/{diary}");

        ((int)put.Status).ShouldBeInRange(404, 405, put.Describe());
        ((int)delete.Status).ShouldBeInRange(404, 405, delete.Describe());
        (await Api.GetAsync($"disease-diaries/{diary}")).Data.GetProperty("description").GetString().ShouldBe("Lá có đốm nâu");
    }

    // ---- Phạm vi nông hộ -------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task ALinkedHousehold_SeesAndWritesOnlyItsOwnDiaries_NKDB_AC_01_8_02_8_02_10_BR_08()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var disease = await Host.DiseaseAsync("BENH-1", "Bệnh đốm lá");
        var diaryOfA = await CreateAsync(Api, Body(season, world.Household1, world.Plot1, disease));
        var diaryOfB = await CreateAsync(Api, Body(season, world.Household2, world.Plot2, disease));
        var householdA = await LinkedAsync(world.Household1, "read", "create");

        var list = (await householdA.GetAsync("disease-diaries")).Data;
        list.GetProperty("items").Ids("id").ShouldBe([diaryOfA], "chỉ nhật ký của hộ A");
        (await householdA.GetAsync($"disease-diaries?householdId={world.Household2}")).Data.GetProperty("totalCount").GetInt32().ShouldBe(0);
        (await householdA.GetAsync("disease-diaries?searchText=N%C3%B4ng%20h%E1%BB%99%20B")).Data.GetProperty("totalCount").GetInt32().ShouldBe(0);
        var hidden = await householdA.GetAsync($"disease-diaries/{diaryOfB}");
        hidden.Status.ShouldBe(HttpStatusCode.NotFound, hidden.Describe());
        hidden.ErrorCode.ShouldBe("NONGNGHIEP.DISEASE_DIARY.NOT_FOUND");
        var hiddenRequest = await householdA.PostAsync($"disease-diaries/{diaryOfB}/request-requisition");
        hiddenRequest.Status.ShouldBe(HttpStatusCode.NotFound, "không thấy nhật ký của B nên không có nút (NKDB-AC-04.6)");
        (await Api.GetAsync($"disease-diaries/{diaryOfB}")).Data.GetProperty("requisitionStatus").GetString().ShouldBe("NONE");

        // Ghi cho hộ khác: như bản ghi không tồn tại, không có nhật ký mới.
        var forB = await householdA.PostAsync("disease-diaries", Body(season, world.Household2, world.Plot2, disease));
        forB.Status.ShouldBe(HttpStatusCode.BadRequest, forB.Describe());
        forB.FieldCodes("HouseholdId").ShouldContain("NONGNGHIEP.DISEASE_DIARY.HOUSEHOLD_NOT_FOUND");
        (await householdA.PostAsync("disease-diaries", Body(season, null, world.Plot2, disease))).FieldCodes("PlotId").ShouldContain("NONGNGHIEP.DISEASE_DIARY.PLOT_NOT_IN_SEASON", "vườn của B với hộ cố định là A");
        (await Host.CountRowsAsync("disease_diary")).ShouldBe(2);

        // Bỏ trống hộ: hộ cố định là hộ mình. Gửi hộ của mình cũng được.
        var own = await CreateAsync(householdA, Body(season, null, world.Plot1, disease));
        var ownExplicit = await CreateAsync(householdA, Body(season, world.Household1, world.Plot1, disease));
        (await householdA.GetAsync($"disease-diaries/{own}")).Data.GetProperty("householdName").GetString().ShouldBe("Nông hộ A");
        (await householdA.PostAsync($"disease-diaries/{ownExplicit}/request-requisition")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync("disease-diaries")).Data.GetProperty("totalCount").GetInt32().ShouldBe(4, "quản trị không bị giới hạn thấy đủ");
    }

    [Fact]
    public async Task ALinkedHousehold_WhoseHouseholdIsInactive_StillReadsOldDiaries_ButCannotWriteNew_NKDB_AC_02_11()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var disease = await Host.DiseaseAsync("BENH-1");
        var old = await CreateAsync(Api, Body(season, world.Household1, world.Plot1, disease));
        var householdA = await LinkedAsync(world.Household1, "read", "create");
        await Host.DeactivateHouseholdAsync(world.Household1);

        (await householdA.GetAsync($"disease-diaries/{old}")).Status.ShouldBe(HttpStatusCode.OK);
        (await householdA.GetAsync("disease-diaries")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1);
        var create = await householdA.PostAsync("disease-diaries", Body(season, null, world.Plot1, disease));
        create.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, create.Describe());
        create.ErrorCode.ShouldBe("NONGNGHIEP.DISEASE_DIARY.HOUSEHOLD_INACTIVE");
        (await Host.CountRowsAsync("disease_diary")).ShouldBe(1);
    }

    // ---- Quyền từng khoá -------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task EveryEndpoint_NeedsItsOwnKey()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(world);
        var disease = await Host.DiseaseAsync("BENH-1");
        var diary = await CreateAsync(Api, Body(season, world.Household1, world.Plot1, disease));

        var readOnly = await Host.LoginWithPermissionsAsync("chi.doc", Key("read"));
        (await readOnly.GetAsync("disease-diaries")).Status.ShouldBe(HttpStatusCode.OK);
        (await readOnly.GetAsync($"disease-diaries/{diary}")).Status.ShouldBe(HttpStatusCode.OK);
        (await readOnly.PostAsync("disease-diaries", Body(season, world.Household1, world.Plot1, disease))).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await readOnly.PostAsync($"disease-diaries/{diary}/request-requisition")).Status.ShouldBe(HttpStatusCode.Forbidden);

        var createOnly = await Host.LoginWithPermissionsAsync("chi.ghi", Key("create"));
        (await createOnly.GetAsync("disease-diaries")).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await createOnly.GetAsync($"disease-diaries/{diary}")).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await createOnly.PostAsync("disease-diaries", Body(season, world.Household1, world.Plot1, disease))).Status.ShouldBe(HttpStatusCode.Created);
        (await createOnly.PostAsync($"disease-diaries/{diary}/request-requisition")).Status.ShouldBe(HttpStatusCode.OK);
        (await Host.Anonymous().GetAsync("disease-diaries")).Status.ShouldBe(HttpStatusCode.Unauthorized);
    }
}
