using CoreAndSkill.Modules.NongNghiep.Application.Home;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Cửa sổ 12 tháng của biểu đồ nhật ký dịch bệnh (TC-BR-03, TC-AC-02.6) — hàm thuần, không database, không Docker.
public sealed class HomeRulesTests
{
    [Fact]
    public void TheWindowStartsElevenMonthsBeforeTheCurrentMonth_TC_AC_02_6()
    {
        HomeRules.DiaryWindowStart(new DateOnly(2026, 11, 28)).ShouldBe(new DateOnly(2025, 12, 1));
        HomeRules.DiaryWindowStart(new DateOnly(2026, 1, 1)).ShouldBe(new DateOnly(2025, 2, 1));
        HomeRules.DiaryWindowStart(new DateOnly(2026, 12, 31)).ShouldBe(new DateOnly(2026, 1, 1));
    }

    [Fact]
    public void FillingGivesExactlyTwelveAscendingMonths_WithZeroForTheMonthsThatHaveNoDiary()
    {
        var today = new DateOnly(2026, 11, 28);
        var counts = new Dictionary<DateOnly, int> { [new DateOnly(2026, 11, 1)] = 4, [new DateOnly(2026, 2, 1)] = 2 };

        var months = HomeRules.FillDiaryMonths(today, counts);

        months.Count.ShouldBe(HomeRules.DiaryMonthCount);
        months[0].Month.ShouldBe(new DateOnly(2025, 12, 1));
        months[^1].Month.ShouldBe(new DateOnly(2026, 11, 1));
        months.Select(m => m.Month).ShouldBe([.. months.Select(m => m.Month).Order()]);
        months.Select(m => m.Month).Distinct().Count().ShouldBe(12);
        months.Single(m => m.Month == new DateOnly(2026, 11, 1)).Count.ShouldBe(4);
        months.Single(m => m.Month == new DateOnly(2026, 2, 1)).Count.ShouldBe(2);
        months.Count(m => m.Count == 0).ShouldBe(10);
    }

    [Fact]
    public void AMonthOutsideTheWindowIsIgnored_AndAnEmptyInputIsTwelveZeros()
    {
        var today = new DateOnly(2026, 11, 28);

        var outside = HomeRules.FillDiaryMonths(today, new Dictionary<DateOnly, int> { [new DateOnly(2025, 11, 1)] = 9 });
        var empty = HomeRules.FillDiaryMonths(today, new Dictionary<DateOnly, int>());

        outside.Sum(m => m.Count).ShouldBe(0, "tháng 11/2025 đứng trước tháng đầu cửa sổ (12/2025)");
        empty.Count.ShouldBe(12);
        empty.ShouldAllBe(m => m.Count == 0);
    }

    [Fact]
    public void TheRowLimitsAreTheOnesTheSpecFixed_TC_US_02_TC_US_03()
    {
        HomeRules.TopOverdueRows.ShouldBe(10);
        HomeRules.TodoRows.ShouldBe(10);
        HomeRules.RecentAssessmentRows.ShouldBe(5);
        StaffOptionsLimit().ShouldBe(20);
    }

    private static int StaffOptionsLimit() => CoreAndSkill.Modules.NongNghiep.Application.StaffOptions.StaffOptionRules.Limit;
}
