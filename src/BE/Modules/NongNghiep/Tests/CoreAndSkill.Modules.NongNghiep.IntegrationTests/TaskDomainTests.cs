using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseDiaries;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.YieldForecasts;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Domain của lượt Công việc — Công việc (SeasonTask), Nhật ký dịch bệnh (DiseaseDiary), Kỳ dự báo (YieldForecastPeriod) và số dự báo của nông hộ (YieldForecastEntry). Thuần bộ nhớ, KHÔNG Docker.
// Spec: spec/nong-nghiep/{cong-viec,nhat-ky-dich-benh,du-bao-san-luong}/business-rules.md; card docs/contracts/du-an/{tasks,disease-diaries,yield-forecasts}.md.
public sealed class TaskDomainTests
{
    private static readonly Guid Season = Guid.NewGuid();
    private static readonly Guid Household = Guid.NewGuid();
    private static readonly Guid Plot = Guid.NewGuid();
    private static readonly DateOnly Today = new(2026, 11, 28);
    private static readonly DateTimeOffset Now = new(2026, 11, 28, 3, 0, 0, TimeSpan.Zero);

    private static SeasonTask Process(bool needsApproval = false, DateOnly? end = null)
        => SeasonTask.CreateFromTemplate(Season, Household, Plot, Guid.NewGuid(), "Bón phân", "Bón gốc", true, false, needsApproval, Today.AddDays(-2), end ?? Today.AddDays(2)).Value;

    private static ExtraTaskContent Content(string? reason = "DISEASE_PEST", string? name = "Phun thuốc", string? instruction = null, DateOnly? start = null, DateOnly? end = null)
        => new(reason, name, instruction, false, false, start ?? Today, end ?? Today.AddDays(1), null, null, []);

    private static SeasonTask Extra(bool awaiting = false) => SeasonTask.CreateExtra(Season, Household, Plot, Content(), awaiting).Value;

    // ---- Báo hoàn thành --------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public void Report_OfATaskWithTheApprovalFlag_GoesToPendingApproval_AndRecordsWhoAndWhen_CV_AC_03_1()
    {
        var task = Process(needsApproval: true);
        var reporter = Guid.NewGuid();

        var result = task.Report(Today, Today, "Đã bón đủ", reporter, "nongho1", Now);

        result.IsSuccess.ShouldBeTrue();
        task.Status.ShouldBe(SeasonTaskStatus.PendingApproval);
        (task.ActualDate, task.ReportNote, task.ReportedBy, task.ReportedByUserId, task.ReportedAt).ShouldBe((Today, "Đã bón đủ", "nongho1", reporter, Now));
    }

    [Fact]
    public void Report_OfATaskWithoutTheApprovalFlag_CompletesAtOnce_CV_AC_03_8()
    {
        var task = Process(needsApproval: false);

        task.Report(Today, Today, null, Guid.NewGuid(), "nongho1", Now).IsSuccess.ShouldBeTrue();

        task.Status.ShouldBe(SeasonTaskStatus.Completed);
    }

    [Fact]
    public void Report_WithADateAfterToday_IsRefused_AndChangesNothing_CV_AC_03_3()
    {
        var task = Process(needsApproval: true);

        var result = task.Report(Today.AddDays(1), Today, null, null, "x", Now);

        result.Error!.Code.ShouldBe("NONGNGHIEP.TASK.DONE_DATE_IN_FUTURE");
        (task.Status, task.ActualDate).ShouldBe((SeasonTaskStatus.NotStarted, (DateOnly?)null));
    }

    [Fact]
    public void Report_NoteOver500Characters_IsRefused_CV_BR_18()
    {
        Process().Report(Today, Today, new string('a', SeasonTask.NoteMaxLength + 1), null, "x", Now).Error!.Code.ShouldBe("NONGNGHIEP.TASK.CONTENT_INVALID");
        Process().Report(Today, Today, new string('a', SeasonTask.NoteMaxLength), null, "x", Now).IsSuccess.ShouldBeTrue();
    }

