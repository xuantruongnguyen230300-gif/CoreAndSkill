using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Mùa vụ ở tầng miền và bộ tính khởi chạy — không cần Docker, không host. Luật ở spec/nong-nghiep/mua-vu/business-rules.md (MV-BR-04, 05, 09, 11; MV-AC-04.*), công thức dự toán ở card cost-plans.md §0 (P2-Q24).
public sealed class SeasonDomainTests
{
    private static readonly DateOnly Start = new(2099, 3, 1);

    private static SeasonContent Content(
        string? name = "Tía tô vụ xuân",
        DateOnly? start = null,
        DateOnly? end = null,
        DateOnly? harvestFrom = null,
        DateOnly? harvestTo = null,
        DateOnly? lastLaunch = null,
        string? seasonType = null,
        string? note = null,
        Guid? processId = null)
        => new(
            Guid.NewGuid(), name, Guid.NewGuid(), null, null, seasonType, null, processId ?? Guid.NewGuid(), 1, "VIETGAP", null,
            start ?? Start, end ?? new DateOnly(2099, 6, 30), harvestFrom ?? new DateOnly(2099, 5, 15), harvestTo ?? new DateOnly(2099, 6, 20), lastLaunch ?? new DateOnly(2099, 3, 10), note);

    private static Season Created(SeasonContent? content = null)
    {
        var result = Season.Create(content ?? Content());
        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
        return result.Value;
    }

    private static Season InSeason()
    {
        var season = Created();
        season.Launch(DateTimeOffset.UtcNow, Start).IsSuccess.ShouldBeTrue();
        return season;
    }

    // ---- Tạo, bốn ràng buộc ngày (MV-BR-09) ---------------------------------------------------------------------------------------

    [Fact]
    public void Create_StartsAtCreated_WithNoTransitionDates_AndCollapsedName()
    {
        var season = Created(Content("  Tía   tô  vụ xuân "));

        season.Status.ShouldBe(SeasonStatus.Created);
        season.Name.ShouldBe("Tía tô vụ xuân");
        season.NameKey.ShouldBe("tia to vu xuan");
        season.LaunchedAt.ShouldBeNull();
        season.CompletedAt.ShouldBeNull();
        season.CancelledAt.ShouldBeNull();
        season.Field.ShouldBe("CROP");
    }

    [Fact]
    public void Create_AcceptsEqualStartAndEnd_MV_AC_01_ca_bien()
    {
        var day = new DateOnly(2099, 3, 1);

        Season.Create(Content(start: day, end: day, harvestFrom: day, harvestTo: day, lastLaunch: day)).IsSuccess.ShouldBeTrue();
    }

    [Fact]
    public void Create_RejectsAnEndBeforeTheStart_MV_AC_01_8()
    {
        var result = Season.Create(Content(end: new DateOnly(2099, 2, 28)));

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe("NONGNGHIEP.SEASON.END_BEFORE_START");
    }

    [Theory]
    [InlineData("2099-02-28", "2099-05-01")]
    [InlineData("2099-05-01", "2099-07-01")]
    [InlineData("2099-06-01", "2099-05-01")]
    public void Create_RejectsAHarvestOutsideTheSeasonOrInverted_MV_AC_01_9(string from, string to)
    {
        var result = Season.Create(Content(harvestFrom: DateOnly.Parse(from), harvestTo: DateOnly.Parse(to)));

        result.Error!.Code.ShouldBe("NONGNGHIEP.SEASON.HARVEST_OUT_OF_RANGE");
    }

    [Theory]
    [InlineData("2099-02-28")]
    [InlineData("2099-07-01")]
    public void Create_RejectsALaunchDeadlineOutsideTheSeason(string deadline)
        => Season.Create(Content(lastLaunch: DateOnly.Parse(deadline))).Error!.Code.ShouldBe("NONGNGHIEP.SEASON.LAUNCH_DEADLINE_OUT_OF_RANGE");

    [Fact]
    public void Create_RejectsABlankName_ATooLongNote_AndAnUnknownSeasonType()
    {
        Season.Create(Content("   ")).IsFailure.ShouldBeTrue();
        Season.Create(Content(note: new string('x', Season.NoteMaxLength + 1))).IsFailure.ShouldBeTrue();
        Season.Create(Content(seasonType: "mùa gì")).IsFailure.ShouldBeTrue();
        Season.Create(Content(name: new string('x', Season.NameMaxLength + 1))).IsFailure.ShouldBeTrue();
    }

