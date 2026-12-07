using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.CatalogKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.OrganizationKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.ProcessKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.SeasonKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Khởi chạy, xem trước, hoàn thành, huỷ mùa vụ; seam "nơi dùng" của quy trình và quy định; Kế hoạch sản xuất và Kế hoạch chi phí do Khởi chạy sinh — qua HOST THẬT + PostgreSQL thật.
// Card docs/contracts/du-an/seasons.md §9–§12, production-plans.md, cost-plans.md; nghiệp vụ MV-US-03/04, KHSX-*, KHCP-*. Thế giới mẫu (SeasonKit.WorldAsync): quy trình hai công việc — "Bón phân" (ngày 1–3, bắt buộc, 8 giờ/ha,
// 2 đơn vị phân/ha, giá 20.000) và "Tưới nước" (ngày 5–7) — hai vườn 1 ha và 1,5 ha của hai hộ. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class SeasonLaunchEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static string Key(string resource, string action) => CatalogKit.Key(resource, action);

    private async Task<string?> SqlStateOfAsync(string sql)
    {
        await using var connection = new NpgsqlConnection(Host.Db.ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        try
        {
            await command.ExecuteNonQueryAsync();
            return null;
        }
        catch (PostgresException ex)
        {
            return ex.SqlState;
        }
    }

    private Task<Guid> CreateWithPlotsAsync(SeasonWorld world, string name = "Tía tô vụ xuân", params Guid[] plots)
        => Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, name, plotIds: plots));

    // ---- Xem trước khởi chạy -----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Preview_GivesTheNumbersTheLaunchWillProduce_AndWritesNothing_MV_TB_01()
    {
        var world = await Host.WorldAsync(Api);
        var id = await CreateWithPlotsAsync(world, plots: [world.Plot1, world.Plot2]);

        var reply = await Api.GetAsync($"seasons/{id}/launch-preview");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var data = reply.Data;
        data.GetProperty("canLaunch").GetBoolean().ShouldBeTrue();
        data.GetProperty("blockers").GetArrayLength().ShouldBe(0);
        data.GetProperty("processId").GetGuid().ShouldBe(world.ProcessId);
        data.GetProperty("processName").GetString().ShouldBe("Quy trình 1");
        data.GetProperty("processVersionNo").GetInt32().ShouldBe(1);
        data.GetProperty("taskTemplateCount").GetInt32().ShouldBe(2);
        (data.GetProperty("plotCount").GetInt32(), data.GetProperty("householdCount").GetInt32(), data.GetProperty("taskCount").GetInt32()).ShouldBe((2, 2, 4));
        data.GetProperty("areaHa").GetDecimal().ShouldBe(2.5m);
        data.GetProperty("lastLaunchDate").GetString().ShouldBe(LastLaunch);
        (data.GetProperty("missingPriceMaterialCount").GetInt32(), data.GetProperty("missingPriceItemCount").GetInt32()).ShouldBe((0, 0));
        data.GetProperty("missingLaborRateCount").GetInt32().ShouldBe(2, "hôm nay chưa có đơn giá giờ nhân công: một dòng nhân công cho mỗi vườn");
        (await Host.CountRowsAsync("season_task")).ShouldBe(0, "xem trước không ghi gì");
        (await Api.SeasonAsync(id)).GetProperty("status").GetString().ShouldBe("CREATED");
    }

    [Fact]
    public async Task Preview_CountsMaterialsWithoutAPrice_KHCP_TB_01()
    {
        var world = await Host.WorldAsync(Api, withPrice: false);
        var id = await CreateWithPlotsAsync(world, plots: [world.Plot1, world.Plot2]);

        var data = (await Api.GetAsync($"seasons/{id}/launch-preview")).Data;

        data.GetProperty("canLaunch").GetBoolean().ShouldBeTrue("thiếu đơn giá không chặn khởi chạy");
        data.GetProperty("missingPriceMaterialCount").GetInt32().ShouldBe(1, "một vật tư");
        data.GetProperty("missingPriceItemCount").GetInt32().ShouldBe(2, "hai khoản: một vật tư × hai vườn");
    }

    [Fact]
    public async Task Preview_ListsEveryMissingConditionInOneRead_MV_TB_02()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Đã quá hạn", start: "2020-01-01", end: "2020-12-31", harvestFrom: "2020-06-01", harvestTo: "2020-07-01", lastLaunch: "2020-01-10"));

        var data = (await Api.GetAsync($"seasons/{id}/launch-preview")).Data;

        data.GetProperty("canLaunch").GetBoolean().ShouldBeFalse();
        var blockers = data.GetProperty("blockers").EnumerateArray().ToDictionary(b => b.GetProperty("code").GetString()!);
        blockers.Keys.ShouldBe(["NO_PLOTS", "LAUNCH_DEADLINE_PASSED"], ignoreOrder: true);
        blockers["LAUNCH_DEADLINE_PASSED"].GetProperty("params").GetProperty("Deadline").GetString().ShouldBe("2020-01-10");
        data.GetProperty("taskCount").GetInt32().ShouldBe(0);
    }

    [Fact]
    public async Task Preview_OfASeasonThatIsNotCreated_SaysSoWithItsStatus()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.RunningSeasonAsync(world);

        var data = (await Api.GetAsync($"seasons/{id}/launch-preview")).Data;

        data.GetProperty("canLaunch").GetBoolean().ShouldBeFalse();
        var blocker = data.GetProperty("blockers").EnumerateArray().Single();
        blocker.GetProperty("code").GetString().ShouldBe("INVALID_STATUS");
        blocker.GetProperty("params").GetProperty("Status").GetString().ShouldBe("IN_SEASON");
    }

    [Fact]
    public async Task Preview_OfAnUnknownSeason_Is404()
        => (await Api.GetAsync($"seasons/{Guid.NewGuid()}/launch-preview")).Status.ShouldBe(HttpStatusCode.NotFound);

    // ---- Khởi chạy ----------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Launch_MovesToInSeason_AndSpawnsOneTaskPerTemplatePerPlot_WithDatesAndFlags_MV_AC_03_1_P2_Q11()
    {
        var world = await Host.WorldAsync(Api);
        var id = await CreateWithPlotsAsync(world, plots: [world.Plot1, world.Plot2]);

        var reply = await Api.LaunchSeasonAsync(id);

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("taskCount").GetInt32().ShouldBe(4);
        reply.Data.GetProperty("plotCount").GetInt32().ShouldBe(2);
        reply.Data.GetProperty("householdCount").GetInt32().ShouldBe(2);
        reply.Data.GetProperty("missingPriceItemCount").GetInt32().ShouldBe(0);

        var data = await Api.SeasonAsync(id);
        data.GetProperty("status").GetString().ShouldBe("IN_SEASON");
        data.IsNull("launchedAt").ShouldBeFalse();
        data.GetProperty("taskCount").GetInt32().ShouldBe(4);
        data.GetProperty("requiredTasksOpen").GetInt32().ShouldBe(2, "việc bắt buộc 'Bón phân' của hai vườn");
        data.GetProperty("statusHistory").EnumerateArray().Select(h => h.GetProperty("status").GetString()).ShouldBe(["CREATED", "IN_SEASON"]);
        data.IsNull("productionPlanId").ShouldBeFalse();
        data.IsNull("costPlanId").ShouldBeFalse();

        var tasks = await Host.Db.QueryAsync(
            "SELECT name, plot_id, household_id, planned_start_date::text, planned_end_date::text, is_required, status, instruction FROM nong_nghiep.season_task WHERE season_id = @s ORDER BY name, plot_id",
            r => (Name: r.GetString(0), Plot: r.GetGuid(1), Household: r.GetGuid(2), From: r.GetString(3), To: r.GetString(4), Required: r.GetBoolean(5), Status: r.GetString(6)),
            new NpgsqlParameter("s", id));
        tasks.Count.ShouldBe(4);
        tasks.Select(t => t.Name).ShouldBe(["Bón phân", "Bón phân", "Tưới nước", "Tưới nước"]);
        tasks.Where(t => t.Name == "Bón phân").ShouldAllBe(t => t.From == "2099-03-01" && t.To == "2099-03-03" && t.Required && t.Status == "NOT_STARTED", "ngày thứ 1 = ngày bắt đầu mùa vụ");
        tasks.Where(t => t.Name == "Tưới nước").ShouldAllBe(t => t.From == "2099-03-05" && t.To == "2099-03-07" && !t.Required);
        tasks.Select(t => t.Plot).Distinct().OrderBy(p => p).ShouldBe(new[] { world.Plot1, world.Plot2 }.OrderBy(p => p));
        tasks.Where(t => t.Plot == world.Plot1).ShouldAllBe(t => t.Household == world.Household1, "việc gắn đúng nông hộ của vườn");
        (await Host.AuditCountAsync("nong-nghiep.season.launch")).ShouldBe(1);
    }

    [Fact]
    public async Task Launch_AlsoWritesTheProductionPlanAndTheCostPlan_InTheSameStep_MV_AC_03_1_KHSX_AC_02_1()
    {
        var world = await Host.WorldAsync(Api);
        var id = await CreateWithPlotsAsync(world, "Tía tô vụ xuân", world.Plot1, world.Plot2);
        (await Api.ItemsAsync("production-plans")).ShouldBeEmpty("mùa vụ còn Khởi tạo chưa có kế hoạch (KHSX-AC-02.2)");
        (await Api.ItemsAsync("cost-plans")).ShouldBeEmpty("KHCP-AC-02.8");

        (await Api.LaunchSeasonAsync(id)).Status.ShouldBe(HttpStatusCode.OK);

        (await Host.CountRowsAsync("production_plan")).ShouldBe(1);
        (await Host.CountRowsAsync("cost_plan")).ShouldBe(1);
        (await Api.ItemsAsync("production-plans")).Strings("name").ShouldBe(["Tía tô vụ xuân"], "tên mặc định = tên mùa vụ");
        (await Api.ItemsAsync("cost-plans")).Strings("name").ShouldBe(["Tía tô vụ xuân"]);
    }

    [Fact]
    public async Task Launch_WithNoPlots_IsNotReady_AndWritesNothing_MV_AC_02_4()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId));

        var reply = await Api.LaunchSeasonAsync(id);

        reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
        reply.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.LAUNCH_NOT_READY");
        reply.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("Reasons").GetString()!.ShouldContain("NO_PLOTS");
        (await Api.SeasonAsync(id)).GetProperty("status").GetString().ShouldBe("CREATED");
        (await Host.CountRowsAsync("season_task")).ShouldBe(0);
        (await Host.CountRowsAsync("production_plan")).ShouldBe(0);
        (await Host.CountRowsAsync("cost_plan")).ShouldBe(0);
    }

    [Fact]
    public async Task Launch_AfterTheLastLaunchDate_IsNotReady_AndNamesEveryReasonAtOnce_MV_AC_03_3()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(
            SeasonBody(world.GroupId, world.ProcessId, "Đã quá hạn", start: "2020-01-01", end: "2020-12-31", harvestFrom: "2020-06-01", harvestTo: "2020-07-01", lastLaunch: "2020-01-10", plotIds: [world.Plot1]));
        var noPlots = await Api.CreateSeasonAsync(
            SeasonBody(world.GroupId, world.ProcessId, "Quá hạn và không vườn", start: "2020-01-01", end: "2020-12-31", harvestFrom: "2020-06-01", harvestTo: "2020-07-01", lastLaunch: "2020-01-10"));

        var late = await Api.LaunchSeasonAsync(id);
        var both = await Api.LaunchSeasonAsync(noPlots);

        late.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.LAUNCH_NOT_READY");
        late.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("Reasons").GetString().ShouldBe("LAUNCH_DEADLINE_PASSED");
        both.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("Reasons").GetString()!.Split(',').ShouldBe(["NO_PLOTS", "LAUNCH_DEADLINE_PASSED"], ignoreOrder: true);
        (await Api.SeasonAsync(id)).GetProperty("status").GetString().ShouldBe("CREATED");
    }

    [Fact]
    public async Task Launch_WhenAPlotWentInactiveAfterBeingChosen_IsNotReady_AndPreviewNamesIt_MV_AC_02_6()
    {
        var world = await Host.WorldAsync(Api);
        var id = await CreateWithPlotsAsync(world, plots: [world.Plot1, world.Plot2]);
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.plot SET is_active = false WHERE id = @p RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("p", world.Plot2))).ShouldHaveSingleItem();

        var preview = (await Api.GetAsync($"seasons/{id}/launch-preview")).Data;
        var launch = await Api.LaunchSeasonAsync(id);

        preview.GetProperty("canLaunch").GetBoolean().ShouldBeFalse();
        var blocker = preview.GetProperty("blockers").EnumerateArray().Single();
        blocker.GetProperty("code").GetString().ShouldBe("PLOT_INACTIVE");
        blocker.GetProperty("params").GetProperty("PlotName").GetString().ShouldBe("Vườn B");
        launch.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.LAUNCH_NOT_READY");
        (await Host.CountRowsAsync("season_task")).ShouldBe(0);
    }

    [Fact]
    public async Task Launch_WhenAnotherSeasonNowHoldsAPlot_ReportsPlotHeldOnThatPlot_AndWritesNothing()
    {
        var world = await Host.WorldAsync(Api);
        var mine = await CreateWithPlotsAsync(world, "Vụ của tôi", world.Plot2, world.Plot1);
        var later = await Api.CreateSeasonAsync(
            SeasonBody(world.GroupId, world.ProcessId, "Vụ khác", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-15", harvestTo: "2099-09-15", lastLaunch: "2099-07-05", plotIds: [world.Plot1]));
        // Mô phỏng hai người cùng chọn vườn A: dời vụ kia chồng lên vụ của tôi (không còn đường UI nào để tạo ra trạng thái này, nên chỉ database mới làm được).
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.season SET start_date = '2099-05-01' WHERE id = @s RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("s", later))).ShouldHaveSingleItem();

        var reply = await Api.LaunchSeasonAsync(mine);

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.FieldCodes("PlotIds[0]").ShouldBe(["NONGNGHIEP.SEASON.PLOT_HELD"], "chỉ số theo danh sách `plots` của chi tiết (mã nông hộ rồi mã vườn): vườn A đứng đầu");
        reply.FieldParam("PlotIds[0]", "SeasonName").ShouldBe("Vụ khác");
        (await Api.SeasonAsync(mine)).GetProperty("status").GetString().ShouldBe("CREATED");
        (await Host.CountRowsAsync("season_task")).ShouldBe(0);
    }

    [Fact]
    public async Task Launch_Twice_TheSecondIsRefused_AndNothingIsSpawnedAgain_MV_AC_03_5_03_6()
    {
        var world = await Host.WorldAsync(Api);
        var id = await CreateWithPlotsAsync(world, plots: [world.Plot1, world.Plot2]);
        var staleVersion = await Api.SeasonVersionAsync(id);
        (await Api.PostAsync($"seasons/{id}/launch", new { version = staleVersion })).Status.ShouldBe(HttpStatusCode.OK);

        var again = await Api.LaunchSeasonAsync(id);
        var staleAgain = await Api.PostAsync($"seasons/{id}/launch", new { version = staleVersion });

        again.Status.ShouldBe(HttpStatusCode.UnprocessableEntity);
        again.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.INVALID_STATUS");
        staleAgain.Status.ShouldBeOneOf(HttpStatusCode.Conflict, HttpStatusCode.UnprocessableEntity);
        (await Host.CountRowsAsync("season_task")).ShouldBe(4);
        (await Host.CountRowsAsync("production_plan")).ShouldBe(1);
        (await Host.CountRowsAsync("cost_plan")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.season.launch")).ShouldBe(1);
    }

    [Fact]
    public async Task Launch_WithAStaleOrMissingVersion_IsAConflict_AndWritesNothing_P2_TB_04()
    {
        var world = await Host.WorldAsync(Api);
        var id = await CreateWithPlotsAsync(world, plots: [world.Plot1]);
        var stale = await Api.SeasonVersionAsync(id);
        (await Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, note: "đã sửa", version: stale))).Status.ShouldBe(HttpStatusCode.OK);

        var lost = await Api.PostAsync($"seasons/{id}/launch", new { version = stale });
        var missing = await Api.PostAsync($"seasons/{id}/launch", new { });

        lost.Status.ShouldBe(HttpStatusCode.Conflict, lost.Describe());
        lost.ErrorCode.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        missing.Status.ShouldBe(HttpStatusCode.Conflict);
        (await Host.CountRowsAsync("season_task")).ShouldBe(0);
    }

    [Fact]
    public async Task TheDatabaseItselfRejectsASecondTaskOfTheSameTemplateAndPlot_MV_AC_03_6()
    {
        var world = await Host.WorldAsync(Api);
        var id = await CreateWithPlotsAsync(world, plots: [world.Plot1]);
        (await Api.LaunchSeasonAsync(id)).Status.ShouldBe(HttpStatusCode.OK);

        var state = await SqlStateOfAsync(
            "INSERT INTO nong_nghiep.season_task (id, tenant_id, season_id, household_id, plot_id, template_item_id, name, is_required, needs_technical_check, needs_approval, planned_start_date, planned_end_date, status, is_deleted) "
            + "SELECT gen_random_uuid(), tenant_id, season_id, household_id, plot_id, template_item_id, name, is_required, needs_technical_check, needs_approval, planned_start_date, planned_end_date, status, false FROM nong_nghiep.season_task LIMIT 1");

        state.ShouldBe("23505", "chỉ mục duy nhất (season, vườn, công việc mẫu) là hàng rào cuối của 'không sinh hai lần'");
    }

    [Fact]
    public async Task Launch_WhenALaterStepFailsInTheDatabase_RollsBackEverything_AllOrNothing_MV_AC_03_7()
    {
        var world = await Host.WorldAsync(Api);
        var id = await CreateWithPlotsAsync(world, plots: [world.Plot1]);
        // Cài sẵn một công việc trùng cặp (vườn, công việc mẫu) mà lượt Khởi chạy sắp sinh: câu INSERT công việc đầu tiên vấp chỉ mục duy nhất — một lỗi database GIỮA lượt, sau khi mùa vụ đã đổi trạng thái trong bộ nhớ.
        (await Host.Db.QueryAsync(
            "INSERT INTO nong_nghiep.season_task (id, tenant_id, season_id, household_id, plot_id, template_item_id, name, is_required, needs_technical_check, needs_approval, planned_start_date, planned_end_date, status, is_deleted) "
            + "SELECT gen_random_uuid(), s.tenant_id, s.id, p.household_id, p.id, i.id, 'Việc cài sẵn', false, false, false, DATE '2099-03-01', DATE '2099-03-01', 'NOT_STARTED', false "
            + "FROM nong_nghiep.season s, nong_nghiep.plot p, nong_nghiep.production_process_item i "
            + "WHERE s.id = @s AND p.id = @p AND i.process_id = @proc AND i.version_no = 1 AND i.kind = 'TASK' ORDER BY i.id LIMIT 1 RETURNING 1",
            r => r.GetInt32(0), new NpgsqlParameter("s", id), new NpgsqlParameter("p", world.Plot1), new NpgsqlParameter("proc", world.ProcessId))).ShouldHaveSingleItem();

        var reply = await Api.LaunchSeasonAsync(id);

        ((int)reply.Status).ShouldBeGreaterThanOrEqualTo(400, reply.Describe());
        (await Api.SeasonAsync(id)).GetProperty("status").GetString().ShouldBe("CREATED", "giao dịch quay lui: mùa vụ không sang Trong mùa vụ");
        (await Host.CountRowsAsync("season_task")).ShouldBe(1, "chỉ còn công việc cài sẵn — không công việc nửa vời");
        (await Host.CountRowsAsync("production_plan")).ShouldBe(0);
        (await Host.CountRowsAsync("cost_plan")).ShouldBe(0);
        (await Host.CountRowsAsync("cost_plan_line")).ShouldBe(0);
        (await Host.AuditCountAsync("nong-nghiep.season.launch")).ShouldBe(0);
    }

    [Fact]
    public async Task Launch_UsesThePinnedVersion_EvenWhenTheProcessWasRepublishedMeanwhile_QT_BR_06()
    {
        var world = await Host.WorldAsync(Api);
        var id = await CreateWithPlotsAsync(world, plots: [world.Plot1]);
        var process = await Api.ProcessAsync(world.ProcessId);
        (await Api.PutAsync(
            $"production-processes/{world.ProcessId}",
            Body("Quy trình 1", world.SpeciesId, levels: 1, tasks: [Work("Việc của bản hai", 1, 1)], version: process.GetProperty("version").GetString()))).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.PublishAsync(world.ProcessId)).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.LaunchSeasonAsync(id)).Status.ShouldBe(HttpStatusCode.OK);

        var names = await Host.Db.QueryAsync("SELECT name FROM nong_nghiep.season_task WHERE season_id = @s ORDER BY name", r => r.GetString(0), new NpgsqlParameter("s", id));
        names.ShouldBe(["Bón phân", "Tưới nước"], "công việc của bản 1 đã ghim, không phải bản 2");
        (await Api.SeasonAsync(id)).GetProperty("processVersionNo").GetInt32().ShouldBe(1);
    }

    [Fact]
    public async Task CreateWithLaunch_SavesAndLaunchesInOneCall_MV_AC_03_2()
    {
        var world = await Host.WorldAsync(Api);

        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, plotIds: [world.Plot1, world.Plot2], launch: true));

        var data = await Api.SeasonAsync(id);
        data.GetProperty("status").GetString().ShouldBe("IN_SEASON");
        data.GetProperty("taskCount").GetInt32().ShouldBe(4);
        (await Host.CountRowsAsync("production_plan")).ShouldBe(1);
        (await Host.CountRowsAsync("cost_plan")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.season.create")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.season.launch")).ShouldBe(1);
    }

    [Fact]
    public async Task CreateWithLaunch_WhenTheLaunchCannotRun_SavesNothingAtAll_MV_AC_03_2_03_8()
    {
        var world = await Host.WorldAsync(Api);

        var noPlots = await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "Không vườn", launch: true));
        var late = await Api.PostAsync(
            "seasons", SeasonBody(world.GroupId, world.ProcessId, "Quá hạn", start: "2020-01-01", end: "2020-12-31", harvestFrom: "2020-06-01", harvestTo: "2020-07-01", lastLaunch: "2020-01-10", plotIds: [world.Plot1], launch: true));

        noPlots.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, noPlots.Describe());
        noPlots.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.LAUNCH_NOT_READY");
        late.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.LAUNCH_NOT_READY");
        (await Host.CountRowsAsync("season")).ShouldBe(0, "bước nào lỗi thì không ghi gì — kể cả mùa vụ");
        (await Host.CountRowsAsync("season_plot")).ShouldBe(0);
        (await Host.CountRowsAsync("season_task")).ShouldBe(0);
        (await Host.AuditCountAsync("nong-nghiep.season.create")).ShouldBe(0);
    }

    // ---- Hoàn thành ---------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Complete_IsBlockedWhileRequiredTasksAreOpen_WithTheCount_ThenAllowed_AndOptionalTasksNeverBlock_MV_AC_04_4_04_8()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.RunningSeasonAsync(world);

        var blocked = await Api.CompleteSeasonAsync(id);
        await Host.SetTaskStatusAsync(id, "COMPLETED", required: true);
        var done = await Api.CompleteSeasonAsync(id);

        blocked.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, blocked.Describe());
        blocked.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.REQUIRED_TASKS_OPEN");
        blocked.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("Count").GetString().ShouldBe("2");
        done.Status.ShouldBe(HttpStatusCode.OK, done.Describe());
        var data = await Api.SeasonAsync(id);
        data.GetProperty("status").GetString().ShouldBe("COMPLETED");
        data.IsNull("completedAt").ShouldBeFalse();
        data.GetProperty("requiredTasksOpen").GetInt32().ShouldBe(0);
        (await Host.CountRowsAsync("season_task", "status = 'NOT_STARTED'")).ShouldBe(2, "việc không bắt buộc còn lại giữ nguyên để xem");
        data.GetProperty("statusHistory").EnumerateArray().Select(h => h.GetProperty("status").GetString()).ShouldBe(["CREATED", "IN_SEASON", "COMPLETED"]);
        (await Host.AuditCountAsync("nong-nghiep.season.complete")).ShouldBe(1);
    }

    [Fact]
    public async Task Complete_OfASeasonWithoutRequiredTasks_JustWorks_MV_AC_04_1()
    {
        var world = await Host.WorldAsync(Api);
        var process = await Api.CreateAsync(Body("Quy trình tự chọn", world.SpeciesId, levels: 1, tasks: [Work("Việc tự chọn", 1, 2)]));
        (await Api.PublishAsync(process)).Status.ShouldBe(HttpStatusCode.OK);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, process, plotIds: [world.Plot1], launch: true));

        (await Api.CompleteSeasonAsync(id)).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.SeasonAsync(id)).GetProperty("status").GetString().ShouldBe("COMPLETED");
    }

    [Fact]
    public async Task Complete_WithAStaleVersion_IsAConflict_AndChangesNothing_P2_TB_04()
    {
        var world = await Host.WorldAsync(Api);
        var process = await Api.CreateAsync(Body("Quy trình tự chọn", world.SpeciesId, levels: 1, tasks: [Work("Việc tự chọn", 1, 2)]));
        (await Api.PublishAsync(process)).Status.ShouldBe(HttpStatusCode.OK);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, process, plotIds: [world.Plot1], launch: true));
        var stale = await Api.SeasonVersionAsync(id);
        (await Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, process, note: "dời", version: stale))).Status.ShouldBe(HttpStatusCode.OK);

        var lost = await Api.PostAsync($"seasons/{id}/complete", new { version = stale });

        lost.Status.ShouldBe(HttpStatusCode.Conflict, lost.Describe());
        lost.ErrorCode.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        (await Api.SeasonAsync(id)).GetProperty("status").GetString().ShouldBe("IN_SEASON");
    }

    [Fact]
    public async Task Complete_FromAnyStatusButInSeason_IsRefusedWithTheStatus_MV_BR_04()
    {
        var world = await Host.WorldAsync(Api);
        var created = await CreateWithPlotsAsync(world, "Khởi tạo", world.Plot1);
        var cancelled = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Đã huỷ", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-15", harvestTo: "2099-09-15", lastLaunch: "2099-07-05"));
        (await Api.CancelSeasonAsync(cancelled)).Status.ShouldBe(HttpStatusCode.OK);

        var fromCreated = await Api.CompleteSeasonAsync(created);
        var fromCancelled = await Api.CompleteSeasonAsync(cancelled);

        foreach (var reply in new[] { fromCreated, fromCancelled })
        {
            reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
            reply.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.INVALID_STATUS");
        }

        fromCreated.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("Status").GetString().ShouldBe("CREATED");
    }

    [Fact]
    public async Task ACompletedSeason_RefusesEveryFurtherTransition_AndReleasesItsPlots_MV_BR_04_BR_07()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.RunningSeasonAsync(world);
        await Host.SetTaskStatusAsync(id, "COMPLETED");
        (await Api.CompleteSeasonAsync(id)).Status.ShouldBe(HttpStatusCode.OK);

        foreach (var reply in new[] { await Api.CompleteSeasonAsync(id), await Api.CancelSeasonAsync(id), await Api.LaunchSeasonAsync(id) })
        {
            reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
            reply.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.INVALID_STATUS");
        }

        var next = await Api.PostAsync(
            "seasons", SeasonBody(world.GroupId, world.ProcessId, "Vụ kế tiếp", plotIds: [world.Plot1, world.Plot2]));
        next.Status.ShouldBe(HttpStatusCode.Created, "mùa vụ đã hoàn thành không còn giữ vườn");
    }

    // ---- Huỷ -----------------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Cancel_NeedsAReasonUpTo500Characters_MV_AC_04_7()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId));
        var version = await Api.SeasonVersionAsync(id);

        var blank = await Api.PostAsync($"seasons/{id}/cancel", new { reason = "   ", version });
        var missing = await Api.PostAsync($"seasons/{id}/cancel", new { version });
        var tooLong = await Api.PostAsync($"seasons/{id}/cancel", new { reason = new string('x', 501), version });
        var boundary = await Api.PostAsync($"seasons/{id}/cancel", new { reason = new string('x', 500), version });

        blank.FieldCodes("Reason").ShouldBe([CommonErrors.Required.Code]);
        missing.FieldCodes("Reason").ShouldBe([CommonErrors.Required.Code]);
        tooLong.FieldCodes("Reason").ShouldBe([CommonErrors.MaxLength.Code]);
        boundary.Status.ShouldBe(HttpStatusCode.OK, "đúng 500 ký tự được");
    }

    [Fact]
    public async Task Cancel_ARunningSeason_KeepsItsTasksAndPlans_RecordsTheReasonAndDate_ReleasesThePlots_MV_AC_04_2_04_5_BR_14()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.RunningSeasonAsync(world);

        var reply = await Api.CancelSeasonAsync(id, "  Mất mùa do úng  ");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var data = await Api.SeasonAsync(id);
        data.GetProperty("status").GetString().ShouldBe("CANCELLED");
        data.GetProperty("cancelReason").GetString().ShouldBe("Mất mùa do úng");
        data.IsNull("cancelledAt").ShouldBeFalse();
        data.GetProperty("taskCount").GetInt32().ShouldBe(4, "công việc giữ để xem");
        data.IsNull("productionPlanId").ShouldBeFalse("kế hoạch còn để xem (KHSX-AC-02.3)");
        var history = data.GetProperty("statusHistory").EnumerateArray().ToList();
        history.Select(h => h.GetProperty("status").GetString()).ShouldBe(["CREATED", "IN_SEASON", "CANCELLED"]);
        history[2].GetProperty("reason").GetString().ShouldBe("Mất mùa do úng");
        (await Api.ItemsAsync("production-plans")).Count.ShouldBe(1);
        (await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "Vụ thay", plotIds: [world.Plot1]))).Status.ShouldBe(HttpStatusCode.Created);
        (await Host.AuditCountAsync("nong-nghiep.season.cancel")).ShouldBe(1);
    }

    [Fact]
    public async Task Cancel_OfACancelledSeason_IsRefused_AndAStaleVersionIsAConflict()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId));
        var stale = await Api.SeasonVersionAsync(id);
        (await Api.CancelSeasonAsync(id)).Status.ShouldBe(HttpStatusCode.OK);
        var other = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Vụ khác"));
        var otherStale = await Api.SeasonVersionAsync(other);
        (await Api.PutAsync($"seasons/{other}", SeasonBody(world.GroupId, world.ProcessId, "Vụ khác", note: "sửa", version: otherStale))).Status.ShouldBe(HttpStatusCode.OK);

        var again = await Api.PostAsync($"seasons/{id}/cancel", new { reason = "lại", version = await Api.SeasonVersionAsync(id) });
        var lost = await Api.PostAsync($"seasons/{other}/cancel", new { reason = "x", version = otherStale });

        again.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.INVALID_STATUS");
        lost.Status.ShouldBe(HttpStatusCode.Conflict);
        stale.ShouldNotBeNullOrEmpty();
    }

    [Fact]
    public async Task TransitionsOfAnUnknownSeason_Are404()
    {
        var launch = await Api.PostAsync($"seasons/{Guid.NewGuid()}/launch", new { version = "1" });
        var complete = await Api.PostAsync($"seasons/{Guid.NewGuid()}/complete", new { version = "1" });
        var cancel = await Api.PostAsync($"seasons/{Guid.NewGuid()}/cancel", new { reason = "x", version = "1" });

        foreach (var reply in new[] { launch, complete, cancel })
        {
            reply.Status.ShouldBe(HttpStatusCode.NotFound);
            reply.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.NOT_FOUND");
        }
    }

    // ---- Nơi dùng ngược: quy trình và quy định đang được mùa vụ dùng ---------------------------------------------------------------------------

    [Fact]
    public async Task AProcessUsedByASeason_CannotBeDeleted_ButCanStillBeStopped_QT_AC_05_2_03_4()
    {
        var world = await Host.WorldAsync(Api);
        await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Vụ dùng quy trình"));

        var refused = await Api.DeleteAsync($"production-processes/{world.ProcessId}");
        var version = (await Api.ProcessAsync(world.ProcessId)).GetProperty("version").GetString();
        var stopped = await Api.PostAsync($"production-processes/{world.ProcessId}/deactivate", new { version });

        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_PROCESS.IN_USE");
        var parameters = refused.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("Name").GetString().ShouldBe("Quy trình 1");
        parameters.GetProperty("SeasonCount").GetString().ShouldBe("1");
        parameters.GetProperty("SeasonNames").GetString().ShouldBe("Vụ dùng quy trình");
        stopped.Status.ShouldBe(HttpStatusCode.OK, "dừng hoạt động không bị chặn — mùa vụ đang chạy không đổi");
        (await Api.ProcessAsync(world.ProcessId)).GetProperty("status").GetString().ShouldBe("INACTIVE");
    }

    [Fact]
    public async Task TheProcessUsageNamesAtMostFiveSeasons_AndAClosedSeasonStillCounts_P2_TB_03()
    {
        var world = await Host.WorldAsync(Api);
        foreach (var n in Enumerable.Range(1, 6))
            await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, $"Vụ số {n}"));

        var six = await Api.DeleteAsync($"production-processes/{world.ProcessId}");
        var cancelled = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Vụ bảy"));
        (await Api.CancelSeasonAsync(cancelled)).Status.ShouldBe(HttpStatusCode.OK);

        var parameters = six.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("SeasonCount").GetString().ShouldBe("6");
        parameters.GetProperty("SeasonNames").GetString()!.Split(", ").Length.ShouldBe(5, "tối đa 5 tên");
        (await Api.DeleteAsync($"production-processes/{world.ProcessId}")).ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_PROCESS.IN_USE");
    }

    [Fact]
    public async Task AProcessNoSeasonUses_CanStillBeDeleted()
    {
        var world = await Host.WorldAsync(Api);
        var spare = await Api.CreateAsync(Body("Quy trình thừa", world.SpeciesId, levels: 1, tasks: [Work()]));

        (await Api.DeleteAsync($"production-processes/{spare}")).Status.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task ARegulationChosenBySeason_CannotBeDeleted_ButCanBeDeactivated_QD_AC_03_2_03_3()
    {
        var world = await Host.WorldAsync(Api);
        var regulation = (await Api.PostAsync("disease-regulations", RegulationBody("Xử lý sâu", world.SpeciesId))).CreatedId;
        await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Vụ có quy định", regulationId: regulation));

        var refused = await Api.DeleteAsync($"disease-regulations/{regulation}");
        var version = (await Api.GetAsync($"disease-regulations/{regulation}")).Data.GetProperty("version").GetString();
        var deactivated = await Api.PutAsync($"disease-regulations/{regulation}/status", new { isActive = false, version });

        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.DISEASE_REGULATION.IN_USE");
        var parameters = refused.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("SeasonCount").GetString().ShouldBe("1");
        parameters.GetProperty("SeasonNames").GetString().ShouldBe("Vụ có quy định");
        deactivated.Status.ShouldBe(HttpStatusCode.OK, "ngừng hoạt động quy định đang được dùng được phép");
        var data = await Api.SeasonAsync((await Api.ItemsAsync("seasons")).Single().GetProperty("id").GetGuid());
        data.GetProperty("diseaseRegulationId").GetGuid().ShouldBe(regulation, "mùa vụ đã chọn giữ nguyên");
        data.GetProperty("diseaseRegulationIsActive").GetBoolean().ShouldBeFalse();
    }

    // ---- Kế hoạch sản xuất ---------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task ProductionPlan_ReadsBackTheSeasonNumbers_TheFrozenProcessTree_AndTheTemplateDates_KHSX_US_03()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.RunningSeasonAsync(world, "Tía tô vụ xuân");
        var planId = (await Api.SeasonAsync(id)).GetProperty("productionPlanId").GetGuid();

        var reply = await Api.GetAsync($"production-plans/{planId}");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var plan = reply.Data;
        plan.GetProperty("name").GetString().ShouldBe("Tía tô vụ xuân");
        plan.GetProperty("seasonId").GetGuid().ShouldBe(id);
        plan.GetProperty("seasonStatus").GetString().ShouldBe("IN_SEASON");
        plan.GetProperty("productionGroupName").GetString().ShouldBe("Nhóm sản xuất 1");
        plan.GetProperty("processName").GetString().ShouldBe("Quy trình 1");
        plan.GetProperty("processVersionNo").GetInt32().ShouldBe(1);
        plan.GetProperty("startDate").GetString().ShouldBe(Start);
        plan.GetProperty("expectedEndDate").GetString().ShouldBe(End);
        (plan.GetProperty("householdCount").GetInt32(), plan.GetProperty("plotCount").GetInt32(), plan.GetProperty("areaHa").GetDecimal()).ShouldBe((2, 2, 2.5m));
        plan.GetProperty("expectedYield").GetDecimal().ShouldBe(37.5m);
        plan.GetProperty("yieldUnit").GetString().ShouldBe("tan");

        var tasks = plan.GetProperty("process").GetProperty("tasks").EnumerateArray().ToList();
        tasks.Select(t => t.GetProperty("name").GetString()).ShouldBe(["Bón phân", "Tưới nước"]);
        plan.GetProperty("process").GetProperty("versionNo").GetInt32().ShouldBe(1, "cây của phiên bản đã chốt");
        plan.GetProperty("plots").Ids("plotId").ShouldBe([world.Plot1, world.Plot2]);
        var dates = plan.GetProperty("taskDates").EnumerateArray().ToDictionary(d => d.GetProperty("taskId").GetGuid());
        dates.Count.ShouldBe(2);
        var firstTask = tasks[0].GetProperty("id").GetGuid();
        dates[firstTask].GetProperty("plannedStartDate").GetString().ShouldBe("2099-03-01");
        dates[firstTask].GetProperty("plannedEndDate").GetString().ShouldBe("2099-03-03");
        dates[tasks[1].GetProperty("id").GetGuid()].GetProperty("plannedStartDate").GetString().ShouldBe("2099-03-05");
    }

    [Fact]
    public async Task ProductionPlan_FollowsTheSeasonsEndDate_AndStaysAfterCancel_KHSX_AC_02_3_02_4()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.RunningSeasonAsync(world);
        var edit = await Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, end: "2099-07-31", note: "dời", version: await Api.SeasonVersionAsync(id)));
        edit.Status.ShouldBe(HttpStatusCode.OK, edit.Describe());

        (await Api.ItemsAsync("production-plans")).Single().GetProperty("expectedEndDate").GetString().ShouldBe("2099-07-31");

        (await Api.CancelSeasonAsync(id)).Status.ShouldBe(HttpStatusCode.OK);
        var plan = (await Api.ItemsAsync("production-plans")).Single();
        plan.GetProperty("seasonStatus").GetString().ShouldBe("CANCELLED");
        plan.IsNull("process").ShouldBeTrue("danh sách không mang cây quy trình");
        plan.IsNull("taskDates").ShouldBeTrue();
    }

    [Fact]
    public async Task ProductionPlans_FilterSortAndSummarize_KHSX_AC_01_1_01_4()
    {
        var world = await Host.WorldAsync(Api);
        var spring = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Tía tô vụ xuân", plotIds: [world.Plot1], launch: true));
        var summer = await Api.CreateSeasonAsync(
            SeasonBody(world.GroupId, world.ProcessId, "Vụ hè thu", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-15", harvestTo: "2099-09-15", lastLaunch: "2099-07-05", plotIds: [world.Plot2], launch: true));
        spring.ShouldNotBe(summer);
        var group2 = await Host.ProductionGroupAsync("NSX-2", world.SpeciesId, world.ProductId, "Nhóm hai");

        async Task<List<string>> Names(string query) => (await Api.ItemsAsync($"production-plans?{query}")).Strings("seasonName").ToList();

        (await Names("sortBy=startDate")).ShouldBe(["Tía tô vụ xuân", "Vụ hè thu"]);
        (await Names("sortBy=startDate&sortDescending=true")).ShouldBe(["Vụ hè thu", "Tía tô vụ xuân"]);
        (await Names("searchText=tia%20to")).ShouldBe(["Tía tô vụ xuân"], "tìm theo tên không dấu");
        (await Names("searchText=hè")).ShouldBe(["Vụ hè thu"]);
        (await Names("from=2099-06-01&to=2099-08-31&sortBy=startDate")).ShouldBe(["Tía tô vụ xuân", "Vụ hè thu"], "KHSX-AC-01.4: giao khoảng");
        (await Names("from=2099-07-15&sortBy=startDate")).ShouldBe(["Vụ hè thu"]);
        (await Names("to=2099-02-01")).ShouldBeEmpty();
        (await Names($"productionGroupId={group2}")).ShouldBeEmpty();
        (await Names("sortBy=areaHa&sortDescending=true")).ShouldBe(["Vụ hè thu", "Tía tô vụ xuân"]);

        var summary = (await Api.GetAsync("production-plans/summary")).Data;
        summary.GetProperty("planCount").GetInt32().ShouldBe(2);
        (summary.GetProperty("householdCount").GetInt32(), summary.GetProperty("plotCount").GetInt32()).ShouldBe((2, 2));
        summary.GetProperty("expectedYield").GetDecimal().ShouldBe(37.5m);
        summary.GetProperty("yieldUnit").GetString().ShouldBe("tan");
        summary.GetProperty("hasMultipleYieldUnits").GetBoolean().ShouldBeFalse();
        var empty = (await Api.GetAsync("production-plans/summary?searchText=khong-co")).Data;
        empty.GetProperty("planCount").GetInt32().ShouldBe(0);
        empty.IsNull("expectedYield").ShouldBeTrue();
    }

    [Fact]
    public async Task ProductionPlans_AreReadOnly_AndValidateTheirQuery()
    {
        var world = await Host.WorldAsync(Api);
        await Api.RunningSeasonAsync(world);
        var planId = (await Api.ItemsAsync("production-plans")).Single().GetProperty("id").GetGuid();

        var post = await Api.PostAsync("production-plans", new { name = "x" });
        var put = await Api.PutAsync($"production-plans/{planId}", new { name = "x" });
        var delete = await Api.DeleteAsync($"production-plans/{planId}");
        var badSort = await Api.GetAsync("production-plans?sortBy=password");
        var badRange = await Api.GetAsync("production-plans?from=2099-06-01&to=2099-05-01");
        var unknown = await Api.GetAsync($"production-plans/{Guid.NewGuid()}");

        foreach (var reply in new[] { post, put, delete })
            reply.Status.ShouldBeOneOf(HttpStatusCode.MethodNotAllowed, HttpStatusCode.NotFound);

        badSort.FieldCodes("SortBy").ShouldNotBeEmpty();
        badRange.FieldCodes("To").ShouldBe([CommonErrors.DateRangeInvalid.Code]);
        unknown.Status.ShouldBe(HttpStatusCode.NotFound);
        unknown.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_PLAN.NOT_FOUND");
    }

    // ---- Kế hoạch chi phí ----------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task CostPlan_FixesTheEstimateAtLaunch_MaterialsByNormAreaPrice_LaborNeedingARate_KHCP_AC_02_2()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.RunningSeasonAsync(world);
        var planId = (await Api.SeasonAsync(id)).GetProperty("costPlanId").GetGuid();

        var reply = await Api.GetAsync($"cost-plans/{planId}");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var plan = reply.Data;
        plan.GetProperty("name").GetString().ShouldBe("Tía tô vụ xuân");
        plan.GetProperty("seasonName").GetString().ShouldBe("Tía tô vụ xuân");
        plan.GetProperty("productionGroupName").GetString().ShouldBe("Nhóm sản xuất 1");
        plan.GetProperty("materialEstimate").GetDecimal().ShouldBe(100_000m, "2 × 1 ha × 20.000 + 2 × 1,5 ha × 20.000");
        plan.GetProperty("laborEstimate").GetDecimal().ShouldBe(0m, "chưa có nguồn đơn giá giờ nhân công");
        plan.GetProperty("totalEstimate").GetDecimal().ShouldBe(100_000m);
        plan.GetProperty("missingPriceItemCount").GetInt32().ShouldBe(0);
        plan.GetProperty("missingLaborRateCount").GetInt32().ShouldBe(2);
        (plan.GetProperty("householdCount").GetInt32(), plan.GetProperty("plotCount").GetInt32(), plan.GetProperty("areaHa").GetDecimal()).ShouldBe((2, 2, 2.5m));
        plan.GetProperty("missingMaterials").GetArrayLength().ShouldBe(0);
        plan.GetProperty("startDate").GetString().ShouldBe(Start);
    }

    [Fact]
    public async Task CostPlan_LinesMatchTheTotal_AndFilterSortAndSearch_KHCP_AC_03_1_03_3()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.RunningSeasonAsync(world);
        var planId = (await Api.SeasonAsync(id)).GetProperty("costPlanId").GetGuid();

        var all = (await Api.GetAsync($"cost-plans/{planId}/lines?sortBy=amount&sortDescending=true&pageSize=50")).Data;
        var materials = await Api.ItemsAsync($"cost-plans/{planId}/lines?kind=MATERIAL&sortBy=plotName");
        var labor = await Api.ItemsAsync($"cost-plans/{planId}/lines?kind=labor");
        var byHousehold = await Api.ItemsAsync($"cost-plans/{planId}/lines?searchText=nong%20ho%20b");
        var byTask = await Api.ItemsAsync($"cost-plans/{planId}/lines?searchText=bon%20phan&kind=MATERIAL");

        all.GetProperty("totalCount").GetInt32().ShouldBe(4, "hai công việc có chi phí: nhân công + vật tư, hai vườn; 'Tưới nước' không định mức nên không có dòng");
        var items = all.GetProperty("items").EnumerateArray().ToList();
        items.Sum(i => i.GetProperty("amount").GetDecimal()).ShouldBe(100_000m, "tổng dòng = tổng dự toán");
        items.Select(i => i.GetProperty("amount").GetDecimal()).ShouldBe([60_000m, 40_000m, 0m, 0m], "sắp theo số tiền giảm dần");
        materials.Select(i => i.GetProperty("plotName").GetString()).ShouldBe(["Vườn A", "Vườn B"]);
        materials.Select(i => i.GetProperty("amount").GetDecimal()).ShouldBe([40_000m, 60_000m]);
        materials.ShouldAllBe(i => i.GetProperty("taskName").GetString() == "Bón phân" && !i.GetProperty("missingPrice").GetBoolean() && i.IsNull("quantity"));
        labor.Count.ShouldBe(2);
        labor.ShouldAllBe(i => i.GetProperty("kind").GetString() == "LABOR" && i.GetProperty("missingPrice").GetBoolean() && i.GetProperty("amount").GetDecimal() == 0m);
        labor.Select(i => i.GetProperty("quantity").GetDecimal()).OrderBy(q => q).ToList().ShouldBe([8m, 12m], "giờ công = 8 giờ/ha × diện tích vườn");
        byHousehold.Select(i => i.GetProperty("householdName").GetString()).ShouldAllBe(n => n == "Nông hộ B");
        byHousehold.Count.ShouldBe(2);
        byTask.Count.ShouldBe(2);
    }

    [Fact]
    public async Task CostPlan_DoesNotChangeWhenPricesOrTheProcessChangeAfterLaunch_KHCP_AC_02_6_02_7()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.RunningSeasonAsync(world);
        var planId = (await Api.SeasonAsync(id)).GetProperty("costPlanId").GetGuid();
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.price_bank_item SET unit_price = 1 WHERE material_id = @m RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("m", world.FertilizerId))).ShouldHaveSingleItem();
        var process = await Api.ProcessAsync(world.ProcessId);
        (await Api.PutAsync(
            $"production-processes/{world.ProcessId}",
            Body("Quy trình 1", world.SpeciesId, levels: 1, tasks: [Work("Việc khác", 1, 2, laborNorm: 100m, materials: [Material("FERTILIZER", world.FertilizerId, 50m)])], version: process.GetProperty("version").GetString()))).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.PublishAsync(world.ProcessId)).Status.ShouldBe(HttpStatusCode.OK);

        var plan = (await Api.GetAsync($"cost-plans/{planId}")).Data;
        var lines = (await Api.GetAsync($"cost-plans/{planId}/lines")).Data;

        plan.GetProperty("totalEstimate").GetDecimal().ShouldBe(100_000m, "đã chốt lúc khởi chạy");
        lines.GetProperty("totalCount").GetInt32().ShouldBe(4);
    }

    [Fact]
    public async Task CostPlan_FlagsMaterialsWithoutAPrice_ZeroesThem_AndStillLaunches_KHCP_AC_02_4_TB_01()
    {
        var world = await Host.WorldAsync(Api, withPrice: false);

        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, plotIds: [world.Plot1, world.Plot2], launch: true));

        var planId = (await Api.SeasonAsync(id)).GetProperty("costPlanId").GetGuid();
        var plan = (await Api.GetAsync($"cost-plans/{planId}")).Data;
        plan.GetProperty("totalEstimate").GetDecimal().ShouldBe(0m);
        plan.GetProperty("missingPriceItemCount").GetInt32().ShouldBe(2);
        var missing = plan.GetProperty("missingMaterials").EnumerateArray().Single();
        missing.GetProperty("materialGroup").GetString().ShouldBe("FERTILIZER");
        missing.GetProperty("materialId").GetGuid().ShouldBe(world.FertilizerId);
        missing.GetProperty("materialCode").GetString().ShouldBe("PB-1");
        missing.GetProperty("materialName").GetString().ShouldBe("Phân bón 1");
        (await Api.ItemsAsync($"cost-plans/{planId}/lines?kind=MATERIAL")).ShouldAllBe(i => i.GetProperty("missingPrice").GetBoolean() && i.GetProperty("missingPriceCount").GetInt32() == 1);
    }

    [Fact]
    public async Task CostPlan_AnInactivePriceCountsAsMissing_AndTheLaunchResultSaysSo()
    {
        var world = await Host.WorldAsync(Api);
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.price_bank_item SET is_active = false WHERE material_id = @m RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("m", world.FertilizerId))).ShouldHaveSingleItem();
        var id = await CreateWithPlotsAsync(world, plots: [world.Plot1]);

        var launch = await Api.LaunchSeasonAsync(id);

        launch.Status.ShouldBe(HttpStatusCode.OK, launch.Describe());
        launch.Data.GetProperty("missingPriceItemCount").GetInt32().ShouldBe(1);
    }

    [Fact]
    public async Task CostPlans_FilterSortAndSummarize_KHCP_AC_01_1_01_4()
    {
        var world = await Host.WorldAsync(Api);
        var group2 = await Host.ProductionGroupAsync("NSX-2", world.SpeciesId, world.ProductId, "Nhóm hai");
        var spring = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Tía tô vụ xuân", plotIds: [world.Plot1], launch: true));
        var summer = await Api.CreateSeasonAsync(
            SeasonBody(world.GroupId, world.ProcessId, "Vụ hè thu", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-15", harvestTo: "2099-09-15", lastLaunch: "2099-07-05", plotIds: [world.Plot2], launch: true));

        async Task<List<string>> Names(string query) => (await Api.ItemsAsync($"cost-plans?{query}")).Strings("seasonName").ToList();

        (await Names("sortBy=totalEstimate&sortDescending=true")).ShouldBe(["Vụ hè thu", "Tía tô vụ xuân"]);
        (await Names("sortBy=totalEstimate")).ShouldBe(["Tía tô vụ xuân", "Vụ hè thu"]);
        (await Names("sortBy=productionGroupName&sortDescending=true")).Count.ShouldBe(2);
        (await Names("searchText=tia%20to")).ShouldBe(["Tía tô vụ xuân"]);
        (await Names("from=2099-07-15&sortBy=startDate")).ShouldBe(["Vụ hè thu"]);
        (await Names($"seasonId={spring}")).ShouldBe(["Tía tô vụ xuân"]);
        (await Names($"productionGroupId={group2}")).ShouldBeEmpty();
        (await Api.ItemsAsync("cost-plans?sortBy=totalEstimate")).Select(i => i.GetProperty("totalEstimate").GetDecimal()).ShouldBe([40_000m, 60_000m]);

        var summary = (await Api.GetAsync("cost-plans/summary")).Data;
        summary.GetProperty("planCount").GetInt32().ShouldBe(2);
        summary.GetProperty("totalEstimate").GetDecimal().ShouldBe(100_000m, "cộng các dòng đang lọc");
        (summary.GetProperty("householdCount").GetInt32(), summary.GetProperty("plotCount").GetInt32()).ShouldBe((2, 2));
        (await Api.GetAsync("cost-plans/summary?from=2099-07-15")).Data.GetProperty("totalEstimate").GetDecimal().ShouldBe(60_000m);
        var empty = (await Api.GetAsync("cost-plans/summary?searchText=khong-co")).Data;
        (empty.GetProperty("planCount").GetInt32(), empty.GetProperty("totalEstimate").GetDecimal()).ShouldBe((0, 0m));
        summer.ShouldNotBe(Guid.Empty);
    }

    [Fact]
    public async Task CostPlans_AreReadOnly_ValidateTheirQuery_AndUnknownPlansAre404()
    {
        var world = await Host.WorldAsync(Api);
        await Api.RunningSeasonAsync(world);
        var planId = (await Api.ItemsAsync("cost-plans")).Single().GetProperty("id").GetGuid();

        var post = await Api.PostAsync("cost-plans", new { name = "x" });
        var put = await Api.PutAsync($"cost-plans/{planId}", new { name = "x" });
        var delete = await Api.DeleteAsync($"cost-plans/{planId}");
        var badKind = await Api.GetAsync($"cost-plans/{planId}/lines?kind=OTHER");
        var badSort = await Api.GetAsync($"cost-plans/{planId}/lines?sortBy=password");
        var unknown = await Api.GetAsync($"cost-plans/{Guid.NewGuid()}");
        var unknownLines = await Api.GetAsync($"cost-plans/{Guid.NewGuid()}/lines");

        foreach (var reply in new[] { post, put, delete })
            reply.Status.ShouldBeOneOf(HttpStatusCode.MethodNotAllowed, HttpStatusCode.NotFound);

        badKind.FieldCodes("Kind").ShouldBe([CommonErrors.Format.Code]);
        badSort.FieldCodes("SortBy").ShouldNotBeEmpty();
        unknown.ErrorCode.ShouldBe("NONGNGHIEP.COST_PLAN.NOT_FOUND");
        unknownLines.Status.ShouldBe(HttpStatusCode.NotFound);
    }

    // ---- Quyền và phạm vi của hai kế hoạch ---------------------------------------------------------------------------------------------------

    [Fact]
    public async Task ThePlanEndpoints_NeedTheirOwnReadKey_AndTheCostKeyIsSeparateFromTheProductionKey_KHCP_BR_07()
    {
        var world = await Host.WorldAsync(Api);
        await Api.RunningSeasonAsync(world);
        var productionId = (await Api.ItemsAsync("production-plans")).Single().GetProperty("id").GetGuid();
        var costId = (await Api.ItemsAsync("cost-plans")).Single().GetProperty("id").GetGuid();
        var productionOnly = await Host.LoginWithPermissionsAsync("chi.sx", Key("production-plans", "read"));
        var costOnly = await Host.LoginWithPermissionsAsync("chi.cp", Key("cost-plans", "read"));
        var seasonsOnly = await Host.LoginWithPermissionsAsync("chi.mv", Key("seasons", "read"));

        (await productionOnly.GetAsync("production-plans")).Status.ShouldBe(HttpStatusCode.OK);
        (await productionOnly.GetAsync($"production-plans/{productionId}")).Status.ShouldBe(HttpStatusCode.OK);
        (await productionOnly.GetAsync("production-plans/summary")).Status.ShouldBe(HttpStatusCode.OK);
        (await productionOnly.GetAsync("cost-plans")).Status.ShouldBe(HttpStatusCode.Forbidden, "xem kế hoạch sản xuất không mở kế hoạch chi phí");
        (await productionOnly.GetAsync("seasons")).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await costOnly.GetAsync("cost-plans")).Status.ShouldBe(HttpStatusCode.OK);
        (await costOnly.GetAsync($"cost-plans/{costId}")).Status.ShouldBe(HttpStatusCode.OK);
        (await costOnly.GetAsync($"cost-plans/{costId}/lines")).Status.ShouldBe(HttpStatusCode.OK);
        (await costOnly.GetAsync("cost-plans/summary")).Status.ShouldBe(HttpStatusCode.OK);
        (await costOnly.GetAsync("production-plans")).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await seasonsOnly.GetAsync("production-plans")).Status.ShouldBe(HttpStatusCode.Forbidden, "xem mùa vụ không mở kế hoạch");
        (await seasonsOnly.GetAsync("cost-plans")).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await Host.Anonymous().GetAsync("cost-plans")).Status.ShouldBe(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task ALinkedHouseholdWithReadKeys_SeesOnlyThePlansOfSeasonsWithItsOwnPlots_AndItsOwnNumbers_P2_BR_07()
    {
        var world = await Host.WorldAsync(Api);
        var both = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Vụ hai hộ", plotIds: [world.Plot1, world.Plot2], launch: true));
        var onlyB = await Api.CreateSeasonAsync(
            SeasonBody(world.GroupId, world.ProcessId, "Vụ chỉ hộ B", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-15", harvestTo: "2099-09-15", lastLaunch: "2099-07-05", plotIds: [world.Plot2], launch: true));
        var account = await Host.LoginWithPermissionsAndIdAsync("nong.ho.kh", Key("production-plans", "read"), Key("cost-plans", "read"));
        await Host.LinkHouseholdAsync(world.Household1, account.UserId);
        var bothPlan = (await Api.SeasonAsync(both)).GetProperty("productionPlanId").GetGuid();
        var onlyBPlan = (await Api.SeasonAsync(onlyB)).GetProperty("productionPlanId").GetGuid();
        var onlyBCost = (await Api.SeasonAsync(onlyB)).GetProperty("costPlanId").GetGuid();

        var plans = await account.Api.ItemsAsync("production-plans");
        var costs = await account.Api.ItemsAsync("cost-plans");
        var detail = await account.Api.GetAsync($"production-plans/{bothPlan}");

        plans.Strings("seasonName").ShouldBe(["Vụ hai hộ"]);
        (plans[0].GetProperty("householdCount").GetInt32(), plans[0].GetProperty("plotCount").GetInt32(), plans[0].GetProperty("areaHa").GetDecimal()).ShouldBe((1, 1, Plot1Area), "chỉ vườn của hộ A");
        costs.Strings("seasonName").ShouldBe(["Vụ hai hộ"]);
        detail.Data.GetProperty("plots").Ids("plotId").ShouldBe([world.Plot1]);
        (await account.Api.GetAsync($"production-plans/{onlyBPlan}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await account.Api.GetAsync($"cost-plans/{onlyBCost}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await account.Api.GetAsync($"cost-plans/{onlyBCost}/lines")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await account.Api.GetAsync("production-plans/summary")).Data.GetProperty("planCount").GetInt32().ShouldBe(1);
        (await Api.GetAsync("production-plans/summary")).Data.GetProperty("planCount").GetInt32().ShouldBe(2);
    }
}