    [Theory]
    [InlineData(SeasonTaskStatus.PendingExtra)]
    [InlineData(SeasonTaskStatus.PendingApproval)]
    [InlineData(SeasonTaskStatus.Completed)]
    public void Report_FromAnyStatusButNotStartedOrRework_IsRefused_CV_AC_03_11(string status)
    {
        var task = status == SeasonTaskStatus.PendingExtra ? Extra(awaiting: true) : Process(needsApproval: status == SeasonTaskStatus.PendingApproval);
        if (status != SeasonTaskStatus.PendingExtra)
            task.Report(Today, Today, null, Guid.NewGuid(), "x", Now);

        // Với Completed: việc không cờ đã Hoàn thành sau báo đầu; với PendingApproval: có cờ.
        task.Status.ShouldBe(status);
        task.Report(Today, Today, null, Guid.NewGuid(), "y", Now).Error!.Code.ShouldBe("NONGNGHIEP.TASK.INVALID_STATUS");
    }

    // ---- Duyệt, yêu cầu làm lại ------------------------------------------------------------------------------------------------------------------

    [Fact]
    public void Approve_ByAnotherUser_Completes_AndRecordsTheApprover_CV_AC_03_4()
    {
        var task = Process(needsApproval: true);
        task.Report(Today, Today, null, Guid.NewGuid(), "nongho1", Now);
        var approver = Guid.NewGuid();

        task.Approve(approver, "kythuat1", Now.AddHours(1)).IsSuccess.ShouldBeTrue();

        (task.Status, task.ApprovedBy, task.ApprovedAt).ShouldBe((SeasonTaskStatus.Completed, "kythuat1", Now.AddHours(1)));
    }

    [Fact]
    public void Approve_ByTheReporter_IsRefused_CV_AC_03_7()
    {
        var reporter = Guid.NewGuid();
        var task = Process(needsApproval: true);
        task.Report(Today, Today, null, reporter, "nongho1", Now);

        task.Approve(reporter, "nongho1", Now).Error!.Code.ShouldBe("NONGNGHIEP.TASK.SELF_APPROVAL");
        task.RequestRework("Làm lại", reporter).Error!.Code.ShouldBe("NONGNGHIEP.TASK.SELF_APPROVAL");

        task.Status.ShouldBe(SeasonTaskStatus.PendingApproval);
    }

    [Fact]
    public void Approve_OfAPendingExtraTask_OpensItForWork_AndDoesNotComplete_CV_AC_04_14()
    {
        var task = Extra(awaiting: true);

        task.Approve(Guid.NewGuid(), "quanly", Now).IsSuccess.ShouldBeTrue();

        (task.Status, task.ApprovedBy).ShouldBe((SeasonTaskStatus.NotStarted, (string?)null));
    }

    [Fact]
    public void Approve_OfATaskNobodyReported_OrAlreadyCompleted_IsRefused_CV_AC_03_11()
    {
        Process(needsApproval: true).Approve(Guid.NewGuid(), "x", Now).Error!.Code.ShouldBe("NONGNGHIEP.TASK.INVALID_STATUS");

        var done = Process();
        done.Report(Today, Today, null, null, "x", Now);
        done.Approve(Guid.NewGuid(), "x", Now).Error!.Code.ShouldBe("NONGNGHIEP.TASK.INVALID_STATUS");
    }

    [Fact]
    public void Rework_NeedsAReason_Within500_AndOnlyFromPendingApproval_CV_AC_03_5_03_6()
    {
        var task = Process(needsApproval: true);
        task.RequestRework("Chưa đạt", Guid.NewGuid()).Error!.Code.ShouldBe("NONGNGHIEP.TASK.INVALID_STATUS");

        task.Report(Today, Today, null, Guid.NewGuid(), "nongho1", Now);
        task.RequestRework("  ", Guid.NewGuid()).Error!.Code.ShouldBe("NONGNGHIEP.TASK.REWORK_REASON_INVALID");
        task.RequestRework(new string('x', SeasonTask.ReworkReasonMaxLength + 1), Guid.NewGuid()).Error!.Code.ShouldBe("NONGNGHIEP.TASK.REWORK_REASON_INVALID");
        task.Status.ShouldBe(SeasonTaskStatus.PendingApproval);

        task.RequestRework("Chưa đạt liều lượng", Guid.NewGuid()).IsSuccess.ShouldBeTrue();
        (task.Status, task.ReworkReason).ShouldBe((SeasonTaskStatus.Rework, "Chưa đạt liều lượng"));
    }

    [Fact]
    public void ReportingAgainAfterRework_ClearsTheReason_AndGoesBackToPending_CV_US_03()
    {
        var task = Process(needsApproval: true);
        task.Report(Today, Today, null, Guid.NewGuid(), "nongho1", Now);
        task.RequestRework("Làm lại", Guid.NewGuid());

        task.Report(Today, Today, "Đã làm lại", Guid.NewGuid(), "nongho1", Now.AddDays(1)).IsSuccess.ShouldBeTrue();

        (task.Status, task.ReworkReason, task.ReportNote).ShouldBe((SeasonTaskStatus.PendingApproval, (string?)null, "Đã làm lại"));
    }

