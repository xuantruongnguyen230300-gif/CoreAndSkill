using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Luật thuần của kho nông sản (pha 5), không cần database: danh mục phân loại hai cấp, trạng thái chờ duyệt kho nhận, xuất âm không có công tắc mùa vụ, miền loại nghiệp vụ tạo tay.
public sealed class ProduceStockRulesTests
{
    private static StockLineInput Line(Guid warehouse, decimal quantity = 10m)
        => new(warehouse, null, StockItemTypes.AgriProduct, Guid.NewGuid(), "SP-1", "Cải ngọt", "kg", "kg", quantity, null, null, null, null, null);

    private static StockDocument PendingReceipt(Guid warehouse)
        => StockDocument.Create(
            StockItemKinds.Produce, StockDocTypes.Receipt, StockBusinessTypes.TransferIn, "PNK001", new DateOnly(2026, 11, 29), null, null, null, [Line(warehouse)],
            isSystemGenerated: true, pendingReceipt: true).Value;

    [Fact]
    public void AClassification_HasTwoLevels_ATrimmedNameAndAnUpperCaseKey()
    {
        var root = ProductClassification.Create(null, null, "  Loại   1 ", 10, true);
        root.IsSuccess.ShouldBeTrue();
        root.Value.Name.ShouldBe("Loại 1");
        root.Value.NameKey.ShouldBe("LOẠI 1");
        root.Value.Level.ShouldBe(1);

        var child = ProductClassification.Create(Guid.NewGuid(), 1, "Hạng A", 10, true);
        child.IsSuccess.ShouldBeTrue();
        child.Value.Level.ShouldBe(2);

        ProductClassification.Create(Guid.NewGuid(), 2, "Cấp ba", 10, true).Error!.Code.ShouldBe("NONGNGHIEP.PRODUCT_CLASSIFICATION.TOO_DEEP");
        ProductClassification.Create(Guid.NewGuid(), null, "Cha không rõ cấp", 10, true).IsFailure.ShouldBeTrue();
        ProductClassification.Create(null, null, "   ", 10, true).IsFailure.ShouldBeTrue();
        ProductClassification.Create(null, null, new string('a', 201), 10, true).Error!.Code.ShouldBe("NONGNGHIEP.PRODUCT_CLASSIFICATION.NAME_TOO_LONG");
    }

    [Fact]
    public void AClassificationUpdate_KeepsTheOrderWhenNoneIsGiven_AndFailsWithoutChangingAnything()
    {
        var node = ProductClassification.Create(null, null, "Loại 1", 30, true).Value;

        node.Update("Loại 2", false, null).IsSuccess.ShouldBeTrue();
        node.SortOrder.ShouldBe(30);
        node.IsActive.ShouldBeFalse();
        node.NameKey.ShouldBe("LOẠI 2");

        node.Update(" ", true, 5).IsFailure.ShouldBeTrue();
        node.Name.ShouldBe("Loại 2");
        node.IsActive.ShouldBeFalse();
        node.SortOrder.ShouldBe(30);
    }

    [Fact]
    public void APendingReceipt_IsReceivedOnce_RejectedWithAReason_AndNeverEditableOrPostedByHand()
    {
        var pending = PendingReceipt(Guid.NewGuid());
        pending.Status.ShouldBe(StockDocStatuses.PendingReceipt);
        pending.PostedAt.ShouldBeNull("ck_stock_document_posted: chỉ POSTED mới có posted_at");
        pending.CheckEditable().Error!.Code.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED");
        pending.MarkPosted(DateTimeOffset.UtcNow, "u").IsFailure.ShouldBeTrue("phiếu chờ duyệt không ghi sổ tay");

        var rejected = PendingReceipt(Guid.NewGuid());
        rejected.Reject(" ", DateTimeOffset.UtcNow, "u").IsFailure.ShouldBeTrue();
        rejected.Reject("Hàng dập nát", DateTimeOffset.UtcNow, "u").IsSuccess.ShouldBeTrue();
        rejected.Status.ShouldBe(StockDocStatuses.Rejected);
        rejected.RejectReason.ShouldBe("Hàng dập nát");
        rejected.PostedAt.ShouldBeNull();
        rejected.MarkReceived(DateTimeOffset.UtcNow, "u").Error!.Code.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_PENDING");

        var now = DateTimeOffset.UtcNow;
        pending.MarkReceived(now, "u").IsSuccess.ShouldBeTrue();
        pending.Status.ShouldBe(StockDocStatuses.Posted);
        pending.PostedAt.ShouldBe(now);
        pending.MarkReceived(now, "u").Error!.Code.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED");
        pending.Reject("Muộn", now, "u").Error!.Code.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED");

        var draft = StockDocument.Create(
            StockItemKinds.Produce, StockDocTypes.Receipt, StockBusinessTypes.OtherIn, "PNK002", new DateOnly(2026, 11, 29), null, null, null, [Line(Guid.NewGuid())],
            sourceParty: StockSourceParties.Agent).Value;
        draft.MarkReceived(now, "u").Error!.Code.ShouldBe("NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_PENDING");
    }

