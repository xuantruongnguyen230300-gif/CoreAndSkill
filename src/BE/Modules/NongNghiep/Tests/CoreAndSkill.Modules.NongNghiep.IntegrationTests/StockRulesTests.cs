using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Luật thuần của lõi chứng từ kho (ADR-0180) — không database, không Docker: khuôn in số, công tắc âm kho, năm tài chính và bất biến của entity.
public sealed class StockRulesTests
{
    private static readonly DateOnly Nov2026 = new(2026, 11, 30);

    private static NumberFormatRule Rule(string prefix = "PNK", string separator = "", int digits = 3, bool reset = false, string? period = null, string? cycle = null, string? year = null)
        => new(prefix, separator, digits, reset, period, cycle, year);

    // ---- Khuôn in số (KHO-AC-03.1) ---------------------------------------------------------------------------------------------------

    [Fact]
    public void TheNumberFormat_PrintsPrefixPeriodAndPaddedSequence_AsTheSpecExamples()
    {
        DocumentNumberFormat.Format(Rule(), Nov2026, 1).ShouldBe("PNK001", "KHO-AC-03.1: không reset");
        DocumentNumberFormat.Format(Rule(reset: true, period: "MONTH", cycle: "", year: "yyyy"), Nov2026, 1).ShouldBe("PNK112026001", "KHO-AC-03.1a");
        DocumentNumberFormat.Format(Rule(reset: true, period: "YEAR", cycle: "", year: "yy"), Nov2026, 7).ShouldBe("PNK26007", "VTCH-AC-02.4: reset năm, hai chữ số, không phần tháng");
        DocumentNumberFormat.Format(Rule(separator: "-", reset: true, period: "MONTH", cycle: "/", year: "yyyy"), Nov2026, 12).ShouldBe("PNK-11/2026-012");
    }

    [Fact]
    public void ANumberBeyondTheDigits_IsPrintedInFull_NotTruncated()
        => DocumentNumberFormat.Format(Rule(), Nov2026, 1000).ShouldBe("PNK1000", "KHO-AC-03.1d");

    [Fact]
    public void ThePeriodKey_FollowsTheResetSetting_AndChangesWithTheCycle()
    {
        DocumentNumberFormat.PeriodKey(false, null, Nov2026).ShouldBe("-");
        DocumentNumberFormat.PeriodKey(true, "MONTH", Nov2026).ShouldBe("202611");
        DocumentNumberFormat.PeriodKey(true, "MONTH", new DateOnly(2026, 12, 1)).ShouldBe("202612", "KHO-AC-03.1c: kỳ mới, bộ đếm mới");
        DocumentNumberFormat.PeriodKey(true, "YEAR", Nov2026).ShouldBe("2026");
    }

    [Fact]
    public void TheDefaultYearlyFormat_IsPrefixDashYearAndFourDigits()
        => DocumentNumberFormat.Format(DocumentNumberFormat.DefaultYearly("YCCP"), Nov2026, 12).ShouldBe("YCCP-2026-0012");

    // ---- Cấu hình ------------------------------------------------------------------------------------------------------------------------------

    private static WarehouseConfig Config(bool negative = false, bool lot = false, bool negativeLot = false, bool season = false, bool negativeSeason = false)
    {
        var config = WarehouseConfig.CreateDefault(StockItemKinds.Material);
        config.Apply(WarehouseTypes.Virtual, NumberingChoices.CodeAuto, "KHO", "-", 3, 20, 1, 1, negative, lot, negativeLot, false, null, season, negativeSeason).IsSuccess.ShouldBeTrue();
        return config;
    }

    [Theory]
    [InlineData(false, false, false, false, false, false)]
    [InlineData(true, false, false, false, false, true)]
    [InlineData(true, true, false, false, false, false)]
    [InlineData(true, true, true, false, false, true)]
    [InlineData(true, true, true, true, false, false)]
    [InlineData(true, true, true, true, true, true)]
    [InlineData(false, true, true, true, true, false)]
    public void NegativeStock_NeedsEverySwitchThatAppliesToTheDimension(bool negative, bool lot, bool negativeLot, bool season, bool negativeSeason, bool expected)
        => Config(negative, lot, negativeLot, season, negativeSeason).NegativeAllowed.ShouldBe(expected);

