using System.Net;
using System.Text.Json;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.OrganizationKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.ProcessKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.SeasonKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.TaskKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Công việc qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/tasks.md; nghiệp vụ spec/nong-nghiep/cong-viec/business-rules.md (CV-AC-*): đọc và đếm theo trạng thái, vòng đời báo xong → chờ duyệt → duyệt / làm lại,
// Quá hạn tính khi đọc, công việc phát sinh, hộ Ngừng hoạt động, phạm vi nông hộ, quyền từng khoá, và việc đếm công việc bắt buộc khi Hoàn thành mùa vụ. Thế giới mẫu: SeasonKit.WorldAsync — quy trình hai công việc ("Bón phân" bắt buộc,
// có nhân công và vật tư; "Tưới nước"), hai vườn 1 ha và 1,5 ha của hai hộ A, B. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class TaskEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static string Key(string action) => CatalogKit.Key("tasks", action);

    // Tài khoản liên kết một nông hộ, mang các khoá cho trước.
    private async Task<NongNghiepApi> LinkedAsync(Guid householdId, params string[] actions)
    {
        var account = await Host.LoginWithPermissionsAndIdAsync("nong.ho", [.. actions.Select(Key)]);
        await Host.LinkHouseholdAsync(householdId, account.UserId);
        return account.Api;
    }

    // ---- Đọc, đếm, lọc ---------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task ProcessTasks_AreListedWithTheirSource_AndCountedByStatus_CV_AC_01_2_01_4()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);

        var list = (await Api.GetAsync($"tasks?seasonId={season}&source=PROCESS")).Data;
        var summary = (await Api.GetAsync($"tasks/summary?seasonId={season}")).Data;

        list.GetProperty("totalCount").GetInt32().ShouldBe(4, "hai công việc mẫu × hai vườn");
        foreach (var item in list.GetProperty("items").EnumerateArray())
        {
            item.GetProperty("source").GetString().ShouldBe("PROCESS");
            item.GetProperty("status").GetString().ShouldBe("NOT_STARTED");
            item.GetProperty("displayStatus").GetString().ShouldBe("NOT_STARTED");
            item.GetProperty("isOverdue").GetBoolean().ShouldBeFalse();
            item.GetProperty("reason").ValueKind.ShouldBe(JsonValueKind.Null, "việc theo quy trình không có lý do phát sinh");
            item.GetProperty("actualDate").ValueKind.ShouldBe(JsonValueKind.Null, "chưa có ngày thực hiện");
            item.GetProperty("seasonName").GetString().ShouldBe("Tía tô vụ xuân");
        }

        (summary.GetProperty("all").GetInt32(), summary.GetProperty("notStarted").GetInt32(), summary.GetProperty("pending").GetInt32(), summary.GetProperty("rework").GetInt32(), summary.GetProperty("overdue").GetInt32(), summary.GetProperty("completed").GetInt32())
            .ShouldBe((4, 4, 0, 0, 0, 0));
        (await Api.GetAsync($"tasks?seasonId={season}&source=EXTRA")).Data.GetProperty("totalCount").GetInt32().ShouldBe(0, "chưa có công việc phát sinh");
    }

    [Fact]
    public async Task TheDetailOfAProcessTask_ReadsLaborAndMaterialsFromTheTemplate_AndComputesTheNeed_CV_BR_13()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var onPlot2 = await Host.ProcessTaskAsync(season, world.Plot2, "Bón phân");

        var data = await Api.TaskAsync(onPlot2);

        data.GetProperty("name").GetString().ShouldBe("Bón phân");
        data.GetProperty("householdName").GetString().ShouldBe("Nông hộ B");
        data.GetProperty("plotName").GetString().ShouldBe("Vườn B");
        data.GetProperty("plotAreaHa").GetDecimal().ShouldBe(Plot2Area);
        data.GetProperty("isRequired").GetBoolean().ShouldBeTrue();
        data.GetProperty("baseUnit").GetString().ShouldNotBeNullOrWhiteSpace("đơn vị cơ sở lấy theo loài của mùa vụ");
        data.GetProperty("laborCostType").GetString().ShouldBe("Công bón");
        data.GetProperty("laborNorm").GetDecimal().ShouldBe(8m);
        var material = data.GetProperty("materials").EnumerateArray().Single();
        material.GetProperty("materialGroup").GetString().ShouldBe("FERTILIZER");
        material.GetProperty("materialId").GetGuid().ShouldBe(world.FertilizerId);
        material.GetProperty("materialName").GetString().ShouldBe("Phân bón 1");
        material.GetProperty("norm").GetDecimal().ShouldBe(2m);
        material.GetProperty("requirement").GetDecimal().ShouldBe(2m * Plot2Area, "nhu cầu = định mức × diện tích vườn");

        data.GetProperty("plannedStartDate").GetString().ShouldBe("2099-03-01");
        var listed = (await Api.GetAsync($"tasks?seasonId={season}")).Data.GetProperty("items")[0];
        listed.TryGetProperty("materials", out var listedMaterials).ShouldBeTrue();
        listedMaterials.ValueKind.ShouldBe(JsonValueKind.Null, "danh sách không mang vật tư");
    }

    [Fact]
    public async Task TheList_FiltersBySearchText_Plot_Household_AndSortsByTheAllowlist_CV_AC_01_3()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);

        (await Api.GetAsync($"tasks?searchText=bon phan")).Data.GetProperty("totalCount").GetInt32().ShouldBe(2, "tên công việc, không phân biệt dấu");
        (await Api.GetAsync($"tasks?searchText=N%C3%B4ng%20h%E1%BB%99%20B")).Data.GetProperty("totalCount").GetInt32().ShouldBe(2, "tên nông hộ");
        (await Api.GetAsync($"tasks?plotId={world.Plot1}")).Data.GetProperty("totalCount").GetInt32().ShouldBe(2);
        (await Api.GetAsync($"tasks?householdId={world.Household2}&seasonId={season}")).Data.GetProperty("totalCount").GetInt32().ShouldBe(2);
        (await Api.GetAsync($"tasks?productionGroupId={world.GroupId}")).Data.GetProperty("totalCount").GetInt32().ShouldBe(4);
        (await Api.GetAsync($"tasks?searchText=khong-co-viec-nay")).Data.GetProperty("totalCount").GetInt32().ShouldBe(0, "CV-AC-01.9");

        var byName = (await Api.GetAsync("tasks?sortBy=name&sortDescending=true")).Data.GetProperty("items").Strings("name");
        byName.ShouldBe(["Tưới nước", "Tưới nước", "Bón phân", "Bón phân"]);
        (await Api.GetAsync("tasks?sortBy=version")).Status.ShouldBe(HttpStatusCode.BadRequest);
        (await Api.GetAsync("tasks?source=KHAC")).Status.ShouldBe(HttpStatusCode.BadRequest);
        (await Api.GetAsync("tasks?status=PENDING&status=KHONG_CO")).Status.ShouldBe(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task TheDateFilters_UsePlannedRangeOverlap_AndTheDoneDate_CV_AC_01_3()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var done = await Host.ProcessTaskAsync(season, world.Plot1, "Bón phân");
        (await Api.ReportTaskAsync(done, Iso(Today))).Status.ShouldBe(HttpStatusCode.OK);

        // Bón phân: ngày 1–3 từ 2099-03-01 → 2099-03-01..2099-03-03; Tưới nước: 2099-03-05..2099-03-07.
        (await Api.GetAsync("tasks?plannedFrom=2099-03-03&plannedTo=2099-03-04")).Data.GetProperty("totalCount").GetInt32().ShouldBe(2, "giao ở ngày biên 03/03: hai việc Bón phân");
        (await Api.GetAsync("tasks?plannedFrom=2099-03-08")).Data.GetProperty("totalCount").GetInt32().ShouldBe(0);
        (await Api.GetAsync($"tasks?doneFrom={Iso(Today)}&doneTo={Iso(Today)}")).Data.GetProperty("items").Ids("id").ShouldBe([done]);
        (await Api.GetAsync($"tasks?doneFrom={Iso(Today.AddDays(1))}")).Data.GetProperty("totalCount").GetInt32().ShouldBe(0);

        var reversed = await Api.GetAsync("tasks?plannedFrom=2099-03-05&plannedTo=2099-03-01");
        reversed.Status.ShouldBe(HttpStatusCode.BadRequest);
        reversed.FieldCodes("PlannedTo").ShouldContain("CORE.VALIDATION.DATE_RANGE_INVALID");
    }

    [Fact]
    public async Task ADeletedOrUnknownTask_IsNotFound_AndNoDeleteRouteExists_CV_BR_14()
    {
        var world = await Host.WorldAsync(Api);
        await Api.RunningSeasonAsync(world);

        var missing = await Api.GetAsync($"tasks/{Guid.NewGuid()}");

        missing.Status.ShouldBe(HttpStatusCode.NotFound);
        missing.ErrorCode.ShouldBe("NONGNGHIEP.TASK.NOT_FOUND");
        var any = (await Api.GetAsync("tasks")).Data.GetProperty("items")[0].GetProperty("id").GetGuid();
        ((int)(await Api.DeleteAsync($"tasks/{any}")).Status).ShouldBeGreaterThanOrEqualTo(404, "không có xoá công việc");
    }

    // ---- Báo hoàn thành, duyệt, làm lại ----------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Report_OfATaskWithoutTheApprovalFlag_CompletesAtOnce_AndRecordsWhoAndWhen_CV_AC_03_8()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var task = await Host.ProcessTaskAsync(season, world.Plot1, "Tưới nước");

        var reply = await Api.ReportTaskAsync(task, Iso(Today), "Đã tưới");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var data = await Api.TaskAsync(task);
        data.GetProperty("status").GetString().ShouldBe("COMPLETED");
        data.GetProperty("actualDate").GetString().ShouldBe(Iso(Today));
        data.GetProperty("reportNote").GetString().ShouldBe("Đã tưới");
        data.GetProperty("reportedBy").GetString().ShouldBe(Host.Tenant.AdminUserName);
        data.GetProperty("reportedAt").ValueKind.ShouldBe(JsonValueKind.String);
        (await Host.AuditCountAsync("nong-nghiep.task.report")).ShouldBe(1);
        (await Api.GetAsync($"tasks/summary?seasonId={season}")).Data.GetProperty("completed").GetInt32().ShouldBe(1);
    }

    [Fact]
    public async Task Report_OfATaskWithTheApprovalFlag_GoesPending_ThenAnotherUserApproves_CV_AC_03_1_03_4()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var task = await Host.ProcessTaskAsync(season, world.Plot1, "Bón phân");
        await Host.SetNeedsApprovalAsync(task);
        var technician = await Host.LoginWithPermissionsAndIdAsync("ky.thuat", Key("read"), Key("approve"));

        (await Api.ReportTaskAsync(task)).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.TaskStatusAsync(task)).ShouldBe("PENDING_APPROVAL");
        (await Api.GetAsync($"tasks/summary?seasonId={season}")).Data.GetProperty("pending").GetInt32().ShouldBe(1);
        (await Api.GetAsync("tasks?status=PENDING")).Data.GetProperty("items").Ids("id").ShouldBe([task], "bấm tab Chờ duyệt chỉ ra việc đó (CV-AC-01.5)");

        var approved = await technician.Api.ApproveTaskAsync(task);

        approved.Status.ShouldBe(HttpStatusCode.OK, approved.Describe());
        var data = await Api.TaskAsync(task);
        data.GetProperty("status").GetString().ShouldBe("COMPLETED");
        data.GetProperty("approvedBy").GetString().ShouldBe(technician.UserName);
        data.GetProperty("approvedAt").ValueKind.ShouldBe(JsonValueKind.String);
        (await Host.AuditCountAsync("nong-nghiep.task.approve")).ShouldBe(1);
    }

    [Fact]
    public async Task Approve_ByTheReporter_IsRefused_AndASecondApprovalChangesNothing_CV_AC_03_7_03_11_03_13()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var task = await Host.ProcessTaskAsync(season, world.Plot1, "Bón phân");
        await Host.SetNeedsApprovalAsync(task);
        var technician = await Host.LoginWithPermissionsAndIdAsync("ky.thuat", Key("read"), Key("approve"));
        (await Api.ReportTaskAsync(task)).Status.ShouldBe(HttpStatusCode.OK);

        var self = await Api.ApproveTaskAsync(task);
        self.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, self.Describe());
        self.ErrorCode.ShouldBe("NONGNGHIEP.TASK.SELF_APPROVAL");
        (await Api.TaskStatusAsync(task)).ShouldBe("PENDING_APPROVAL");

        (await technician.Api.ApproveTaskAsync(task)).Status.ShouldBe(HttpStatusCode.OK);
        var again = await technician.Api.ApproveTaskAsync(task);
        again.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, again.Describe());
        again.ErrorCode.ShouldBe("NONGNGHIEP.TASK.INVALID_STATUS");
        again.Response!.StatusCode.ShouldBe(HttpStatusCode.UnprocessableEntity);
    }

    [Fact]
    public async Task Approve_WithAStaleVersion_IsAConflict_NotAnApprovalOfTheChangedTask_CV_AC_03_13()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var task = await Host.ProcessTaskAsync(season, world.Plot1, "Bón phân");
        await Host.SetNeedsApprovalAsync(task);
        var technician = await Host.LoginWithPermissionsAndIdAsync("ky.thuat", Key("read"), Key("approve"));
        (await Api.ReportTaskAsync(task)).Status.ShouldBe(HttpStatusCode.OK);
        var stale = await Api.TaskVersionAsync(task);

        // Người khác sửa ngày dự kiến sau khi kỹ thuật viên đã mở việc: việc vẫn Chờ duyệt nhưng token đồng thời đã đổi.
        (await Api.PutAsync($"tasks/{task}", new { plannedStartDate = "2099-03-10", plannedEndDate = "2099-03-12", version = stale })).Status.ShouldBe(HttpStatusCode.OK);

        var late = await technician.Api.PostAsync($"tasks/{task}/approve", new { version = stale });

        late.Status.ShouldBe(HttpStatusCode.Conflict, late.Describe());
        late.ErrorCode.ShouldBe("CORE.CONCURRENCY.CONFLICT");
        (await technician.Api.PostAsync($"tasks/{task}/approve", new { })).ErrorCode.ShouldBe("CORE.CONCURRENCY.CONFLICT", "thiếu version cũng là xung đột");
        (await Api.TaskStatusAsync(task)).ShouldBe("PENDING_APPROVAL");
        (await technician.Api.ApproveTaskAsync(task)).Status.ShouldBe(HttpStatusCode.OK, "đọc lại version mới thì duyệt được");
    }

    [Fact]
    public async Task Rework_NeedsAReason_WithinFiveHundred_ThenTheHouseholdReportsAgain_CV_AC_03_5_03_6_03_16()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var task = await Host.ProcessTaskAsync(season, world.Plot1, "Bón phân");
        await Host.SetNeedsApprovalAsync(task);
        var technician = await Host.LoginWithPermissionsAndIdAsync("ky.thuat", Key("read"), Key("approve"));
        (await Api.ReportTaskAsync(task)).Status.ShouldBe(HttpStatusCode.OK);

        var blank = await technician.Api.ReworkTaskAsync(task, "   ");
        blank.Status.ShouldBe(HttpStatusCode.BadRequest, blank.Describe());
        blank.FieldCodes("Reason").ShouldContain("CORE.VALIDATION.REQUIRED");
        var tooLong = await technician.Api.ReworkTaskAsync(task, new string('x', 501));
        tooLong.FieldCodes("Reason").ShouldContain("CORE.VALIDATION.MAX_LENGTH");
        (await Api.TaskStatusAsync(task)).ShouldBe("PENDING_APPROVAL");

        (await technician.Api.ReworkTaskAsync(task, new string('x', 500))).Status.ShouldBe(HttpStatusCode.OK);
        var data = await Api.TaskAsync(task);
        data.GetProperty("status").GetString().ShouldBe("REWORK");
        data.GetProperty("reworkReason").GetString()!.Length.ShouldBe(500);
        (await Api.GetAsync("tasks?status=REWORK")).Data.GetProperty("items").Ids("id").ShouldBe([task]);

        (await Api.ReportTaskAsync(task, note: "Đã làm lại")).Status.ShouldBe(HttpStatusCode.OK);
        var again = await Api.TaskAsync(task);
        again.GetProperty("status").GetString().ShouldBe("PENDING_APPROVAL");
        again.GetProperty("reworkReason").ValueKind.ShouldBe(JsonValueKind.Null, "báo lại thì lý do làm lại được xoá");
        (await Host.AuditCountAsync("nong-nghiep.task.rework")).ShouldBe(1);
    }

    [Fact]
    public async Task Report_Validates_TheDoneDate_AndTheNote_CV_AC_03_2_03_3_03_17()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var task = await Host.ProcessTaskAsync(season, world.Plot1, "Tưới nước");
        var version = await Api.TaskVersionAsync(task);

        var blank = await Api.PostAsync($"tasks/{task}/report", new { version });
        blank.Status.ShouldBe(HttpStatusCode.BadRequest, blank.Describe());
        blank.FieldCodes("DoneDate").ShouldContain("CORE.VALIDATION.REQUIRED");

        var future = await Api.ReportTaskAsync(task, Iso(Today.AddDays(2)), version: version);
        future.Status.ShouldBe(HttpStatusCode.BadRequest, future.Describe());
        future.FieldCodes("DoneDate").ShouldContain("NONGNGHIEP.TASK.DONE_DATE_IN_FUTURE");

        var longNote = await Api.ReportTaskAsync(task, Iso(Today), new string('a', 501), version);
        longNote.FieldCodes("Note").ShouldContain("CORE.VALIDATION.MAX_LENGTH");
        (await Api.TaskStatusAsync(task)).ShouldBe("NOT_STARTED", "không lưu gì");
    }

    [Fact]
    public async Task OverdueIsComputedOnRead_NeverOverridesPending_AndOverlapsWithRework_CV_BR_07_P2_Q43()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var technician = await Host.LoginWithPermissionsAndIdAsync("ky.thuat", Key("read"), Key("approve"));
        var past = Iso(Today.AddDays(-3));
        var ids = await Api.CreateExtraAsync(ExtraBody(season, [world.Plot1, world.Plot2], start: Iso(Today.AddDays(-5)), end: past, name: "Việc trễ"));
        var overdueOnly = ids[0];
        var pending = ids[1];
        await Host.SetNeedsApprovalAsync(pending);
        (await Api.ReportTaskAsync(pending)).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.TaskAsync(overdueOnly)).GetProperty("displayStatus").GetString().ShouldBe("OVERDUE");
        var pendingRow = await Api.TaskAsync(pending);
        pendingRow.GetProperty("status").GetString().ShouldBe("PENDING_APPROVAL");
        pendingRow.GetProperty("isOverdue").GetBoolean().ShouldBeFalse("Chờ duyệt không bị đè thành Quá hạn (CV-AC-01.13)");
        pendingRow.GetProperty("displayStatus").GetString().ShouldBe("PENDING_APPROVAL");

        (await Api.GetAsync($"tasks?seasonId={season}&source=EXTRA&status=OVERDUE")).Data.GetProperty("items").Ids("id").ShouldBe([overdueOnly]);

        // Làm lại một việc đã quá hạn: vừa Yêu cầu làm lại vừa Quá hạn — hai nhóm lọc chồng nhau.
        (await technician.Api.ReworkTaskAsync(pending, "Làm lại")).Status.ShouldBe(HttpStatusCode.OK);
        var summary = (await Api.GetAsync($"tasks/summary?seasonId={season}&source=EXTRA")).Data;
        (summary.GetProperty("all").GetInt32(), summary.GetProperty("rework").GetInt32(), summary.GetProperty("overdue").GetInt32(), summary.GetProperty("pending").GetInt32())
            .ShouldBe((2, 1, 2, 0));

        (await Api.ReportTaskAsync(overdueOnly)).Status.ShouldBe(HttpStatusCode.OK, "việc Quá hạn vẫn báo được (CV-AC-03.10)");
        (await Api.TaskStatusAsync(overdueOnly)).ShouldBe("COMPLETED");
    }

    [Fact]
    public async Task OperationsOnATaskOfAClosedSeason_AreRefused_WithTheSeasonStatus_CV_AC_03_12_CV_BR_12()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var task = await Host.ProcessTaskAsync(season, world.Plot1, "Bón phân");
        await Host.SetNeedsApprovalAsync(task);
        (await Api.ReportTaskAsync(task)).Status.ShouldBe(HttpStatusCode.OK);
        var other = await Host.ProcessTaskAsync(season, world.Plot1, "Tưới nước");
        var technician = await Host.LoginWithPermissionsAndIdAsync("ky.thuat", Key("read"), Key("approve"));
        (await Api.CancelSeasonAsync(season)).Status.ShouldBe(HttpStatusCode.OK);

        var replies = new[]
        {
            await Api.ReportTaskAsync(other),
            await technician.Api.ApproveTaskAsync(task),
            await technician.Api.ReworkTaskAsync(task, "Làm lại"),
            await Api.PutAsync($"tasks/{other}", new { plannedStartDate = "2099-03-02", plannedEndDate = "2099-03-03", version = await Api.TaskVersionAsync(other) }),
        };

        foreach (var reply in replies)
        {
            reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
            reply.ErrorCode.ShouldBe("NONGNGHIEP.TASK.SEASON_NOT_IN_SEASON");
            reply.ErrorParam("Status").ShouldBe("CANCELLED");
        }

        (await Api.TaskStatusAsync(other)).ShouldBe("NOT_STARTED");
    }

    // ---- Công việc phát sinh ---------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task CreateExtra_SpawnsOneTaskPerChosenPlot_WithTheContentAndMaterials_CV_AC_04_1_04_6()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);

        var ids = await Api.CreateExtraAsync(ExtraBody(
            season, [world.Plot1, world.Plot2], reason: "Dịch bệnh, dịch hại", name: "  Phun  thuốc ", instruction: "Phun buổi chiều", required: true, technicalCheck: true,
            laborType: "Công phun", laborNorm: 4m, materials: [Material("FERTILIZER", world.FertilizerId, 1.5m)]));

        ids.Count.ShouldBe(2);
        var first = await Api.TaskAsync(ids[0]);
        first.GetProperty("source").GetString().ShouldBe("EXTRA");
        first.GetProperty("reason").GetString().ShouldBe("DISEASE_PEST", "nhãn tiếng Việt chuẩn hoá về mã");
        first.GetProperty("name").GetString().ShouldBe("Phun thuốc");
        first.GetProperty("status").GetString().ShouldBe("NOT_STARTED");
        first.GetProperty("isRequired").GetBoolean().ShouldBeTrue();
        first.GetProperty("needsTechnicalCheck").GetBoolean().ShouldBeTrue();
        first.GetProperty("needsApproval").GetBoolean().ShouldBeFalse();
        (first.GetProperty("plannedStartDate").GetString(), first.GetProperty("plannedEndDate").GetString()).ShouldBe(("2099-04-10", "2099-04-12"));
        first.GetProperty("laborCostType").GetString().ShouldBe("Công phun");
        first.GetProperty("laborNorm").GetDecimal().ShouldBe(4m);
        var material = first.GetProperty("materials").EnumerateArray().Single();
        material.GetProperty("norm").GetDecimal().ShouldBe(1.5m);
        material.GetProperty("materialName").GetString().ShouldBe("Phân bón 1");
        var households = (await Api.GetAsync($"tasks?source=EXTRA&seasonId={season}")).Data.GetProperty("items").Strings("householdName");
        households.OrderBy(h => h).ToList().ShouldBe(["Nông hộ A", "Nông hộ B"], "mỗi vườn một dòng, đúng nông hộ của nó");
        (await Host.AuditCountAsync("nong-nghiep.task.create")).ShouldBe(2);

        (await Api.GetAsync($"tasks/summary?source=EXTRA&seasonId={season}")).Data.GetProperty("all").GetInt32().ShouldBe(2, "tab Công việc phát sinh đếm riêng (CV-AC-01.6)");
        (await Api.GetAsync($"tasks/summary?source=PROCESS&seasonId={season}")).Data.GetProperty("all").GetInt32().ShouldBe(4);
    }

    [Fact]
    public async Task CreateExtra_RefusesWhatTheSpecRefuses_WithTheFieldThatIsWrong_CV_AC_04_3_04_4_04_7_04_9()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);

        var empty = await Api.PostAsync("tasks", new { seasonId = Guid.Empty });
        empty.Status.ShouldBe(HttpStatusCode.BadRequest, empty.Describe());
        foreach (var field in new[] { "SeasonId", "Reason", "Name", "PlannedStartDate", "PlannedEndDate", "PlotIds" })
            empty.FieldCodes(field).ShouldContain("CORE.VALIDATION.REQUIRED", field);

        (await Api.PostAsync("tasks", ExtraBody(season, [world.Plot1], reason: "KHONG_CO"))).FieldCodes("Reason").ShouldContain("CORE.VALIDATION.FORMAT");
        (await Api.PostAsync("tasks", ExtraBody(season, [world.Plot1], start: "2099-04-12", end: "2099-04-10"))).FieldCodes("PlannedEndDate").ShouldContain("NONGNGHIEP.TASK.END_BEFORE_START");
        (await Api.PostAsync("tasks", ExtraBody(season, [world.Plot1], reason: "OTHER"))).FieldCodes("Instruction").ShouldContain("NONGNGHIEP.TASK.OTHER_REASON_NEEDS_NOTE");
        (await Api.PostAsync("tasks", ExtraBody(season, [world.Plot1], reason: "OTHER", instruction: "Gãy cành"))).Status.ShouldBe(HttpStatusCode.Created);
        (await Api.PostAsync("tasks", ExtraBody(season, [world.Plot1], name: new string('a', 201)))).FieldCodes("Name").ShouldContain("CORE.VALIDATION.MAX_LENGTH");
        (await Api.PostAsync("tasks", ExtraBody(season, [world.Plot1], instruction: new string('a', 1001)))).FieldCodes("Instruction").ShouldContain("CORE.VALIDATION.MAX_LENGTH");
        (await Api.PostAsync("tasks", ExtraBody(season, [world.Plot1], laborType: new string('a', 101)))).FieldCodes("LaborCostType").ShouldContain("CORE.VALIDATION.MAX_LENGTH");
        (await Api.PostAsync("tasks", ExtraBody(season, [world.Plot1, world.Plot1]))).FieldCodes("PlotIds").ShouldContain("CORE.VALIDATION.DUPLICATE_ITEMS");
        (await Api.PostAsync("tasks", ExtraBody(season, []))).FieldCodes("PlotIds").ShouldContain("CORE.VALIDATION.REQUIRED", "phải chọn ≥ 1 vườn");
        (await Host.CountRowsAsync("season_task", "source = 'EXTRA'")).ShouldBe(1, "chỉ ca OTHER có ghi chú lưu được");
    }

    [Fact]
    public async Task CreateExtra_ChecksTheSeasonThePlotsAndTheMaterials_CV_AC_04_5_04_8()
    {
        var world = await Host.WorldAsync(Api);
        var running = await Api.RunningSeasonAsync(world);
        var created = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Chưa khởi chạy", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-15", harvestTo: "2099-09-15", lastLaunch: "2099-07-05", plotIds: [world.Plot1]));
        var otherWorld = await Host.WorldAsync(Api, "2");
        var otherPlot = otherWorld.Plot1;

        var notRunning = await Api.PostAsync("tasks", ExtraBody(created, [world.Plot1]));
        notRunning.FieldCodes("SeasonId").ShouldContain("NONGNGHIEP.TASK.SEASON_NOT_IN_SEASON");
        notRunning.FieldParam("SeasonId", "Status").ShouldBe("CREATED");
        (await Api.PostAsync("tasks", ExtraBody(Guid.NewGuid(), [world.Plot1]))).FieldCodes("SeasonId").ShouldContain("NONGNGHIEP.TASK.SEASON_NOT_FOUND");

        var foreign = await Api.PostAsync("tasks", ExtraBody(running, [world.Plot1, otherPlot]));
        foreign.FieldCodes("PlotIds[1]").ShouldContain("NONGNGHIEP.TASK.PLOT_NOT_IN_SEASON");

        var unknown = await Api.PostAsync("tasks", ExtraBody(running, [world.Plot1], materials: [Material("FERTILIZER", Guid.NewGuid(), 1m)]));
        unknown.FieldCodes("Materials[0].MaterialId").ShouldContain("NONGNGHIEP.TASK.MATERIAL_NOT_FOUND");
        (await Api.PostAsync("tasks", ExtraBody(running, [world.Plot1], materials: [Material("FERTILIZER", world.FertilizerId, 1m), Material("FERTILIZER", world.FertilizerId, 2m)])))
            .FieldCodes("Materials").ShouldContain("CORE.VALIDATION.DUPLICATE_ITEMS");
        (await Api.PostAsync("tasks", ExtraBody(running, [world.Plot1], materials: [Material("KHONG_CO", world.FertilizerId, 1m)]))).FieldCodes("Materials[0].MaterialGroup").ShouldContain("CORE.VALIDATION.FORMAT");
        (await Api.PostAsync("tasks", ExtraBody(running, [world.Plot1], materials: [Material("FERTILIZER", world.FertilizerId, -1m)]))).FieldCodes("Materials[0].Norm").ShouldContain("CORE.VALIDATION.FORMAT");
        (await Host.CountRowsAsync("season_task", "source = 'EXTRA'")).ShouldBe(0, "mọi lệnh lỗi đều không lưu gì");

        (await Api.PostAsync("tasks", ExtraBody(running, [world.Plot1]))).Status.ShouldBe(HttpStatusCode.Created, "vật tư để rỗng được");
    }

    [Fact]
    public async Task APendingExtraTask_CannotBeReported_UntilItIsApproved_ThenItCanBeDone_CV_AC_04_10_04_14()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        await Host.RequireExtraApprovalAsync(world.ProcessId);
        var household = await LinkedAsync(world.Household1, "read", "create", "report");
        var manager = await Host.LoginWithPermissionsAndIdAsync("quan.ly", Key("read"), Key("approve"));

        var ids = await household.CreateExtraAsync(ExtraBody(season, [world.Plot1], required: true, technicalCheck: true));

        var row = await household.TaskAsync(ids.Single());
        row.GetProperty("status").GetString().ShouldBe("PENDING_EXTRA", "hộ tạo, quy trình bật cờ duyệt phát sinh");
        row.GetProperty("isRequired").GetBoolean().ShouldBeFalse("hộ không đặt được cờ Bắt buộc (CV-BR-16)");
        row.GetProperty("needsTechnicalCheck").GetBoolean().ShouldBeFalse("hộ không đặt được cờ Cần kỹ thuật kiểm tra");
        (await household.GetAsync("tasks?status=PENDING")).Data.GetProperty("items").Ids("id").ShouldBe([ids.Single()], "Chờ duyệt gộp cả việc phát sinh chờ duyệt (CV-AC-01.12)");
        var early = await household.ReportTaskAsync(ids.Single());
        early.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, early.Describe());
        early.ErrorCode.ShouldBe("NONGNGHIEP.TASK.INVALID_STATUS");
        var noReject = await manager.Api.ReworkTaskAsync(ids.Single(), "Từ chối");
        noReject.ErrorCode.ShouldBe("NONGNGHIEP.TASK.INVALID_STATUS", "chưa có Từ chối ở bản đầu (P2-Q43)");

        (await manager.Api.ApproveTaskAsync(ids.Single())).Status.ShouldBe(HttpStatusCode.OK);
        (await household.TaskAsync(ids.Single())).GetProperty("status").GetString().ShouldBe("NOT_STARTED");
        (await household.ReportTaskAsync(ids.Single())).Status.ShouldBe(HttpStatusCode.OK);
        (await household.TaskAsync(ids.Single())).GetProperty("status").GetString().ShouldBe("COMPLETED", "việc phát sinh không có cờ Cần phê duyệt thì báo xong là Hoàn thành");
    }

    [Fact]
    public async Task ATaskOfAStaffMember_IsNeverPending_EvenWhenTheProcessRequiresApproval_CV_AC_04_11()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        await Host.RequireExtraApprovalAsync(world.ProcessId);

        var ids = await Api.CreateExtraAsync(ExtraBody(season, [world.Plot1], required: true));

        var row = await Api.TaskAsync(ids.Single());
        row.GetProperty("status").GetString().ShouldBe("NOT_STARTED");
        row.GetProperty("isRequired").GetBoolean().ShouldBeTrue("người của nhóm đặt được cờ");
    }

    [Fact]
    public async Task APendingExtraRequiredTask_StillBlocksCompletingTheSeason_CV_BR_09()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        await Host.RequireExtraApprovalAsync(world.ProcessId);
        var household = await LinkedAsync(world.Household1, "read", "create", "report");
        await Api.CreateExtraAsync(ExtraBody(season, [world.Plot1]));
        foreach (var plot in new[] { world.Plot1, world.Plot2 })
            (await Api.ReportTaskAsync(await Host.ProcessTaskAsync(season, plot, "Bón phân"))).Status.ShouldBe(HttpStatusCode.OK);

        // Hộ tạo việc phát sinh BẮT BUỘC bằng cách người nhóm sửa cờ sau (hộ không đặt được) — dựng thẳng trong database.
        var pending = (await household.CreateExtraAsync(ExtraBody(season, [world.Plot1]))).Single();
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.season_task SET is_required = true WHERE id = @id RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("id", pending))).ShouldHaveSingleItem();

        var blocked = await Api.CompleteSeasonAsync(season);

        blocked.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, blocked.Describe());
        blocked.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.REQUIRED_TASKS_OPEN");
        blocked.ErrorParam("Count").ShouldBe("1");
    }

    [Fact]
    public async Task CompletingTheSeason_CountsTheRealRequiredTasks_ReportingThemUnblocksIt_MV_AC_04_4()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);

        var blocked = await Api.CompleteSeasonAsync(season);
        blocked.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.REQUIRED_TASKS_OPEN");
        blocked.ErrorParam("Count").ShouldBe("2", "hai việc Bón phân bắt buộc chưa xong; việc Tưới nước không bắt buộc không cản");

        foreach (var plot in new[] { world.Plot1, world.Plot2 })
            (await Api.ReportTaskAsync(await Host.ProcessTaskAsync(season, plot, "Bón phân"))).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.CompleteSeasonAsync(season)).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.SeasonAsync(season)).GetProperty("requiredTasksOpen").GetInt32().ShouldBe(0);
    }

    // ---- Sửa -------------------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Update_OfAnExtraTask_ChangesItsContent_UntilItIsCompleted_CV_AC_05_1_05_2()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var task = (await Api.CreateExtraAsync(ExtraBody(season, [world.Plot1]))).Single();

        var updated = await Api.PutAsync($"tasks/{task}", ExtraBody(season, null, reason: "Thiên tai, thời tiết", name: "Che mưa", start: "2099-05-01", end: "2099-05-02", required: true, laborType: "Công che", laborNorm: 2m, materials: [Material("FERTILIZER", world.FertilizerId, 3m)], version: await Api.TaskVersionAsync(task)));

        updated.Status.ShouldBe(HttpStatusCode.OK, updated.Describe());
        var data = await Api.TaskAsync(task);
        (data.GetProperty("reason").GetString(), data.GetProperty("name").GetString(), data.GetProperty("isRequired").GetBoolean(), data.GetProperty("plannedStartDate").GetString()).ShouldBe(("WEATHER", "Che mưa", true, "2099-05-01"));
        data.GetProperty("materials").EnumerateArray().Single().GetProperty("norm").GetDecimal().ShouldBe(3m);
        (await Host.AuditCountAsync("nong-nghiep.task.update")).ShouldBe(1);

        (await Api.ReportTaskAsync(task)).Status.ShouldBe(HttpStatusCode.OK);
        var completed = await Api.PutAsync($"tasks/{task}", ExtraBody(season, null, version: await Api.TaskVersionAsync(task)));
        completed.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, completed.Describe());
        completed.ErrorCode.ShouldBe("NONGNGHIEP.TASK.INVALID_STATUS");
    }

    [Fact]
    public async Task Update_OfAProcessTask_ChangesOnlyTheDates_AndLocksTheName_CV_AC_05_3()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var task = await Host.ProcessTaskAsync(season, world.Plot1, "Bón phân");

        var datesOnly = await Api.PutAsync($"tasks/{task}", new { plannedStartDate = "2099-03-10", plannedEndDate = "2099-03-12", version = await Api.TaskVersionAsync(task) });
        datesOnly.Status.ShouldBe(HttpStatusCode.OK, datesOnly.Describe());
        var data = await Api.TaskAsync(task);
        (data.GetProperty("plannedStartDate").GetString(), data.GetProperty("plannedEndDate").GetString(), data.GetProperty("name").GetString()).ShouldBe(("2099-03-10", "2099-03-12", "Bón phân"));

        var renamed = await Api.PutAsync($"tasks/{task}", new { name = "Tên khác", instruction = "Khác", plannedStartDate = "2099-03-10", plannedEndDate = "2099-03-12", version = await Api.TaskVersionAsync(task) });
        renamed.Status.ShouldBe(HttpStatusCode.BadRequest, renamed.Describe());
        renamed.FieldCodes("Name").ShouldContain("NONGNGHIEP.TASK.FIELD_LOCKED");
        renamed.FieldCodes("Instruction").ShouldContain("NONGNGHIEP.TASK.FIELD_LOCKED");

        var sameName = await Api.PutAsync($"tasks/{task}", new { name = "Bón phân", plannedStartDate = "2099-03-11", plannedEndDate = "2099-03-12", version = await Api.TaskVersionAsync(task) });
        sameName.Status.ShouldBe(HttpStatusCode.OK, "gửi y nguyên tên thì không bị khoá");

        var reversed = await Api.PutAsync($"tasks/{task}", new { plannedStartDate = "2099-03-12", plannedEndDate = "2099-03-10", version = await Api.TaskVersionAsync(task) });
        reversed.FieldCodes("PlannedEndDate").ShouldContain("NONGNGHIEP.TASK.END_BEFORE_START");
    }

    [Fact]
    public async Task Update_NeedsTheVersion_AndAnExtraTaskNeedsItsReasonAndName_CV_BR_01()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var task = (await Api.CreateExtraAsync(ExtraBody(season, [world.Plot1]))).Single();
        var version = await Api.TaskVersionAsync(task);

        (await Api.PutAsync($"tasks/{task}", ExtraBody(season, null))).ErrorCode.ShouldBe("CORE.CONCURRENCY.CONFLICT");
        var missing = await Api.PutAsync($"tasks/{task}", new { plannedStartDate = "2099-05-01", plannedEndDate = "2099-05-02", version });
        missing.Status.ShouldBe(HttpStatusCode.BadRequest, missing.Describe());
        missing.FieldCodes("Reason").ShouldContain("CORE.VALIDATION.REQUIRED");
        missing.FieldCodes("Name").ShouldContain("CORE.VALIDATION.REQUIRED");
        (await Api.PutAsync($"tasks/{Guid.NewGuid()}", ExtraBody(season, null, version: version))).ErrorCode.ShouldBe("NONGNGHIEP.TASK.NOT_FOUND");
    }

    // ---- Phạm vi nông hộ -------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task ALinkedHousehold_SeesOnlyItsOwnTasks_ListCountsAndDetail_CV_AC_01_10_01_11()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var extraOfB = (await Api.CreateExtraAsync(ExtraBody(season, [world.Plot2]))).Single();
        var householdA = await LinkedAsync(world.Household1, "read", "report", "create");
        var ownTask = await Host.ProcessTaskAsync(season, world.Plot1, "Bón phân");
        var taskOfB = await Host.ProcessTaskAsync(season, world.Plot2, "Bón phân");

        var list = (await householdA.GetAsync("tasks")).Data;
        var summary = (await householdA.GetAsync("tasks/summary")).Data;

        list.GetProperty("totalCount").GetInt32().ShouldBe(2, "hai việc theo quy trình của hộ A; không có việc phát sinh của B");
        list.GetProperty("items").Strings("householdName").ShouldAllBe(name => name == "Nông hộ A");
        summary.GetProperty("all").GetInt32().ShouldBe(2, "số đếm chỉ tính việc của hộ A");
        (await householdA.GetAsync($"tasks?householdId={world.Household2}")).Data.GetProperty("totalCount").GetInt32().ShouldBe(0, "lọc theo hộ khác không lộ gì");
        (await householdA.GetAsync("tasks?searchText=N%C3%B4ng%20h%E1%BB%99%20B")).Data.GetProperty("totalCount").GetInt32().ShouldBe(0, "tên hộ khác không khớp");
        (await householdA.TaskAsync(ownTask)).GetProperty("householdName").GetString().ShouldBe("Nông hộ A");
        foreach (var hidden in new[] { taskOfB, extraOfB })
        {
            var reply = await householdA.GetAsync($"tasks/{hidden}");
            reply.Status.ShouldBe(HttpStatusCode.NotFound, reply.Describe());
            reply.ErrorCode.ShouldBe("NONGNGHIEP.TASK.NOT_FOUND");
        }

        (await Api.GetAsync("tasks")).Data.GetProperty("totalCount").GetInt32().ShouldBe(5, "quản trị không bị giới hạn thấy đủ");
    }

    [Fact]
    public async Task ALinkedHousehold_CannotReportATaskOfAnotherHousehold_ButReportsItsOwn_CV_AC_03_14()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var householdA = await LinkedAsync(world.Household1, "read", "report");
        var ownTask = await Host.ProcessTaskAsync(season, world.Plot1, "Bón phân");
        var taskOfB = await Host.ProcessTaskAsync(season, world.Plot2, "Bón phân");
        var versionOfB = await Api.TaskVersionAsync(taskOfB);

        var foreign = await householdA.PostAsync($"tasks/{taskOfB}/report", new { doneDate = Iso(Today), version = versionOfB });
        foreign.Status.ShouldBe(HttpStatusCode.NotFound, foreign.Describe());
        foreign.ErrorCode.ShouldBe("NONGNGHIEP.TASK.NOT_FOUND");
        (await Api.TaskStatusAsync(taskOfB)).ShouldBe("NOT_STARTED", "việc của B không đổi");

        (await householdA.ReportTaskAsync(ownTask)).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.TaskAsync(ownTask)).GetProperty("reportedBy").GetString().ShouldNotBeNullOrWhiteSpace();
    }

    [Fact]
    public async Task ALinkedHousehold_CannotApproveReworkOrUpdate_EvenWithEveryKey_CV_AC_03_15_CV_BR_15()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var household = await LinkedAsync(world.Household1, "read", "create", "update", "report", "approve");
        var task = await Host.ProcessTaskAsync(season, world.Plot1, "Bón phân");
        await Host.SetNeedsApprovalAsync(task);
        (await household.ReportTaskAsync(task)).Status.ShouldBe(HttpStatusCode.OK);
        var version = await household.TaskVersionAsync(task);

        var replies = new[]
        {
            await household.PostAsync($"tasks/{task}/approve", new { version }),
            await household.PostAsync($"tasks/{task}/rework", new { reason = "x", version }),
            await household.PutAsync($"tasks/{task}", new { plannedStartDate = "2099-03-10", plannedEndDate = "2099-03-12", version }),
        };

        foreach (var reply in replies)
        {
            reply.Status.ShouldBe(HttpStatusCode.Forbidden, reply.Describe());
            reply.ErrorCode.ShouldBe("NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY");
        }

        (await household.TaskStatusAsync(task)).ShouldBe("PENDING_APPROVAL");
    }

    [Fact]
    public async Task ALinkedHousehold_CreatesExtraTasksOnlyForItsOwnPlots_CV_AC_04_13()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var householdA = await LinkedAsync(world.Household1, "read", "create");

        var foreign = await householdA.PostAsync("tasks", ExtraBody(season, [world.Plot1, world.Plot2]));
        foreign.Status.ShouldBe(HttpStatusCode.BadRequest, foreign.Describe());
        foreign.FieldCodes("PlotIds[1]").ShouldContain("NONGNGHIEP.TASK.PLOT_NOT_IN_SEASON", "vườn của hộ B như không thuộc mùa vụ");
        (await Host.CountRowsAsync("season_task", "source = 'EXTRA'")).ShouldBe(0);

        var own = await householdA.CreateExtraAsync(ExtraBody(season, [world.Plot1]));
        (await householdA.TaskAsync(own.Single())).GetProperty("householdName").GetString().ShouldBe("Nông hộ A");
    }

    [Fact]
    public async Task ALinkedHousehold_WhoseHouseholdIsInactive_CannotCreateExtraTasks_ButStillReports_CV_AC_03_18_04_16()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var householdA = await LinkedAsync(world.Household1, "read", "create", "report");
        await Host.DeactivateHouseholdAsync(world.Household1);

        var create = await householdA.PostAsync("tasks", ExtraBody(season, [world.Plot1]));
        create.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, create.Describe());
        create.ErrorCode.ShouldBe("NONGNGHIEP.TASK.HOUSEHOLD_INACTIVE");
        (await Host.CountRowsAsync("season_task", "source = 'EXTRA'")).ShouldBe(0);

        var task = await Host.ProcessTaskAsync(season, world.Plot1, "Tưới nước");
        (await householdA.ReportTaskAsync(task)).Status.ShouldBe(HttpStatusCode.OK, "vẫn báo hoàn thành việc sẵn có");
        (await householdA.TaskAsync(task)).GetProperty("householdIsActive").GetBoolean().ShouldBeFalse();
    }

    // ---- Quyền từng khoá -------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task EveryEndpoint_NeedsItsOwnKey_CV_BR_08()
    {
        var world = await Host.WorldAsync(Api);
        var season = await Api.RunningSeasonAsync(world);
        var task = await Host.ProcessTaskAsync(season, world.Plot1, "Bón phân");
        await Host.SetNeedsApprovalAsync(task);
        var version = await Api.TaskVersionAsync(task);

        async Task<NongNghiepApi> OnlyAsync(string action) => await Host.LoginWithPermissionsAsync($"chi.{action}", Key(action));

        var readOnly = await OnlyAsync("read");
        (await readOnly.GetAsync("tasks")).Status.ShouldBe(HttpStatusCode.OK);
        (await readOnly.GetAsync("tasks/summary")).Status.ShouldBe(HttpStatusCode.OK);
        (await readOnly.GetAsync($"tasks/{task}")).Status.ShouldBe(HttpStatusCode.OK);
        (await readOnly.PostAsync("tasks", ExtraBody(season, [world.Plot1]))).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await readOnly.PutAsync($"tasks/{task}", new { version })).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await readOnly.PostAsync($"tasks/{task}/report", new { doneDate = Iso(Today), version })).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await readOnly.PostAsync($"tasks/{task}/approve", new { version })).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await readOnly.PostAsync($"tasks/{task}/rework", new { reason = "x", version })).Status.ShouldBe(HttpStatusCode.Forbidden);

        foreach (var action in new[] { "create", "update", "report", "approve" })
        {
            var only = await OnlyAsync(action);
            (await only.GetAsync("tasks")).Status.ShouldBe(HttpStatusCode.Forbidden, $"{action} không kèm read");
        }

        (await (await OnlyAsync("create")).PostAsync("tasks", ExtraBody(season, [world.Plot1]))).Status.ShouldBe(HttpStatusCode.Created);
        (await (await OnlyAsync("report")).PostAsync($"tasks/{task}/report", new { doneDate = Iso(Today), version })).Status.ShouldBe(HttpStatusCode.OK);
        (await Host.Anonymous().GetAsync("tasks")).Status.ShouldBe(HttpStatusCode.Unauthorized);
    }
}