    [Theory]
    [InlineData("MAIN", "MAIN")]
    [InlineData("Chính vụ", "MAIN")]
    [InlineData("trai vu", "OFF_SEASON")]
    [InlineData("Trái vụ", "OFF_SEASON")]
    public void SeasonType_NormalizesCodesAndVietnameseLabels_MV_AC_01_5(string input, string expected)
        => Created(Content(seasonType: input)).SeasonType.ShouldBe(expected);

    // ---- Vòng đời (MV-BR-04) ---------------------------------------------------------------------------------------------------------

    [Fact]
    public void Launch_MovesCreatedToInSeason_AndStampsTheTime_ButNotTwice_MV_AC_03_5()
    {
        var season = Created();
        var now = DateTimeOffset.UtcNow;

        season.Launch(now, Start).IsSuccess.ShouldBeTrue();

        season.Status.ShouldBe(SeasonStatus.InSeason);
        season.LaunchedAt.ShouldBe(now);
        season.Launch(now, Start).Error!.Code.ShouldBe("NONGNGHIEP.SEASON.INVALID_STATUS");
    }

    [Fact]
    public void Launch_IsRefusedAfterTheLastLaunchDate_ButAllowedOnIt_MV_AC_03_3()
    {
        var deadline = new DateOnly(2099, 3, 10);

        Created().Launch(DateTimeOffset.UtcNow, deadline).IsSuccess.ShouldBeTrue("đúng ngày hạn vẫn được");
        var late = Created();
        late.Launch(DateTimeOffset.UtcNow, deadline.AddDays(1)).Error!.Code.ShouldBe("NONGNGHIEP.SEASON.LAUNCH_DEADLINE_PASSED");
        late.Status.ShouldBe(SeasonStatus.Created, "thất bại thì không đổi gì");
    }

    [Fact]
    public void Complete_OnlyFromInSeason_AndIsFinal_MV_AC_04_1()
    {
        Created().Complete(DateTimeOffset.UtcNow).Error!.Code.ShouldBe("NONGNGHIEP.SEASON.INVALID_STATUS");

        var season = InSeason();
        season.Complete(DateTimeOffset.UtcNow).IsSuccess.ShouldBeTrue();
        season.Status.ShouldBe(SeasonStatus.Completed);
        season.CompletedAt.ShouldNotBeNull();
        season.Complete(DateTimeOffset.UtcNow).IsFailure.ShouldBeTrue("không quay lại, không hoàn thành hai lần");
        season.Cancel("x", DateTimeOffset.UtcNow).IsFailure.ShouldBeTrue("đã hoàn thành thì không huỷ được");
    }

    [Fact]
    public void Cancel_FromCreatedOrInSeason_NeedsAReasonUpTo500_AndIsFinal_MV_AC_04_2_04_7()
    {
        Created().Cancel("  ", DateTimeOffset.UtcNow).Error!.Code.ShouldBe("NONGNGHIEP.SEASON.CANCEL_REASON_INVALID");
        Created().Cancel(new string('x', 501), DateTimeOffset.UtcNow).Error!.Code.ShouldBe("NONGNGHIEP.SEASON.CANCEL_REASON_INVALID");

        var fromCreated = Created();
        fromCreated.Cancel(new string('x', 500), DateTimeOffset.UtcNow).IsSuccess.ShouldBeTrue("đúng 500 ký tự được");
        fromCreated.Status.ShouldBe(SeasonStatus.Cancelled);

        var running = InSeason();
        running.Cancel(" Mất mùa do úng ", DateTimeOffset.UtcNow).IsSuccess.ShouldBeTrue();
        running.CancelReason.ShouldBe("Mất mùa do úng");
        running.CancelledAt.ShouldNotBeNull();
        running.Cancel("lại", DateTimeOffset.UtcNow).IsFailure.ShouldBeTrue("đã huỷ thì không huỷ lại");
        running.Launch(DateTimeOffset.UtcNow, Start).IsFailure.ShouldBeTrue("đã huỷ thì không khởi chạy");
    }

