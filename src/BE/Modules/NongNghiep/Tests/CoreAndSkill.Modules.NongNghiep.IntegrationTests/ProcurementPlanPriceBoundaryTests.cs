using System.Globalization;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Ca biên của luật "đơn giá đợt trống hoặc 0 là chưa có giá" (KHTM-BR-07, KHTM-AC-01.8, 01.12, 02.8–02.10; người dùng chốt 04/12/2026) ở domain — bổ sung cho ProcurementPlanConfirmRulesTests, không lặp lại ca nó đã có:
// miền giá hợp lệ (âm, lẻ đồng, trần numeric(18,0), 0 viết kèm số thập phân), biên 5/6 tên đợt, tên đợt lấy SAU khi lọc, sửa đợt thất bại không để lại dấu vết. Thuần bộ nhớ, KHÔNG Docker.
public sealed class ProcurementPlanPriceBoundaryTests
{
    private static readonly Guid Group = Guid.NewGuid();
    private static readonly DateTimeOffset Now = new(2026, 12, 6, 3, 0, 0, TimeSpan.Zero);
    private const string ContentInvalid = "NONGNGHIEP.PROCUREMENT_PLAN.CONTENT_INVALID";
    private const string PriceMissing = "NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING";

    private static ProcurementPlan Plan()
        => ProcurementPlan.Create(Guid.NewGuid(), Group, Guid.NewGuid(), null, "Mùa vụ", new ProcurementPlanContent(new DateOnly(2099, 4, 1), new DateOnly(2099, 6, 30), null, null)).Value;

    private static ProcurementPeriodContent Content(string name, decimal? price)
        => new(name, new DateOnly(2099, 4, 1), new DateOnly(2099, 4, 30), 10m, 8m, price, Guid.NewGuid());

    private static CoreAndSkill.Core.Domain.Common.Result<ProcurementPeriod> TryPeriod(string name, decimal? price, int order = 0)
        => ProcurementPeriod.Create(Guid.NewGuid(), Group, Content(name, price), order);

    private static ProcurementPeriod Period(string name, decimal? price, int order = 0) => TryPeriod(name, price, order).Value;

    private static decimal Dec(string text) => decimal.Parse(text, CultureInfo.InvariantCulture);

    // ---- Miền giá hợp lệ ----------------------------------------------------------------------------------------------------------------------

    [Theory]
    [InlineData("-1")]
    [InlineData("-0.01")]
    [InlineData("-9000")]
    public void Period_RejectsANegativePrice_AsContentInvalid(string price)
    {
        var result = TryPeriod("Đợt 1", Dec(price));

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(ContentInvalid);
    }

    // Dưới 1 đồng là chỗ nguy hiểm: cột numeric(18,0) sẽ làm tròn 0,4 thành 0 — đợt "có giá" lúc nhập hoá "chưa có giá" lúc chốt, và 0,5 thành 1 — "chưa có giá" hoá "có giá".
    [Theory]
    [InlineData("0.01")]
    [InlineData("0.4")]
    [InlineData("0.5")]
    [InlineData("0.99")]
    [InlineData("1.0000001")]
    [InlineData("8500.5")]
    public void Period_RejectsAPriceThatIsNotWholeDong_EvenWhenBelowOne(string price)
    {
        var result = TryPeriod("Đợt 1", Dec(price));

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(ContentInvalid);
    }

    // Số nguyên viết kèm chữ số thập phân 0 (JSON `0.0`, `9000.00`) vẫn là số nguyên: nhận, và HasPrice chỉ phụ thuộc giá trị, không phụ thuộc cách viết.
    [Theory]
    [InlineData("0", false)]
    [InlineData("0.0", false)]
    [InlineData("0.00", false)]
    [InlineData("1", true)]
    [InlineData("1.0", true)]
    [InlineData("9000.00", true)]
    public void Period_AcceptsAWholeNumberWrittenWithTrailingZeros_AndHasPriceIgnoresTheSpelling(string price, bool expectedHasPrice)
    {
        var result = TryPeriod("Đợt 1", Dec(price));

        result.IsSuccess.ShouldBeTrue();
        result.Value.HasPrice.ShouldBe(expectedHasPrice);
    }

    [Fact]
    public void Period_AcceptsThePriceCeiling_AndCountsItAsPriced_ButRejectsOneDongAboveIt()
    {
        var atCeiling = TryPeriod("Đợt 1", ProcurementPeriod.MaxMoney);
        atCeiling.IsSuccess.ShouldBeTrue();
        atCeiling.Value.HasPrice.ShouldBeTrue();

        var above = TryPeriod("Đợt 2", ProcurementPeriod.MaxMoney + 1m);
        above.IsFailure.ShouldBeTrue();
        above.Error!.Code.ShouldBe(ContentInvalid);
    }

    [Fact]
    public void Period_RejectsTheLargestDecimal_WithoutThrowingOverflow()
    {
        Should.NotThrow(() => TryPeriod("Đợt 1", decimal.MaxValue).Error!.Code.ShouldBe(ContentInvalid));
        Should.NotThrow(() => TryPeriod("Đợt 1", decimal.MinValue).Error!.Code.ShouldBe(ContentInvalid));
    }

    // Giá trống KHÔNG phải giá 0: hai giá trị khác nhau cùng "chưa có giá" — lưu phải giữ nguyên null, không biến thành 0 (và ngược lại).
    [Fact]
    public void Period_KeepsAnEmptyPriceAsNull_AndAZeroPriceAsZero()
    {
        Period("Đợt 1", null).UnitPrice.ShouldBeNull();
        Period("Đợt 1", 0m).UnitPrice.ShouldBe(0m);
        Period("Đợt 1", null).HasPrice.ShouldBeFalse();
        Period("Đợt 1", 0m).HasPrice.ShouldBeFalse();
    }