    [Fact]
    public void TheDefaultConfig_HasEverySwitchOff_AsKhoBr18()
    {
        var config = WarehouseConfig.CreateDefault(StockItemKinds.Material);

        config.AllowNegativeStock.ShouldBeFalse();
        config.TrackByLot.ShouldBeFalse();
        config.TrackExpiry.ShouldBeFalse();
        config.TrackBySeason.ShouldBeFalse();
        config.NegativeAllowed.ShouldBeFalse();
        config.FiscalYearStartMonth.ShouldBe(1);
        config.FiscalYearStartDay.ShouldBe(1);
    }

    [Fact]
    public void ExpiryTracking_NeedsAPositiveWarningDays_OtherwiseTheConfigIsRejected()
    {
        var config = WarehouseConfig.CreateDefault(StockItemKinds.Material);

        config.Apply(WarehouseTypes.Virtual, NumberingChoices.CodeAuto, "KHO", "-", 3, 20, 1, 1, false, false, false, true, null, false, false).Error!.Code
            .ShouldBe("NONGNGHIEP.WAREHOUSE_CONFIG.EXPIRY_WARNING_INVALID");
        config.Apply(WarehouseTypes.Virtual, NumberingChoices.CodeAuto, "KHO", "-", 3, 20, 1, 1, false, false, false, true, 0, false, false).IsFailure.ShouldBeTrue();
        config.Apply(WarehouseTypes.Virtual, NumberingChoices.CodeAuto, "KHO", "-", 3, 20, 1, 1, false, false, false, true, 30, false, false).IsSuccess.ShouldBeTrue();
        config.ExpiryWarningDays.ShouldBe(30);
    }

    [Fact]
    public void TheFiscalYear_FollowsTheConfiguredStartDay()
    {
        var config = WarehouseConfig.CreateDefault(StockItemKinds.Material);
        config.Apply(WarehouseTypes.Virtual, NumberingChoices.CodeAuto, "KHO", "-", 3, 20, 4, 1, false, false, false, false, null, false, false).IsSuccess.ShouldBeTrue();

        config.FiscalYearOf(new DateOnly(2026, 3, 31)).ShouldBe(2025);
        config.FiscalYearOf(new DateOnly(2026, 4, 1)).ShouldBe(2026);
        config.FiscalYearStart(2026).ShouldBe(new DateOnly(2026, 4, 1));
        config.FiscalYearEnd(2026).ShouldBe(new DateOnly(2027, 3, 31));
        WarehouseConfig.IsValidFiscalStart(2, 29).ShouldBeFalse("29/02 không hợp lệ cho một ngày bắt đầu lặp mỗi năm");
        WarehouseConfig.IsValidFiscalStart(13, 1).ShouldBeFalse();
    }

    [Fact]
    public void TheNumberingRow_RejectsAResetWithoutPeriod_AndAnEmptyPrefix()
    {
        var row = DocumentNumbering.CreateDefault(StockItemKinds.Material, NumberingDocTypes.Receipt);

        row.Apply(null, "PNK", "", 3, 20, true, null, "", "yyyy").IsFailure.ShouldBeTrue();
        row.Apply(null, "  ", "", 3, 20, false, null, null, null).IsFailure.ShouldBeTrue();
        row.Apply(null, "pnk", "-", 3, 20, true, "MONTH", "", "yy").IsSuccess.ShouldBeTrue();
        row.Prefix.ShouldBe("pnk");
        row.ResetPeriod.ShouldBe("MONTH");
    }

    // ---- Kho ------------------------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public void APhysicalWarehouse_NeedsAddressResponsibleAreaAndCapacity_AVirtualOneDoesNot()
    {
        Warehouse.Create(StockItemKinds.Material, "K01", "Kho A", WarehouseTypes.Virtual, null, null, null, null, null, null, true).IsSuccess.ShouldBeTrue("VTKH-BR-05");

        var physical = Warehouse.Create(StockItemKinds.Material, "K02", "Kho B", WarehouseTypes.Physical, null, null, null, null, null, null, true);
        physical.Error!.Code.ShouldBe("NONGNGHIEP.WAREHOUSE.PHYSICAL_FIELDS_REQUIRED");
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(1.234)]
    public void AreaAndCapacity_MustBePositiveWithAtMostTwoDecimals(double value)
    {
        var result = Warehouse.Create(StockItemKinds.Material, "K01", "Kho A", WarehouseTypes.Virtual, null, null, null, (decimal)value, null, null, true);

        result.Error!.Code.ShouldBe("NONGNGHIEP.WAREHOUSE.MEASURE_INVALID");
    }