    [Theory]
    [InlineData(SeasonStatus.Created, true)]
    [InlineData(SeasonStatus.InSeason, true)]
    [InlineData(SeasonStatus.Completed, false)]
    [InlineData(SeasonStatus.Cancelled, false)]
    public void OnlyAnOpenSeasonHoldsItsPlots_MV_BR_07(string status, bool holds)
        => SeasonStatus.HoldsPlots(status).ShouldBe(holds);

    // ---- Sửa theo trạng thái (MV-US-05, P2-Q07) ----------------------------------------------------------------------------------------

    [Fact]
    public void Update_WhileCreated_ChangesEveryField_MV_AC_05_1()
    {
        var season = Created();
        var changed = Content("Tên khác", end: new DateOnly(2099, 8, 31), harvestFrom: new DateOnly(2099, 7, 1), harvestTo: new DateOnly(2099, 8, 1), note: "ghi chú");

        season.Update(changed).IsSuccess.ShouldBeTrue();

        season.Name.ShouldBe("Tên khác");
        season.ExpectedEndDate.ShouldBe(new DateOnly(2099, 8, 31));
        season.Note.ShouldBe("ghi chú");
    }

    [Fact]
    public void Update_WhileInSeason_ChangesOnlyEndHarvestAndNote_MV_AC_05_2()
    {
        var season = InSeason();
        var original = Content();
        var edit = original with
        {
            Name = "Tên bị bỏ qua",
            ExpectedEndDate = new DateOnly(2099, 7, 31),
            HarvestFrom = new DateOnly(2099, 6, 1),
            HarvestTo = new DateOnly(2099, 7, 15),
            Note = "đã dời",
        };

        season.Update(edit).IsSuccess.ShouldBeTrue();

        season.ExpectedEndDate.ShouldBe(new DateOnly(2099, 7, 31));
        season.HarvestTo.ShouldBe(new DateOnly(2099, 7, 15));
        season.Note.ShouldBe("đã dời");
        season.Name.ShouldBe("Tía tô vụ xuân", "ô khác chỉ đọc");
        season.StartDate.ShouldBe(Start);
    }

    [Fact]
    public void Update_WhileInSeason_StillKeepsTheDateRules_AndFailureChangesNothing()
    {
        var season = InSeason();

        var result = season.Update(Content(end: new DateOnly(2099, 3, 5)) with { HarvestFrom = new DateOnly(2099, 3, 2), HarvestTo = new DateOnly(2099, 3, 4) });

        result.Error!.Code.ShouldBe("NONGNGHIEP.SEASON.LAUNCH_DEADLINE_OUT_OF_RANGE", "hạn khởi chạy 10/3 nằm ngoài khoảng mới");
        season.ExpectedEndDate.ShouldBe(new DateOnly(2099, 6, 30));
    }

    [Fact]
    public void Update_OfAClosedSeason_IsRefused_MV_AC_05_3()
    {
        var done = InSeason();
        done.Complete(DateTimeOffset.UtcNow);
        var cancelled = Created();
        cancelled.Cancel("lý do", DateTimeOffset.UtcNow);

        done.Update(Content()).Error!.Code.ShouldBe("NONGNGHIEP.SEASON.INVALID_STATUS");
        cancelled.Update(Content()).Error!.Code.ShouldBe("NONGNGHIEP.SEASON.INVALID_STATUS");
    }

    [Fact]
    public void LockedFieldsChangedBy_ListsOnlyTheLockedFieldsThatDiffer()
    {
        var content = Content();
        var season = Created(content);

        season.LockedFieldsChangedBy(content).ShouldBeEmpty("gửi y nguyên thì không ô nào đổi");
        season.LockedFieldsChangedBy(content with { Name = "TÍA TÔ VỤ XUÂN" }).ShouldBeEmpty("đổi hoa thường không phải đổi tên");
        season.LockedFieldsChangedBy(content with { ExpectedEndDate = new DateOnly(2099, 8, 1), Note = "mới" }).ShouldBeEmpty("ba ô sửa được không bị báo");
        season.LockedFieldsChangedBy(content with { Name = "Tên khác", StartDate = Start.AddDays(1), ProcessId = Guid.NewGuid() })
            .ShouldBe(["Name", "ProcessId", "StartDate"], ignoreOrder: true);
    }