    // ---- Quá hạn tính khi đọc --------------------------------------------------------------------------------------------------------------------

    [Fact]
    public void Overdue_IsComputedFromThePlannedEnd_ForNotStartedAndRework_ButNeverForPendingOrCompleted_CV_BR_07()
    {
        var late = Process(needsApproval: true, end: Today.AddDays(-1));
        late.IsOverdue(Today).ShouldBeTrue("Chưa thực hiện, ngày dự kiến đã qua");
        Process(needsApproval: true, end: Today).IsOverdue(Today).ShouldBeFalse("hết hạn đúng hôm nay chưa quá hạn");

        late.Report(Today, Today, null, Guid.NewGuid(), "x", Now);
        late.IsOverdue(Today).ShouldBeFalse("Chờ duyệt không bị đè thành Quá hạn (P2-Q43)");

        late.RequestRework("Làm lại", Guid.NewGuid());
        late.IsOverdue(Today).ShouldBeTrue("Yêu cầu làm lại quá hạn thì Quá hạn");

        var pendingExtra = SeasonTask.CreateExtra(Season, Household, Plot, Content(start: Today.AddDays(-9), end: Today.AddDays(-5)), awaitingApproval: true).Value;
        pendingExtra.IsOverdue(Today).ShouldBeFalse("Chờ duyệt phát sinh chưa được làm nên không quá hạn");

        var done = Process(end: Today.AddDays(-3));
        done.Report(Today, Today, null, null, "x", Now);
        done.IsOverdue(Today).ShouldBeFalse();
    }

    // ---- Công việc phát sinh ---------------------------------------------------------------------------------------------------------------------

    [Fact]
    public void CreateExtra_StartsNotStarted_OrPendingExtra_AndKeepsTheContent_CV_US_04()
    {
        var content = new ExtraTaskContent("WEATHER", "  Che  mưa ", "Che bạt", true, true, Today, Today.AddDays(2), "Công che", 3m, [new ProcessMaterial("FERTILIZER", Guid.NewGuid(), 1.5m)]);

        var direct = SeasonTask.CreateExtra(Season, Household, Plot, content, awaitingApproval: false).Value;
        var awaiting = SeasonTask.CreateExtra(Season, Household, Plot, content, awaitingApproval: true).Value;

        direct.Status.ShouldBe(SeasonTaskStatus.NotStarted);
        awaiting.Status.ShouldBe(SeasonTaskStatus.PendingExtra);
        (direct.Source, direct.Reason, direct.Name, direct.IsRequired, direct.NeedsTechnicalCheck, direct.NeedsApproval, direct.TemplateItemId).ShouldBe(("EXTRA", "WEATHER", "Che mưa", true, true, false, (Guid?)null));
        (direct.LaborCostType, direct.LaborNorm, direct.Materials.Count).ShouldBe(("Công che", 3m, 1));
    }

    [Fact]
    public void CreateExtra_Refuses_AnUnknownReason_ABlankName_ReversedDates_AndOtherWithoutANote_CV_BR_01_02()
    {
        SeasonTask.CreateExtra(Season, Household, Plot, Content(reason: "KHONG_CO"), false).IsFailure.ShouldBeTrue();
        SeasonTask.CreateExtra(Season, Household, Plot, Content(name: "   "), false).IsFailure.ShouldBeTrue();
        SeasonTask.CreateExtra(Season, Household, Plot, Content(start: Today, end: Today.AddDays(-1)), false).Error!.Code.ShouldBe("NONGNGHIEP.TASK.END_BEFORE_START");
        SeasonTask.CreateExtra(Season, Household, Plot, Content(reason: "OTHER"), false).Error!.Code.ShouldBe("NONGNGHIEP.TASK.OTHER_REASON_NEEDS_NOTE");
        SeasonTask.CreateExtra(Season, Household, Plot, Content(reason: "OTHER", instruction: "Gãy cành do gió"), false).IsSuccess.ShouldBeTrue();
        SeasonTask.CreateExtra(Season, Household, Plot, Content(name: new string('a', SeasonTask.NameMaxLength + 1)), false).IsFailure.ShouldBeTrue();
        SeasonTask.CreateExtra(Season, Household, Plot, Content(instruction: new string('a', SeasonTask.InstructionMaxLength + 1)), false).IsFailure.ShouldBeTrue();
    }

