using System.Globalization;
using System.Net;
using System.Text.Json;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.CatalogKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.OrganizationKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.SeasonKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.TaskKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Pha 4 (thu mua, thu hoạch) qua HOST THẬT + PostgreSQL thật — cards docs/contracts/du-an/{procurement-plans,harvests,purchase-orders,sale-requests}.md; nghiệp vụ spec/nong-nghiep/{ke-hoach-thu-mua,thu-hoach,phieu-thu-mua,yeu-cau-ban-hang}:
// đợt, đơn giá, chốt kế hoạch (KHTM-AC-*); phiếu thu mua lưu nháp → hoàn thành khoá, tổng tiền, còn nợ, kiểm tra chất lượng, sản phẩm phụ (PTM-AC-*); yêu cầu bán hàng của nông hộ, xác nhận, từ chối (YCBH-AC-*);
// màn Thu hoạch chỉ xem; phạm vi nông hộ (KHO-BR-15) và quyền từng khoá. Mùa vụ BẮT ĐẦU TRONG QUÁ KHỨ và chạy tới 2099 (RunningPastSeasonAsync) nên ngày kế hoạch tự do. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class ProcurementEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static string PlanKey(string action) => CatalogKit.Key("procurement-plans", action);

    private static string OrderKey(string action) => CatalogKit.Key("purchase-orders", action);

    private static string SaleKey(string action) => CatalogKit.Key("sale-requests", action);

    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow.AddHours(7));

    private Guid AdminId => Host.Tenant.AdminUserId;

    // ---- Dựng dữ liệu -----------------------------------------------------------------------------------------------------------------------------

    private async Task<(SeasonWorld World, Guid Season)> SeasonAsync(string suffix = "1")
    {
        var world = await Host.WorldAsync(Api, suffix);
        var season = await Api.RunningPastSeasonAsync(world, $"Mùa vụ {suffix}", mainProductId: world.ProductId);
        return (world, season);
    }

    private object Period(string name = "Đợt 1", string from = "2099-04-01", string to = "2099-04-30", decimal? unitPrice = 9000m, Guid? responsible = null, object? forecast = null, object? planned = null, Guid? id = null)
        => new { id, name, startDate = from, endDate = to, forecastQuantity = forecast ?? 1000m, plannedQuantity = planned ?? 800m, unitPrice, responsibleUserId = responsible ?? AdminId };

    private static object PlanBody(Guid season, object[]? periods = null, string from = "2099-04-01", string to = "2099-06-30", object? note = null, string? version = null)
        => new { seasonId = season, startDate = from, endDate = to, delayDays = 3, note, periods, version };

    private async Task<Guid> CreatePlanAsync(Guid season, object[]? periods = null, string from = "2099-04-01", string to = "2099-06-30")
    {
        var reply = await Api.PostAsync("procurement-plans", PlanBody(season, periods ?? [Period(), Period("Đợt 2", "2099-05-01", "2099-05-31", unitPrice: null)], from, to));
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<JsonElement> PlanAsync(Guid id, NongNghiepApi? api = null)
    {
        var reply = await (api ?? Api).GetAsync($"procurement-plans/{id}");
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data;
    }

    private async Task<string> PlanVersionAsync(Guid id) => (await PlanAsync(id)).GetProperty("version").GetString()!;

    private async Task<ApiReply> ConfirmAsync(Guid id) => await Api.PostAsync($"procurement-plans/{id}/confirm", new { version = await PlanVersionAsync(id) });

    // Kế hoạch đã chốt (Đang tiến hành) với hai đợt, cả hai đều có đơn giá (chốt đòi vậy); trả (kế hoạch, id đợt 1).
    private async Task<(Guid Plan, Guid Period)> OpenPlanAsync(Guid season)
    {
        var plan = await CreatePlanAsync(season, [Period(), Period("Đợt 2", "2099-05-01", "2099-05-31", unitPrice: 9500m)]);
        (await ConfirmAsync(plan)).Status.ShouldBe(HttpStatusCode.OK);
        var period = (await PlanAsync(plan)).GetProperty("periods")[0].GetProperty("id").GetGuid();
        return (plan, period);
    }

    private static object OrderBody(
        Guid season, Guid household, Guid? plan = null, Guid? period = null, object? quantity = null, object? unitPrice = null, object? debt = null, string expiry = "2099-12-31",
        object? quality = null, object[]? subs = null, string name = "Thu mua đợt 1", Guid? plot = null, int round = 1, string? purchaseDate = null, string? version = null)
        => new
        {
            seasonId = season,
            householdId = household,
            procurementPlanId = plan,
            procurementPeriodId = period,
            harvestRound = round,
            plotId = plot,
            name,
            purchaseDate,
            quantity = quantity ?? 120m,
            unitPrice = unitPrice ?? 8500m,
            debtAmount = debt ?? 0m,
            expiryDate = expiry,
            qualityPassRate = quality,
            subProducts = subs,
            version,
        };

    private async Task<Guid> CreateOrderAsync(object body)
    {
        var reply = await Api.PostAsync("purchase-orders", body);
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<JsonElement> OrderAsync(Guid id, NongNghiepApi? api = null)
    {
        var reply = await (api ?? Api).GetAsync($"purchase-orders/{id}");
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data;
    }

    private async Task<ApiReply> CompleteOrderAsync(Guid id, NongNghiepApi? api = null)
    {
        var order = await OrderAsync(id);
        return await (api ?? Api).PostAsync($"purchase-orders/{id}/complete", new { version = order.GetProperty("version").GetString() });
    }

    private async Task<NongNghiepApi> LinkedAsync(Guid householdId, Func<string, string> key, params string[] actions)
    {
        var account = await Host.LoginWithPermissionsAndIdAsync("nong.ho", [.. actions.Select(key)]);
        await Host.LinkHouseholdAsync(householdId, account.UserId);
        return account.Api;
    }

    // ---- Kế hoạch thu mua: đợt, đơn giá, chốt -------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task CreatePlan_FillsNameProductAndPeriods_AndRemindsPeriodsWithoutPrice_KHTM_AC_01_2_01_12()
    {
        var (world, season) = await SeasonAsync();

        var id = await CreatePlanAsync(season);

        var plan = await PlanAsync(id);
        plan.GetProperty("status").GetString().ShouldBe("CREATED");
        plan.GetProperty("name").GetString()!.ShouldContain("Mùa vụ 1");
        plan.GetProperty("agriProductId").GetGuid().ShouldBe(world.ProductId);
        plan.GetProperty("productionGroupId").GetGuid().ShouldBe(world.GroupId);
        plan.GetProperty("periodCount").GetInt32().ShouldBe(2);
        plan.GetProperty("missingPriceCount").GetInt32().ShouldBe(1, "đợt chưa điền đơn giá vẫn lưu được, chỉ nhắc (KHTM-BR-07)");
        var periods = plan.GetProperty("periods");
        periods[0].GetProperty("unitPrice").GetDecimal().ShouldBe(9000m);
        periods[1].GetProperty("unitPrice").ValueKind.ShouldBe(JsonValueKind.Null);
        periods[0].GetProperty("responsibleName").GetString().ShouldNotBeNullOrEmpty();
        (await Host.AuditCountAsync("nong-nghiep.procurement-plan.create")).ShouldBe(1);
    }

    [Fact]
    public async Task CreatePlan_AllowsManyPlansPerSeason_AndOverlappingPeriods_KHTM_AC_01_6_01_10()
    {
        var (_, season) = await SeasonAsync();

        await CreatePlanAsync(season, [Period("A", "2099-04-01", "2099-04-20"), Period("B", "2099-04-10", "2099-04-30")]);
        await CreatePlanAsync(season);

        (await Api.GetAsync($"procurement-plans?seasonId={season}")).Data.GetProperty("totalCount").GetInt32().ShouldBe(2);
    }

    [Fact]
    public async Task CreatePlan_RejectsBadDatesPeriodOutsidePlanMissingResponsibleAndBadPrice_KHTM_AC_01_4_01_5_01_7_01_8()
    {
        var (_, season) = await SeasonAsync();

        var endBefore = await Api.PostAsync("procurement-plans", PlanBody(season, [Period()], from: "2099-05-01", to: "2099-04-01"));
        endBefore.Status.ShouldBe(HttpStatusCode.BadRequest);
        endBefore.FieldCodes("EndDate").ShouldContain("NONGNGHIEP.PROCUREMENT_PLAN.END_BEFORE_START");

        var outside = await Api.PostAsync("procurement-plans", PlanBody(season, [Period("Đợt sớm", "2099-03-25", "2099-04-10")], from: "2099-04-01", to: "2099-06-30"));
        outside.Status.ShouldBe(HttpStatusCode.BadRequest, outside.Describe());
        outside.FieldCodes("Periods[0].StartDate").ShouldContain("NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_OUT_OF_PLAN");
        outside.FieldParam("Periods[0].StartDate", "From").ShouldBe("2099-04-01");

        var noResponsible = await Api.PostAsync("procurement-plans", PlanBody(season, [Period(), new { name = "Đợt 2", startDate = "2099-05-01", endDate = "2099-05-31" }]));
        noResponsible.Status.ShouldBe(HttpStatusCode.BadRequest);
        noResponsible.FieldCodes("Periods[1].ResponsibleUserId").ShouldContain("CORE.VALIDATION.REQUIRED");

        var stranger = await Api.PostAsync("procurement-plans", PlanBody(season, [Period(responsible: Guid.NewGuid())]));
        stranger.Status.ShouldBe(HttpStatusCode.BadRequest);
        stranger.FieldCodes("Periods[0].ResponsibleUserId").ShouldContain("NONGNGHIEP.PROCUREMENT_PLAN.RESPONSIBLE_NOT_FOUND");

        foreach (var price in new decimal[] { -1m, 8500.5m })
        {
            var bad = await Api.PostAsync("procurement-plans", PlanBody(season, [Period(unitPrice: price)]));
            bad.Status.ShouldBe(HttpStatusCode.BadRequest);
            bad.FieldCodes("Periods[0].UnitPrice").ShouldContain("CORE.VALIDATION.FORMAT");
        }

        (await Host.CountRowsAsync("procurement_plan")).ShouldBe(0);
    }

    [Fact]
    public async Task Confirm_NeedsAtLeastOnePeriod_ThenLocksThePlan_KHTM_AC_02_1_02_2()
    {
        var (_, season) = await SeasonAsync();
        var empty = await CreatePlanAsync(season, []);

        var refused = await ConfirmAsync(empty);
        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.NO_PERIODS");

        var plan = await CreatePlanAsync(season, [Period(), Period("Đợt 2", "2099-05-01", "2099-05-31", unitPrice: 9500m)]);
        (await ConfirmAsync(plan)).Status.ShouldBe(HttpStatusCode.OK);
        var confirmed = await PlanAsync(plan);
        confirmed.GetProperty("status").GetString().ShouldBe("IN_PROGRESS");
        confirmed.GetProperty("confirmedAt").ValueKind.ShouldBe(JsonValueKind.String);

        var edit = await Api.PutAsync($"procurement-plans/{plan}", PlanBody(season, [Period()], version: confirmed.GetProperty("version").GetString()));
        edit.Status.ShouldBe(HttpStatusCode.UnprocessableEntity);
        edit.ErrorCode.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.INVALID_STATUS");

        (await ConfirmAsync(plan)).ErrorCode.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.INVALID_STATUS");

        var note = await Api.PutAsync($"procurement-plans/{plan}/note", new { note = "Ghi chú sau chốt", version = confirmed.GetProperty("version").GetString() });
        note.Status.ShouldBe(HttpStatusCode.OK, note.Describe());
        (await PlanAsync(plan)).GetProperty("note").GetString().ShouldBe("Ghi chú sau chốt");
    }

    [Fact]
    public async Task Confirm_IsRefusedWhileAnyPeriodHasNoPrice_AndTheErrorNamesThem_UntilThePriceIsFilled_KHTM_AC_01_12()
    {
        var (_, season) = await SeasonAsync();
        var plan = await CreatePlanAsync(season, [Period(), Period("Đợt 2", "2099-05-01", "2099-05-31", unitPrice: null), Period("Đợt 3", "2099-06-01", "2099-06-15", unitPrice: null)]);

        var refused = await ConfirmAsync(plan);

        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING");
        refused.ErrorParam("Count").ShouldBe("2");
        refused.ErrorParam("Periods").ShouldBe("Đợt 2, Đợt 3");
        (await PlanAsync(plan)).GetProperty("status").GetString().ShouldBe("CREATED", "lỗi nào cũng không đổi trạng thái");

        // Đơn giá 0 LƯU được nhưng vẫn là chưa có giá khi chốt (người dùng chốt 04/12/2026).
        var before = await PlanAsync(plan);
        var ids = before.GetProperty("periods").EnumerateArray().Select(p => p.GetProperty("id").GetGuid()).ToArray();
        var zero = await Api.PutAsync(
            $"procurement-plans/{plan}",
            PlanBody(season, [Period(id: ids[0]), Period("Đợt 2", "2099-05-01", "2099-05-31", unitPrice: 0m, id: ids[1]), Period("Đợt 3", "2099-06-01", "2099-06-15", unitPrice: 7000m, id: ids[2])], version: before.GetProperty("version").GetString()));
        zero.Status.ShouldBe(HttpStatusCode.OK, zero.Describe());
        (await PlanAsync(plan)).GetProperty("missingPriceCount").GetInt32().ShouldBe(1, "nhắc thiếu giá đếm cả đợt giá 0");

        var stillRefused = await ConfirmAsync(plan);
        stillRefused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, stillRefused.Describe());
        stillRefused.ErrorCode.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING");
        stillRefused.ErrorParam("Count").ShouldBe("1");
        stillRefused.ErrorParam("Periods").ShouldBe("Đợt 2");
        (await PlanAsync(plan)).GetProperty("status").GetString().ShouldBe("CREATED");

        var zeroed = await PlanAsync(plan);
        var priced = await Api.PutAsync(
            $"procurement-plans/{plan}",
            PlanBody(season, [Period(id: ids[0]), Period("Đợt 2", "2099-05-01", "2099-05-31", unitPrice: 6500m, id: ids[1]), Period("Đợt 3", "2099-06-01", "2099-06-15", unitPrice: 7000m, id: ids[2])], version: zeroed.GetProperty("version").GetString()));
        priced.Status.ShouldBe(HttpStatusCode.OK, priced.Describe());

        (await ConfirmAsync(plan)).Status.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Complete_MovesInProgressToCompleted_AndOnlyThen_KHTM_AC_02_4()
    {
        var (_, season) = await SeasonAsync();
        var (plan, _) = await OpenPlanAsync(season);
        var draftPlan = await CreatePlanAsync(season);

        var early = await Api.PostAsync($"procurement-plans/{draftPlan}/complete", new { version = await PlanVersionAsync(draftPlan) });
        early.ErrorCode.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.INVALID_STATUS");

        (await Api.PostAsync($"procurement-plans/{plan}/complete", new { version = await PlanVersionAsync(plan) })).Status.ShouldBe(HttpStatusCode.OK);
        (await PlanAsync(plan)).GetProperty("status").GetString().ShouldBe("COMPLETED");
    }

    [Fact]
    public async Task Update_AtCreated_KeepsPeriodIds_AddsAndRemoves_AndChecksVersion_KHTM_US_01()
    {
        var (_, season) = await SeasonAsync();
        var id = await CreatePlanAsync(season);
        var before = await PlanAsync(id);
        var keep = before.GetProperty("periods")[0].GetProperty("id").GetGuid();

        var reply = await Api.PutAsync(
            $"procurement-plans/{id}",
            PlanBody(season, [Period("Đợt 1 sửa", id: keep, unitPrice: 9500m), Period("Đợt mới", "2099-06-01", "2099-06-15")], version: before.GetProperty("version").GetString()));
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());

        var after = await PlanAsync(id);
        after.GetProperty("periods").GetArrayLength().ShouldBe(2);
        after.GetProperty("periods")[0].GetProperty("id").GetGuid().ShouldBe(keep);
        after.GetProperty("periods")[0].GetProperty("name").GetString().ShouldBe("Đợt 1 sửa");
        after.GetProperty("periods")[0].GetProperty("unitPrice").GetDecimal().ShouldBe(9500m);
        (await Host.CountRowsAsync("procurement_period")).ShouldBe(2, "đợt cũ không gửi lại bị gỡ (xoá mềm)");

        var stale = await Api.PutAsync($"procurement-plans/{id}", PlanBody(season, [Period()], version: before.GetProperty("version").GetString()));
        stale.Status.ShouldBe(HttpStatusCode.Conflict);

        var unknown = await Api.PutAsync($"procurement-plans/{id}", PlanBody(season, [Period(id: Guid.NewGuid())], version: after.GetProperty("version").GetString()));
        unknown.Status.ShouldBe(HttpStatusCode.BadRequest);
        unknown.FieldCodes("Periods[0].Id").ShouldContain("NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_NOT_FOUND");
    }

    [Fact]
    public async Task Delete_WorksWithoutOrders_AndIsRefusedOnceOrdersExist_KHTM_AC_02_5_02_6()
    {
        var (world, season) = await SeasonAsync();
        var plain = await CreatePlanAsync(season);
        (await Api.DeleteAsync($"procurement-plans/{plain}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync($"procurement-plans/{plain}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Host.CountRowsAsync("procurement_period", "true")).ShouldBe(0, "đợt của kế hoạch đã xoá cũng gỡ");

        var (plan, period) = await OpenPlanAsync(season);
        await CreateOrderAsync(OrderBody(season, world.Household1, plan, period));

        var refused = await Api.DeleteAsync($"procurement-plans/{plan}");
        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.IN_USE");
    }

    [Fact]
    public async Task ListPlans_FiltersByStatusSeasonAndText_AndExportsCsv_KHTM_US_03()
    {
        var (_, seasonA) = await SeasonAsync("1");
        var (_, seasonB) = await SeasonAsync("2");
        await OpenPlanAsync(seasonA);
        await CreatePlanAsync(seasonB);

        (await Api.GetAsync("procurement-plans?status=IN_PROGRESS")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1);
        (await Api.GetAsync($"procurement-plans?seasonId={seasonB}")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1);
        (await Api.GetAsync("procurement-plans?searchText=mua%20vu%202")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1, "không phân biệt hoa thường và dấu");
        (await Api.GetAsync("procurement-plans?searchText=khong-khop")).Data.GetProperty("totalCount").GetInt32().ShouldBe(0);
        (await Api.GetAsync("procurement-plans?status=SAI")).Status.ShouldBe(HttpStatusCode.BadRequest);
        (await Api.GetAsync("procurement-plans?from=2099-12-01&to=2099-01-01")).FieldCodes("To").ShouldContain("CORE.VALIDATION.DATE_RANGE_INVALID");

        var export = await Api.GetAsync("procurement-plans/export?format=csv");
        export.Status.ShouldBe(HttpStatusCode.OK, export.Describe());
        var lines = CatalogKit.CsvLines(export);
        lines.Length.ShouldBe(3);
        lines[0].ShouldBe("Tên kế hoạch,Nhóm sản xuất,Mùa vụ,Sản phẩm nông nghiệp,Ngày bắt đầu,Ngày kết thúc,Số đợt thu mua,Trạng thái");
        (await Host.AuditCountAsync("nong-nghiep.procurement-plan.export")).ShouldBe(1);
    }

    // ---- Phiếu thu mua -----------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task PlannedOrder_ComputesTotal_PaidAndSeller_AndStartsAsDraft_PTM_AC_01_3_01_4_01_8()
    {
        var (world, season) = await SeasonAsync();
        var (plan, period) = await OpenPlanAsync(season);

        var id = await CreateOrderAsync(OrderBody(season, world.Household1, plan, period, quantity: 120m, unitPrice: 8500m, debt: 420_000m, quality: 60m));

        var order = await OrderAsync(id);
        order.GetProperty("kind").GetString().ShouldBe("PLANNED");
        order.GetProperty("status").GetString().ShouldBe("DRAFT");
        order.GetProperty("code").GetString()!.ShouldMatch(@"^PTM-\d{4}-\d{4}$");
        order.GetProperty("totalAmount").GetDecimal().ShouldBe(1_020_000m);
        order.GetProperty("debtAmount").GetDecimal().ShouldBe(420_000m);
        order.GetProperty("paidAmount").GetDecimal().ShouldBe(600_000m, "đã trả = tổng − còn nợ");
        order.GetProperty("qualityPassRate").GetDecimal().ShouldBe(60m);
        order.GetProperty("agriProductId").GetGuid().ShouldBe(world.ProductId);
        order.GetProperty("unit").GetString().ShouldBe("kg");
        order.GetProperty("householdName").GetString().ShouldBe("Nông hộ A");
        order.GetProperty("householdAddress").GetString()!.ShouldContain("Ấp Trong");
        order.GetProperty("procurementPlanId").GetGuid().ShouldBe(plan);
        order.GetProperty("procurementPeriodId").GetGuid().ShouldBe(period);
        order.GetProperty("completedAt").ValueKind.ShouldBe(JsonValueKind.Null);
    }

    [Fact]
    public async Task OtherOrder_NeedsNoPlan_UsesSeasonMainProduct_AndCodesAreUnique_PTM_BR_09()
    {
        var (world, season) = await SeasonAsync();

        var first = await OrderAsync(await CreateOrderAsync(OrderBody(season, world.Household1, plot: world.Plot1)));
        var second = await OrderAsync(await CreateOrderAsync(OrderBody(season, world.Household2)));

        first.GetProperty("kind").GetString().ShouldBe("OTHER");
        first.GetProperty("procurementPlanId").ValueKind.ShouldBe(JsonValueKind.Null);
        first.GetProperty("plotId").GetGuid().ShouldBe(world.Plot1);
        first.GetProperty("agriProductId").GetGuid().ShouldBe(world.ProductId);
        first.GetProperty("code").GetString().ShouldNotBe(second.GetProperty("code").GetString());
    }

    [Fact]
    public async Task Order_RequiresAnOpenPlanOfTheSameSeason_AndPlanWithPeriod_PTM_AC_01_15()
    {
        var (world, season) = await SeasonAsync();
        var draftPlan = await CreatePlanAsync(season);
        var draftPeriod = (await PlanAsync(draftPlan)).GetProperty("periods")[0].GetProperty("id").GetGuid();

        var notOpen = await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, draftPlan, draftPeriod));
        notOpen.Status.ShouldBe(HttpStatusCode.BadRequest, notOpen.Describe());
        notOpen.FieldCodes("ProcurementPlanId").ShouldContain("NONGNGHIEP.PURCHASE_ORDER.PLAN_NOT_OPEN");

        var (plan, period) = await OpenPlanAsync(season);
        (await Api.PostAsync($"procurement-plans/{plan}/complete", new { version = await PlanVersionAsync(plan) })).Status.ShouldBe(HttpStatusCode.OK);
        var closed = await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, plan, period));
        closed.FieldCodes("ProcurementPlanId").ShouldContain("NONGNGHIEP.PURCHASE_ORDER.PLAN_NOT_OPEN", "kế hoạch Hoàn thành không nhận phiếu mới");

        var (open, _) = await OpenPlanAsync(season);
        var onlyPlan = await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, open, null));
        onlyPlan.FieldCodes("ProcurementPeriodId").ShouldContain("CORE.VALIDATION.REQUIRED");

        var wrongPeriod = await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, open, period));
        wrongPeriod.FieldCodes("ProcurementPeriodId").ShouldContain("NONGNGHIEP.PURCHASE_ORDER.PERIOD_NOT_FOUND", "đợt phải thuộc đúng kế hoạch đã chọn");
    }

    [Fact]
    public async Task Order_RejectsDebtAboveTotal_AllowsZeroDebt_AndBadQuantityPriceExpiry_PTM_AC_01_5_01_6_01_7_01_9()
    {
        var (world, season) = await SeasonAsync();

        var tooMuch = await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, quantity: 120m, unitPrice: 8500m, debt: 1_500_000m));
        tooMuch.Status.ShouldBe(HttpStatusCode.BadRequest, tooMuch.Describe());
        tooMuch.FieldCodes("DebtAmount").ShouldContain("NONGNGHIEP.PURCHASE_ORDER.DEBT_EXCEEDS_TOTAL");
        tooMuch.FieldParam("DebtAmount", "Total").ShouldBe("1020000");

        var zero = await OrderAsync(await CreateOrderAsync(OrderBody(season, world.Household1, debt: 0m)));
        zero.GetProperty("paidAmount").GetDecimal().ShouldBe(zero.GetProperty("totalAmount").GetDecimal(), "còn nợ 0 coi như đã trả đủ");

        foreach (var quantity in new decimal[] { 0m, -5m })
            (await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, quantity: quantity))).FieldCodes("Quantity").ShouldContain("CORE.VALIDATION.FORMAT");

        (await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, unitPrice: -1m))).FieldCodes("UnitPrice").ShouldContain("CORE.VALIDATION.FORMAT");
        (await Api.PostAsync("purchase-orders", new { seasonId = season, householdId = world.Household1, harvestRound = 1, name = "X", quantity = 1m, unitPrice = 1m, debtAmount = 0m }))
            .FieldCodes("ExpiryDate").ShouldContain("CORE.VALIDATION.REQUIRED");
        (await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, name: ""))).FieldCodes("Name").ShouldContain("CORE.VALIDATION.REQUIRED");
    }

    [Fact]
    public async Task Order_QualityRateIsRecordedOnly_AndSubProductsAddToTheTotal_PTM_AC_02_1b_02_1c_02_2_02_3_02_4()
    {
        var (world, season) = await SeasonAsync();
        var sub = await Host.ProductAsync(world.SpeciesId, "SP-PHU", "Lá tía tô", "kg");

        var bad = await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, quality: 120m));
        bad.FieldCodes("QualityPassRate").ShouldContain("NONGNGHIEP.PURCHASE_ORDER.QUALITY_RATE_INVALID");
        (await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, quality: -5m))).Status.ShouldBe(HttpStatusCode.BadRequest);

        var id = await CreateOrderAsync(OrderBody(season, world.Household1, quality: 60m, subs: [new { agriProductId = sub, quantity = 5m, unitPrice = 3000m }]));
        var order = await OrderAsync(id);
        order.GetProperty("totalAmount").GetDecimal().ShouldBe(1_035_000m, "1.020.000 + 5 × 3.000");
        order.GetProperty("qualityPassRate").GetDecimal().ShouldBe(60m);
        order.GetProperty("quantity").GetDecimal().ShouldBe(120m, "tỉ lệ đạt không đổi số lượng");
        order.GetProperty("subProducts").GetArrayLength().ShouldBe(1);
        order.GetProperty("subProducts")[0].GetProperty("agriProductName").GetString().ShouldBe("Lá tía tô");
        order.GetProperty("subProducts")[0].GetProperty("amount").GetDecimal().ShouldBe(15_000m);

        var duplicate = await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, subs: [new { agriProductId = world.ProductId, quantity = 1m, unitPrice = 1m }]));
        duplicate.FieldCodes("SubProducts").ShouldContain("NONGNGHIEP.PURCHASE_ORDER.SUB_PRODUCT_DUPLICATE");

        var zeroQuantity = await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, subs: [new { agriProductId = sub, quantity = 0m, unitPrice = 1m }]));
        zeroQuantity.FieldCodes("SubProducts[0].Quantity").ShouldContain("CORE.VALIDATION.FORMAT");

        var unknown = await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, subs: [new { agriProductId = Guid.NewGuid(), quantity = 1m, unitPrice = 1m }]));
        unknown.FieldCodes("SubProducts[0].AgriProductId").ShouldContain("NONGNGHIEP.PURCHASE_ORDER.PRODUCT_NOT_FOUND");
    }

    [Fact]
    public async Task Order_HouseholdMustBelongToTheGroup_AndPlotToTheSeasonAndHousehold_PTM_BR_08()
    {
        var (world, season) = await SeasonAsync();
        var (species, product) = await Host.CropAsync("9");
        var otherGroup = await Host.ProductionGroupAsync("NSX-KHAC", species, product, "Nhóm khác");
        var stranger = await Host.HouseholdAsync(otherGroup, "NH-KHAC", "Hộ nhóm khác");
        var unassignedPlot = await Host.PlotAsync(world.Household1, "Vườn chưa vào mùa vụ");

        var wrongGroup = await Api.PostAsync("purchase-orders", OrderBody(season, stranger));
        wrongGroup.FieldCodes("HouseholdId").ShouldContain("NONGNGHIEP.PURCHASE_ORDER.HOUSEHOLD_NOT_IN_GROUP");

        var wrongPlot = await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, plot: unassignedPlot));
        wrongPlot.FieldCodes("PlotId").ShouldContain("NONGNGHIEP.PURCHASE_ORDER.PLOT_NOT_IN_SEASON");

        var otherHouseholdPlot = await Api.PostAsync("purchase-orders", OrderBody(season, world.Household1, plot: world.Plot2));
        otherHouseholdPlot.FieldCodes("PlotId").ShouldContain("NONGNGHIEP.PURCHASE_ORDER.PLOT_NOT_IN_SEASON");

        (await Api.PostAsync("purchase-orders", OrderBody(season, Guid.NewGuid()))).FieldCodes("HouseholdId").ShouldContain("NONGNGHIEP.PURCHASE_ORDER.HOUSEHOLD_NOT_FOUND");
    }

    [Fact]
    public async Task Complete_LocksTheOrder_AndTheSecondCompleteSeesInvalidStatus_PTM_AC_01_11_01_13()
    {
        var (world, season) = await SeasonAsync();
        var id = await CreateOrderAsync(OrderBody(season, world.Household1, debt: 100_000m));

        var done = await CompleteOrderAsync(id);
        done.Status.ShouldBe(HttpStatusCode.OK, done.Describe());
        var order = await OrderAsync(id);
        order.GetProperty("status").GetString().ShouldBe("COMPLETED");
        order.GetProperty("completedAt").ValueKind.ShouldBe(JsonValueKind.String);
        order.GetProperty("completedDate").GetString().ShouldBe(Today.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture));
        (await Host.AuditCountAsync("nong-nghiep.purchase-order.complete")).ShouldBe(1);

        var again = await CompleteOrderAsync(id);
        again.Status.ShouldBe(HttpStatusCode.UnprocessableEntity);
        again.ErrorCode.ShouldBe("NONGNGHIEP.PURCHASE_ORDER.INVALID_STATUS");

        var edit = await Api.PutAsync($"purchase-orders/{id}", new { seasonId = season, householdId = world.Household1, harvestRound = 1, name = "Sửa", quantity = 1m, unitPrice = 1m, debtAmount = 0m, expiryDate = "2099-12-31", version = order.GetProperty("version").GetString() });
        edit.Status.ShouldBe(HttpStatusCode.UnprocessableEntity);
        edit.ErrorCode.ShouldBe("NONGNGHIEP.PURCHASE_ORDER.INVALID_STATUS");

        var delete = await Api.DeleteAsync($"purchase-orders/{id}");
        delete.Status.ShouldBe(HttpStatusCode.UnprocessableEntity);
        delete.ErrorCode.ShouldBe("NONGNGHIEP.PURCHASE_ORDER.INVALID_STATUS");
    }

    [Fact]
    public async Task Draft_CanBeUpdatedReplacingSubProducts_AndDeleted_PTM_AC_01_12()
    {
        var (world, season) = await SeasonAsync();
        var sub = await Host.ProductAsync(world.SpeciesId, "SP-PHU2", "Cọng", "kg");
        var id = await CreateOrderAsync(OrderBody(season, world.Household1, subs: [new { agriProductId = sub, quantity = 2m, unitPrice = 1000m }]));
        var order = await OrderAsync(id);

        var update = await Api.PutAsync(
            $"purchase-orders/{id}",
            OrderBody(season, world.Household2, quantity: 10m, unitPrice: 1000m, debt: 500m, name: "Đã sửa", version: order.GetProperty("version").GetString()));
        update.Status.ShouldBe(HttpStatusCode.OK, update.Describe());

        var after = await OrderAsync(id);
        after.GetProperty("name").GetString().ShouldBe("Đã sửa");
        after.GetProperty("householdId").GetGuid().ShouldBe(world.Household2);
        after.GetProperty("totalAmount").GetDecimal().ShouldBe(10_000m);
        after.GetProperty("subProducts").GetArrayLength().ShouldBe(0);
        (await Host.CountRowsAsync("purchase_order_sub_product")).ShouldBe(0);

        var stale = await Api.PutAsync($"purchase-orders/{id}", new { seasonId = season, householdId = world.Household1, harvestRound = 1, name = "Cũ", quantity = 1m, unitPrice = 1m, debtAmount = 0m, expiryDate = "2099-12-31", version = order.GetProperty("version").GetString() });
        stale.Status.ShouldBe(HttpStatusCode.Conflict);

        (await Api.DeleteAsync($"purchase-orders/{id}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync($"purchase-orders/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task ListOrders_FiltersByKindStatusDatesAndText_AndCountsBothViews_PTM_AC_03_1_03_5()
    {
        var (world, season) = await SeasonAsync();
        var (plan, period) = await OpenPlanAsync(season);
        var planned = await CreateOrderAsync(OrderBody(season, world.Household1, plan, period, name: "Phiếu theo kế hoạch"));
        var other = await CreateOrderAsync(OrderBody(season, world.Household2, name: "Phiếu khác", purchaseDate: "2099-01-05"));
        (await CompleteOrderAsync(other)).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.GetAsync("purchase-orders?kind=PLANNED")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1);
        (await Api.GetAsync("purchase-orders?kind=OTHER")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1);
        (await Api.GetAsync($"purchase-orders?procurementPeriodId={period}")).Data.GetProperty("items")[0].GetProperty("id").GetGuid().ShouldBe(planned);
        (await Api.GetAsync("purchase-orders?status=COMPLETED")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1);

        var today = Today.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        (await Api.GetAsync($"purchase-orders?completedFrom={today}&completedTo={today}")).Data.GetProperty("items")[0].GetProperty("id").GetGuid().ShouldBe(other, "nháp không có ngày hoàn thành nên không hiện");
        (await Api.GetAsync("purchase-orders?purchaseTo=2099-01-31&purchaseFrom=2099-01-01")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1);
        (await Api.GetAsync("purchase-orders?searchText=nong%20ho%20b")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1, "tìm theo tên nông hộ");
        (await Api.GetAsync("purchase-orders?searchText=khong-khop")).Data.GetProperty("totalCount").GetInt32().ShouldBe(0);
        (await Api.GetAsync("purchase-orders?kind=SAI")).Status.ShouldBe(HttpStatusCode.BadRequest);
        (await Api.GetAsync("purchase-orders?completedFrom=2099-02-01&completedTo=2099-01-01")).FieldCodes("CompletedTo").ShouldContain("CORE.VALIDATION.DATE_RANGE_INVALID");

        var counts = (await Api.GetAsync("purchase-orders/counts")).Data;
        counts.GetProperty("planned").GetInt32().ShouldBe(1);
        counts.GetProperty("other").GetInt32().ShouldBe(1);
        (await Api.GetAsync("purchase-orders/counts?status=COMPLETED")).Data.GetProperty("planned").GetInt32().ShouldBe(0);

        var export = await Api.GetAsync("purchase-orders/export?format=csv&kind=OTHER");
        export.Status.ShouldBe(HttpStatusCode.OK, export.Describe());
        CatalogKit.CsvLines(export).Length.ShouldBe(2);
        (await Host.AuditCountAsync("nong-nghiep.purchase-order.export")).ShouldBe(1);
    }

    // ---- Phạm vi nông hộ: phiếu thu mua và kế hoạch -----------------------------------------------------------------------------------------------------

    [Fact]
    public async Task LinkedHousehold_SeesOnlyItsOwnCompletedOrders_AndCannotWrite_PTM_AC_04_1_04_5_KHO_BR_15()
    {
        var (world, season) = await SeasonAsync();
        var own = await CreateOrderAsync(OrderBody(season, world.Household1, name: "Của hộ A"));
        var ownDraft = await CreateOrderAsync(OrderBody(season, world.Household1, name: "Nháp của hộ A"));
        var theirs = await CreateOrderAsync(OrderBody(season, world.Household2, name: "Của hộ B"));
        (await CompleteOrderAsync(own)).Status.ShouldBe(HttpStatusCode.OK);
        (await CompleteOrderAsync(theirs)).Status.ShouldBe(HttpStatusCode.OK);

        var household = await LinkedAsync(world.Household1, OrderKey, "read", "create", "update", "delete", "complete");

        var list = (await household.GetAsync("purchase-orders")).Data;
        list.GetProperty("totalCount").GetInt32().ShouldBe(1, "chỉ phiếu Hoàn thành của hộ mình");
        list.GetProperty("items")[0].GetProperty("id").GetGuid().ShouldBe(own);

        var detail = await OrderAsync(own, household);
        detail.GetProperty("totalAmount").GetDecimal().ShouldBeGreaterThan(0m);
        detail.GetProperty("debtAmount").GetDecimal().ShouldBe(0m);

        (await household.GetAsync($"purchase-orders/{ownDraft}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await household.GetAsync($"purchase-orders/{theirs}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await household.GetAsync("purchase-orders/counts")).Data.GetProperty("other").GetInt32().ShouldBe(1);

        var create = await household.PostAsync("purchase-orders", OrderBody(season, world.Household1));
        create.Status.ShouldBe(HttpStatusCode.Forbidden, create.Describe());
        create.ErrorCode.ShouldBe("NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY");
        (await household.PostAsync($"purchase-orders/{ownDraft}/complete", new { version = "1" })).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await household.DeleteAsync($"purchase-orders/{ownDraft}")).Status.ShouldBe(HttpStatusCode.Forbidden);
    }

    [Fact]
    public async Task LinkedHousehold_ReadsItsGroupPlansWithPricesButNeverWrites_KHTM_AC_01_14_01_15()
    {
        var (world, season) = await SeasonAsync("1");
        var (plan, _) = await OpenPlanAsync(season);

        // Kế hoạch của nhóm khác — hộ A không thấy.
        var otherWorld = await Host.WorldAsync(Api, "8");
        var otherSeason = await Api.RunningPastSeasonAsync(otherWorld, "Mùa vụ nhóm tám", mainProductId: otherWorld.ProductId);
        var otherPlan = await CreatePlanAsync(otherSeason);

        var household = await LinkedAsync(world.Household1, PlanKey, "read", "create", "update", "delete", "confirm", "export");

        var list = (await household.GetAsync("procurement-plans")).Data;
        list.GetProperty("totalCount").GetInt32().ShouldBe(1);
        list.GetProperty("items")[0].GetProperty("id").GetGuid().ShouldBe(plan);

        var detail = await PlanAsync(plan, household);
        detail.GetProperty("periods")[0].GetProperty("unitPrice").GetDecimal().ShouldBe(9000m, "nông hộ thấy đơn giá kế hoạch");
        (await household.GetAsync($"procurement-plans/{otherPlan}")).Status.ShouldBe(HttpStatusCode.NotFound);

        foreach (var reply in new[]
                 {
                     await household.PostAsync("procurement-plans", PlanBody(season, [Period()])),
                     await household.PutAsync($"procurement-plans/{plan}", PlanBody(season, [Period()], version: "1")),
                     await household.PutAsync($"procurement-plans/{plan}/note", new { note = "x", version = "1" }),
                     await household.PostAsync($"procurement-plans/{plan}/confirm", new { version = "1" }),
                     await household.PostAsync($"procurement-plans/{plan}/complete", new { version = "1" }),
                     await household.DeleteAsync($"procurement-plans/{plan}"),
                 })
        {
            reply.Status.ShouldBe(HttpStatusCode.Forbidden, reply.Describe());
            reply.ErrorCode.ShouldBe("NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY");
        }
    }

    // ---- Yêu cầu bán hàng -----------------------------------------------------------------------------------------------------------------------------

    private static object SaleBody(Guid season, Guid plot, Guid? household = null, object? quantity = null, string? date = "2099-05-20", string? note = "Sắp thu")
        => new { seasonId = season, householdId = household, plotId = plot, quantity = quantity ?? 200m, expectedHarvestDate = date, note };

    [Fact]
    public async Task Household_SubmitsSaleRequest_ForItself_AndSeesOnlyItsOwn_YCBH_AC_01_1_01_4_01_9_01_10()
    {
        var (world, season) = await SeasonAsync();
        var household = await LinkedAsync(world.Household1, SaleKey, "read", "create");
        var other = await LinkedAsync(world.Household2, SaleKey, "read", "create");

        var created = await household.PostAsync("sale-requests", SaleBody(season, world.Plot1));
        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        var theirs = (await other.PostAsync("sale-requests", SaleBody(season, world.Plot2))).CreatedId;

        var request = (await household.GetAsync($"sale-requests/{created.CreatedId}")).Data;
        request.GetProperty("status").GetString().ShouldBe("PENDING");
        request.GetProperty("householdId").GetGuid().ShouldBe(world.Household1, "ô nông hộ tự điền hộ của tài khoản");
        request.GetProperty("submittedDate").GetString().ShouldBe(Today.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture));
        request.GetProperty("code").GetString()!.ShouldMatch(@"^YCBH-\d{4}-\d{4}$");
        request.GetProperty("agriProductId").GetGuid().ShouldBe(world.ProductId);
        request.GetProperty("productionGroupId").GetGuid().ShouldBe(world.GroupId);
        request.GetProperty("name").GetString()!.ShouldContain("NH-1A");
        request.GetProperty("plotName").GetString().ShouldBe("Vườn A");

        var list = (await household.GetAsync("sale-requests")).Data;
        list.GetProperty("totalCount").GetInt32().ShouldBe(1);
        (await household.GetAsync($"sale-requests/{theirs}")).Status.ShouldBe(HttpStatusCode.NotFound);

        (await household.PostAsync("sale-requests", SaleBody(season, world.Plot1))).Status.ShouldBe(HttpStatusCode.Created, "không chặn trùng (mùa vụ, vườn) — YCBH-AC-01.8");

        var staffList = (await Api.GetAsync("sale-requests")).Data;
        staffList.GetProperty("totalCount").GetInt32().ShouldBe(3, "nhân viên thấy phiếu của mọi hộ (YCBH-AC-02.5)");
    }

    [Fact]
    public async Task SaleRequest_ValidatesOwnershipPlotQuantityAndStaffMustPickAHousehold_YCBH_AC_01_5_01_6_01_7_01_12()
    {
        var (world, season) = await SeasonAsync();
        var household = await LinkedAsync(world.Household1, SaleKey, "read", "create");

        var otherHouseholdPlot = await household.PostAsync("sale-requests", SaleBody(season, world.Plot2));
        otherHouseholdPlot.Status.ShouldBe(HttpStatusCode.BadRequest, otherHouseholdPlot.Describe());
        otherHouseholdPlot.FieldCodes("PlotId").ShouldContain("NONGNGHIEP.SALE_REQUEST.PLOT_NOT_IN_SEASON");

        var asOther = await household.PostAsync("sale-requests", SaleBody(season, world.Plot2, household: world.Household2));
        asOther.Status.ShouldBe(HttpStatusCode.BadRequest);
        asOther.FieldCodes("HouseholdId").ShouldContain("NONGNGHIEP.SALE_REQUEST.HOUSEHOLD_NOT_FOUND", "tạo cho hộ khác là như hộ không tồn tại (ADR-0179 quyết định 5.1)");

        foreach (var quantity in new decimal[] { 0m, -3m })
            (await household.PostAsync("sale-requests", SaleBody(season, world.Plot1, quantity: quantity))).FieldCodes("Quantity").ShouldContain("CORE.VALIDATION.FORMAT");

        (await household.PostAsync("sale-requests", new { seasonId = season, quantity = 5m })).FieldCodes("PlotId").ShouldContain("CORE.VALIDATION.REQUIRED");
        (await household.PostAsync("sale-requests", new { plotId = world.Plot1, quantity = 5m })).FieldCodes("SeasonId").ShouldContain("CORE.VALIDATION.REQUIRED");

        var noHousehold = await Api.PostAsync("sale-requests", SaleBody(season, world.Plot1));
        noHousehold.FieldCodes("HouseholdId").ShouldContain("CORE.VALIDATION.REQUIRED", "nhân viên phải chọn nông hộ");
        (await Api.PostAsync("sale-requests", SaleBody(season, world.Plot1, household: world.Household1))).Status.ShouldBe(HttpStatusCode.Created);
        (await Api.PostAsync("sale-requests", SaleBody(season, world.Plot2, household: world.Household1))).FieldCodes("PlotId").ShouldContain("NONGNGHIEP.SALE_REQUEST.PLOT_NOT_IN_SEASON");

        await Api.CancelSeasonAsync(season);
        var cancelled = await household.PostAsync("sale-requests", SaleBody(season, world.Plot1));
        cancelled.FieldCodes("SeasonId").ShouldContain("NONGNGHIEP.SALE_REQUEST.SEASON_INVALID_STATUS");
    }

    [Fact]
    public async Task ConfirmAndReject_ChangeStatusOnce_RejectNeedsAReason_HouseholdCannotHandle_YCBH_AC_03()
    {
        var (world, season) = await SeasonAsync();
        var household = await LinkedAsync(world.Household1, SaleKey, "read", "create", "confirm");
        var first = (await household.PostAsync("sale-requests", SaleBody(season, world.Plot1))).CreatedId;
        var second = (await household.PostAsync("sale-requests", SaleBody(season, world.Plot1))).CreatedId;
        var version = async (Guid id) => (await Api.GetAsync($"sale-requests/{id}")).Data.GetProperty("version").GetString();

        var denied = await household.PostAsync($"sale-requests/{first}/confirm", new { version = await version(first) });
        denied.Status.ShouldBe(HttpStatusCode.Forbidden, "Nông hộ không xác nhận, kể cả khi vai trò có khoá confirm");
        denied.ErrorCode.ShouldBe("NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY");

        (await Api.PostAsync($"sale-requests/{first}/confirm", new { version = await version(first) })).Status.ShouldBe(HttpStatusCode.OK);
        var confirmed = (await Api.GetAsync($"sale-requests/{first}")).Data;
        confirmed.GetProperty("status").GetString().ShouldBe("CONFIRMED");
        confirmed.GetProperty("handledBy").GetString().ShouldNotBeNullOrEmpty();
        (await Host.CountRowsAsync("purchase_order")).ShouldBe(0, "xác nhận không tự tạo phiếu thu mua (YCBH-BR-03)");

        var again = await Api.PostAsync($"sale-requests/{first}/reject", new { reason = "Đổi ý", version = await version(first) });
        again.Status.ShouldBe(HttpStatusCode.UnprocessableEntity);
        again.ErrorCode.ShouldBe("NONGNGHIEP.SALE_REQUEST.ALREADY_HANDLED");

        var noReason = await Api.PostAsync($"sale-requests/{second}/reject", new { reason = "  ", version = await version(second) });
        noReason.Status.ShouldBe(HttpStatusCode.BadRequest);
        noReason.FieldCodes("Reason").ShouldContain("NONGNGHIEP.SALE_REQUEST.REASON_REQUIRED");

        (await Api.PostAsync($"sale-requests/{second}/reject", new { reason = "Chưa đến vụ thu", version = await version(second) })).Status.ShouldBe(HttpStatusCode.OK);
        var seenByHousehold = (await household.GetAsync($"sale-requests/{second}")).Data;
        seenByHousehold.GetProperty("status").GetString().ShouldBe("REJECTED");
        seenByHousehold.GetProperty("rejectReason").GetString().ShouldBe("Chưa đến vụ thu", "nông hộ thấy lý do");

        var late = await Api.PostAsync($"sale-requests/{second}/confirm", new { version = await version(second) });
        late.Status.ShouldBe(HttpStatusCode.UnprocessableEntity);
        late.ErrorCode.ShouldBe("NONGNGHIEP.SALE_REQUEST.ALREADY_HANDLED");
    }

    [Fact]
    public async Task ListSaleRequests_FiltersByStatusDateAndPlotName_YCBH_AC_02_1_02_4()
    {
        var (world, season) = await SeasonAsync();
        var a = (await Api.PostAsync("sale-requests", SaleBody(season, world.Plot1, world.Household1))).CreatedId;
        await Api.PostAsync("sale-requests", SaleBody(season, world.Plot2, world.Household2));
        var version = (await Api.GetAsync($"sale-requests/{a}")).Data.GetProperty("version").GetString();
        (await Api.PostAsync($"sale-requests/{a}/confirm", new { version })).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.GetAsync("sale-requests?status=PENDING")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1);
        (await Api.GetAsync("sale-requests?status=CONFIRMED")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1);
        (await Api.GetAsync("sale-requests?searchText=vuon%20b")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1, "tìm theo tên vườn");
        var today = Today.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        (await Api.GetAsync($"sale-requests?submittedFrom={today}&submittedTo={today}")).Data.GetProperty("totalCount").GetInt32().ShouldBe(2);
        (await Api.GetAsync("sale-requests?submittedFrom=2099-01-01&submittedTo=2099-12-31")).Data.GetProperty("totalCount").GetInt32().ShouldBe(0);
        (await Api.GetAsync("sale-requests?searchText=khong-khop")).Data.GetProperty("totalCount").GetInt32().ShouldBe(0);
        (await Api.GetAsync("sale-requests?status=SAI")).Status.ShouldBe(HttpStatusCode.BadRequest);
        (await Api.GetAsync("sale-requests?submittedFrom=2099-02-01&submittedTo=2099-01-01")).FieldCodes("SubmittedTo").ShouldContain("CORE.VALIDATION.DATE_RANGE_INVALID");
    }

    // ---- Thu hoạch: chỉ xem -----------------------------------------------------------------------------------------------------------------------------

    private async Task<Guid> ForecastPeriodAsync(Guid season, string from, string to, params (Guid Household, decimal Quantity)[] entries)
    {
        var created = await Api.PostAsync("yield-forecasts", new { seasonId = season, periodType = "MONTH", startDate = from, endDate = to });
        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        foreach (var (household, quantity) in entries)
            (await Api.PutAsync($"yield-forecasts/{created.CreatedId}/entries/{household}", new { quantity })).Status.ShouldBe(HttpStatusCode.OK);

        return created.CreatedId;
    }

    [Fact]
    public async Task Harvests_AreAReadOnlyView_WithTwoModes_SummedFromForecastsAndCompletedOrders_TH_AC_01_TH_AC_02()
    {
        var (world, season) = await SeasonAsync();
        var round1 = await ForecastPeriodAsync(season, "2099-04-01", "2099-04-30", (world.Household1, 1000m), (world.Household2, 500m));
        await ForecastPeriodAsync(season, "2099-05-01", "2099-05-31", (world.Household1, 300m));
        var order = await CreateOrderAsync(OrderBody(season, world.Household1, quantity: 700m, round: 1));
        (await CompleteOrderAsync(order)).Status.ShouldBe(HttpStatusCode.OK);
        await CreateOrderAsync(OrderBody(season, world.Household1, quantity: 99m, round: 1)); // nháp — không tính

        var planned = (await Api.GetAsync("harvests?mode=PLANNED&sortBy=startDate")).Data;
        planned.GetProperty("totalCount").GetInt32().ShouldBe(2);
        var first = planned.GetProperty("items")[0];
        first.GetProperty("id").GetGuid().ShouldBe(round1);
        first.GetProperty("roundNo").GetInt32().ShouldBe(1);
        first.GetProperty("householdCount").GetInt32().ShouldBe(2);
        first.GetProperty("roundCount").GetInt32().ShouldBe(2);
        first.GetProperty("forecastQuantity").GetDecimal().ShouldBe(1500m);
        first.GetProperty("purchasedQuantity").GetDecimal().ShouldBe(700m, "chỉ phiếu Hoàn thành của đúng lần thu hoạch");
        first.GetProperty("status").GetString().ShouldBe("UPCOMING");
        first.GetProperty("unit").GetString().ShouldBe("kg");
        planned.GetProperty("items")[1].GetProperty("purchasedQuantity").GetDecimal().ShouldBe(0m);

        var other = (await Api.GetAsync("harvests?mode=OTHER")).Data;
        other.GetProperty("totalCount").GetInt32().ShouldBe(1);
        var row = other.GetProperty("items")[0];
        row.GetProperty("id").GetGuid().ShouldBe(season);
        row.GetProperty("roundNo").ValueKind.ShouldBe(JsonValueKind.Null);
        row.GetProperty("roundCount").GetInt32().ShouldBe(2);
        row.GetProperty("householdCount").GetInt32().ShouldBe(2);
        row.GetProperty("forecastQuantity").GetDecimal().ShouldBe(1800m);
        row.GetProperty("purchasedQuantity").GetDecimal().ShouldBe(700m);

        (await Api.GetAsync("harvests?mode=PLANNED&status=RUNNING")).Data.GetProperty("totalCount").GetInt32().ShouldBe(0);
        (await Api.GetAsync("harvests?mode=PLANNED&from=2099-05-15&to=2099-12-31")).Data.GetProperty("totalCount").GetInt32().ShouldBe(1, "khoảng ngày giao khoảng lọc");
        (await Api.GetAsync("harvests?mode=PLANNED&searchText=mua%20vu%201")).Data.GetProperty("totalCount").GetInt32().ShouldBe(2);
        (await Api.GetAsync("harvests?mode=SAI")).Status.ShouldBe(HttpStatusCode.BadRequest);
        (await Api.GetAsync("harvests?mode=OTHER&from=2099-02-01&to=2099-01-01")).FieldCodes("To").ShouldContain("CORE.VALIDATION.DATE_RANGE_INVALID");

        foreach (var write in new[] { await Api.PostAsync("harvests", new { }), await Api.PutAsync($"harvests/{season}", new { }), await Api.DeleteAsync($"harvests/{season}") })
            write.Status.ShouldBeOneOf(HttpStatusCode.NotFound, HttpStatusCode.MethodNotAllowed);
    }

    [Fact]
    public async Task Harvests_ForALinkedHousehold_SumOnlyItsOwnLines_TH_BR_05()
    {
        var (world, season) = await SeasonAsync();
        await ForecastPeriodAsync(season, "2099-04-01", "2099-04-30", (world.Household1, 1000m), (world.Household2, 500m));
        var theirs = await CreateOrderAsync(OrderBody(season, world.Household2, quantity: 50m, round: 1));
        (await CompleteOrderAsync(theirs)).Status.ShouldBe(HttpStatusCode.OK);

        var household = await Host.LoginWithPermissionsAndIdAsync("nong.ho", CatalogKit.Key("harvests", "read"));
        await Host.LinkHouseholdAsync(world.Household1, household.UserId);

        var row = (await household.Api.GetAsync("harvests?mode=PLANNED")).Data.GetProperty("items")[0];
        row.GetProperty("forecastQuantity").GetDecimal().ShouldBe(1000m);
        row.GetProperty("householdCount").GetInt32().ShouldBe(1);
        row.GetProperty("purchasedQuantity").GetDecimal().ShouldBe(0m, "phiếu của hộ khác không cộng vào số của hộ mình");
    }

    private static (decimal Quantity, int Count) HouseholdRow(JsonElement detail, Guid household)
    {
        var row = detail.GetProperty("households").EnumerateArray().Single(h => h.GetProperty("householdId").GetGuid() == household);
        return (row.GetProperty("purchasedQuantity").GetDecimal(), row.GetProperty("orderCount").GetInt32());
    }

    [Fact]
    public async Task HarvestDetail_GroupsCompletedOrdersByHousehold_PerRoundAndPerSeason_TH_BR_05()
    {
        var (world, season) = await SeasonAsync();
        var round1 = await ForecastPeriodAsync(season, "2099-04-01", "2099-04-30", (world.Household1, 1000m), (world.Household2, 500m));
        var round2 = await ForecastPeriodAsync(season, "2099-05-01", "2099-05-31", (world.Household1, 300m));
        foreach (var (household, quantity, round) in new[] { (world.Household1, 700m, 1), (world.Household1, 50m, 1), (world.Household2, 30m, 1), (world.Household1, 10m, 2) })
            (await CompleteOrderAsync(await CreateOrderAsync(OrderBody(season, household, quantity: quantity, round: round)))).Status.ShouldBe(HttpStatusCode.OK);

        await CreateOrderAsync(OrderBody(season, world.Household1, quantity: 99m, round: 1)); // nháp — không tính

        var first = await Api.GetAsync($"harvests/{round1}?mode=PLANNED");
        first.Status.ShouldBe(HttpStatusCode.OK, first.Describe());
        var one = first.Data;
        one.GetProperty("roundNo").GetInt32().ShouldBe(1);
        one.GetProperty("seasonId").GetGuid().ShouldBe(season);
        one.GetProperty("forecastQuantity").GetDecimal().ShouldBe(1500m);
        one.GetProperty("purchasedQuantity").GetDecimal().ShouldBe(780m, "phần đầu giữ số của dòng danh sách");
        one.GetProperty("unit").GetString().ShouldBe("kg");
        one.GetProperty("households").GetArrayLength().ShouldBe(2);
        HouseholdRow(one, world.Household1).ShouldBe((750m, 2));
        HouseholdRow(one, world.Household2).ShouldBe((30m, 1));
        one.GetProperty("households").EnumerateArray().Sum(h => h.GetProperty("purchasedQuantity").GetDecimal()).ShouldBe(one.GetProperty("purchasedQuantity").GetDecimal());
        one.GetProperty("households")[0].GetProperty("householdName").GetString().ShouldNotBeNullOrEmpty();

        var listRow = (await Api.GetAsync("harvests?mode=PLANNED&sortBy=startDate")).Data.GetProperty("items")[0];
        listRow.GetProperty("purchasedQuantity").GetDecimal().ShouldBe(one.GetProperty("purchasedQuantity").GetDecimal());

        var second = (await Api.GetAsync($"harvests/{round2}")).Data;
        second.GetProperty("roundNo").GetInt32().ShouldBe(2, "mode mặc định là PLANNED");
        second.GetProperty("households").GetArrayLength().ShouldBe(1);
        HouseholdRow(second, world.Household1).ShouldBe((10m, 1));

        var other = (await Api.GetAsync($"harvests/{season}?mode=OTHER")).Data;
        other.GetProperty("roundNo").ValueKind.ShouldBe(JsonValueKind.Null);
        other.GetProperty("purchasedQuantity").GetDecimal().ShouldBe(790m);
        HouseholdRow(other, world.Household1).ShouldBe((760m, 3));
        HouseholdRow(other, world.Household2).ShouldBe((30m, 1));

        (await Api.GetAsync($"harvests/{round1}?mode=OTHER")).Status.ShouldBe(HttpStatusCode.NotFound, "id kỳ dự báo không là id mùa vụ");
        (await Api.GetAsync($"harvests/{season}?mode=PLANNED")).Status.ShouldBe(HttpStatusCode.NotFound, "id mùa vụ không là id kỳ dự báo");
        var missing = await Api.GetAsync($"harvests/{Guid.NewGuid()}");
        missing.Status.ShouldBe(HttpStatusCode.NotFound);
        missing.ErrorCode.ShouldBe("NONGNGHIEP.HARVEST.NOT_FOUND");
        var bad = await Api.GetAsync($"harvests/{round1}?mode=SAI");
        bad.Status.ShouldBe(HttpStatusCode.BadRequest);
        bad.FieldCodes("Mode").ShouldContain("CORE.VALIDATION.FORMAT");

        // Chưa có phiếu hoàn thành nào: bảng rỗng, không phải lỗi.
        var (_, emptySeason) = await SeasonAsync("2");
        var emptyRound = await ForecastPeriodAsync(emptySeason, "2099-04-01", "2099-04-30");
        (await Api.GetAsync($"harvests/{emptyRound}")).Data.GetProperty("households").GetArrayLength().ShouldBe(0);
    }

    [Fact]
    public async Task HarvestDetail_ForALinkedHousehold_ShowsOnlyItsOwnRow_AndHidesSeasonsOutsideItsGroup_TH_BR_05()
    {
        var (world, season) = await SeasonAsync();
        var round1 = await ForecastPeriodAsync(season, "2099-04-01", "2099-04-30", (world.Household1, 1000m), (world.Household2, 500m));
        foreach (var (owner, quantity) in new[] { (world.Household1, 700m), (world.Household2, 30m) })
            (await CompleteOrderAsync(await CreateOrderAsync(OrderBody(season, owner, quantity: quantity, round: 1)))).Status.ShouldBe(HttpStatusCode.OK);

        var otherWorld = await Host.WorldAsync(Api, "8");
        var otherSeason = await Api.RunningPastSeasonAsync(otherWorld, "Mùa vụ nhóm tám", mainProductId: otherWorld.ProductId);
        var otherRound = await ForecastPeriodAsync(otherSeason, "2099-04-01", "2099-04-30", (otherWorld.Household1, 100m));

        var household = await Host.LoginWithPermissionsAndIdAsync("nong.ho", CatalogKit.Key("harvests", "read"));
        await Host.LinkHouseholdAsync(world.Household1, household.UserId);

        var detail = (await household.Api.GetAsync($"harvests/{round1}")).Data;
        detail.GetProperty("households").GetArrayLength().ShouldBe(1);
        HouseholdRow(detail, world.Household1).ShouldBe((700m, 1));
        detail.GetProperty("purchasedQuantity").GetDecimal().ShouldBe(700m, "số của hộ mình, như danh sách");
        detail.GetProperty("householdCount").GetInt32().ShouldBe(1);
        (await household.Api.GetAsync($"harvests/{season}?mode=OTHER")).Data.GetProperty("households").GetArrayLength().ShouldBe(1);

        (await household.Api.GetAsync($"harvests/{otherRound}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await household.Api.GetAsync($"harvests/{otherSeason}?mode=OTHER")).Status.ShouldBe(HttpStatusCode.NotFound);

        var nothing = await Host.LoginWithPermissionsAsync("khong.quyen");
        (await nothing.GetAsync($"harvests/{round1}")).Status.ShouldBe(HttpStatusCode.Forbidden);
    }

    // ---- Lọc nhiều trạng thái: lặp tham số hoặc nối dấu phẩy ----------------------------------------------------------------------------------------

    private static async Task<int> TotalAsync(NongNghiepApi api, string url)
    {
        var reply = await api.GetAsync(url);
        reply.Status.ShouldBe(HttpStatusCode.OK, $"{url}: {reply.Describe()}");
        return reply.Data.GetProperty("totalCount").GetInt32();
    }

    [Fact]
    public async Task StatusFilter_AcceptsRepeatedAndCommaJoinedValues_OnPlansOrdersSaleRequestsAndHarvests()
    {
        var (world, season) = await SeasonAsync("1");
        var (_, seasonB) = await SeasonAsync("2");
        await OpenPlanAsync(season);
        await CreatePlanAsync(seasonB);
        await ForecastPeriodAsync(season, "2099-04-01", "2099-04-30", (world.Household1, 10m));
        await CreateOrderAsync(OrderBody(season, world.Household1, name: "Phiếu nháp"));
        var done = await CreateOrderAsync(OrderBody(season, world.Household2, name: "Phiếu xong"));
        (await CompleteOrderAsync(done)).Status.ShouldBe(HttpStatusCode.OK);
        var confirmed = (await Api.PostAsync("sale-requests", SaleBody(season, world.Plot1, world.Household1))).CreatedId;
        await Api.PostAsync("sale-requests", SaleBody(season, world.Plot2, world.Household2));
        var version = (await Api.GetAsync($"sale-requests/{confirmed}")).Data.GetProperty("version").GetString();
        (await Api.PostAsync($"sale-requests/{confirmed}/confirm", new { version })).Status.ShouldBe(HttpStatusCode.OK);

        // Kế hoạch thu mua (danh sách + xuất tệp).
        (await TotalAsync(Api, "procurement-plans?status=CREATED,IN_PROGRESS")).ShouldBe(2);
        (await TotalAsync(Api, "procurement-plans?status=CREATED&status=IN_PROGRESS")).ShouldBe(2);
        (await TotalAsync(Api, "procurement-plans?status=created%2C%20in_progress&status=IN_PROGRESS")).ShouldBe(2, "bỏ khoảng trắng, không phân biệt hoa thường, bỏ trùng");
        (await TotalAsync(Api, "procurement-plans?status=IN_PROGRESS")).ShouldBe(1);
        (await TotalAsync(Api, "procurement-plans?status=COMPLETED,IN_PROGRESS")).ShouldBe(1);
        (await TotalAsync(Api, "procurement-plans?status=")).ShouldBe(2, "rỗng là không lọc");
        var badPlan = await Api.GetAsync("procurement-plans?status=CREATED,SAI");
        badPlan.Status.ShouldBe(HttpStatusCode.BadRequest);
        badPlan.FieldCodes("Status").ShouldContain("CORE.VALIDATION.FORMAT");
        CatalogKit.CsvLines(await Api.GetAsync("procurement-plans/export?format=csv&status=CREATED,IN_PROGRESS")).Length.ShouldBe(3);
        CatalogKit.CsvLines(await Api.GetAsync("procurement-plans/export?format=csv&status=CREATED&status=IN_PROGRESS")).Length.ShouldBe(3);
        CatalogKit.CsvLines(await Api.GetAsync("procurement-plans/export?format=csv&status=CREATED")).Length.ShouldBe(2);
        (await Api.GetAsync("procurement-plans/export?format=csv&status=CREATED,SAI")).Status.ShouldBe(HttpStatusCode.BadRequest);

        // Phiếu thu mua (danh sách, số đếm, xuất tệp).
        (await TotalAsync(Api, "purchase-orders?status=DRAFT,COMPLETED")).ShouldBe(2);
        (await TotalAsync(Api, "purchase-orders?status=DRAFT&status=COMPLETED")).ShouldBe(2);
        (await TotalAsync(Api, "purchase-orders?status=DRAFT")).ShouldBe(1);
        var counts = (await Api.GetAsync("purchase-orders/counts?status=DRAFT,COMPLETED")).Data;
        (counts.GetProperty("planned").GetInt32() + counts.GetProperty("other").GetInt32()).ShouldBe(2);
        (await Api.GetAsync("purchase-orders/counts?status=DRAFT,SAI")).Status.ShouldBe(HttpStatusCode.BadRequest);
        (await Api.GetAsync("purchase-orders?status=DRAFT,SAI")).FieldCodes("Status").ShouldContain("CORE.VALIDATION.FORMAT");
        CatalogKit.CsvLines(await Api.GetAsync("purchase-orders/export?format=csv&status=DRAFT,COMPLETED")).Length.ShouldBe(3);
        CatalogKit.CsvLines(await Api.GetAsync("purchase-orders/export?format=csv&status=DRAFT")).Length.ShouldBe(2);
        (await Api.GetAsync("purchase-orders/export?format=csv&status=SAI,DRAFT")).Status.ShouldBe(HttpStatusCode.BadRequest);

        // Yêu cầu bán hàng (chỉ danh sách — chưa có xuất tệp).
        (await TotalAsync(Api, "sale-requests?status=PENDING,CONFIRMED")).ShouldBe(2);
        (await TotalAsync(Api, "sale-requests?status=PENDING&status=CONFIRMED")).ShouldBe(2);
        (await TotalAsync(Api, "sale-requests?status=REJECTED,CONFIRMED")).ShouldBe(1);
        (await TotalAsync(Api, "sale-requests?status=REJECTED")).ShouldBe(0);
        (await Api.GetAsync("sale-requests?status=PENDING,SAI")).FieldCodes("Status").ShouldContain("CORE.VALIDATION.FORMAT");

        // Thu hoạch (chỉ danh sách).
        (await TotalAsync(Api, "harvests?mode=PLANNED&status=UPCOMING,RUNNING")).ShouldBe(1);
        (await TotalAsync(Api, "harvests?mode=PLANNED&status=UPCOMING&status=RUNNING")).ShouldBe(1);
        (await TotalAsync(Api, "harvests?mode=PLANNED&status=RUNNING,COMPLETED")).ShouldBe(0);
        (await Api.GetAsync("harvests?mode=PLANNED&status=UPCOMING,SAI")).FieldCodes("Status").ShouldContain("CORE.VALIDATION.FORMAT");
    }

    [Fact]
    public async Task DocumentCodes_ComeFromTheModuleCounter_OneCounterPerKind_FourDigitsPerYear()
    {
        var (world, season) = await SeasonAsync();
        var year = Today.Year.ToString(CultureInfo.InvariantCulture);

        var firstOrder = await CreateOrderAsync(OrderBody(season, world.Household1));
        var secondOrder = await CreateOrderAsync(OrderBody(season, world.Household2));
        var firstSale = (await Api.PostAsync("sale-requests", SaleBody(season, world.Plot1, world.Household1))).CreatedId;
        var secondCode = (await OrderAsync(secondOrder)).GetProperty("code").GetString();
        (await Api.DeleteAsync($"purchase-orders/{secondOrder}")).Status.ShouldBe(HttpStatusCode.OK);
        var thirdOrder = await CreateOrderAsync(OrderBody(season, world.Household1));
        var secondSale = (await Api.PostAsync("sale-requests", SaleBody(season, world.Plot2, world.Household2))).CreatedId;

        (await OrderAsync(firstOrder)).GetProperty("code").GetString().ShouldBe($"PTM-{year}-0001");
        secondCode.ShouldBe($"PTM-{year}-0002");
        (await OrderAsync(thirdOrder)).GetProperty("code").GetString().ShouldBe($"PTM-{year}-0003", "phiếu nháp đã xoá không trả lại số");
        (await Api.GetAsync($"sale-requests/{firstSale}")).Data.GetProperty("code").GetString().ShouldBe($"YCBH-{year}-0001", "mỗi loại một bộ đếm");
        (await Api.GetAsync($"sale-requests/{secondSale}")).Data.GetProperty("code").GetString().ShouldBe($"YCBH-{year}-0002");
    }

    // ---- Quyền từng khoá ----------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task EveryEndpoint_NeedsItsOwnPermissionKey()
    {
        var (world, season) = await SeasonAsync();
        var plan = await CreatePlanAsync(season);
        var order = await CreateOrderAsync(OrderBody(season, world.Household1));
        var sale = (await Api.PostAsync("sale-requests", SaleBody(season, world.Plot1, world.Household1))).CreatedId;
        var anyVersion = new { version = "1" };

        // (khoá cần có, lệnh). Người dùng thử CHỈ có đúng một khoá `read` còn lại đều thiếu → 403; người có đúng khoá thì không bị 403.
        var calls = new (string Key, Func<NongNghiepApi, Task<ApiReply>> Call)[]
        {
            (PlanKey("read"), api => api.GetAsync("procurement-plans")),
            (PlanKey("read"), api => api.GetAsync($"procurement-plans/{plan}")),
            (PlanKey("create"), api => api.PostAsync("procurement-plans", PlanBody(season, [Period()]))),
            (PlanKey("update"), api => api.PutAsync($"procurement-plans/{plan}", PlanBody(season, [Period()], version: "1"))),
            (PlanKey("update"), api => api.PutAsync($"procurement-plans/{plan}/note", new { note = "x", version = "1" })),
            (PlanKey("delete"), api => api.DeleteAsync($"procurement-plans/{plan}")),
            (PlanKey("confirm"), api => api.PostAsync($"procurement-plans/{plan}/confirm", anyVersion)),
            (PlanKey("confirm"), api => api.PostAsync($"procurement-plans/{plan}/complete", anyVersion)),
            (PlanKey("export"), api => api.GetAsync("procurement-plans/export")),
            (CatalogKit.Key("harvests", "read"), api => api.GetAsync("harvests")),
            (CatalogKit.Key("harvests", "read"), api => api.GetAsync($"harvests/{season}?mode=OTHER")),
            (OrderKey("read"), api => api.GetAsync("purchase-orders")),
            (OrderKey("read"), api => api.GetAsync("purchase-orders/counts")),
            (OrderKey("read"), api => api.GetAsync($"purchase-orders/{order}")),
            (OrderKey("create"), api => api.PostAsync("purchase-orders", OrderBody(season, world.Household1))),
            (OrderKey("update"), api => api.PutAsync($"purchase-orders/{order}", OrderBody(season, world.Household1))),
            (OrderKey("delete"), api => api.DeleteAsync($"purchase-orders/{order}")),
            (OrderKey("complete"), api => api.PostAsync($"purchase-orders/{order}/complete", anyVersion)),
            (OrderKey("export"), api => api.GetAsync("purchase-orders/export")),
            (SaleKey("read"), api => api.GetAsync("sale-requests")),
            (SaleKey("read"), api => api.GetAsync($"sale-requests/{sale}")),
            (SaleKey("create"), api => api.PostAsync("sale-requests", SaleBody(season, world.Plot1, world.Household1))),
            (SaleKey("confirm"), api => api.PostAsync($"sale-requests/{sale}/confirm", anyVersion)),
            (SaleKey("confirm"), api => api.PostAsync($"sale-requests/{sale}/reject", new { reason = "x", version = "1" })),
        };

        var allKeys = calls.Select(c => c.Key).Distinct().ToList();
        var nothing = await Host.LoginWithPermissionsAsync("khong.quyen");
        foreach (var (key, call) in calls)
            (await call(nothing)).Status.ShouldBe(HttpStatusCode.Forbidden, $"không quyền nào mà vào được {key}");

        foreach (var key in allKeys)
        {
            var others = await Host.LoginWithPermissionsAsync("thieu.khoa", [.. allKeys.Where(k => k != key)]);
            foreach (var (_, call) in calls.Where(c => c.Key == key))
                (await call(others)).Status.ShouldBe(HttpStatusCode.Forbidden, $"thiếu đúng khoá {key} thì phải 403");
        }

        // Người có ĐÚNG một khoá thì lệnh tương ứng không còn bị 403 (có thể 4xx khác vì dữ liệu thử).
        foreach (var group in calls.GroupBy(c => c.Key))
        {
            var only = await Host.LoginWithPermissionsAsync("chi.mot.khoa", group.Key);
            foreach (var (_, call) in group)
                (await call(only)).Status.ShouldNotBe(HttpStatusCode.Forbidden, $"có khoá {group.Key} thì không được 403 ở lệnh của nó");
        }
    }

    [Fact]
    public void Catalog_DeclaresTheFourPhase4Resources_WithTheKeysOfTheSpecs()
    {
        var keys = AllPermissionCodes.Where(code => code.StartsWith("nong-nghiep.procurement-plans.", StringComparison.Ordinal)
                                                    || code.StartsWith("nong-nghiep.harvests.", StringComparison.Ordinal)
                                                    || code.StartsWith("nong-nghiep.purchase-orders.", StringComparison.Ordinal)
                                                    || code.StartsWith("nong-nghiep.sale-requests.", StringComparison.Ordinal)).Order().ToList();

        keys.ShouldBe(
        [
            "nong-nghiep.harvests.read",
            "nong-nghiep.procurement-plans.confirm", "nong-nghiep.procurement-plans.create", "nong-nghiep.procurement-plans.delete", "nong-nghiep.procurement-plans.export",
            "nong-nghiep.procurement-plans.read", "nong-nghiep.procurement-plans.update",
            "nong-nghiep.purchase-orders.complete", "nong-nghiep.purchase-orders.create", "nong-nghiep.purchase-orders.delete", "nong-nghiep.purchase-orders.export",
            "nong-nghiep.purchase-orders.read", "nong-nghiep.purchase-orders.update",
            "nong-nghiep.sale-requests.confirm", "nong-nghiep.sale-requests.create", "nong-nghiep.sale-requests.read",
        ]);
    }
}