    [Theory]
    [InlineData("2099-03-01", "2099-03-10", "2099-03-10", "2099-03-20", true)]
    [InlineData("2099-03-01", "2099-03-10", "2099-03-11", "2099-03-20", false)]
    [InlineData("2099-03-05", "2099-03-06", "2099-03-01", "2099-03-31", true)]
    [InlineData("2099-04-01", "2099-04-30", "2099-03-01", "2099-03-31", false)]
    public void Overlaps_IncludesTheBoundaryDays_MV_BR_07(string startA, string endA, string startB, string endB, bool expected)
        => Season.Overlaps(DateOnly.Parse(startA), DateOnly.Parse(endA), DateOnly.Parse(startB), DateOnly.Parse(endB)).ShouldBe(expected);
}

// Bộ tính khởi chạy thuần: ngày công việc, dự toán vật tư và nhân công, thiếu đơn giá, làm tròn đồng — card cost-plans.md §0 và seasons.md §10.
public sealed class SeasonLaunchPlannerTests
{
    private static readonly DateOnly Start = new(2099, 3, 1);
    private static readonly Guid Fertilizer = Guid.NewGuid();
    private static readonly Guid Pesticide = Guid.NewGuid();
    private static readonly IReadOnlyDictionary<string, decimal> NoRates = new Dictionary<string, decimal>();

    private static SeasonPlotState Plot(decimal area, Guid? household = null)
        => new(Guid.NewGuid(), "NH.001", "Vườn", area, true, household ?? Guid.NewGuid(), true, Guid.NewGuid());

    private static TemplateTaskInfo Task(
        string name = "Việc", int? start = 1, int? end = 1, decimal? labor = null, string? costType = null, bool required = false, IReadOnlyList<ProcessMaterial>? materials = null)
        => new(Guid.NewGuid(), name, "Hướng dẫn", required, false, false, start, end, costType, labor, materials ?? []);

    private static IReadOnlyDictionary<(string Group, Guid Id), decimal> Prices(params (string Group, Guid Id, decimal Price)[] rows)
        => rows.ToDictionary(r => (r.Group, r.Id), r => r.Price);

    private static LaunchPlan Plan(IReadOnlyList<TemplateTaskInfo> templates, IReadOnlyList<SeasonPlotState> plots, IReadOnlyDictionary<(string Group, Guid Id), decimal>? prices = null, IReadOnlyDictionary<string, decimal>? rates = null)
        => SeasonLaunchPlanner.Plan(Start, templates, plots, prices ?? Prices(), rates ?? NoRates);

    [Fact]
    public void Materials_AreNormTimesAreaTimesUnitPrice_KHCP_AC_02_2()
    {
        // 2 kg phân/ha, 20.000 đ/kg, vườn 0,5 ha → 20.000 đ.
        var plan = Plan([Task(materials: [new ProcessMaterial("FERTILIZER", Fertilizer, 2m)])], [Plot(0.5m)], Prices(("FERTILIZER", Fertilizer, 20_000m)));

        var line = plan.Lines.ShouldHaveSingleItem();
        line.Kind.ShouldBe("MATERIAL");
        line.Amount.ShouldBe(20_000m);
        line.MissingPriceCount.ShouldBe(0);
        plan.Totals.MaterialEstimate.ShouldBe(20_000m);
        plan.Totals.LaborEstimate.ShouldBe(0m);
        plan.Totals.MissingPriceItemCount.ShouldBe(0);
    }

    [Fact]
    public void AMaterialWithoutAPrice_CountsZero_IsFlagged_AndDoesNotStopTheLine_KHCP_AC_02_4()
    {
        var plan = Plan(
            [Task(materials: [new ProcessMaterial("FERTILIZER", Fertilizer, 2m), new ProcessMaterial("PESTICIDE", Pesticide, 1m)])],
            [Plot(1m), Plot(1m)],
            Prices(("FERTILIZER", Fertilizer, 1_000m)));

        plan.Lines.Count.ShouldBe(2, "một dòng vật tư cho mỗi vườn");
        plan.Lines.ShouldAllBe(l => l.Amount == 2_000m && l.MissingPriceCount == 1);
        plan.Totals.MaterialEstimate.ShouldBe(4_000m);
        plan.Totals.MissingPriceItemCount.ShouldBe(2, "hai khoản (một vật tư × hai vườn)");
        plan.Totals.MissingMaterials.ShouldHaveSingleItem().MaterialId.ShouldBe(Pesticide);
        plan.MissingPriceMaterialCount.ShouldBe(1, "đếm vật tư khác nhau");
    }

