using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Luật chốt kế hoạch thu mua ở domain: thứ tự kiểm INVALID_STATUS → NO_PERIODS → PERIOD_PRICE_MISSING; đơn giá trống HOẶC 0 đều là chưa có giá (người dùng chốt 04/12/2026). Thuần bộ nhớ, KHÔNG Docker.
// Card docs/contracts/du-an/procurement-plans.md §0, §7.
public sealed class ProcurementPlanConfirmRulesTests
{
    private static readonly Guid Group = Guid.NewGuid();
    private static readonly DateTimeOffset Now = new(2026, 12, 2, 3, 0, 0, TimeSpan.Zero);

    private static ProcurementPlan Plan()
        => ProcurementPlan.Create(Guid.NewGuid(), Group, Guid.NewGuid(), null, "Mùa vụ", new ProcurementPlanContent(new DateOnly(2099, 4, 1), new DateOnly(2099, 6, 30), null, null)).Value;

    private static ProcurementPeriod Period(string name, decimal? price, int order = 0)
        => ProcurementPeriod.Create(
            Guid.NewGuid(), Group, new ProcurementPeriodContent(name, new DateOnly(2099, 4, 1), new DateOnly(2099, 4, 30), 10m, 8m, price, Guid.NewGuid()), order).Value;

    [Fact]
    public void Confirm_RefusesWhileAnyPeriodHasNoPrice_NamesThemInOrder_AndLeavesThePlanUntouched()
    {
        var plan = Plan();

        var result = plan.Confirm(Now, [Period("Đợt 1", 9000m), Period("Đợt 2", null, 1), Period("Đợt 3", 0m, 2), Period("Đợt 4", null, 3)]);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING");
        result.Error.Type.ShouldBe(CoreAndSkill.Core.Domain.Common.ErrorType.BusinessRule);
        result.Error.Params["Count"].ShouldBe("3");
        result.Error.Params["Periods"].ShouldBe("Đợt 2, Đợt 3, Đợt 4");
        plan.Status.ShouldBe(ProcurementPlanStatus.Created);
        plan.ConfirmedAt.ShouldBeNull();
    }

    [Fact]
    public void Confirm_NamesAtMostFivePeriods_ButCountsAll()
    {
        var plan = Plan();
        var periods = Enumerable.Range(1, 7).Select(i => Period($"Đợt {i}", null, i)).ToList();

        var result = plan.Confirm(Now, periods);

        result.Error!.Params["Count"].ShouldBe("7");
        result.Error.Params["Periods"].ShouldBe("Đợt 1, Đợt 2, Đợt 3, Đợt 4, Đợt 5");
    }

    [Fact]
    public void Confirm_TreatsPriceZeroAsMissing_AndLeavesThePlanUntouched()
    {
        var plan = Plan();

        var result = plan.Confirm(Now, [Period("Đợt 1", 0m)]);

        result.Error!.Code.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING");
        result.Error.Params["Count"].ShouldBe("1");
        result.Error.Params["Periods"].ShouldBe("Đợt 1");
        plan.Status.ShouldBe(ProcurementPlanStatus.Created);
        plan.ConfirmedAt.ShouldBeNull();
    }

    [Fact]
    public void Confirm_SucceedsWhenEveryPeriodHasAPriceAboveZero()
    {
        var plan = Plan();

        plan.Confirm(Now, [Period("Đợt 1", 1m), Period("Đợt 2", 9000m, 1)]).IsSuccess.ShouldBeTrue();

        plan.Status.ShouldBe(ProcurementPlanStatus.InProgress);
        plan.ConfirmedAt.ShouldBe(Now);
    }

    [Theory]
    [InlineData(null, false)]
    [InlineData(0, false)]
    [InlineData(1, true)]
    [InlineData(9000, true)]
    public void HasPrice_IsTrueOnlyAboveZero(int? price, bool expected)
        => Period("Đợt 1", price).HasPrice.ShouldBe(expected);

    [Fact]
    public void Period_StillSavesWithPriceZero_OnlyConfirmTreatsItAsMissing()
    {
        var period = Period("Đợt 1", 0m);

        period.UnitPrice.ShouldBe(0m);
        period.HasPrice.ShouldBeFalse();
    }

    [Fact]
    public void Confirm_ChecksStatusFirst_ThenPeriods_ThenPrices()
    {
        var plan = Plan();
        plan.Confirm(Now, []).Error!.Code.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.NO_PERIODS");
        plan.Confirm(Now, [Period("Đợt 1", null)]).Error!.Code.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING");

        plan.Confirm(Now, [Period("Đợt 1", 1m)]).IsSuccess.ShouldBeTrue();

        // Đã chốt: lỗi trạng thái đi trước, kể cả khi đợt (kế hoạch chốt từ trước luật mới) còn thiếu giá hay không có đợt.
        plan.Confirm(Now, [Period("Đợt 1", null)]).Error!.Code.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.INVALID_STATUS");
        plan.Confirm(Now, []).Error!.Code.ShouldBe("NONGNGHIEP.PROCUREMENT_PLAN.INVALID_STATUS");
    }
}
