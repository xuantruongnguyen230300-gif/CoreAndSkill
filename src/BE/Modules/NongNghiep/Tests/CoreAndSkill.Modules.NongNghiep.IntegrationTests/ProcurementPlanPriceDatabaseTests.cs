using System.Net;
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

// Luật "đơn giá đợt trống hoặc 0 là chưa có giá" (KHTM-BR-07, KHTM-AC-01.12, 02.8–02.10, P4-Q20, P4-Q21; người dùng chốt 04/12/2026) qua HOST THẬT + PostgreSQL thật — bổ sung cho ProcurementEndpointsTests,
// không lặp lại ca nó đã có. Trọng tâm: miền giá ở lớp HTTP → numeric(18,0), BA nơi cùng đếm "thiếu giá" (SQL của chi tiết, SQL của danh sách, domain lúc chốt) phải khớp, đợt đã gỡ không chặn chốt,
// chốt đồng thời, chốt đua với sửa giá, kế hoạch chốt từ luật cũ (P4-Q21). Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class ProcurementPlanPriceDatabaseTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private const string PriceMissing = "NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING";
    private const string InvalidStatus = "NONGNGHIEP.PROCUREMENT_PLAN.INVALID_STATUS";

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private Guid AdminId => Host.Tenant.AdminUserId;

    // ---- Dựng dữ liệu -----------------------------------------------------------------------------------------------------------------------------

    private async Task<Guid> SeasonAsync()
    {
        var world = await Host.WorldAsync(Api, "1");
        return await Api.RunningPastSeasonAsync(world, "Mùa vụ 1", mainProductId: world.ProductId);
    }

    // `unitPrice` null = ô trống (khoá vẫn có mặt, giá trị null).
    private object Period(string name, string day, decimal? unitPrice, Guid? id = null)
        => new { id, name, startDate = $"2099-04-{day}", endDate = $"2099-04-{day}", forecastQuantity = 1000m, plannedQuantity = 800m, unitPrice, responsibleUserId = AdminId };

    private static object PlanBody(Guid season, object[] periods, string? version = null)
        => new { seasonId = season, startDate = "2099-04-01", endDate = "2099-06-30", delayDays = 3, periods, version };

    private async Task<Guid> CreatePlanAsync(Guid season, params object[] periods)
    {
        var reply = await Api.PostAsync("procurement-plans", PlanBody(season, periods));
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<JsonElement> PlanAsync(Guid id)
    {
        var reply = await Api.GetAsync($"procurement-plans/{id}");
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data;
    }

    private async Task<string> VersionAsync(Guid id) => (await PlanAsync(id)).GetProperty("version").GetString()!;

    private async Task<Guid[]> PeriodIdsAsync(Guid id)
        => [.. (await PlanAsync(id)).GetProperty("periods").EnumerateArray().Select(p => p.GetProperty("id").GetGuid())];

    private async Task<ApiReply> ConfirmAsync(Guid id) => await Api.PostAsync($"procurement-plans/{id}/confirm", new { version = await VersionAsync(id) });

    private async Task<ApiReply> PutPlanAsync(Guid id, Guid season, params object[] periods)
        => await Api.PutAsync($"procurement-plans/{id}", PlanBody(season, periods, await VersionAsync(id)));

    // Thân thô để gửi chữ số đúng như người gọi viết (`0.0`, `-0`, `1e30`) — kiểu ẩn danh của C# không viết được các dạng đó.
    private JsonElement RawPlan(Guid season, string unitPriceJson)
    {
        var json = $$"""
            {"seasonId":"{{season}}","startDate":"2099-04-01","endDate":"2099-06-30","periods":[{"name":"Đợt 1","startDate":"2099-04-01","endDate":"2099-04-30","unitPrice":{{unitPriceJson}},"responsibleUserId":"{{AdminId}}"}]}
            """;
        return JsonDocument.Parse(json).RootElement.Clone();
    }

    private async Task<IReadOnlyList<decimal?>> StoredPricesAsync(Guid plan)
        => await Host.Db.QueryAsync(
            "SELECT unit_price FROM nong_nghiep.procurement_period WHERE procurement_plan_id = @p AND is_deleted = false ORDER BY sort_order",
            r => r.IsDBNull(0) ? (decimal?)null : r.GetDecimal(0),
            new NpgsqlParameter("p", plan));

    // ---- Miền giá ở lớp HTTP → numeric(18,0) ---------------------------------------------------------------------------------------------------

    [Fact]
    public async Task UnitPrice_WrittenAsZeroNegativeZeroOrZeroPointZero_IsStoredAsZeroNotNull_AndCountsAsMissing_KHTM_AC_01_12()
    {
        var season = await SeasonAsync();
        var stored = new List<(string Json, decimal? Value, int Missing)>();

        foreach (var json in new[] { "0", "0.0", "-0" })
        {
            var reply = await Api.PostAsync("procurement-plans", RawPlan(season, json));
            reply.Status.ShouldBe(HttpStatusCode.Created, $"{json}: {reply.Describe()}");
            var plan = await PlanAsync(reply.CreatedId);

            plan.GetProperty("periods")[0].GetProperty("unitPrice").ValueKind.ShouldBe(JsonValueKind.Number, $"{json}: giá 0 không được đổi thành trống");
            plan.GetProperty("periods")[0].GetProperty("unitPrice").GetDecimal().ShouldBe(0m, json);
            plan.GetProperty("missingPriceCount").GetInt32().ShouldBe(1, $"{json}: 0 là chưa có giá");
            stored.Add((json, (await StoredPricesAsync(reply.CreatedId)).Single(), 1));
        }

        stored.ShouldAllBe(s => s.Value == 0m, "cột numeric(18,0) giữ 0 chứ không NULL");
    }

    [Fact]
    public async Task UnitPrice_UpToTheCeilingIsAccepted_AndAPriceAtTheCeilingLetsThePlanConfirm_KHTM_AC_01_8()
    {
        var season = await SeasonAsync();

        var reply = await Api.PostAsync("procurement-plans", RawPlan(season, "9999999999999999"));

        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        (await StoredPricesAsync(reply.CreatedId)).ShouldBe([9_999_999_999_999_999m], "không mất chữ số nào ở trần numeric(18,0)");
        (await ConfirmAsync(reply.CreatedId)).Status.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task UnitPrice_NegativeFractionalOrAboveTheCeiling_IsRefusedAs400Format_AndNothingIsSaved_KHTM_AC_01_8()
    {
        var season = await SeasonAsync();

        // 0.4 và 0.5 là chỗ nguy hiểm nhất: cột numeric(18,0) sẽ làm tròn chúng thành 0 và 1 — đổi "chưa có giá" thành "có giá" hay ngược lại mà không ai hay.
        foreach (var json in new[] { "-1", "-0.5", "0.4", "0.5", "8500.5", "10000000000000000", "79228162514264337593543950335" })
        {
            var reply = await Api.PostAsync("procurement-plans", RawPlan(season, json));

            reply.Status.ShouldBe(HttpStatusCode.BadRequest, $"{json}: {reply.Describe()}");
            reply.FieldCodes("Periods[0].UnitPrice").ShouldContain("CORE.VALIDATION.FORMAT", json);
        }

        (await Host.CountRowsAsync("procurement_plan")).ShouldBe(0);
        (await Host.CountRowsAsync("procurement_period")).ShouldBe(0);
    }

    [Fact]
    public async Task UnitPrice_BeyondTheRangeOfDecimal_IsA400NotAServerError_AndNothingIsSaved()
    {
        var season = await SeasonAsync();

        foreach (var json in new[] { "1e30", "1e400", "123456789012345678901234567890123456789" })
        {
            var reply = await Api.PostAsync("procurement-plans", RawPlan(season, json));

            reply.Status.ShouldBe(HttpStatusCode.BadRequest, $"{json}: {reply.Describe()}");
        }

        (await Host.CountRowsAsync("procurement_plan")).ShouldBe(0);
    }

    // PUT dùng chung bộ kiểm với POST — nhưng nó đi qua đường khác (đối chiếu đợt theo id), nên kiểm riêng: giá xấu ở lần sửa không làm mất giá cũ.
    [Fact]
    public async Task Update_WithAnInvalidPrice_IsRefused_AndTheStoredPricesStayAsTheyWere_KHTM_AC_01_8()
    {
        var season = await SeasonAsync();
        var plan = await CreatePlanAsync(season, Period("Đợt 1", "10", 9000m), Period("Đợt 2", "11", 0m));
        var ids = await PeriodIdsAsync(plan);

        var bad = await PutPlanAsync(plan, season, Period("Đợt 1", "10", 8500.5m, ids[0]), Period("Đợt 2", "11", -1m, ids[1]));

        bad.Status.ShouldBe(HttpStatusCode.BadRequest, bad.Describe());
        bad.FieldCodes("Periods[0].UnitPrice").ShouldContain("CORE.VALIDATION.FORMAT");
        bad.FieldCodes("Periods[1].UnitPrice").ShouldContain("CORE.VALIDATION.FORMAT");
        (await StoredPricesAsync(plan)).ShouldBe([9000m, 0m]);
    }

    // ---- Ba nơi đếm "thiếu giá" phải khớp --------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task MissingPriceCount_AgreesBetweenDetail_List_AndTheConfirmError_ForAMixOfEmptyZeroAndPriced_KHTM_AC_02_8()
    {
        var season = await SeasonAsync();
        decimal?[] prices = [null, 0m, 1m, 9000m, 0m, null, 2m];
        var periods = prices.Select((price, i) => Period($"Đợt {i + 1}", $"{i + 1:00}", price)).ToArray();
        var plan = await CreatePlanAsync(season, periods);

        var detail = await PlanAsync(plan);
        var listed = (await Api.ItemsAsync("procurement-plans")).Single(p => p.GetProperty("id").GetGuid() == plan);
        var refused = await ConfirmAsync(plan);

        detail.GetProperty("missingPriceCount").GetInt32().ShouldBe(4, "chi tiết: trống, 0, 0, trống");
        listed.GetProperty("missingPriceCount").GetInt32().ShouldBe(4, "danh sách dùng truy vấn riêng nhưng cùng định nghĩa");
        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe(PriceMissing);
        refused.ErrorParam("Count").ShouldBe("4");
        refused.ErrorParam("Periods").ShouldBe("Đợt 1, Đợt 2, Đợt 5, Đợt 6");
        (await PlanAsync(plan)).GetProperty("status").GetString().ShouldBe("CREATED");
    }

    [Fact]
    public async Task ListPlans_ReportsTheMissingPriceCountOfEachPlan_IncludingZeroForAPlanWithNoPeriods()
    {
        var season = await SeasonAsync();
        var noPeriods = await CreatePlanAsync(season);
        var onlyZero = await CreatePlanAsync(season, Period("Đợt 1", "10", 0m));
        var allPriced = await CreatePlanAsync(season, Period("Đợt 1", "10", 9000m));
        var mixed = await CreatePlanAsync(season, Period("Đợt 1", "10", null), Period("Đợt 2", "11", 0m), Period("Đợt 3", "12", 9000m));

        var rows = (await Api.ItemsAsync("procurement-plans")).ToDictionary(p => p.GetProperty("id").GetGuid());

        (rows[noPeriods].GetProperty("periodCount").GetInt32(), rows[noPeriods].GetProperty("missingPriceCount").GetInt32()).ShouldBe((0, 0));
        (rows[onlyZero].GetProperty("periodCount").GetInt32(), rows[onlyZero].GetProperty("missingPriceCount").GetInt32()).ShouldBe((1, 1));
        (rows[allPriced].GetProperty("periodCount").GetInt32(), rows[allPriced].GetProperty("missingPriceCount").GetInt32()).ShouldBe((1, 0));
        (rows[mixed].GetProperty("periodCount").GetInt32(), rows[mixed].GetProperty("missingPriceCount").GetInt32()).ShouldBe((3, 2));
    }

    // Đi theo hướng ngược của ca đã có (trống → 0 → có giá): đã có giá rồi sửa về 0 thì chốt bị chặn lại.
    [Fact]
    public async Task Confirm_IsRefusedAgain_WhenAPricedPeriodIsEditedBackToZero_KHTM_AC_02_9()
    {
        var season = await SeasonAsync();
        var plan = await CreatePlanAsync(season, Period("Đợt 1", "10", 9000m), Period("Đợt 2", "11", 9500m));
        var ids = await PeriodIdsAsync(plan);

        (await PutPlanAsync(plan, season, Period("Đợt 1", "10", 9000m, ids[0]), Period("Đợt 2", "11", 0m, ids[1]))).Status.ShouldBe(HttpStatusCode.OK);

        var refused = await ConfirmAsync(plan);
        refused.ErrorCode.ShouldBe(PriceMissing);
        refused.ErrorParam("Count").ShouldBe("1");
        refused.ErrorParam("Periods").ShouldBe("Đợt 2");
    }

    // ---- Tên đợt: tối đa 5, theo thứ tự nhập, kể cả khi tên dài tối đa ---------------------------------------------------------------------------

    [Fact]
    public async Task Confirm_NamesAtMostFivePeriods_WhenSevenLackAPrice_EvenWithNamesAtTheMaximumLengthAndDiacritics()
    {
        var season = await SeasonAsync();
        var names = Enumerable.Range(1, 7).Select(i => { var head = $"Đợt ệ {i} "; return head + new string('ệ', 200 - head.Length); }).ToArray();
        names.ShouldAllBe(n => n.Length == 200, "đúng trần độ dài tên đợt");
        var plan = await CreatePlanAsync(season, [.. names.Select((n, i) => Period(n, $"{i + 1:00}", i % 2 == 0 ? null : 0m))]);

        var refused = await ConfirmAsync(plan);

        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe(PriceMissing);
        refused.ErrorParam("Count").ShouldBe("7");
        refused.ErrorParam("Periods").ShouldBe(string.Join(", ", names.Take(5)));
    }

    [Fact]
    public async Task Confirm_NamesThePeriodsInTheNewEntryOrder_AfterThePeriodsAreReordered()
    {
        var season = await SeasonAsync();
        var plan = await CreatePlanAsync(season, Period("A", "10", 9000m), Period("B", "11", null), Period("C", "12", null));
        var ids = await PeriodIdsAsync(plan);

        (await PutPlanAsync(plan, season, Period("C", "12", null, ids[2]), Period("A", "10", 9000m, ids[0]), Period("B", "11", null, ids[1]))).Status.ShouldBe(HttpStatusCode.OK);

        (await PlanAsync(plan)).GetProperty("periods").EnumerateArray().Select(p => p.GetProperty("name").GetString()).ShouldBe(["C", "A", "B"]);
        var refused = await ConfirmAsync(plan);
        refused.ErrorParam("Periods").ShouldBe("C, B", "thứ tự nhập MỚI, không phải thứ tự tạo ban đầu");
    }

    // ---- Đợt đã gỡ (xoá mềm) ----------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Confirm_IgnoresARemovedUnpricedPeriod_AndTheCountsDropWithIt()
    {
        var season = await SeasonAsync();
        var plan = await CreatePlanAsync(season, Period("Đợt 1", "10", 9000m), Period("Đợt 2", "11", null));
        var ids = await PeriodIdsAsync(plan);

        (await PutPlanAsync(plan, season, Period("Đợt 1", "10", 9000m, ids[0]))).Status.ShouldBe(HttpStatusCode.OK);

        var detail = await PlanAsync(plan);
        detail.GetProperty("periodCount").GetInt32().ShouldBe(1);
        detail.GetProperty("missingPriceCount").GetInt32().ShouldBe(0);
        (await Host.Db.CountAsync(
            "SELECT count(*) FROM nong_nghiep.procurement_period WHERE procurement_plan_id = @p AND is_deleted = true AND unit_price IS NULL",
            new NpgsqlParameter("p", plan))).ShouldBe(1, "đợt thiếu giá còn nguyên trong bảng, chỉ bị xoá mềm — nếu không ca này xanh vì lý do sai");
        (await ConfirmAsync(plan)).Status.ShouldBe(HttpStatusCode.OK);
    }

    // Gỡ hết đợt: đợt đã xoá mềm không được tính là "có đợt" — lỗi phải là NO_PERIODS, không phải đòi giá của một đợt đã gỡ.
    [Fact]
    public async Task Confirm_AfterEveryPeriodIsRemoved_SaysNoPeriods_NotPriceMissing()
    {
        var season = await SeasonAsync();
        var plan = await CreatePlanAsync(season, Period("Đợt 1", "10", 0m));

        (await PutPlanAsync(plan, season)).Status.ShouldBe(HttpStatusCode.OK);

        var refused = await ConfirmAsync(plan);
        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.NO_PERIODS");
    }

    // ---- Đồng thời ------------------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Confirm_PressedByFourPeopleAtOnce_HasExactlyOneWinner_TheOthersSeeConflictOrInvalidStatus_AndItIsAuditedOnce_KHTM_AC_02_7()
    {
        var season = await SeasonAsync();
        var plan = await CreatePlanAsync(season, Period("Đợt 1", "10", 9000m), Period("Đợt 2", "11", 9500m));
        var version = await VersionAsync(plan);

        var replies = await Task.WhenAll(Enumerable.Range(0, 4).Select(_ => Api.PostAsync($"procurement-plans/{plan}/confirm", new { version })));

        var all = string.Join(" | ", replies.Select(r => r.Describe()));
        replies.Count(r => r.Status == HttpStatusCode.OK).ShouldBe(1, all);
        replies.Where(r => r.Status != HttpStatusCode.OK).ShouldAllBe(
            r => (r.Status == HttpStatusCode.Conflict && r.ErrorCode == "CORE.CONCURRENCY.CONFLICT") || (r.Status == HttpStatusCode.UnprocessableEntity && r.ErrorCode == InvalidStatus),
            all);
        (await PlanAsync(plan)).GetProperty("status").GetString().ShouldBe("IN_PROGRESS");
        (await Host.AuditCountAsync("nong-nghiep.procurement-plan.confirm")).ShouldBe(1);
    }

    // Người chốt đang xem bản cũ (đã có người khác sửa kế hoạch sau lúc họ mở): chốt bằng version cũ là xung đột, kể cả khi bản mới vẫn đủ điều kiện chốt — chốt dựa trên một màn hình đã cũ là chốt thứ chưa xem.
    [Fact]
    public async Task Confirm_WithAStaleVersion_IsAConflictAndConfirmsNothing_EvenWhenThePlanIsStillConfirmable_KHTM_AC_02_7()
    {
        var season = await SeasonAsync();
        var plan = await CreatePlanAsync(season, Period("Đợt 1", "10", 9000m), Period("Đợt 2", "11", 9500m));
        var stale = await VersionAsync(plan);
        (await Api.PutAsync($"procurement-plans/{plan}/note", new { note = "Người khác sửa ghi chú", version = stale })).Status.ShouldBe(HttpStatusCode.OK);

        var refused = await Api.PostAsync($"procurement-plans/{plan}/confirm", new { version = stale });

        refused.Status.ShouldBe(HttpStatusCode.Conflict, refused.Describe());
        refused.ErrorCode.ShouldBe("CORE.CONCURRENCY.CONFLICT");
        (await PlanAsync(plan)).GetProperty("status").GetString().ShouldBe("CREATED");
        (await ConfirmAsync(plan)).Status.ShouldBe(HttpStatusCode.OK, "bản mới nhất thì chốt được");
    }

    // Người khác đổi một giá về 0 sau khi người chốt mở màn hình: chốt bằng bản cũ không bao giờ thành công (xung đột hay thiếu giá đều chấp nhận được, thành công thì không).
    [Fact]
    public async Task Confirm_FromAViewThatMissedAPriceEdit_NeverSucceeds_AndLeavesThePlanOpen()
    {
        var season = await SeasonAsync();
        var plan = await CreatePlanAsync(season, Period("Đợt 1", "10", 9000m), Period("Đợt 2", "11", 9500m));
        var stale = await VersionAsync(plan);
        var ids = await PeriodIdsAsync(plan);
        (await PutPlanAsync(plan, season, Period("Đợt 1", "10", 9000m, ids[0]), Period("Đợt 2", "11", 0m, ids[1]))).Status.ShouldBe(HttpStatusCode.OK);

        var refused = await Api.PostAsync($"procurement-plans/{plan}/confirm", new { version = stale });

        refused.Status.ShouldNotBe(HttpStatusCode.OK, refused.Describe());
        ((int)refused.Status).ShouldBeLessThan(500, refused.Describe());
        (await PlanAsync(plan)).GetProperty("status").GetString().ShouldBe("CREATED");
        (await StoredPricesAsync(plan)).ShouldBe([9000m, 0m]);
    }

    // Bất biến sống còn của luật: kế hoạch ĐÃ CHỐT không bao giờ còn đợt thiếu giá (sau chốt không có đường sửa giá). Chốt đua với sửa giá về 0 — kết cục nào cũng được, trừ kết cục phá bất biến.
    [Fact]
    public async Task ConfirmRacingAPriceEdit_NeverLeavesAConfirmedPlanWithAnUnpricedPeriod()
    {
        var season = await SeasonAsync();
        var confirmedAtLeastOnce = false;
        var editedAtLeastOnce = false;

        for (var round = 0; round < 8; round++)
        {
            var plan = await CreatePlanAsync(season, Period("Đợt 1", "10", 9000m), Period("Đợt 2", "11", 9500m));
            var version = await VersionAsync(plan);
            var ids = await PeriodIdsAsync(plan);

            var confirm = Api.PostAsync($"procurement-plans/{plan}/confirm", new { version });
            var edit = Api.PutAsync($"procurement-plans/{plan}", PlanBody(season, [Period("Đợt 1", "10", 9000m, ids[0]), Period("Đợt 2", "11", round % 2 == 0 ? 0m : null, ids[1])], version));
            var (confirmReply, editReply) = (await confirm, await edit);

            ((int)confirmReply.Status).ShouldBeLessThan(500, $"vòng {round}: {confirmReply.Describe()}");
            ((int)editReply.Status).ShouldBeLessThan(500, $"vòng {round}: {editReply.Describe()}");
            (confirmReply.Status == HttpStatusCode.OK && editReply.Status == HttpStatusCode.OK).ShouldBeFalse($"vòng {round}: chốt và sửa cùng thành công");

            var status = (await PlanAsync(plan)).GetProperty("status").GetString();
            if (status == "IN_PROGRESS")
            {
                confirmedAtLeastOnce = true;
                (await StoredPricesAsync(plan)).ShouldAllBe(p => p > 0m, $"vòng {round}: kế hoạch đã chốt mà còn đợt chưa có giá");
            }
            else
            {
                editedAtLeastOnce = true;
                status.ShouldBe("CREATED");
            }
        }

        (confirmedAtLeastOnce || editedAtLeastOnce).ShouldBeTrue();
    }

    // ---- P4-Q21: kế hoạch chốt từ luật cũ (giả định chọn, người dùng CHƯA nêu) -----------------------------------------------------------------

    // Giả định đang dùng (`gia-dinh-pha-3-5.md` P4-Q21, card procurement-plans.md §0): kế hoạch đã chốt mà còn đợt `null` (trước 02/12) hay `0` (trước 04/12) giữ nguyên trạng thái — không đường sửa giá,
    // không tự mở lại. Dựng bằng SQL vì lệnh Chốt hiện hành không còn cho tạo ra trạng thái đó. Nếu người dùng chọn phương án khác thì đây là ca phải đổi.
    [Fact]
    public async Task APlanConfirmedUnderTheOldRule_KeepsItsStatus_CannotBeRepricedOrReconfirmed_ButStillAcceptsNotesAndCompletes_P4_Q21()
    {
        var season = await SeasonAsync();
        var plan = await CreatePlanAsync(season, Period("Đợt 1", "10", 9000m), Period("Đợt 2", "11", 9500m));
        (await ConfirmAsync(plan)).Status.ShouldBe(HttpStatusCode.OK);
        (await Host.Db.QueryAsync(
            "UPDATE nong_nghiep.procurement_period SET unit_price = CASE sort_order WHEN 0 THEN NULL ELSE 0 END WHERE procurement_plan_id = @p RETURNING 1",
            r => r.GetInt32(0), new NpgsqlParameter("p", plan))).Count.ShouldBe(2);

        var legacy = await PlanAsync(plan);
        legacy.GetProperty("status").GetString().ShouldBe("IN_PROGRESS", "không có gì tự mở lại kế hoạch");
        legacy.GetProperty("missingPriceCount").GetInt32().ShouldBe(2);

        var ids = await PeriodIdsAsync(plan);
        var reprice = await PutPlanAsync(plan, season, Period("Đợt 1", "10", 9000m, ids[0]), Period("Đợt 2", "11", 9500m, ids[1]));
        reprice.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reprice.Describe());
        reprice.ErrorCode.ShouldBe(InvalidStatus);

        var again = await ConfirmAsync(plan);
        again.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, again.Describe());
        again.ErrorCode.ShouldBe(InvalidStatus, "đã chốt: lỗi trạng thái đi trước, không phải PERIOD_PRICE_MISSING");

        var note = await Api.PutAsync($"procurement-plans/{plan}/note", new { note = "Ghi chú kế hoạch cũ", version = await VersionAsync(plan) });
        note.Status.ShouldBe(HttpStatusCode.OK, note.Describe());

        var complete = await Api.PostAsync($"procurement-plans/{plan}/complete", new { version = await VersionAsync(plan) });
        complete.Status.ShouldBe(HttpStatusCode.OK, complete.Describe());

        (await PlanAsync(plan)).GetProperty("status").GetString().ShouldBe("COMPLETED");
        (await StoredPricesAsync(plan)).ShouldBe([null, 0m], "không lệnh nào đụng tới giá của kế hoạch đã chốt");
        (await Api.ItemsAsync("procurement-plans?status=COMPLETED")).Single().GetProperty("missingPriceCount").GetInt32().ShouldBe(2);
    }
}