    [Fact]
    public void ADocument_RejectsAnUnknownSourceParty_AndAPostedPendingReceipt()
    {
        var lines = new[] { Line(Guid.NewGuid()) };
        StockDocument.Create(StockItemKinds.Produce, StockDocTypes.Receipt, StockBusinessTypes.OtherIn, "PNK003", new DateOnly(2026, 11, 29), null, null, null, lines, sourceParty: "BOGUS")
            .IsFailure.ShouldBeTrue();
        StockDocument.Create(StockItemKinds.Produce, StockDocTypes.Receipt, StockBusinessTypes.OtherIn, "PNK004", new DateOnly(2026, 11, 29), null, null, null, lines, posted: true, pendingReceipt: true)
            .IsFailure.ShouldBeTrue();
    }

    [Fact]
    public void NegativeIssue_ForProduce_HasNoSeasonSwitch_ButStillNeedsTheLotSwitchWhenTrackingLots()
    {
        var produce = WarehouseConfig.CreateDefault(StockItemKinds.Produce);
        var material = WarehouseConfig.CreateDefault(StockItemKinds.Material);
        foreach (var config in new[] { produce, material })
        {
            config.Apply("PHYSICAL", "AUTO", "KHO", "-", 3, 20, 1, 1, allowNegativeStock: true, trackByLot: false, allowNegativeByLot: false, trackExpiry: false, expiryWarningDays: null, trackBySeason: true, allowNegativeBySeason: false)
                .IsSuccess.ShouldBeTrue();
        }

        produce.NegativeAllowed.ShouldBeTrue("NSCH-US-03: nông sản không có công tắc xuất âm theo mùa vụ");
        material.NegativeAllowed.ShouldBeFalse("vật tư vẫn cần công tắc theo mùa vụ (KHO-AC-02.4b)");

        produce.Apply("PHYSICAL", "AUTO", "KHO", "-", 3, 20, 1, 1, true, trackByLot: true, allowNegativeByLot: false, trackExpiry: false, expiryWarningDays: null, trackBySeason: false, allowNegativeBySeason: false, trackByGrade: true)
            .IsSuccess.ShouldBeTrue();
        produce.NegativeAllowed.ShouldBeFalse();
        produce.TrackByGrade.ShouldBeTrue();
        produce.UseGroupWarehouse.ShouldBeFalse();
    }

    [Fact]
    public void TheBusinessTypeLists_SeparateHandTypesFromSystemTypes_PerItemKind()
    {
        StockDocumentRules.UserBusinessTypes(StockItemKinds.Produce, StockDocTypes.Receipt).ShouldBe([StockBusinessTypes.Reinstate, StockBusinessTypes.OtherIn, StockBusinessTypes.PurchaseIn]);
        StockDocumentRules.UserBusinessTypes(StockItemKinds.Produce, StockDocTypes.Issue)
            .ShouldBe([StockBusinessTypes.Disposal, StockBusinessTypes.UseUp, StockBusinessTypes.Return, StockBusinessTypes.OtherOut]);
        StockDocumentRules.UserBusinessTypes(StockItemKinds.Produce, StockDocTypes.Transfer).ShouldBeEmpty();
        StockDocumentRules.UserBusinessTypes(StockItemKinds.Material, StockDocTypes.Issue).ShouldBe(StockBusinessTypes.UserIssue, "vật tư giữ nguyên bộ loại của pha 3");

        foreach (var system in new[] { StockBusinessTypes.PurchaseOut, StockBusinessTypes.ToDnlk, StockBusinessTypes.TransferOut, StockBusinessTypes.StocktakeOut })
            StockDocumentRules.UserBusinessTypes(StockItemKinds.Produce, StockDocTypes.Issue).ShouldNotContain(system);

        StockDocumentRules.FilterBusinessTypes(StockItemKinds.Produce, StockDocTypes.Receipt).ShouldContain(StockBusinessTypes.HarvestIn);
        StockDocumentRules.FilterBusinessTypes(StockItemKinds.Produce, StockDocTypes.Issue).ShouldContain(StockBusinessTypes.ToDnlk);
        StockBusinessTypes.All.ShouldContain(StockBusinessTypes.PurchaseIn, "ck_stock_document_business_type cho phép các loại mới");
        StockOriginTypes.All.ShouldContain(StockOriginTypes.PurchaseOrder);
    }
}