    [Fact]
    public void TheFourteenReasons_AreAccepted_ByCodeAndByFoldedLabel_CV_AC_04_2()
    {
        ExtraTaskReasons.Choices.Codes.Count.ShouldBe(14);
        foreach (var code in ExtraTaskReasons.Choices.Codes)
            ExtraTaskReasons.Choices.TryNormalize(code, out var normalized).ShouldBeTrue(code);

        ExtraTaskReasons.Choices.TryNormalize("Dịch bệnh, dịch hại", out var byLabel).ShouldBeTrue();
        byLabel.ShouldBe("DISEASE_PEST");
        ExtraTaskReasons.Choices.TryNormalize("khac", out var other).ShouldBeTrue();
        other.ShouldBe("OTHER");
    }

    // ---- Sửa -------------------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public void Update_OfAnExtraTask_ChangesEveryContentField_UntilCompleted_CV_AC_05_1_05_2()
    {
        var task = Extra();

        task.Update(new ExtraTaskContent("INCIDENT", "Sửa rào", "Sửa hàng rào", true, false, Today.AddDays(3), Today.AddDays(4), "Công sửa", 2m, [])).IsSuccess.ShouldBeTrue();

        (task.Reason, task.Name, task.IsRequired, task.PlannedStartDate, task.LaborNorm).ShouldBe(("INCIDENT", "Sửa rào", true, Today.AddDays(3), 2m));

        task.Report(Today, Today, null, null, "x", Now); // việc phát sinh không cờ duyệt → Hoàn thành
        task.Status.ShouldBe(SeasonTaskStatus.Completed);
        task.Update(Content()).Error!.Code.ShouldBe("NONGNGHIEP.TASK.INVALID_STATUS");
    }

    [Fact]
    public void Update_OfAProcessTask_ChangesOnlyThePlannedDates_CV_AC_05_3()
    {
        var task = Process();

        task.Update(Content(reason: null, name: "Tên khác", instruction: "Khác", start: Today.AddDays(5), end: Today.AddDays(6))).IsSuccess.ShouldBeTrue();

        (task.Name, task.Instruction, task.PlannedStartDate, task.PlannedEndDate).ShouldBe(("Bón phân", "Bón gốc", Today.AddDays(5), Today.AddDays(6)));
        task.Update(Content(start: Today.AddDays(9), end: Today.AddDays(8))).Error!.Code.ShouldBe("NONGNGHIEP.TASK.END_BEFORE_START");
    }

    [Fact]
    public void ProcessTasks_KeepTheirTemplate_AndHaveNoReason()
    {
        var task = Process();

        (task.Source, task.Reason, task.TemplateItemId).ShouldBe(("PROCESS", (string?)null, task.TemplateItemId));
        task.TemplateItemId.ShouldNotBeNull();
    }

    // ---- Nhật ký dịch bệnh -----------------------------------------------------------------------------------------------------------------------

    private static DiseaseDiary Diary(DateOnly? recorded = null, string? description = "Lá có đốm nâu")
        => DiseaseDiary.Create(Season, Household, Plot, Guid.NewGuid(), recorded ?? Today, Today, Today.AddDays(-30), description).Value;

    [Fact]
    public void Diary_Create_StartsWithNoRequisition_AndTrimsTheDescription_NKDB_AC_02_7()
    {
        var diary = Diary(description: "  Lá có đốm ");

        (diary.RequisitionStatus, diary.Description, diary.RecordedDate).ShouldBe(("NONE", "Lá có đốm", Today));
    }

    [Fact]
    public void Diary_Create_RefusesAFutureDate_ADateBeforeTheSeason_AndALongDescription_NKDB_AC_02_5_02_6()
    {
        DiseaseDiary.Create(Season, Household, Plot, Guid.NewGuid(), Today.AddDays(1), Today, Today.AddDays(-30), null).Error!.Code.ShouldBe("NONGNGHIEP.DISEASE_DIARY.DATE_IN_FUTURE");
        DiseaseDiary.Create(Season, Household, Plot, Guid.NewGuid(), Today.AddDays(-31), Today, Today.AddDays(-30), null).Error!.Code.ShouldBe("NONGNGHIEP.DISEASE_DIARY.DATE_BEFORE_SEASON");
        DiseaseDiary.Create(Season, Household, Plot, Guid.NewGuid(), Today.AddDays(-30), Today, Today.AddDays(-30), null).IsSuccess.ShouldBeTrue("đúng ngày bắt đầu mùa vụ được");
        DiseaseDiary.Create(Season, Household, Plot, Guid.NewGuid(), Today, Today, Today.AddDays(-30), new string('a', DiseaseDiary.DescriptionMaxLength + 1)).IsFailure.ShouldBeTrue();
    }