    // ---- Sửa đợt: có giá ⇄ chưa có giá, và thất bại không để lại dấu vết -------------------------------------------------------------------

    [Fact]
    public void Update_FlipsHasPriceBothWays_WhenThePriceMovesBetweenZeroNullAndPositive()
    {
        var period = Period("Đợt 1", 0m);
        period.HasPrice.ShouldBeFalse();

        period.Update(Content("Đợt 1", 9000m), 0).IsSuccess.ShouldBeTrue();
        period.HasPrice.ShouldBeTrue();

        period.Update(Content("Đợt 1", 0m), 0).IsSuccess.ShouldBeTrue();
        period.HasPrice.ShouldBeFalse("giá đã có rồi đổi về 0 thì lại là chưa có giá");

        period.Update(Content("Đợt 1", 9000m), 0).IsSuccess.ShouldBeTrue();
        period.Update(Content("Đợt 1", null), 0).IsSuccess.ShouldBeTrue();
        period.HasPrice.ShouldBeFalse();
    }

    [Fact]
    public void Update_WithAnInvalidPrice_ChangesNothing_NotEvenTheNameOrTheDates()
    {
        var period = Period("Đợt 1", 9000m, order: 2);

        var result = period.Update(new ProcurementPeriodContent("Đợt đổi tên", new DateOnly(2099, 5, 1), new DateOnly(2099, 5, 31), 1m, 1m, -5m, Guid.NewGuid()), sortOrder: 7);

        result.IsFailure.ShouldBeTrue();
        period.Name.ShouldBe("Đợt 1");
        period.StartDate.ShouldBe(new DateOnly(2099, 4, 1));
        period.UnitPrice.ShouldBe(9000m);
        period.SortOrder.ShouldBe(2);
        period.HasPrice.ShouldBeTrue();
    }

    // ---- Chốt: biên của "tối đa 5 tên" và thứ tự lọc → cắt ----------------------------------------------------------------------------------

    [Fact]
    public void Confirm_NamesEveryPeriod_WhenExactlyFiveLackAPrice()
    {
        var plan = Plan();
        var periods = Enumerable.Range(1, 5).Select(i => Period($"Đợt {i}", i % 2 == 0 ? 0m : null, i)).ToList();

        var result = plan.Confirm(Now, periods);

        result.Error!.Code.ShouldBe(PriceMissing);
        result.Error.Params["Count"].ShouldBe("5");
        result.Error.Params["Periods"].ShouldBe("Đợt 1, Đợt 2, Đợt 3, Đợt 4, Đợt 5");
    }

    [Fact]
    public void Confirm_NamesOnlyTheFirstFive_WhenSixLackAPrice_AndTheSixthIsStillCounted()
    {
        var plan = Plan();
        var periods = Enumerable.Range(1, 6).Select(i => Period($"Đợt {i}", 0m, i)).ToList();

        var result = plan.Confirm(Now, periods);

        result.Error!.Params["Count"].ShouldBe("6");
        result.Error.Params["Periods"].ShouldBe("Đợt 1, Đợt 2, Đợt 3, Đợt 4, Đợt 5");
        result.Error.Params["Periods"].ShouldNotContain("Đợt 6");
    }

    // Lọc đợt thiếu giá RỒI mới cắt 5: một đợt thiếu giá ở vị trí thứ bảy phải được nêu — cắt 5 đợt đầu rồi mới lọc sẽ nuốt nó và trả một lỗi nói "đủ giá".
    [Fact]
    public void Confirm_TakesTheFirstFiveAfterFiltering_SoALateUnpricedPeriodIsStillNamed()
    {
        var plan = Plan();
        var periods = Enumerable.Range(1, 6).Select(i => Period($"Đợt {i}", 9000m, i)).Append(Period("Đợt 7", null, 7)).ToList();

        var result = plan.Confirm(Now, periods);

        result.Error!.Code.ShouldBe(PriceMissing);
        result.Error.Params["Count"].ShouldBe("1");
        result.Error.Params["Periods"].ShouldBe("Đợt 7");
        plan.Status.ShouldBe(ProcurementPlanStatus.Created);
    }

    [Fact]
    public void Confirm_RepeatsTheNameOfEachPeriod_WhenSeveralShareTheSameNameAndTheSamePriceZero()
    {
        var plan = Plan();

        var result = plan.Confirm(Now, [Period("Đợt thu", 0m, 0), Period("Đợt thu", 0m, 1), Period("Đợt thu", 0m, 2)]);

        result.Error!.Params["Count"].ShouldBe("3");
        result.Error.Params["Periods"].ShouldBe("Đợt thu, Đợt thu, Đợt thu");
    }

    [Fact]
    public void Confirm_AfterAFailedAttempt_SucceedsOnceThePricesAreFilled_AndStampsTheSecondAttemptTime()
    {
        var plan = Plan();
        plan.Confirm(Now, [Period("Đợt 1", 0m)]).IsFailure.ShouldBeTrue();
        var later = Now.AddMinutes(5);

        plan.Confirm(later, [Period("Đợt 1", 8500m)]).IsSuccess.ShouldBeTrue();

        plan.Status.ShouldBe(ProcurementPlanStatus.InProgress);
        plan.ConfirmedAt.ShouldBe(later, "lần thất bại trước không để lại dấu thời gian");
    }

    [Fact]
    public void Confirm_ReportsEmptyBeforePrice_WhenThereIsNoPeriodAtAll_NotAPriceCountOfZero()
    {
        var plan = Plan();

        var result = plan.Confirm(Now, []);

        result.Error!.Code.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.NO_PERIODS");
        result.Error.Params.ContainsKey("Count").ShouldBeFalse();
    }
}