    [Fact]
    public void TheWarehouseCode_IsTrimmed_KeyedCaseInsensitively_AndLockedAfterCreate()
    {
        var warehouse = Warehouse.Create(StockItemKinds.Material, "  k01 ", "Kho  A", WarehouseTypes.Virtual, null, null, null, null, null, null, true).Value;

        warehouse.Code.ShouldBe("k01");
        warehouse.CodeKey.ShouldBe("K01");
        warehouse.Name.ShouldBe("Kho A");
        warehouse.Update("Kho B", null, null, null, null, null, false).IsSuccess.ShouldBeTrue();
        warehouse.Code.ShouldBe("k01", "mã khoá sau khi tạo — Update không nhận mã");
        warehouse.IsActive.ShouldBeFalse();
    }

    // ---- Chứng từ -------------------------------------------------------------------------------------------------------------------------------

    private static StockLineInput Line(decimal quantity = 10, Guid? warehouse = null, Guid? counter = null, string? lot = null)
        => new(warehouse ?? Guid.NewGuid(), counter, StockItemTypes.Fertilizer, Guid.NewGuid(), "PB01", "Phân NPK", "kg", "kg", quantity, lot, null, null, null, null);

    private static StockDocument Document(string docType = StockDocTypes.Receipt, string business = StockBusinessTypes.OtherIn, bool system = false, params StockLineInput[] lines)
        => StockDocument.Create(StockItemKinds.Material, docType, business, "PNK001", Nov2026, null, null, null, lines.Length == 0 ? [Line()] : lines, isSystemGenerated: system).Value;

    [Fact]
    public void ADocument_NeedsLines_PositiveQuantitiesWithAtMostFourDecimals()
    {
        StockDocument.Create(StockItemKinds.Material, StockDocTypes.Receipt, StockBusinessTypes.OtherIn, "PNK001", Nov2026, null, null, null, []).Error!.Code.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.NO_LINES");
        StockDocument.Create(StockItemKinds.Material, StockDocTypes.Receipt, StockBusinessTypes.OtherIn, "PNK001", Nov2026, null, null, null, [Line(0)]).Error!.Code.ShouldBe("NONGNGHIEP.STOCK.QUANTITY_INVALID");
        StockDocument.Create(StockItemKinds.Material, StockDocTypes.Receipt, StockBusinessTypes.OtherIn, "PNK001", Nov2026, null, null, null, [Line(1.00001m)]).IsFailure.ShouldBeTrue();
        StockDocument.Create(StockItemKinds.Material, StockDocTypes.Receipt, StockBusinessTypes.OtherIn, "PNK001", Nov2026, null, null, null, [Line(0.0001m)]).IsSuccess.ShouldBeTrue();
    }

    [Fact]
    public void ATransferLine_NeedsADifferentCounterWarehouse_AndOtherDocumentsHaveNone()
    {
        var warehouse = Guid.NewGuid();
        StockDocument.Create(StockItemKinds.Material, StockDocTypes.Transfer, StockBusinessTypes.Transfer, "PDCK001", Nov2026, null, null, null, [Line(1, warehouse, warehouse)]).IsFailure.ShouldBeTrue();
        StockDocument.Create(StockItemKinds.Material, StockDocTypes.Transfer, StockBusinessTypes.Transfer, "PDCK001", Nov2026, null, null, null, [Line(1, warehouse, null)]).IsFailure.ShouldBeTrue();
        StockDocument.Create(StockItemKinds.Material, StockDocTypes.Transfer, StockBusinessTypes.Transfer, "PDCK001", Nov2026, null, null, null, [Line(1, warehouse, Guid.NewGuid())]).IsSuccess.ShouldBeTrue();
        StockDocument.Create(StockItemKinds.Material, StockDocTypes.Receipt, StockBusinessTypes.OtherIn, "PNK001", Nov2026, null, null, null, [Line(1, warehouse, Guid.NewGuid())]).IsFailure.ShouldBeTrue();
    }