    [Fact]
    public void Diary_RequestRequisition_OnlyFromNoneOrRejected_AndNeverTwice_NKDB_AC_04_1_04_4_04_7()
    {
        var diary = Diary();

        diary.RequestRequisition("nongho1", Now).IsSuccess.ShouldBeTrue();
        (diary.RequisitionStatus, diary.RequisitionRequestedBy, diary.RequisitionRequestedAt).ShouldBe(("PENDING", "nongho1", Now));
        diary.RequestRequisition("nongho1", Now).Error!.Code.ShouldBe("NONGNGHIEP.DISEASE_DIARY.INVALID_REQUISITION_STATUS");

        RequisitionStatuses.CanRequest("NONE").ShouldBeTrue();
        RequisitionStatuses.CanRequest("REJECTED").ShouldBeTrue();
        RequisitionStatuses.CanRequest("PENDING").ShouldBeFalse();
        RequisitionStatuses.CanRequest("APPROVED").ShouldBeFalse();
    }

    // ---- Kỳ dự báo -------------------------------------------------------------------------------------------------------------------------------

    private static YieldForecastPeriod Period(string type = "MONTH", DateOnly? start = null, DateOnly? end = null)
        => YieldForecastPeriod.Create(Season, Guid.NewGuid(), "Tía tô vụ xuân", new YieldPeriodContent(type, start ?? new DateOnly(2027, 5, 1), end ?? new DateOnly(2027, 5, 31))).Value;

    [Fact]
    public void Period_Create_GeneratesTheName_AndAcceptsTheFourTypesByCodeOrLabel_DBSL_AC_01_10()
    {
        var period = Period("Tháng");

        period.PeriodType.ShouldBe("MONTH");
        period.Name.ShouldBe("Tía tô vụ xuân – MONTH 01/05/2027 – 31/05/2027");
        Period("quy").PeriodType.ShouldBe("QUARTER");
        Period("TUAN").PeriodType.ShouldBe("WEEK");
        Period("Tự chọn").PeriodType.ShouldBe("CUSTOM");
        YieldForecastPeriod.Create(Season, Guid.NewGuid(), "M", new YieldPeriodContent("NAM", new DateOnly(2027, 1, 1), new DateOnly(2027, 1, 2))).IsFailure.ShouldBeTrue();
    }

    [Fact]
    public void Period_Create_RefusesAnEndBeforeTheStart_AndAllowsOneDay_DBSL_AC_01_5()
    {
        YieldForecastPeriod.Create(Season, Guid.NewGuid(), "M", new YieldPeriodContent("WEEK", new DateOnly(2027, 5, 2), new DateOnly(2027, 5, 1))).Error!.Code.ShouldBe("NONGNGHIEP.YIELD_FORECAST.END_BEFORE_START");
        Period("WEEK", new DateOnly(2027, 5, 1), new DateOnly(2027, 5, 1)).IsClosed.ShouldBeFalse();
    }

    [Fact]
    public void Period_Status_IsComputedByDate_ClosedByHandOrByExpiry_DBSL_AC_04_1_04_2()
    {
        var period = Period(start: new DateOnly(2027, 5, 1), end: new DateOnly(2027, 5, 31));

        period.StatusOn(new DateOnly(2027, 4, 20)).ShouldBe("UPCOMING");
        period.StatusOn(new DateOnly(2027, 5, 1)).ShouldBe("RUNNING", "ngày đầu đã diễn ra");
        period.StatusOn(new DateOnly(2027, 5, 15)).ShouldBe("RUNNING");
        period.StatusOn(new DateOnly(2027, 5, 31)).ShouldBe("RUNNING", "ngày cuối còn diễn ra");
        period.StatusOn(new DateOnly(2027, 6, 1)).ShouldBe("CLOSED", "hết hạn tự đóng");

        period.Close(Now, new DateOnly(2027, 5, 15)).IsSuccess.ShouldBeTrue();
        period.StatusOn(new DateOnly(2027, 5, 15)).ShouldBe("CLOSED");
        period.ClosedAt.ShouldBe(Now);
        period.Close(Now, new DateOnly(2027, 5, 15)).Error!.Code.ShouldBe("NONGNGHIEP.YIELD_FORECAST.INVALID_STATUS");
    }