    [Fact]
    public void Labor_IsHoursTimesAreaTimesTheHourlyRateOfTheCostType_KHCP_AC_02_3()
    {
        // 8 giờ/ha, đơn giá giờ 25.000, vườn 0,5 ha → 100.000 đ. Khoá tra gập dấu, không phân biệt hoa thường.
        var plan = Plan([Task(labor: 8m, costType: "Công làm đất")], [Plot(0.5m)], rates: new Dictionary<string, decimal> { [SeasonLaunchPlanner.LaborKey("CÔNG LÀM ĐẤT")] = 25_000m });

        var line = plan.Lines.ShouldHaveSingleItem();
        line.Kind.ShouldBe("LABOR");
        line.Quantity.ShouldBe(4m);
        line.Amount.ShouldBe(100_000m);
        line.MissingPriceCount.ShouldBe(0);
        plan.Totals.LaborEstimate.ShouldBe(100_000m);
        plan.Totals.MissingLaborRateCount.ShouldBe(0);
    }

    [Fact]
    public void Labor_WithoutARate_IsZeroAndFlagged_AndKeepsTheHours()
    {
        var plan = Plan([Task(labor: 8m, costType: "Công làm đất"), Task(labor: 2m, costType: null)], [Plot(0.5m)]);

        plan.Lines.Count.ShouldBe(2);
        plan.Lines.ShouldAllBe(l => l.Kind == "LABOR" && l.Amount == 0m && l.MissingPriceCount == 1);
        plan.Lines.Select(l => l.Quantity).ShouldBe([4m, 1m], ignoreOrder: true);
        plan.Totals.MissingLaborRateCount.ShouldBe(2);
        plan.Totals.LaborEstimate.ShouldBe(0m);
    }

    [Fact]
    public void ATaskWithNoNormAndNoMaterials_HasNoCostLine_KHCP_AC_02_5()
    {
        var plan = Plan([Task(), Task(labor: 0m, costType: "x")], [Plot(1m)]);

        plan.Lines.ShouldBeEmpty();
        plan.Tasks.Count.ShouldBe(2, "vẫn sinh công việc");
        plan.Totals.LaborEstimate.ShouldBe(0m);
        plan.Totals.MaterialEstimate.ShouldBe(0m);
    }

    [Theory]
    [InlineData("0.3333", 1000, 333)]
    [InlineData("0.0005", 1000, 1)]
    [InlineData("0.0004", 1000, 0)]
    [InlineData("2.5", 12345, 30863)]
    public void EachLineIsRoundedToWholeDongOnce_AwayFromZero_KHCP_BR_02(string area, int price, int expected)
    {
        var plan = Plan([Task(materials: [new ProcessMaterial("FERTILIZER", Fertilizer, 1m)])], [Plot(decimal.Parse(area, System.Globalization.CultureInfo.InvariantCulture))], Prices(("FERTILIZER", Fertilizer, price)));

        plan.Lines.ShouldHaveSingleItem().Amount.ShouldBe(expected);
    }