    [Fact]
    public void ADraft_CanBeEditedAndRemoved_AUserPostedOrSystemOneCannot()
    {
        var draft = Document();
        draft.UpdateDraft(null, Nov2026.AddDays(1), "ghi chú", null, null, [Line(5), Line(7)]).IsSuccess.ShouldBeTrue();
        draft.ActiveLines.Count.ShouldBe(2);
        draft.UpdateDraft(null, Nov2026, null, null, null, [Line(3)]).IsSuccess.ShouldBeTrue();
        draft.ActiveLines.Count.ShouldBe(1, "dòng thừa bị xoá mềm");

        var posted = Document();
        posted.MarkPosted(DateTimeOffset.UtcNow, "u").IsSuccess.ShouldBeTrue();
        posted.UpdateDraft(null, Nov2026, null, null, null, [Line()]).Error!.Code.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED");
        posted.Remove().Error!.Code.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED");
        posted.MarkPosted(DateTimeOffset.UtcNow, "u").Error!.Code.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED", "KHO-TB-04");

        var system = Document(system: true);
        system.CheckEditable().Error!.Code.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.SYSTEM_GENERATED");
        system.Remove().IsFailure.ShouldBeTrue();

        draft.Remove().IsSuccess.ShouldBeTrue();
        draft.IsDeleted.ShouldBeTrue();
        draft.ActiveLines.ShouldAllBe(l => l.IsDeleted == false);
    }

    [Fact]
    public void ALineGroupsByDimension_SameLotSameDimension_DifferentLotDifferent()
    {
        var warehouse = Guid.NewGuid();
        var item = Guid.NewGuid();
        var a = new StockDimension(warehouse, StockItemTypes.Fertilizer, item, "L01", null, null);

        a.ShouldBe(new StockDimension(warehouse, StockItemTypes.Fertilizer, item, "L01", null, null));
        a.ShouldNotBe(new StockDimension(warehouse, StockItemTypes.Fertilizer, item, "L02", null, null));
        a.ShouldNotBe(new StockDimension(warehouse, StockItemTypes.Fertilizer, item, null, null, null), "tắt lô thì không tách theo lô");
        a.ShouldNotBe(new StockDimension(warehouse, StockItemTypes.Fertilizer, item, "L01", null, Guid.NewGuid()), "chiều phân loại có sẵn chỗ cho pha 5");
    }

    [Fact]
    public void TheBalance_AppliesSignedDeltasAndKeepsTheFirstExpiry()
    {
        var balance = StockBalance.Create(new StockDimension(Guid.NewGuid(), StockItemTypes.Fertilizer, Guid.NewGuid(), "L01", null, null), null);

        balance.Apply(100, new DateOnly(2027, 12, 31)).ShouldBe(100);
        balance.Apply(-40, null).ShouldBe(60);
        balance.Apply(10, new DateOnly(2030, 1, 1)).ShouldBe(70);
        balance.ExpiryDate.ShouldBe(new DateOnly(2027, 12, 31), "một lô một hạn dùng — hạn đầu giữ nguyên");
    }

    // ---- Kiểm kê, tồn đầu kỳ, yêu cầu cấp phát -------------------------------------------------------------------

    private static StocktakeLineInput StocktakeLine(decimal book, decimal actual, string? reason)
        => new(StockItemTypes.Fertilizer, Guid.NewGuid(), "PB01", "Phân", "kg", null, null, null, null, book, actual, reason);

    [Fact]
    public void AStocktakeLineWithADifference_NeedsAReason_AndTheDifferenceIsActualMinusBook()
    {
        var warehouse = Guid.NewGuid();
        var at = DateTimeOffset.UtcNow;

        Stocktake.Create(StockItemKinds.Material, "PKK001", "Đợt", warehouse, at, null, [StocktakeLine(100, 95, null)]).Error!.Code.ShouldBe("NONGNGHIEP.STOCKTAKE.REASON_REQUIRED");
        Stocktake.Create(StockItemKinds.Material, "PKK001", "Đợt", warehouse, at, null, [StocktakeLine(100, -1, "x")]).IsFailure.ShouldBeTrue();

        var ok = Stocktake.Create(StockItemKinds.Material, "PKK001", "Đợt", warehouse, at, null, [StocktakeLine(100, 95, "Hao hụt"), StocktakeLine(5, 5, null)]).Value;
        ok.ActiveLines.Select(l => l.Difference).ShouldBe([-5m, 0m]);

        ok.MarkBalanced(at, "u").IsSuccess.ShouldBeTrue();
        ok.Update("Tên", at, null, [StocktakeLine(1, 1, null)]).Error!.Code.ShouldBe("NONGNGHIEP.STOCKTAKE.ALREADY_BALANCED");
        ok.Remove().IsFailure.ShouldBeTrue();
    }