    [Fact]
    public void Period_CloseWorksForUpcoming_AndRefusesAnExpiredOne_DBSL_AC_04_3()
    {
        Period().Close(Now, new DateOnly(2027, 4, 1)).IsSuccess.ShouldBeTrue("Chưa diễn ra cũng đóng được (P2-Q50)");
        Period().Close(Now, new DateOnly(2027, 7, 1)).IsFailure.ShouldBeTrue("kỳ đã hết hạn là Đã đóng rồi");
    }

    [Fact]
    public void Period_Update_UpcomingChangesAll_RunningOnlyTheEnd_ClosedNothing_DBSL_AC_04_4_04_6()
    {
        var upcoming = Period("MONTH");
        var before = new DateOnly(2027, 4, 1);
        upcoming.Update("Tía tô", new YieldPeriodContent("WEEK", new DateOnly(2027, 5, 3), new DateOnly(2027, 5, 9)), before).IsSuccess.ShouldBeTrue();
        (upcoming.PeriodType, upcoming.StartDate, upcoming.EndDate, upcoming.Name).ShouldBe(("WEEK", new DateOnly(2027, 5, 3), new DateOnly(2027, 5, 9), "Tía tô – WEEK 03/05/2027 – 09/05/2027"));

        var running = Period("MONTH");
        var during = new DateOnly(2027, 5, 10);
        running.LockedFieldsChangedBy(new YieldPeriodContent("WEEK", new DateOnly(2027, 5, 2), new DateOnly(2027, 6, 5))).ShouldBe(["PeriodType", "StartDate"]);
        running.LockedFieldsChangedBy(new YieldPeriodContent("Tháng", new DateOnly(2027, 5, 1), new DateOnly(2027, 6, 5))).ShouldBeEmpty("gửi y nguyên loại kỳ và ngày bắt đầu thì không bị khoá");
        running.Update("Tía tô", new YieldPeriodContent("WEEK", new DateOnly(2027, 5, 2), new DateOnly(2027, 6, 5)), during).IsSuccess.ShouldBeTrue();
        (running.PeriodType, running.StartDate, running.EndDate).ShouldBe(("MONTH", new DateOnly(2027, 5, 1), new DateOnly(2027, 6, 5)));
        running.Update("Tía tô", new YieldPeriodContent("MONTH", new DateOnly(2027, 5, 1), new DateOnly(2027, 4, 1)), during).Error!.Code.ShouldBe("NONGNGHIEP.YIELD_FORECAST.END_BEFORE_START");

        var closed = Period();
        closed.Close(Now, during);
        closed.Update("Tía tô", new YieldPeriodContent("MONTH", new DateOnly(2027, 5, 1), new DateOnly(2027, 5, 31)), during).Error!.Code.ShouldBe("NONGNGHIEP.YIELD_FORECAST.INVALID_STATUS");
    }

    [Theory]
    [InlineData("0", true)]
    [InlineData("2500", true)]
    [InlineData("0.0001", true)]
    [InlineData("-0.5", false)]
    [InlineData("9999999999.9999", true)]
    [InlineData("10000000000", false)]
    public void Entry_Quantity_MustBeNonNegative_ZeroAllowed_DBSL_AC_02_3_02_4(string text, bool valid)
    {
        var quantity = decimal.Parse(text, System.Globalization.CultureInfo.InvariantCulture);

        YieldForecastEntry.Create(Guid.NewGuid(), Guid.NewGuid(), quantity).IsSuccess.ShouldBe(valid);
    }

    [Fact]
    public void Entry_SetQuantity_Overwrites_AndRefusesNegative_DBSL_AC_02_5()
    {
        var entry = YieldForecastEntry.Create(Guid.NewGuid(), Guid.NewGuid(), 2500m).Value;

        entry.SetQuantity(3000m).IsSuccess.ShouldBeTrue();
        entry.Quantity.ShouldBe(3000m);
        entry.SetQuantity(-1m).Error!.Code.ShouldBe("NONGNGHIEP.YIELD_FORECAST.QUANTITY_INVALID");
        entry.Quantity.ShouldBe(3000m);
    }
}
