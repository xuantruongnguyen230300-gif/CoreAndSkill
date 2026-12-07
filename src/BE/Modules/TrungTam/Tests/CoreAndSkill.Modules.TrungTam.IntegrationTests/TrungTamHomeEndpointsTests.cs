using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Tests.Shared;
using CoreAndSkill.Modules.TrungTam.Application.Classes;
using CoreAndSkill.Modules.TrungTam.Application.Enrollments;
using CoreAndSkill.Modules.TrungTam.Application.Receivables;
using CoreAndSkill.Modules.TrungTam.Application.Students;
using CoreAndSkill.Modules.TrungTam.Application.Subjects;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.TrungTam.IntegrationTests;

// Trang chủ doanh thu — hai endpoint ĐỌC mới: `GET reports/overview` (quyền reports.read) và `GET receivables/top-debtors` (quyền receivables.read).
// Hợp đồng: docs/contracts/du-an/reports.md §1, docs/contracts/du-an/receivables.md §12. Spec: spec/trung-tam-day-them/trang-chu/business-rules.md (TC-).
// Hai lớp: (1) ĐỌC trên dữ liệu nền TrungTamWorld, một host cho cả lớp; (2) KỊCH BẢN ghi thêm dữ liệu rồi đọc, world gieo lại cho từng test.
// Cần Docker daemon (PostgresFixture). Máy không có: `--filter "Category!=RequiresDocker"`.

// Một host + một lần gieo cho cả lớp đọc; host lộ ra để dựng người dùng chỉ có một khoá quyền.
public sealed class TrungTamHomeFixture : IAsyncLifetime
{
    public TrungTamHomeFixture(PostgresFixture db) => Host = new TrungTamTestHost(db);

    internal TrungTamTestHost Host { get; }

    internal TrungTamWorld World { get; private set; } = null!;

    // Người dùng thật không có khoá quyền nào của module, đăng nhập một lần cho cả lớp (tên đăng nhập cố định — dựng hai lần là trùng).
    internal TrungTamApi LimitedApi { get; private set; } = null!;

    public async Task InitializeAsync()
    {
        World = await Host.CreateWorldAsync();
        LimitedApi = await Host.LoginWithoutModulePermissionsAsync(World);
    }

    public async Task DisposeAsync() => await Host.DisposeAsync();
}

internal static class HomeJson
{
    public static string Day(DateOnly date) => date.ToString("yyyy-MM-dd");

    public static List<JsonElement> List(JsonElement array) => array.EnumerateArray().ToList();

    // Cùng phép làm tròn của ReportRules.AttendanceRateOf: 4 chữ số, nửa làm tròn ra xa số 0.
    public static decimal Rate(int present, int total) => Math.Round((decimal)present / total, 4, MidpointRounding.AwayFromZero);
}