    [Fact]
    public void TheTotalEqualsTheSumOfTheLines_KHCP_AC_03_3()
    {
        var plots = new[] { Plot(0.4m), Plot(1.1m), Plot(0.25m) };
        var plan = Plan(
            [Task(labor: 3m, costType: "Công", materials: [new ProcessMaterial("FERTILIZER", Fertilizer, 1.7m)]), Task(materials: [new ProcessMaterial("FERTILIZER", Fertilizer, 0.33m)])],
            plots,
            Prices(("FERTILIZER", Fertilizer, 777m)),
            new Dictionary<string, decimal> { [SeasonLaunchPlanner.LaborKey("Công")] = 31_111m });

        var laborLines = plan.Lines.Where(l => l.Kind == "LABOR").Sum(l => l.Amount);
        var materialLines = plan.Lines.Where(l => l.Kind == "MATERIAL").Sum(l => l.Amount);
        plan.Totals.LaborEstimate.ShouldBe(laborLines);
        plan.Totals.MaterialEstimate.ShouldBe(materialLines);
        (plan.Totals.LaborEstimate + plan.Totals.MaterialEstimate).ShouldBe(plan.Lines.Sum(l => l.Amount));
        plan.Lines.ShouldAllBe(l => l.Amount == decimal.Truncate(l.Amount));
    }

    [Fact]
    public void Tasks_AreOneRowPerTemplatePerPlot_WithRelativeDaysTurnedIntoDates_P2_Q11_Q19()
    {
        var sharedHousehold = Guid.NewGuid();
        var plots = new[] { Plot(1m, sharedHousehold), Plot(2m, sharedHousehold), Plot(1m) };
        var plan = Plan([Task("Cày", 1, 7), Task("Bón", 10, 12), Task("Tưới", 31, 31)], plots);

        plan.Tasks.Count.ShouldBe(9);
        plan.TemplateCount.ShouldBe(3);
        plan.PlotCount.ShouldBe(3);
        plan.HouseholdCount.ShouldBe(2, "hai vườn cùng một hộ");
        plan.AreaHa.ShouldBe(4m);

        var plough = plan.Tasks.Where(t => t.Name == "Cày").ToList();
        plough.Count.ShouldBe(3);
        plough.ShouldAllBe(t => t.PlannedStart == new DateOnly(2099, 3, 1) && t.PlannedEnd == new DateOnly(2099, 3, 7));
        plan.Tasks.First(t => t.Name == "Bón").PlannedStart.ShouldBe(new DateOnly(2099, 3, 10));
        plan.Tasks.First(t => t.Name == "Tưới").PlannedEnd.ShouldBe(new DateOnly(2099, 3, 31), "ngày thứ 31 của mùa vụ bắt đầu 1/3");
        plan.Tasks.Select(t => (t.TemplateId, t.PlotId)).Distinct().Count().ShouldBe(9, "mỗi cặp (công việc mẫu, vườn) một dòng");
    }

    [Fact]
    public void TheTaskKeepsTheFlagsAndInstructionOfItsTemplate()
    {
        var plan = Plan([new TemplateTaskInfo(Guid.NewGuid(), "Phun", "Phun lúc sáng sớm", true, true, true, 2, 3, null, null, [])], [Plot(1m)]);

        var task = plan.Tasks.ShouldHaveSingleItem();
        task.Instruction.ShouldBe("Phun lúc sáng sớm");
        (task.IsRequired, task.NeedsTechnicalCheck, task.NeedsApproval).ShouldBe((true, true, true));
    }

    [Fact]
    public void NoPlotsOrNoTemplates_GivesAnEmptyPlan()
    {
        Plan([Task()], []).Tasks.ShouldBeEmpty();
        Plan([], [Plot(1m)]).Tasks.ShouldBeEmpty();
    }

    [Fact]
    public void SeasonTask_DayToDate_TreatsDayOneAsTheStartDate()
        => SeasonTask.DayToDate(new DateOnly(2099, 3, 1), 1).ShouldBe(new DateOnly(2099, 3, 1));

    [Fact]
    public void CostPlan_RejectsNegativeOrFractionalMoney_AndSumsTheTotal()
    {
        var empty = new List<MissingPriceMaterial>();

        CostPlan.Create(Guid.NewGuid(), Guid.NewGuid(), "KH", new CostTotals(-1m, 0m, 0, 0, empty)).IsFailure.ShouldBeTrue();
        CostPlan.Create(Guid.NewGuid(), Guid.NewGuid(), "KH", new CostTotals(0m, 10.5m, 0, 0, empty)).IsFailure.ShouldBeTrue();
        var plan = CostPlan.Create(Guid.NewGuid(), Guid.NewGuid(), "KH", new CostTotals(100m, 20_000m, 3, 1, empty)).Value;
        plan.TotalEstimate.ShouldBe(20_100m);
    }
}
