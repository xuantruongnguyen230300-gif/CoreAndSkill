using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.CatalogKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.OrganizationKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.SeasonKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.TaskKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Trang chủ nông nghiệp và ô chọn người phụ trách qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/home.md, staff-options.md; nghiệp vụ spec/nong-nghiep/trang-chu/business-rules.md (TC-AC-*).
// Mười một chỉ số của dashboard đơn vị, trang của tài khoản Nông hộ (chỉ đếm bản ghi của hộ mình), quyền từng khối (thiếu quyền Xem nguồn thì khối là null), cửa sổ 12 tháng, bảng mười dòng, các lần đánh giá
// của một nông hộ, và cổng "Thêm hoặc Sửa" của staff-options. Thế giới mẫu: SeasonKit.WorldAsync (hai hộ A, B trong một nhóm, mỗi hộ một vườn) kèm mùa vụ BẮT ĐẦU TRONG QUÁ KHỨ
// (TaskKit.RunningPastSeasonAsync) — công việc theo quy trình của nó có ngày dự kiến năm 2020 nên đều QUÁ HẠN. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class HomeEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static string Read(string resource) => CatalogKit.Key(resource, "read");

    // Đủ tám khoá Xem nguồn của dashboard đơn vị.
    private static readonly string[] AllReadKeys =
    [
        Read("seasons"), Read("tasks"), Read("material-requisitions"), Read("produce-receipts"), Read("households"), Read("plots"), Read("disease-diaries"), Read("control-assessments"),
    ];

    private async Task<NongNghiepApi> LinkedAsync(Guid householdId, params string[] keys)
    {
        var account = await Host.LoginWithPermissionsAndIdAsync("nong.ho", keys);
        await Host.LinkHouseholdAsync(householdId, account.UserId);
        return account.Api;
    }

    private async Task<IReadOnlyList<Guid>> TaskIdsAsync(Guid seasonId)
        => await Host.Db.QueryAsync(
            "SELECT id FROM nong_nghiep.season_task WHERE season_id = @s AND is_deleted = false ORDER BY plot_id, name, id", r => r.GetGuid(0), new NpgsqlParameter("s", seasonId));

    private async Task SetTaskAsync(Guid id, string? status = null, DateOnly? plannedEnd = null)
        => (await Host.Db.QueryAsync(
            "UPDATE nong_nghiep.season_task SET status = COALESCE(@s, status), rework_reason = CASE WHEN @s = 'REWORK' THEN 'Làm lại' ELSE rework_reason END, planned_end_date = COALESCE(@d, planned_end_date), "
            + "planned_start_date = LEAST(planned_start_date, COALESCE(@d, planned_start_date)) WHERE id = @id RETURNING 1",
            r => r.GetInt32(0),
            new NpgsqlParameter("s", NpgsqlTypes.NpgsqlDbType.Varchar) { Value = (object?)status ?? DBNull.Value },
            new NpgsqlParameter("d", NpgsqlTypes.NpgsqlDbType.Date) { Value = plannedEnd is { } d ? d : DBNull.Value },
            new NpgsqlParameter("id", id))).ShouldHaveSingleItem();

    private async Task RequisitionAsync(Guid householdId, string docNo, bool pending)
        => (await Host.Db.QueryAsync(
            "INSERT INTO nong_nghiep.material_requisition (id, tenant_id, doc_no, household_id, request_date, status, approved_at) "
            + "VALUES (gen_random_uuid(), @t, @no, @h, current_date, @st, CASE WHEN @st = 'PENDING' THEN NULL ELSE now() END) RETURNING 1",
            r => r.GetInt32(0),
            new NpgsqlParameter("t", Host.Tenant.Id), new NpgsqlParameter("no", docNo), new NpgsqlParameter("h", householdId), new NpgsqlParameter("st", pending ? "PENDING" : "APPROVED")))
            .ShouldHaveSingleItem();

    private async Task ReceiptAsync(string itemKind, string status, string docNo)
        => (await Host.Db.QueryAsync(
            "INSERT INTO nong_nghiep.stock_document (id, tenant_id, item_kind, doc_type, business_type, status, doc_no, doc_date, is_system_generated) "
            + "VALUES (gen_random_uuid(), @t, @k, 'RECEIPT', 'TRANSFER_IN', @st, @no, current_date, true) RETURNING 1",
            r => r.GetInt32(0),
            new NpgsqlParameter("t", Host.Tenant.Id), new NpgsqlParameter("k", itemKind), new NpgsqlParameter("st", status), new NpgsqlParameter("no", docNo))).ShouldHaveSingleItem();

    private static DateOnly FirstOfMonth(DateOnly date) => new(date.Year, date.Month, 1);

    // ---- Dashboard đơn vị: số liệu ----------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Overview_CountsEveryBlockFromTheRealData_AndTheFivePartsOfTasksAddUpToTheTotal_TC_AC_02_1_to_02_5()
    {
        var w1 = await Host.WorldAsync(Api);
        var w2 = await Host.WorldAsync(Api, "2");
        var running = await Api.RunningPastSeasonAsync(w1);

        // Mùa vụ: 1 Trong mùa vụ, 1 Khởi tạo, 1 Đã huỷ (TC-AC-02.1; Hoàn thành không dựng được qua API khi còn việc bắt buộc nên là 0).
        await Api.CreateSeasonAsync(SeasonBody(w2.GroupId, w2.ProcessId, "Vụ chưa chạy", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-15", harvestTo: "2099-09-15", lastLaunch: "2099-07-05"));
        var cancelled = await Api.CreateSeasonAsync(SeasonBody(w2.GroupId, w2.ProcessId, "Vụ bị huỷ", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-15", harvestTo: "2099-09-15", lastLaunch: "2099-07-05"));
        (await Api.CancelSeasonAsync(cancelled)).Status.ShouldBe(HttpStatusCode.OK);

        // Công việc: bốn việc theo quy trình đều quá hạn (năm 2020); đổi trạng thái ba việc, thêm một việc phát sinh còn hạn → năm phần 1/1/0/2/1.
        var ids = await TaskIdsAsync(running);
        ids.Count.ShouldBe(4);
        await SetTaskAsync(ids[0], "COMPLETED");
        await SetTaskAsync(ids[1], "PENDING_APPROVAL");
        await SetTaskAsync(ids[2], "REWORK");
        (await Api.CreateExtraAsync(ExtraBody(running, [w1.Plot1]))).Count.ShouldBe(1);

        await RequisitionAsync(w1.Household1, "YC-1", pending: true);
        await RequisitionAsync(w1.Household2, "YC-2", pending: false);
        await ReceiptAsync("PRODUCE", "PENDING_RECEIPT", "NK-1");
        await ReceiptAsync("PRODUCE", "PENDING_RECEIPT", "NK-2");
        await ReceiptAsync("PRODUCE", "DRAFT", "NK-3");
        await ReceiptAsync("MATERIAL", "PENDING_RECEIPT", "VT-1");

        // Nông hộ ngừng hoạt động không đếm, vườn ngừng không tính diện tích (TC-AC-02.3, 02.4).
        await Host.DeactivateHouseholdAsync(w1.Household2);
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.plot SET is_active = false WHERE id = @id RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("id", w1.Plot2))).ShouldHaveSingleItem();

        // Nhật ký: hôm nay, hai lần cách ba tháng, một lần ngoài cửa sổ 12 tháng.
        var disease = await Host.DiseaseAsync("BENH-1", "Bệnh đốm lá");
        var diaryDates = new[] { Today, Today.AddMonths(-3), Today.AddMonths(-3), Today.AddMonths(-13) };
        foreach (var date in diaryDates)
        {
            var created = await Api.PostAsync("disease-diaries", new Dictionary<string, object?>
            {
                ["seasonId"] = running, ["householdId"] = w1.Household1, ["plotId"] = w1.Plot1, ["diseaseId"] = disease, ["recordedDate"] = Iso(date), ["description"] = "Lá có đốm",
            });
            created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        }

        var reply = await Api.GetAsync("home/overview");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var data = reply.Data;
        data.GetProperty("asOf").GetString().ShouldBe(Iso(Today));
        data.GetProperty("seasonsRunning").GetInt32().ShouldBe(1);
        data.GetProperty("overdueTasks").GetInt32().ShouldBe(2, "chưa thực hiện hay yêu cầu làm lại mà đã quá ngày dự kiến");
        data.GetProperty("pendingTasks").GetInt32().ShouldBe(1);
        data.GetProperty("pendingRequisitions").GetInt32().ShouldBe(1, "chỉ phiếu Chờ phê duyệt");
        data.GetProperty("pendingProduceReceipts").GetInt32().ShouldBe(2, "chỉ phiếu nhập NÔNG SẢN ở Chờ duyệt kho nhận — không tính nháp, không tính phiếu vật tư");
        var households = data.GetProperty("households");
        households.GetProperty("active").GetInt32().ShouldBe(3);
        households.GetProperty("productionGroups").GetInt32().ShouldBe(2);
        data.GetProperty("plotAreaHa").GetDecimal().ShouldBe(Plot1Area + Plot1Area + Plot2Area, "ba vườn đang hoạt động: 1 + 1 + 1,5 ha");

        var tasks = data.GetProperty("tasksByStatus");
        (tasks.GetProperty("notStarted").GetInt32(), tasks.GetProperty("pending").GetInt32(), tasks.GetProperty("rework").GetInt32(), tasks.GetProperty("overdue").GetInt32(), tasks.GetProperty("completed").GetInt32())
            .ShouldBe((1, 1, 0, 2, 1));
        (await Host.CountRowsAsync("season_task")).ShouldBe(5, "năm phần cộng ra tổng số công việc (TC-AC-02.2)");

        var seasons = data.GetProperty("seasonsByStatus");
        (seasons.GetProperty("created").GetInt32(), seasons.GetProperty("inSeason").GetInt32(), seasons.GetProperty("completed").GetInt32(), seasons.GetProperty("cancelled").GetInt32())
            .ShouldBe((1, 1, 0, 1));

        var months = data.GetProperty("diaryMonths");
        months.GetArrayLength().ShouldBe(12);
        months[0].GetProperty("month").GetString().ShouldBe(Iso(FirstOfMonth(Today.AddMonths(-11))));
        months[11].GetProperty("month").GetString().ShouldBe(Iso(FirstOfMonth(Today)));
        var counts = months.EnumerateArray().ToDictionary(m => m.GetProperty("month").GetString()!, m => m.GetProperty("count").GetInt32());
        counts[Iso(FirstOfMonth(Today))].ShouldBe(1);
        counts[Iso(FirstOfMonth(Today.AddMonths(-3)))].ShouldBe(2);
        counts.Values.Sum().ShouldBe(3, "nhật ký cách 13 tháng nằm ngoài cửa sổ; tháng không có nhật ký là 0, không vắng (TC-AC-02.6)");

        // Cùng định nghĩa "quá hạn" với danh sách công việc (TC-BR-05).
        var summary = (await Api.GetAsync("tasks/summary")).Data;
        summary.GetProperty("overdue").GetInt32().ShouldBe(data.GetProperty("overdueTasks").GetInt32());
        summary.GetProperty("pending").GetInt32().ShouldBe(data.GetProperty("pendingTasks").GetInt32());

        var top = data.GetProperty("topOverdueTasks");
        top.GetArrayLength().ShouldBe(2);
        top.EnumerateArray().Select(t => t.GetProperty("name").GetString()).ShouldBe(["Bón phân", "Tưới nước"], true, "việc REWORK (Vườn B) và NOT_STARTED còn lại");
    }

    [Fact]
    public async Task Overview_TopOverdue_IsCappedAtTenAndSortedByDaysOverdueDescending_TC_AC_02_7()
    {
        var w1 = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(w1);
        for (var i = 0; i < 4; i++)
            (await Api.CreateExtraAsync(ExtraBody(season, [w1.Plot1, w1.Plot2], name: $"Việc phát sinh {i}"))).Count.ShouldBe(2);

        // 4 + 8 = 12 việc: ngày dự kiến lùi dần từ hôm qua, mỗi việc một ngày khác nhau.
        var ids = await TaskIdsAsync(season);
        ids.Count.ShouldBe(12);
        for (var i = 0; i < ids.Count; i++)
            await SetTaskAsync(ids[i], plannedEnd: Today.AddDays(-(i + 1)));

        var data = (await Api.GetAsync("home/overview")).Data;

        data.GetProperty("overdueTasks").GetInt32().ShouldBe(12);
        var top = data.GetProperty("topOverdueTasks").EnumerateArray().ToList();
        top.Count.ShouldBe(10, "bảng chỉ mười dòng dù có mười hai việc quá hạn");
        var days = top.Select(t => t.GetProperty("daysOverdue").GetInt32()).ToList();
        days.ShouldBe([.. days.OrderByDescending(d => d)], "số ngày quá hạn giảm dần");
        days[0].ShouldBe(12);
        foreach (var row in top)
        {
            var planned = DateOnly.Parse(row.GetProperty("plannedEndDate").GetString()!);
            row.GetProperty("daysOverdue").GetInt32().ShouldBe(Today.DayNumber - planned.DayNumber);
            row.GetProperty("seasonName").GetString().ShouldBe("Tía tô vụ quá khứ");
            row.GetProperty("plotName").GetString().ShouldNotBeNullOrEmpty();
            row.GetProperty("householdName").GetString().ShouldStartWith("Nông hộ");
        }
    }

    [Fact]
    public async Task Overview_OfAnEmptyUnit_IsAllZeros_WithTwelveEmptyMonthsAndAnEmptyTable_TC_AC_02_9()
    {
        var reply = await Api.GetAsync("home/overview");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var data = reply.Data;
        foreach (var name in new[] { "seasonsRunning", "overdueTasks", "pendingTasks", "pendingRequisitions", "pendingProduceReceipts" })
            data.GetProperty(name).GetInt32().ShouldBe(0, name);

        data.GetProperty("plotAreaHa").GetDecimal().ShouldBe(0m);
        data.GetProperty("households").GetProperty("active").GetInt32().ShouldBe(0);
        data.GetProperty("households").GetProperty("productionGroups").GetInt32().ShouldBe(0);
        data.GetProperty("tasksByStatus").EnumerateObject().Select(p => p.Value.GetInt32()).ShouldAllBe(v => v == 0);
        data.GetProperty("seasonsByStatus").EnumerateObject().Count().ShouldBe(4, "đủ bốn khoá dù không có mùa vụ");
        data.GetProperty("seasonsByStatus").EnumerateObject().Select(p => p.Value.GetInt32()).ShouldAllBe(v => v == 0);
        data.GetProperty("diaryMonths").GetArrayLength().ShouldBe(12);
        data.GetProperty("diaryMonths").EnumerateArray().Select(m => m.GetProperty("count").GetInt32()).ShouldAllBe(v => v == 0);
        data.GetProperty("topOverdueTasks").ValueKind.ShouldBe(JsonValueKind.Array);
        data.GetProperty("topOverdueTasks").GetArrayLength().ShouldBe(0, "rỗng khác null: có quyền mà chưa có việc quá hạn");
    }

    // ---- Dashboard đơn vị: quyền từng khối ---------------------------------------------------------------------------------------------

    [Fact]
    public async Task Overview_ForAUserWithOnlyTheSeasonsKey_DrawsOnlyTheSeasonBlocks_TC_AC_02_8()
    {
        var w1 = await Host.WorldAsync(Api);
        await Api.RunningPastSeasonAsync(w1);
        var user = await Host.LoginWithPermissionsAsync("chi.mua.vu", Read("seasons"));

        var reply = await user.GetAsync("home/overview");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var data = reply.Data;
        data.GetProperty("seasonsRunning").GetInt32().ShouldBe(1);
        data.GetProperty("seasonsByStatus").GetProperty("inSeason").GetInt32().ShouldBe(1);
        foreach (var name in new[]
                 {
                     "overdueTasks", "pendingTasks", "pendingRequisitions", "pendingProduceReceipts", "households", "plotAreaHa", "tasksByStatus", "diaryMonths", "topOverdueTasks",
                 })
        {
            data.GetProperty(name).ValueKind.ShouldBe(JsonValueKind.Null, $"{name}: thiếu quyền Xem nguồn thì khối không vẽ, không lỗi");
        }
    }

    [Fact]
    public async Task Overview_ForAUserWithTheEightReadKeys_DrawsEveryBlock_AndEachKeyOpensItsOwnBlocksOnly()
    {
        var w1 = await Host.WorldAsync(Api);
        await Api.RunningPastSeasonAsync(w1);
        var user = await Host.LoginWithPermissionsAsync("du.quyen.xem", AllReadKeys);

        var data = (await user.GetAsync("home/overview")).Data;

        data.EnumerateObject().ShouldAllBe(p => p.Value.ValueKind != JsonValueKind.Null, "tài khoản không có cờ toàn quyền, chỉ có tám khoá Xem, vẫn thấy đủ mười một chỉ số");
        data.GetProperty("seasonsRunning").GetInt32().ShouldBe(1);

        // Mỗi khoá chỉ mở khối của tài nguyên mình: khoá Công việc không mở khối mùa vụ và ngược lại.
        var tasksOnly = (await (await Host.LoginWithPermissionsAsync("chi.cong.viec", Read("tasks"))).GetAsync("home/overview")).Data;
        tasksOnly.GetProperty("overdueTasks").GetInt32().ShouldBe(4);
        tasksOnly.GetProperty("tasksByStatus").ValueKind.ShouldBe(JsonValueKind.Object);
        tasksOnly.GetProperty("topOverdueTasks").GetArrayLength().ShouldBe(4);
        tasksOnly.GetProperty("seasonsRunning").ValueKind.ShouldBe(JsonValueKind.Null);
        tasksOnly.GetProperty("seasonsByStatus").ValueKind.ShouldBe(JsonValueKind.Null);
    }

    [Fact]
    public async Task Overview_ForAUserWithoutAnyKey_Is200WithEveryBlockNull_AndAnonymousIs401_TC_AC_01_2()
    {
        var w1 = await Host.WorldAsync(Api);
        await Api.RunningPastSeasonAsync(w1);
        var nobody = await Host.LoginWithPermissionsAsync("khong.quyen");

        var reply = await nobody.GetAsync("home/overview");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("asOf").GetString().ShouldBe(Iso(Today));
        foreach (var property in reply.Data.EnumerateObject().Where(p => p.Name != "asOf"))
            property.Value.ValueKind.ShouldBe(JsonValueKind.Null, property.Name);

        (await Host.Anonymous().GetAsync("home/overview")).Status.ShouldBe(HttpStatusCode.Unauthorized);
        (await Host.Anonymous().GetAsync("home/farmer")).Status.ShouldBe(HttpStatusCode.Unauthorized);
    }

    // ---- Trang của tài khoản Nông hộ -------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Farmer_CountsOnlyTheRowsOfTheOwnHousehold_AndListsTheTodoTasksOldestFirst_TC_AC_03_1_03_2()
    {
        var w1 = await Host.WorldAsync(Api);
        var season = await Api.RunningPastSeasonAsync(w1);
        var ids = await TaskIdsAsync(season);
        var onPlot1 = await Host.Db.QueryAsync(
            "SELECT id FROM nong_nghiep.season_task WHERE season_id = @s AND plot_id = @p ORDER BY name", r => r.GetGuid(0), new NpgsqlParameter("s", season), new NpgsqlParameter("p", w1.Plot1));
        onPlot1.Count.ShouldBe(2);
        await SetTaskAsync(onPlot1[0], plannedEnd: Today.AddDays(-30));
        await SetTaskAsync(onPlot1[1], "REWORK", Today.AddDays(-5));
        await RequisitionAsync(w1.Household1, "YC-1", pending: true);
        await RequisitionAsync(w1.Household2, "YC-2", pending: true);
        var farmer = await LinkedAsync(w1.Household1, Read("plots"), Read("seasons"), Read("tasks"), Read("material-requisitions"));

        var reply = await farmer.GetAsync("home/farmer");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var data = reply.Data;
        var household = data.GetProperty("household");
        household.GetProperty("householdId").GetGuid().ShouldBe(w1.Household1);
        household.GetProperty("householdName").GetString().ShouldBe("Nông hộ A");
        household.GetProperty("isActive").GetBoolean().ShouldBeTrue();
        household.GetProperty("productionGroupName").GetString().ShouldBe("Nhóm sản xuất 1");
        data.GetProperty("plots").GetProperty("count").GetInt32().ShouldBe(1);
        data.GetProperty("plots").GetProperty("areaHa").GetDecimal().ShouldBe(Plot1Area);
        data.GetProperty("seasonsParticipating").GetInt32().ShouldBe(1);
        ids.Count.ShouldBe(4, "hộ B cũng có hai việc — không được cộng vào số của hộ A");
        data.GetProperty("todoTasks").GetInt32().ShouldBe(2);
        data.GetProperty("overdueTasks").GetInt32().ShouldBe(2);
        data.GetProperty("pendingRequisitions").GetInt32().ShouldBe(1, "chỉ phiếu của hộ mình");

        var list = data.GetProperty("todoList").EnumerateArray().ToList();
        list.Select(t => t.GetProperty("id").GetGuid()).ShouldBe([onPlot1[0], onPlot1[1]], "ngày dự kiến tăng dần: việc cũ hơn trước");
        list.ShouldAllBe(t => t.GetProperty("plotName").GetString() == "Vườn A");
        list.Select(t => t.GetProperty("status").GetString()).ShouldBe(["NOT_STARTED", "REWORK"]);
        list.ShouldAllBe(t => t.GetProperty("displayStatus").GetString() == "OVERDUE");
        data.GetProperty("recentAssessments").ValueKind.ShouldBe(JsonValueKind.Null, "vai trò không có quyền Xem kết quả đánh giá thì không có khối (TC-AC-03.4)");
    }

    [Fact]
    public async Task Farmer_WithoutTheTaskKey_HasNoTaskBlocks_AndAStaffAccountGetsNull_TC_AC_03_3()
    {
        var w1 = await Host.WorldAsync(Api);
        await Api.RunningPastSeasonAsync(w1);
        var farmer = await LinkedAsync(w1.Household1, Read("plots"));

        var data = (await farmer.GetAsync("home/farmer")).Data;

        data.GetProperty("plots").GetProperty("count").GetInt32().ShouldBe(1);
        foreach (var name in new[] { "seasonsParticipating", "todoTasks", "overdueTasks", "pendingRequisitions", "todoList", "recentAssessments" })
            data.GetProperty(name).ValueKind.ShouldBe(JsonValueKind.Null, name);

        var staff = await Api.GetAsync("home/farmer");
        staff.Status.ShouldBe(HttpStatusCode.OK, staff.Describe());
        staff.Data.ValueKind.ShouldBe(JsonValueKind.Null, "tài khoản không liên kết hộ nào: không có trang Nông hộ");
    }

    [Fact]
    public async Task Farmer_OfAHouseholdRemovedFromItsGroupOrStopped_KeepsTheHouseholdHeaderAndItsPlots_TC_AC_03_5_03_6()
    {
        var w1 = await Host.WorldAsync(Api);
        var farmer = await LinkedAsync(w1.Household1, Read("plots"));
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.household SET production_group_id = NULL, is_active = false WHERE id = @h RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("h", w1.Household1)))
            .ShouldHaveSingleItem();

        var data = (await farmer.GetAsync("home/farmer")).Data;

        var household = data.GetProperty("household");
        household.GetProperty("productionGroupId").ValueKind.ShouldBe(JsonValueKind.Null);
        household.GetProperty("productionGroupName").ValueKind.ShouldBe(JsonValueKind.Null, "Chưa thuộc nhóm nào");
        household.GetProperty("isActive").GetBoolean().ShouldBeFalse();
        data.GetProperty("plots").GetProperty("count").GetInt32().ShouldBe(1, "số vườn của hộ vẫn hiện");
    }

    // ---- Các lần đánh giá của một nông hộ ----------------------------------------------------------------------------------------------

    private async Task<Guid> PostedAsync(string path, object body)
    {
        var reply = await Api.PostAsync(path, body);
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    // Kế hoạch kiểm soát hai nông hộ đã làm xong: hộ A đạt (chọn đáp án đúng), hộ B không đạt. Trả id hai phiếu.
    private async Task<(Guid ForA, Guid ForB, string PlanName)> CompletedAssessmentsAsync(SeasonWorld world)
    {
        var group = await PostedAsync("question-groups", new { code = "NCH-01", name = "Vệ sinh vườn", description = (string?)null });
        var question = await PostedAsync(
            "questions",
            new
            {
                code = "Q-001", content = "Vườn sạch?", type = "SINGLE_CHOICE", hasCorrectAnswer = true, scoringGuide = (string?)null,
                options = new object[] { new { text = "Có", isCorrect = true }, new { text = "Không", isCorrect = false } },
            });
        var set = await PostedAsync(
            "question-sets",
            new
            {
                code = "BCH-01", name = "Bộ BCH-01", controlType = "INSPECTION", passThreshold = 70, scoringMethod = "NONE", note = (string?)null,
                groups = new object[] { new { questionGroupId = group, weight = (int?)null, items = new object[] { new { questionId = question, level = (string?)null } } } },
            });
        var assessor = await Host.LoginWithPermissionsAndIdAsync("danh.gia", Key("control-assessments", "read"), Key("control-assessments", "perform"));
        const string planName = "Kiểm tra vệ sinh vườn";
        var plan = await PostedAsync(
            "control-plans",
            new
            {
                name = planName, questionSetId = set, frequency = "PERIODIC", startDate = Iso(Today), endDate = Iso(Today.AddDays(30)), note = (string?)null,
                assessorUserIds = new[] { assessor.UserId },
                households = new[] { world.Household1, world.Household2 }.Select(h => new { householdId = h, plannedDate = (string?)null }).ToArray(),
            });
        var lockReply = await Api.PostAsync($"control-plans/{plan}/lock", new { version = await Api.VersionOfAsync($"control-plans/{plan}") });
        lockReply.Status.ShouldBe(HttpStatusCode.OK, lockReply.Describe());

        var items = (await assessor.Api.GetAsync($"control-assessments?controlPlanId={plan}")).Data.GetProperty("items");
        Guid Of(string code) => items.EnumerateArray().Single(i => i.GetProperty("householdCode").GetString() == code).GetProperty("id").GetGuid();
        var forA = Of("NH-1A");
        var forB = Of("NH-1B");

        foreach (var (assessment, option) in new[] { (forA, 0), (forB, 1) })
        {
            (await assessor.Api.PostAsync($"control-assessments/{assessment}/start")).Status.ShouldBe(HttpStatusCode.OK);
            var done = await assessor.Api.PostAsync(
                $"control-assessments/{assessment}/complete",
                new { note = "Xong", answers = new object[] { new { questionId = question, notApplicable = false, selectedOptions = new[] { option } } } });
            done.Status.ShouldBe(HttpStatusCode.OK, done.Describe());
        }

        return (forA, forB, planName);
    }

    [Fact]
    public async Task Farmer_ListsTheLatestCompletedAssessmentsOfItsOwnHouseholdOnly_WhenItHoldsTheKey_TC_AC_03_4()
    {
        var w1 = await Host.WorldAsync(Api);
        var (forA, _, planName) = await CompletedAssessmentsAsync(w1);
        var withKey = await LinkedAsync(w1.Household1, Read("control-assessments"));

        var data = (await withKey.GetAsync("home/farmer")).Data;

        var rows = data.GetProperty("recentAssessments").EnumerateArray().ToList();
        rows.Count.ShouldBe(1, "phiếu của hộ B không lọt vào trang của hộ A");
        rows[0].GetProperty("id").GetGuid().ShouldBe(forA);
        rows[0].GetProperty("controlPlanName").GetString().ShouldBe(planName);
        rows[0].GetProperty("scorePercent").GetDecimal().ShouldBe(100m);
        rows[0].GetProperty("passed").GetBoolean().ShouldBeTrue();
        rows[0].GetProperty("completedAt").ValueKind.ShouldBe(JsonValueKind.String);
    }

    // Màn 50 section "Các lần đánh giá" không có endpoint riêng: dùng danh sách phiếu lọc theo hộ — ca này khoá hợp đồng đó (card home.md, ghi chú cho FE).
    [Fact]
    public async Task TheAssessmentsOfOneHousehold_ComeFromTheAssessmentList_ScopedToTheOwnHouseholdForALinkedAccount_DG_AC_03_2()
    {
        var w1 = await Host.WorldAsync(Api);
        var (forA, forB, planName) = await CompletedAssessmentsAsync(w1);
        var farmer = await LinkedAsync(w1.Household1, Read("control-assessments"));
        var noKey = await LinkedAsync(w1.Household2);
        const string sorted = "status=COMPLETED&sortBy=completedAt&sortDescending=true";

        var own = await farmer.GetAsync($"control-assessments?householdId={w1.Household1}&{sorted}");
        var ofTheOther = await farmer.GetAsync($"control-assessments?householdId={w1.Household2}&{sorted}");
        var staff = await Api.GetAsync($"control-assessments?householdId={w1.Household2}&{sorted}");

        own.Status.ShouldBe(HttpStatusCode.OK, own.Describe());
        var item = own.Data.GetProperty("items").EnumerateArray().Single();
        item.GetProperty("id").GetGuid().ShouldBe(forA);
        item.GetProperty("controlPlanName").GetString().ShouldBe(planName);
        (item.GetProperty("scorePercent").GetDecimal(), item.GetProperty("passed").GetBoolean()).ShouldBe((100m, true));
        item.GetProperty("completedAt").ValueKind.ShouldBe(JsonValueKind.String);
        ofTheOther.Data.GetProperty("items").GetArrayLength().ShouldBe(0, "đổi householdId không mở rộng phạm vi của tài khoản liên kết");
        staff.Data.GetProperty("items").EnumerateArray().Single().GetProperty("id").GetGuid().ShouldBe(forB);
        (await noKey.GetAsync($"control-assessments?householdId={w1.Household2}&{sorted}")).Status.ShouldBe(HttpStatusCode.Forbidden, "thiếu quyền Xem kết quả đánh giá thì section không vẽ");
    }

    // ---- staff-options -------------------------------------------------------------------------------------------------------------

    [Theory]
    [InlineData("material-warehouses", "create")]
    [InlineData("material-warehouses", "update")]
    [InlineData("produce-warehouses", "create")]
    [InlineData("produce-warehouses", "update")]
    [InlineData("procurement-plans", "create")]
    [InlineData("procurement-plans", "update")]
    [InlineData("control-plans", "create")]
    [InlineData("control-plans", "update")]
    public async Task StaffOptions_AreOpenToAnyoneWhoCanAddOrEditOneOfTheFourScreens_WithoutCoreUserRead(string resource, string action)
    {
        var user = await Host.LoginWithPermissionsAsync("nguoi.lap", CatalogKit.Key(resource, action));

        var reply = await user.GetAsync("staff-options");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var items = reply.Data.EnumerateArray().ToList();
        items.ShouldNotBeEmpty("quản trị đơn vị và chính người gọi đều là người dùng Hoạt động của đơn vị");
        items.ShouldContain(i => i.GetProperty("userName").GetString() == Host.Tenant.AdminUserName);
        foreach (var item in items)
            item.EnumerateObject().Select(p => p.Name).Order().ShouldBe(["fullName", "userId", "userName"]); // chỉ id và tên, không e-mail, vai trò, trạng thái khoá
    }

    [Theory]
    [InlineData("material-warehouses", "read")]
    [InlineData("control-plans", "read")]
    [InlineData("households", "update")]
    public async Task StaffOptions_RefuseWhoOnlyViewsOrEditsSomethingElse_With403(string resource, string action)
    {
        var user = await Host.LoginWithPermissionsAsync("nguoi.xem", CatalogKit.Key(resource, action));

        var reply = await user.GetAsync("staff-options");

        reply.Status.ShouldBe(HttpStatusCode.Forbidden, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.AUTH.FORBIDDEN");
        (await Host.Anonymous().GetAsync("staff-options")).Status.ShouldBe(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task StaffOptions_SearchTheActiveUsersOfTheUnit_SkipLockedAndDeletedOnes_AndAreCappedAtTwenty()
    {
        var user = await Host.LoginWithPermissionsAsync("nguoi.lap", CatalogKit.Key("material-warehouses", "update"));
        var role = await Host.SeedAsync(new CreateRoleCommand("vai-tro-nhan-vien"), "vai trò nhân viên");
        var locked = await Host.SeedAsync(new CreateUserCommand("kho.bi.khoa", "kho.bi.khoa@vd.vn", "Thủ kho bị khoá", B4DockerHost.Password, [role.Id]), "người dùng bị khoá");
        await Host.LockUserAsync(locked.Id);
        var removed = await Host.SeedAsync(new CreateUserCommand("kho.da.xoa", "kho.da.xoa@vd.vn", "Thủ kho đã xoá", B4DockerHost.Password, [role.Id]), "người dùng đã xoá");
        await Host.DeleteUserAsync(removed.Id);
        await Host.SeedAsync(new CreateUserCommand("kho.vat.tu", "kho.vat.tu@vd.vn", "Lê Văn Kho", B4DockerHost.Password, [role.Id]), "thủ kho");

        var byUserName = await user.GetAsync("staff-options?search=kho.vat");
        var byFullName = await user.GetAsync("staff-options?search=le%20van");
        var none = await user.GetAsync("staff-options?search=khong-ai-ten-nay");

        byUserName.Data.EnumerateArray().Select(i => i.GetProperty("userName").GetString()).ShouldBe(["kho.vat.tu"], "khớp tên đăng nhập; người bị khoá, đã xoá không có mặt");
        byFullName.Data.EnumerateArray().Select(i => i.GetProperty("fullName").GetString()).ShouldBe(["Lê Văn Kho"], "khớp họ tên không phân biệt dấu");
        none.Data.GetArrayLength().ShouldBe(0);

        for (var i = 0; i < 22; i++)
            await Host.SeedAsync(new CreateUserCommand($"nv.{i:00}", $"nv.{i:00}@vd.vn", $"Nhân viên {i:00}", B4DockerHost.Password, [role.Id]), $"nhân viên {i}");

        var all = await user.GetAsync("staff-options");
        all.Data.GetArrayLength().ShouldBe(20, "luôn tối đa 20 dòng");
        (await user.GetAsync($"staff-options?search={new string('a', 101)}")).FieldCodes("Search").ShouldBe(["CORE.VALIDATION.MAX_LENGTH"]);
    }

    [Fact]
    public async Task StaffOptions_ForALinkedFarmerAccount_AreEmpty_EvenWithTheKey()
    {
        var w1 = await Host.WorldAsync(Api);
        var farmer = await LinkedAsync(w1.Household1, CatalogKit.Key("material-warehouses", "update"));

        var reply = await farmer.GetAsync("staff-options");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetArrayLength().ShouldBe(0, "không lộ người dùng khác của đơn vị cho tài khoản nông hộ");
    }
}