[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class TrungTamHomeReadEndpointsTests(TrungTamHomeFixture fixture) : IClassFixture<TrungTamHomeFixture>
{
    private TrungTamWorld W => fixture.World;

    private async Task<JsonElement> OverviewAsync(string? query = null)
    {
        var reply = await W.Api.GetAsync("reports/overview" + (query is null ? string.Empty : "?" + query));
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Envelope.GetProperty("success").GetBoolean().ShouldBeTrue(reply.Describe());
        return reply.Data.Clone();
    }

    // ---- reports/overview ------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Overview_WithoutMonth_IsTheCurrentMonth_WithTwelveAscendingMonths_TheLastBeingThatMonth()
    {
        var data = await OverviewAsync();

        data.GetProperty("month").GetString().ShouldBe(HomeJson.Day(W.MonthStart));
        var months = HomeJson.List(data.GetProperty("months"));
        months.Count.ShouldBe(12);
        months.Select(m => m.GetProperty("month").GetString()).ShouldBe(
            Enumerable.Range(0, 12).Select(i => HomeJson.Day(W.MonthStart.AddMonths(i - 11))).ToList());
    }

    [Fact]
    public async Task Overview_OfTheCurrentMonth_CarriesTheSeededMoney_TheStudyingCount_AndTheSubjectAndClassBlocks()
    {
        var data = await OverviewAsync($"month={HomeJson.Day(W.MonthStart)}");

        data.GetProperty("studyingStudents").GetInt32().ShouldBe(2, "An và Bình đang học; Cường bảo lưu, Dung nghỉ không tính");

        var months = HomeJson.List(data.GetProperty("months"));
        var current = months[^1];
        current.GetProperty("receivableAmount").GetDecimal().ShouldBe(1_400_000m);
        current.GetProperty("receivablePaid").GetDecimal().ShouldBe(700_000m);
        current.GetProperty("receivableRemaining").GetDecimal().ShouldBe(700_000m);

        var previous = months[^2];
        previous.GetProperty("receivableAmount").GetDecimal().ShouldBe(1_800_000m);
        previous.GetProperty("receivablePaid").GetDecimal().ShouldBe(0m, "giao dịch 100.000 của tháng trước đã huỷ nên không tính");
        previous.GetProperty("receivableRemaining").GetDecimal().ShouldBe(1_800_000m);

        // Tháng nào chưa có khoản nào: 0 · 0 · 0 và không làm mất tháng (TC-AC-04.3).
        foreach (var empty in months.Take(10))
        {
            empty.GetProperty("receivableAmount").GetDecimal().ShouldBe(0m);
            empty.GetProperty("receivablePaid").GetDecimal().ShouldBe(0m);
            empty.GetProperty("receivableRemaining").GetDecimal().ShouldBe(0m);
        }

        // Cơ cấu theo môn: chỉ Toán có đã thu (700.000 = 200.000 + 500.000 của khoản đánh dấu đã thanh toán); Ngữ văn bằng 0 nên KHÔNG có phần (TC-AC-05.2).
        var subjects = HomeJson.List(data.GetProperty("paidBySubject"));
        subjects.Count.ShouldBe(1, $"data = {data}");
        subjects[0].GetProperty("subjectId").GetString().ShouldBe(W.SubjectMath.ToString());
        subjects[0].GetProperty("subjectName").GetString().ShouldBe("Toán");
        subjects[0].GetProperty("paid").GetDecimal().ShouldBe(700_000m);

        var classes = HomeJson.List(data.GetProperty("topClassesByPaid"));
        classes.Count.ShouldBe(1, "lớp Ngữ văn đã thu 0 nên không hiện, không độn cho đủ 10 (TC-AC-05.4)");
        classes[0].GetProperty("classId").GetString().ShouldBe(W.ClassMath.ToString());
        classes[0].GetProperty("className").GetString().ShouldBe("Toán 6A");
        classes[0].GetProperty("subjectId").GetString().ShouldBe(W.SubjectMath.ToString());
        classes[0].GetProperty("subjectName").GetString().ShouldBe("Toán");
        classes[0].GetProperty("paid").GetDecimal().ShouldBe(700_000m);
    }

    [Fact]
    public async Task Overview_OfThePreviousMonth_SlidesTheWindow_AndHasNoPaidBlocks()
    {
        var data = await OverviewAsync($"month={HomeJson.Day(W.PreviousMonthStart)}");

        data.GetProperty("month").GetString().ShouldBe(HomeJson.Day(W.PreviousMonthStart));
        var months = HomeJson.List(data.GetProperty("months"));
        months.Count.ShouldBe(12);
        months[^1].GetProperty("month").GetString().ShouldBe(HomeJson.Day(W.PreviousMonthStart));
        months[^1].GetProperty("receivableAmount").GetDecimal().ShouldBe(1_800_000m);
        months[^1].GetProperty("receivablePaid").GetDecimal().ShouldBe(0m);

        HomeJson.List(data.GetProperty("paidBySubject")).ShouldBeEmpty("tháng chưa thu đồng nào: không phần nào (TC-AC-05.6)");
        HomeJson.List(data.GetProperty("topClassesByPaid")).ShouldBeEmpty();

        // Học sinh đang học là số HIỆN TẠI, không đổi theo tháng chọn (TC-AC-01.6).
        data.GetProperty("studyingStudents").GetInt32().ShouldBe(2);
    }

    [Fact]
    public async Task Overview_AnyDayOfTheMonth_IsNormalisedToTheFirstDay()
    {
        var data = await OverviewAsync($"month={HomeJson.Day(W.MonthStart.AddDays(14))}");

        data.GetProperty("month").GetString().ShouldBe(HomeJson.Day(W.MonthStart));
        HomeJson.List(data.GetProperty("months"))[^1].GetProperty("month").GetString().ShouldBe(HomeJson.Day(W.MonthStart));
    }

    [Fact]
    public async Task Overview_MoneyOfEveryBlockOfAMonth_EqualsTheTotalsOfTheReceivablesScreen()
    {
        // TC-BR-02: giá trị tháng M ở mọi khối bằng nhau — ở đây: chuỗi 12 tháng bằng dải tổng của màn Học phí cho đúng tháng đó.
        var data = await OverviewAsync();
        var months = HomeJson.List(data.GetProperty("months"));

        foreach (var (month, row) in new[] { (W.PreviousMonthStart, months[^2]), (W.MonthStart, months[^1]) })
        {
            var totals = await W.Api.GetAsync($"receivables/totals?month={HomeJson.Day(month)}");
            totals.Status.ShouldBe(HttpStatusCode.OK, totals.Describe());

            row.GetProperty("receivableAmount").GetDecimal().ShouldBe(totals.Data.GetProperty("amount").GetDecimal());
            row.GetProperty("receivablePaid").GetDecimal().ShouldBe(totals.Data.GetProperty("paid").GetDecimal());
            row.GetProperty("receivableRemaining").GetDecimal().ShouldBe(totals.Data.GetProperty("remaining").GetDecimal());
        }
    }

    [Fact]
    public async Task Overview_SumOfThePaidBySubject_EqualsTheReceivablePaidOfThatMonth()
    {
        // TC-AC-05.1: tổng các phần theo môn = Đã thu của tháng — chỉ đúng nếu mọi khoản nối được ghi danh → lớp → môn.
        var data = await OverviewAsync();

        var sum = HomeJson.List(data.GetProperty("paidBySubject")).Sum(s => s.GetProperty("paid").GetDecimal());

        sum.ShouldBe(HomeJson.List(data.GetProperty("months"))[^1].GetProperty("receivablePaid").GetDecimal());
        sum.ShouldBeGreaterThan(0m, "chống xanh giả: dữ liệu nền có tiền đã thu");
    }

    [Fact]
    public async Task Overview_Attendance_IsGroupedPerSessionMonth_WithNullRateWhenThereIsNoRow()
    {
        // Hai buổi của lớp Toán (hôm nay, hôm qua), mỗi buổi 2 lượt: An có mặt cả hai buổi, Bình vắng có phép rồi vắng không phép → 2 có mặt / 4 lượt.
        // Hôm qua có thể rơi sang tháng trước (nếu hôm nay là mùng 1) nên kiểm theo tổng hai tháng cuối, không gắn cứng từng tháng.
        var data = await OverviewAsync();
        var months = HomeJson.List(data.GetProperty("months"));

        var lastTwo = months.TakeLast(2).ToList();
        lastTwo.Sum(m => m.GetProperty("attendancePresent").GetInt32()).ShouldBe(2);
        lastTwo.Sum(m => m.GetProperty("attendanceTotal").GetInt32()).ShouldBe(4);

        foreach (var month in months)
        {
            var present = month.GetProperty("attendancePresent").GetInt32();
            var total = month.GetProperty("attendanceTotal").GetInt32();
            var rate = month.GetProperty("attendanceRate");

            if (total == 0)
            {
                // "Chưa có dữ liệu" khác 0% (TC-AC-04.4).
                rate.ValueKind.ShouldBe(JsonValueKind.Null, $"tháng {month.GetProperty("month")} không có lượt nào");
                present.ShouldBe(0);
            }
            else
            {
                rate.GetDecimal().ShouldBe(HomeJson.Rate(present, total));
            }
        }

        months.Take(10).ShouldAllBe(m => m.GetProperty("attendanceTotal").GetInt32() == 0);
    }

    [Fact]
    public async Task Overview_OfAFarFutureMonth_IsAllZero_NotAnError()
    {
        // Máy chủ không chặn phạm vi tháng (giới hạn 24 tháng do FE giữ).
        var data = await OverviewAsync("month=2099-06-20");

        data.GetProperty("month").GetString().ShouldBe("2099-06-01");
        var months = HomeJson.List(data.GetProperty("months"));
        months.Count.ShouldBe(12);
        months[^1].GetProperty("month").GetString().ShouldBe("2099-06-01");
        months.ShouldAllBe(m => m.GetProperty("receivableAmount").GetDecimal() == 0m && m.GetProperty("attendanceTotal").GetInt32() == 0);
        HomeJson.List(data.GetProperty("paidBySubject")).ShouldBeEmpty();
        HomeJson.List(data.GetProperty("topClassesByPaid")).ShouldBeEmpty();
    }

    [Theory]
    [InlineData("month=khong-phai-ngay")]
    [InlineData("month=0001-06-15")] // cửa sổ 12 tháng lùi ra ngoài miền ngày — phải là 400, không phải 500
    public async Task Overview_WithAnInvalidMonth_Is400_ValidationFailed(string query)
    {
        var reply = await W.Api.GetAsync($"reports/overview?{query}");

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.VALIDATION.FAILED", reply.Describe());
    }

    // ---- receivables/top-debtors -----------------------------------------------------------------------------------------

    [Fact]
    public async Task TopDebtors_AggregatesPerStudent_AcrossEveryMonthAndClass_SortedByRemainingDescending()
    {
        var reply = await W.Api.GetAsync("receivables/top-debtors");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Response.Content.Headers.ContentType!.MediaType.ShouldBe("application/json");
        var rows = HomeJson.List(reply.Data);
        rows.Count.ShouldBe(2, "chỉ An và Bình còn nợ; Cường, Dung không có ghi danh");

        // An: còn nợ 300.000 (Toán, tháng này) + 400.000 (Văn, tháng này) + 500.000 (Toán, tháng trước) + 400.000 (Văn, tháng trước) — hai lớp, hai tháng.
        var an = rows[0];
        an.GetProperty("studentId").GetString().ShouldBe(W.StudentAn.ToString());
        an.GetProperty("studentName").GetString().ShouldBe("Nguyễn Văn An");
        an.GetProperty("remaining").GetDecimal().ShouldBe(1_600_000m);
        an.GetProperty("classCount").GetInt32().ShouldBe(2);
        an.GetProperty("className").ValueKind.ShouldBe(JsonValueKind.Null, "nợ nhiều lớp thì không có tên lớp (FE hiện 'Nhiều lớp')");
        an.GetProperty("monthCount").GetInt32().ShouldBe(2);
        an.GetProperty("oldestMonth").GetString().ShouldBe(HomeJson.Day(W.PreviousMonthStart));

        // Bình: khoản tháng này đã đóng đủ nên không tính; còn 500.000 (Toán) + 400.000 (Văn) của tháng trước.
        var binh = rows[1];
        binh.GetProperty("studentId").GetString().ShouldBe(W.StudentBinh.ToString());
        binh.GetProperty("remaining").GetDecimal().ShouldBe(900_000m);
        binh.GetProperty("classCount").GetInt32().ShouldBe(2);
        binh.GetProperty("monthCount").GetInt32().ShouldBe(1);
        binh.GetProperty("oldestMonth").GetString().ShouldBe(HomeJson.Day(W.PreviousMonthStart));
    }

    [Fact]
    public async Task TopDebtors_DoesNotChangeWithAnyMonthParameter()
    {
        // Cộng dồn mọi tháng, không theo tháng đang chọn (TC-AC-06.1): endpoint không nhận tham số, tham số lạ bị bỏ qua.
        var plain = await W.Api.GetAsync("receivables/top-debtors");
        var withMonth = await W.Api.GetAsync($"receivables/top-debtors?month={HomeJson.Day(W.PreviousMonthStart)}");

        withMonth.Status.ShouldBe(HttpStatusCode.OK, withMonth.Describe());
        withMonth.Data.GetRawText().ShouldBe(plain.Data.GetRawText());
    }

    // ---- subjects[] ----------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Overview_Subjects_ListEveryUndeletedSubject_EvenOnesWithNoPayment_InVietnameseNameOrder()
    {
        // Bốn môn của dữ liệu nền: môn chưa ai dùng và Ngữ văn không có đồng nào đã thu nhưng vẫn có mặt — để FE gán màu môn ổn định. Thứ tự: collation core.vi_vn.
        var data = await OverviewAsync();

        var subjects = HomeJson.List(data.GetProperty("subjects"));
        subjects.Select(s => s.GetProperty("subjectName").GetString()).ShouldBe(["Môn chưa ai dùng", "Ngữ văn", "Tiếng Anh", "Toán"]);
        subjects.Select(s => s.GetProperty("subjectId").GetString()).ShouldBe(
            [W.SubjectUnused.ToString(), W.SubjectLiterature.ToString(), W.SubjectEnglish.ToString(), W.SubjectMath.ToString()]);
    }

    [Fact]
    public async Task Overview_Subjects_DoNotDependOnTheMonth_AndNeverIncludeAnotherTenantsSubject()
    {
        var foreign = await fixture.Host.CreateSubjectInAnotherTenantAsync("Môn của đơn vị khác");

        var current = await OverviewAsync();
        var farFuture = await OverviewAsync("month=2099-06-20");

        var ids = HomeJson.List(current.GetProperty("subjects")).Select(s => s.GetProperty("subjectId").GetString()).ToList();
        ids.Count.ShouldBe(4);
        ids.ShouldNotContain(foreign.ToString());
        farFuture.GetProperty("subjects").GetRawText().ShouldBe(current.GetProperty("subjects").GetRawText(), "danh sách môn không đổi theo tháng chọn");
    }

    // ---- Phân quyền (TC-BR-07), khoá và đường đã gỡ ------------------------------------------------------------------------

    [Fact]
    public async Task TheOverview_IsOpenToEveryAuthenticatedUser_WithNoPermissionKey_AndRefusesAnAnonymousCaller()
    {
        // Q-53 (đổi 2026-11-27): mở cho mọi người dùng đã xác thực trong đơn vị; người không có khoá quyền nào của module vẫn 200, chưa đăng nhập 401.

        var allowed = await fixture.LimitedApi.GetAsync("reports/overview");
        var anonymous = await fixture.Host.Anonymous().GetAsync("reports/overview");

        allowed.Status.ShouldBe(HttpStatusCode.OK, allowed.Describe());
        HomeJson.List(allowed.Data.GetProperty("months")).Count.ShouldBe(12);
        anonymous.Status.ShouldBe(HttpStatusCode.Unauthorized, anonymous.Describe());
        anonymous.ErrorCode.ShouldBe("CORE.AUTH.NOT_AUTHENTICATED");
    }

    [Fact]
    public async Task TheDebtors_StillNeedReceivablesRead_OtherKeysDoNotOpenThem()
    {
        var receivablesOnly = await fixture.Host.LoginWithPermissionsAsync(W, "chi.hoc.phi", "trung-tam.receivables.read");
        var otherKeys = await fixture.Host.LoginWithPermissionsAsync(W, "khoa.khac", "trung-tam.students.read", "trung-tam.classes.read");

        (await receivablesOnly.GetAsync("receivables/top-debtors")).Status.ShouldBe(HttpStatusCode.OK);
        (await otherKeys.GetAsync("receivables/top-debtors")).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await fixture.LimitedApi.GetAsync("receivables/top-debtors")).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await fixture.Host.Anonymous().GetAsync("receivables/top-debtors")).Status.ShouldBe(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task TheReportsResourceItsKeysAndTheMenuItem_AreAllGone()
    {
        // Script 0016 chạy cùng các script khác khi dựng database test (PostgresFixture).
        var db = fixture.Host.Db;

        (await db.CountAsync("SELECT count(*) FROM core.permission WHERE resource_key = 'trung-tam.reports'")).ShouldBe(0);
        (await db.CountAsync("SELECT count(*) FROM core.permission WHERE code IN ('trung-tam.reports.read', 'trung-tam.reports.export')")).ShouldBe(0);
        (await db.CountAsync("SELECT count(*) FROM core.role_permission rp JOIN core.permission p ON p.id = rp.permission_id WHERE p.resource_key = 'trung-tam.reports'")).ShouldBe(0);
        (await db.CountAsync("SELECT count(*) FROM core.menu_item WHERE code = 'trung-tam-reports' AND module_key = 'trung-tam'")).ShouldBe(0);
        (await db.CountAsync("SELECT count(*) FROM core.permission_resource WHERE key = 'trung-tam.reports'")).ShouldBe(0);

        // Chống xanh giả: các khoá khác của module vẫn còn (script 0016 không xoá lan).
        (await db.CountAsync("SELECT count(*) FROM core.permission WHERE code = 'trung-tam.receivables.read' AND is_deleted = false")).ShouldBe(1);
        (await db.CountAsync("SELECT count(*) FROM core.permission_resource WHERE key = 'trung-tam.receivables' AND is_deleted = false")).ShouldBe(1);
    }

    [Theory]
    [InlineData("reports/summary")]
    [InlineData("reports/classes")]
    [InlineData("reports/export?format=csv")]
    public async Task TheRetiredReportEndpoints_NoLongerExist(string path)
    {
        var reply = await W.Api.GetAsync(path);

        reply.Status.ShouldBe(HttpStatusCode.NotFound, $"GET {path} → {reply.Describe()}");
    }
}

// Kịch bản: ghi thêm dữ liệu rồi đọc lại qua HTTP. World gieo lại cho từng test (TrungTamTestHost.CreateWorldAsync), nên test nào cũng sửa tuỳ ý.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class TrungTamHomeScenarioTests(TrungTamWriteFixture fixture) : IClassFixture<TrungTamWriteFixture>, IAsyncLifetime
{
    private TrungTamWorld W { get; set; } = null!;

    public async Task InitializeAsync() => W = await fixture.Host.CreateWorldAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private async Task<T> SendAsync<T>(IRequest<Result<T>> request, string what)
    {
        var result = await fixture.Host.InScopeAsync(W, sp => sp.GetRequiredService<ISender>().Send(request));
        result.IsSuccess.ShouldBeTrue($"'{what}' hỏng: {result.Error?.Code}");
        return result.Value;
    }

    private async Task<JsonElement> OverviewAsync(DateOnly month)
    {
        var reply = await W.Api.GetAsync($"reports/overview?month={HomeJson.Day(month)}");
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data.Clone();
    }

    private Task PayAsync(Guid receivableId, decimal amount, string what)
        => SendAsync(new RecordPaymentCommand(receivableId, amount, W.Today, "cash", null), what);

    [Fact]
    public async Task ADeletedSubject_IsNoLongerInTheOverviewSubjects_AndANewOneIsInItsNamePlace()
    {
        (await W.Api.DeleteAsync($"subjects/{W.SubjectUnused}")).Status.ShouldBe(HttpStatusCode.OK);
        var created = await SendAsync(new CreateSubjectCommand("Địa lý"), "môn mới");

        var data = await OverviewAsync(W.MonthStart);

        var subjects = HomeJson.List(data.GetProperty("subjects"));
        subjects.Select(s => s.GetProperty("subjectName").GetString()).ShouldBe(["Địa lý", "Ngữ văn", "Tiếng Anh", "Toán"]);
        subjects[0].GetProperty("subjectId").GetString().ShouldBe(created.Id.ToString());
        subjects.Select(s => s.GetProperty("subjectId").GetString()).ShouldNotContain(W.SubjectUnused.ToString());
    }

    [Fact]
    public async Task APaymentTakenToday_ForLastMonthsReceivable_CountsInLastMonth_NotInThisMonth()
    {
        // TC-AC-01.3: doanh thu theo THÁNG HỌC PHÍ của khoản, không theo ngày thu.
        await PayAsync(W.ReceivableBinhLiteraturePrevious, 400_000m, "thu khoản Văn tháng trước");

        var current = await OverviewAsync(W.MonthStart);
        var previous = await OverviewAsync(W.PreviousMonthStart);

        HomeJson.List(current.GetProperty("months"))[^1].GetProperty("receivablePaid").GetDecimal().ShouldBe(700_000m);
        HomeJson.List(current.GetProperty("months"))[^2].GetProperty("receivablePaid").GetDecimal().ShouldBe(400_000m);
        HomeJson.List(previous.GetProperty("months"))[^1].GetProperty("receivablePaid").GetDecimal().ShouldBe(400_000m);

        var subjects = HomeJson.List(previous.GetProperty("paidBySubject"));
        subjects.Count.ShouldBe(1);
        subjects[0].GetProperty("subjectId").GetString().ShouldBe(W.SubjectLiterature.ToString());
        subjects[0].GetProperty("paid").GetDecimal().ShouldBe(400_000m);
    }

    [Fact]
    public async Task EqualPaidAmounts_AreOrderedByName_ForBothTheSubjectsAndTheClasses()
    {
        // Q-61, Q-62: hoà nhau thì theo tên (tăng dần). Hai lớp, hai môn cùng đã thu 400.000 ở tháng trước.
        await PayAsync(W.ReceivableBinhLiteraturePrevious, 400_000m, "thu Văn tháng trước");
        await PayAsync(W.ReceivableAnMathPrevious, 400_000m, "thu Toán tháng trước");

        var previous = await OverviewAsync(W.PreviousMonthStart);

        var subjects = HomeJson.List(previous.GetProperty("paidBySubject"));
        subjects.Select(s => s.GetProperty("subjectName").GetString()).ShouldBe(["Ngữ văn", "Toán"]);
        subjects.ShouldAllBe(s => s.GetProperty("paid").GetDecimal() == 400_000m);

        var classes = HomeJson.List(previous.GetProperty("topClassesByPaid"));
        classes.Select(c => c.GetProperty("className").GetString()).ShouldBe(["Ngữ văn 7B", "Toán 6A"]);

        HomeJson.List(previous.GetProperty("months"))[^1].GetProperty("receivablePaid").GetDecimal()
            .ShouldBe(subjects.Sum(s => s.GetProperty("paid").GetDecimal()), "tổng các phần theo môn = Đã thu của tháng (TC-AC-05.1)");
    }

    [Fact]
    public async Task TheTopClasses_AreCappedAtTen_DescendingByPaid_AndTheSmallestIsLeftOut()
    {
        // Mười một lớp Toán mới, mỗi lớp thu i × 10.000 (i = 1…11) trong tháng này, cùng lớp Toán 6A đã thu 700.000: 12 lớp có đã thu > 0 → đúng 10 lớp.
        var subjectId = W.SubjectMath;
        var studentId = (await SendAsync(new CreateStudentCommand("Học sinh nhiều lớp", null, null, null, null, null), "học sinh nhiều lớp")).Id;

        var classIds = new Dictionary<int, Guid>();
        for (var i = 1; i <= 11; i++)
        {
            var classId = (await SendAsync(
                new CreateClassCommand($"Lớp thêm {i:00}", subjectId, W.TeacherMathEnglish, W.PreviousMonthStart, null, null, [], 200_000m), $"lớp thêm {i}")).Id;
            classIds[i] = classId;
            await SendAsync(new CreateEnrollmentCommand(studentId, classId, W.PreviousMonthStart, null, null), $"ghi danh lớp thêm {i}");
        }

        await SendAsync(new CreateMonthlyReceivablesCommand(W.MonthStart, null), "phiếu thu tháng này cho lớp thêm");
        var receivables = (await SendAsync(new GetReceivablesListQuery(1, 200), "đọc khoản")).Items;

        foreach (var (i, classId) in classIds)
        {
            var receivable = receivables.Single(r => r.StudentId == studentId && r.ClassId == classId && r.BillingMonth == W.MonthStart);
            await PayAsync(receivable.Id, i * 10_000m, $"thu lớp thêm {i}");
        }

        var data = await OverviewAsync(W.MonthStart);

        var classes = HomeJson.List(data.GetProperty("topClassesByPaid"));
        classes.Count.ShouldBe(10);
        classes[0].GetProperty("className").GetString().ShouldBe("Toán 6A");
        classes.Select(c => c.GetProperty("paid").GetDecimal()).ShouldBe(
            [700_000m, 110_000m, 100_000m, 90_000m, 80_000m, 70_000m, 60_000m, 50_000m, 40_000m, 30_000m]);
        classes.Select(c => c.GetProperty("className").GetString()).ShouldNotContain("Lớp thêm 01");
        classes.Select(c => c.GetProperty("className").GetString()).ShouldNotContain("Lớp thêm 02");

        // Cơ cấu theo môn không bị cắt ở 10: mọi lớp đều Toán nên một phần Toán, bằng tổng đã thu của tháng.
        var subjects = HomeJson.List(data.GetProperty("paidBySubject"));
        subjects.Count.ShouldBe(1);
        subjects[0].GetProperty("paid").GetDecimal().ShouldBe(700_000m + Enumerable.Range(1, 11).Sum(i => i * 10_000m));
        subjects[0].GetProperty("paid").GetDecimal()
            .ShouldBe(HomeJson.List(data.GetProperty("months"))[^1].GetProperty("receivablePaid").GetDecimal());
    }

    [Fact]
    public async Task TopDebtors_ShowsTheClassName_WhenOnlyOneClassIsStillOwed()
    {
        // Bình hết nợ Văn (tháng trước) → chỉ còn nợ Toán tháng trước: một lớp, một tháng.
        await PayAsync(W.ReceivableBinhLiteraturePrevious, 400_000m, "thu hết Văn tháng trước");

        var reply = await W.Api.GetAsync("receivables/top-debtors");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var binh = HomeJson.List(reply.Data).Single(r => r.GetProperty("studentId").GetString() == W.StudentBinh.ToString());
        binh.GetProperty("remaining").GetDecimal().ShouldBe(500_000m);
        binh.GetProperty("classCount").GetInt32().ShouldBe(1);
        binh.GetProperty("className").GetString().ShouldBe("Toán 6A");
        binh.GetProperty("monthCount").GetInt32().ShouldBe(1);
    }

    [Fact]
    public async Task TopDebtors_AreCappedAtTen_AndEqualDebtsAreOrderedByName()
    {
        // Mười một học sinh mới, mỗi em nợ đúng 500.000 (khoản Toán tháng này, chưa đóng): hoà nhau → theo họ tên tăng dần; An (1.600.000), Bình (900.000) đứng trên.
        for (var i = 1; i <= 11; i++)
        {
            var studentId = (await SendAsync(new CreateStudentCommand($"Em {i:00}", null, null, null, null, null), $"học sinh {i}")).Id;
            await SendAsync(new CreateEnrollmentCommand(studentId, W.ClassMath, W.MonthStart, null, null), $"ghi danh học sinh {i}");
        }

        await SendAsync(new CreateMonthlyReceivablesCommand(W.MonthStart, null), "phiếu thu cho học sinh mới");

        var reply = await W.Api.GetAsync("receivables/top-debtors");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var rows = HomeJson.List(reply.Data);
        rows.Count.ShouldBe(10);
        rows.Select(r => r.GetProperty("studentName").GetString()).ShouldBe(
            ["Nguyễn Văn An", "Trần Thị Bình", "Em 01", "Em 02", "Em 03", "Em 04", "Em 05", "Em 06", "Em 07", "Em 08"]);
        rows.Select(r => r.GetProperty("remaining").GetDecimal()).Take(3).ShouldBe([1_600_000m, 900_000m, 500_000m]);
    }
}