    [Fact]
    public void AnInitialOpeningBalance_IsEditableUntilClosed_AndACarryForwardOneNever()
    {
        var warehouse = Guid.NewGuid();
        var initial = OpeningBalance.Create(StockItemKinds.Material, "TDK-2026-0001", warehouse, 2026, OpeningOrigins.Initial, DateTimeOffset.UtcNow, null, [Line()]).Value;

        initial.UpdateDraft("ghi chú", [Line(3)]).IsSuccess.ShouldBeTrue();
        initial.MarkClosed(DateTimeOffset.UtcNow, "u", Guid.NewGuid()).IsSuccess.ShouldBeTrue();
        initial.UpdateDraft(null, [Line()]).Error!.Code.ShouldBe("NONGNGHIEP.OPENING_STOCK.ALREADY_CLOSED");
        initial.Remove().IsFailure.ShouldBeTrue();

        var carried = OpeningBalance.Create(StockItemKinds.Material, "TDK-2027-0001", warehouse, 2027, OpeningOrigins.CarryForward, DateTimeOffset.UtcNow, null, [Line()], closed: true, closedBy: "u").Value;
        carried.Status.ShouldBe(OpeningStatuses.Closed);
        carried.Remove().IsFailure.ShouldBeTrue();
        OpeningBalance.Create(StockItemKinds.Material, "x", warehouse, 1999, OpeningOrigins.Initial, DateTimeOffset.UtcNow, null, [Line()]).IsFailure.ShouldBeTrue();
    }

    private static RequisitionLineInput RequisitionLine(Guid? item = null, decimal quantity = 5)
        => new(StockItemTypes.Pesticide, item ?? Guid.NewGuid(), "TH01", "Thuốc", "lit", quantity);

    [Fact]
    public void ARequisition_NeedsLines_NoDuplicateItem_AndIsProcessedOnlyOnce()
    {
        var item = Guid.NewGuid();
        MaterialRequisition.Create("YCCP-2026-0001", Guid.NewGuid(), Nov2026, null, null, []).IsFailure.ShouldBeTrue();
        MaterialRequisition.Create("YCCP-2026-0001", Guid.NewGuid(), Nov2026, null, null, [RequisitionLine(item), RequisitionLine(item)]).Error!.Code.ShouldBe("NONGNGHIEP.MATERIAL_REQUISITION.DUPLICATE_ITEM");
        MaterialRequisition.Create("YCCP-2026-0001", Guid.NewGuid(), Nov2026, null, null, [RequisitionLine(quantity: 0)]).IsFailure.ShouldBeTrue();

        var requisition = MaterialRequisition.Create("YCCP-2026-0001", Guid.NewGuid(), Nov2026, null, null, [RequisitionLine(item), RequisitionLine()]).Value;
        requisition.Status.ShouldBe(RequisitionStatusCodes.Pending);

        requisition.Reject("a", DateTimeOffset.UtcNow, " ").Error!.Code.ShouldBe("NONGNGHIEP.MATERIAL_REQUISITION.REJECT_REASON_REQUIRED");
        requisition.Approve("a", DateTimeOffset.UtcNow, Guid.NewGuid()).IsSuccess.ShouldBeTrue();
        requisition.Approve("b", DateTimeOffset.UtcNow, Guid.NewGuid()).Error!.Code.ShouldBe("NONGNGHIEP.MATERIAL_REQUISITION.ALREADY_PROCESSED");
        requisition.Reject("b", DateTimeOffset.UtcNow, "Hết").IsFailure.ShouldBeTrue("VTCP-BR-01: đã duyệt không đổi lại");
    }

    [Fact]
    public void TheMaterialItemTypes_AreTheFourCatalogGroupsOfThePriceBank()
    {
        StockItemTypes.MaterialTypes.ShouldBe(["CROP_VARIETY", "PESTICIDE", "FERTILIZER", "EQUIPMENT"]);
        StockItemTypes.IsOfKind(StockItemKinds.Material, StockItemTypes.AgriProduct).ShouldBeFalse();
        StockItemTypes.IsOfKind(StockItemKinds.Produce, StockItemTypes.AgriProduct).ShouldBeTrue("pha 5 dùng lại lõi với loại mặt hàng AGRI_PRODUCT");
    }
}
