using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Procurement;

// Hai trạng thái của phiếu thu mua (PTM-BR-06, P4-Q13): Lưu nháp sửa và xoá được; Hoàn thành khoá. Mã ASCII trên dây và trong database.
public static class PurchaseOrderStatus
{
    public const string Draft = "DRAFT";
    public const string Completed = "COMPLETED";

    public const int MaxLength = 20;

    public static readonly IReadOnlyList<string> All = [Draft, Completed];
}

// Hai hình thức thu mua của MỘT form (PTM-BR-09, P4-Q12): theo kế hoạch (có kế hoạch, đợt) và khác (không có). Suy từ việc có kế hoạch hay không, nhưng lưu thành cột để đếm và lọc.
public static class PurchaseOrderKind
{
    public const string Planned = "PLANNED";
    public const string Other = "OTHER";

    public const int MaxLength = 10;

    public static readonly IReadOnlyList<string> All = [Planned, Other];
}

// Các tham chiếu của phiếu: do HANDLER phân giải (đọc mùa vụ, nông hộ, kế hoạch, sản phẩm) rồi đưa vào — entity giữ bất biến, không biết các bảng đó.
public sealed record PurchaseOrderRefs(
    Guid ProductionGroupId,
    Guid SeasonId,
    Guid HouseholdId,
    Guid? ProcurementPlanId,
    Guid? ProcurementPeriodId,
    Guid AgriProductId,
    string? Unit,
    Guid? PlotId);

// Nội dung nhập của phiếu. Tổng tiền KHÔNG nhập — hệ thống tính (PTM-BR-02); còn nợ NHẬP TAY (P4-Q10); tỉ lệ đạt do hộp Kiểm tra chất lượng ghi nhận (PTM-BR-10).
public sealed record PurchaseOrderContent(
    string? Name,
    DateOnly PurchaseDate,
    int HarvestRound,
    decimal Quantity,
    decimal UnitPrice,
    decimal DebtAmount,
    DateOnly ExpiryDate,
    decimal? QualityPassRate,
    string? Note);

public sealed record PurchaseOrderSubProductContent(Guid AgriProductId, decimal Quantity, decimal UnitPrice);

// Phiếu thu mua — bảng nong_nghiep.purchase_order (spec/nong-nghiep/phieu-thu-mua/business-rules.md §6; card docs/contracts/du-an/purchase-orders.md §0). Đơn vị mua sản phẩm của MỘT nông hộ sau thu hoạch. Bản ghi CẤP NÔNG HỘ
// (IHouseholdOwned, `household_id` ghi lúc tạo): tài khoản liên kết chỉ ĐỌC phiếu Hoàn thành của hộ mình (PTM-BR-11). Tổng tiền = số lượng × giá + Σ sản phẩm phụ, làm tròn từng dòng về đồng (PTM-BR-02, P4-Q15). Hoàn thành
// KHÔNG nối sang kho nông sản (P4-Q09): thủ kho lập phiếu nhập và chọn phiếu thu mua làm chứng từ nguồn ở pha 5 — hôm nay chỉ có trạng thái COMPLETED và `completed_at` làm điểm nối.
// Dòng sản phẩm phụ là PurchaseOrderSubProduct, thay cả bộ bằng repository mỗi lần sửa — không phải collection của aggregate.
public sealed class PurchaseOrder : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public const int CodeMaxLength = 30;
    public const int NameMaxLength = 200;
    public const int NoteMaxLength = 3000;
    public const int UnitMaxLength = 20;
    public const int MaxSubProducts = 20;
    public const int MaxHarvestRound = 999;
    public const decimal MaxQuantity = 9_999_999_999.9999m;
    public const decimal MaxMoney = 9_999_999_999_999_999m;

    public Guid TenantId { get; init; }

    // Tự sinh theo dãy của database lúc tạo (PTM-BR-07), không sửa.
    public string Code { get; private set; } = string.Empty;

    public string Name { get; private set; } = string.Empty;

    public string Kind { get; private set; } = PurchaseOrderKind.Other;

    public Guid ProductionGroupId { get; private set; }

    public Guid SeasonId { get; private set; }

    public Guid HouseholdId { get; private set; }

    public Guid? ProcurementPlanId { get; private set; }

    public Guid? ProcurementPeriodId { get; private set; }

    // Lần thu hoạch thứ mấy của mùa vụ (≥ 1) — khớp thứ tự kỳ dự báo ở màn Thu hoạch (card harvests.md §0).
    public int HarvestRound { get; private set; }

    public Guid? PlotId { get; private set; }

    public Guid AgriProductId { get; private set; }

    // Đơn vị tính của sản phẩm, chụp lúc ghi.
    public string? Unit { get; private set; }

    public decimal Quantity { get; private set; }

    public decimal UnitPrice { get; private set; }

    public decimal TotalAmount { get; private set; }

    public decimal DebtAmount { get; private set; }

    public DateOnly ExpiryDate { get; private set; }

    public DateOnly PurchaseDate { get; private set; }

    public decimal? QualityPassRate { get; private set; }

    public string? Note { get; private set; }

    public string Status { get; private set; } = PurchaseOrderStatus.Draft;

    public DateTimeOffset? CompletedAt { get; private set; }

    // Ngày hoàn thành theo giờ Việt Nam — để lọc theo khoảng ngày (PTM-AC-03.2).
    public DateOnly? CompletedDate { get; private set; }

    // Id tệp đính kèm theo thứ tự hiển thị (card document-attachments.md §0).
    public List<Guid> AttachmentFileIds { get; private set; } = [];

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private PurchaseOrder()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<PurchaseOrder> Create(
        string code, PurchaseOrderRefs refs, PurchaseOrderContent content, IReadOnlyList<PurchaseOrderSubProductContent> subProducts)
    {
        var normalizedCode = code?.Trim() ?? string.Empty;
        if (normalizedCode.Length == 0 || normalizedCode.Length > CodeMaxLength)
            return Result.Failure<PurchaseOrder>(CatalogDomainErrors.CodeRequired);

        var order = new PurchaseOrder { Code = normalizedCode };
        var applied = order.Apply(refs, content, subProducts);
        return applied.IsFailure ? Result.Failure<PurchaseOrder>(applied.Error!) : Result.Success(order);
    }

    // Sửa ĐỦ — chỉ ở Lưu nháp (PTM-BR-06). Thất bại thì KHÔNG đổi gì.
    public Result Update(PurchaseOrderRefs refs, PurchaseOrderContent content, IReadOnlyList<PurchaseOrderSubProductContent> subProducts)
        => Status == PurchaseOrderStatus.Draft
            ? Apply(refs, content, subProducts)
            : Result.Failure(PurchaseOrderDomainErrors.InvalidStatus.WithParams(("Status", Status)));

    // Đổi danh sách tệp đính kèm — chỉ ở Lưu nháp (card document-attachments.md §5). Thất bại thì KHÔNG đổi gì.
    public Result SetAttachmentFileIds(IReadOnlyList<Guid> ids)
    {
        if (Status != PurchaseOrderStatus.Draft)
            return Result.Failure(PurchaseOrderDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        if (!AttachmentFiles.IsValid(ids))
            return Result.Failure(PurchaseOrderDomainErrors.ContentInvalid);

        AttachmentFileIds = [.. ids];
        return Result.Success();
    }

    // Hoàn thành: Nháp → Hoàn thành, khoá (PTM-AC-01.13: lượt thứ hai thấy InvalidStatus). `today` theo giờ Việt Nam. Kiểm lại còn nợ ≤ tổng — bất biến đã giữ lúc ghi nháp, nhưng đây là cổng cuối (PTM-AC-01.6).
    public Result Complete(DateTimeOffset now, DateOnly today)
    {
        if (Status != PurchaseOrderStatus.Draft)
            return Result.Failure(PurchaseOrderDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        if (DebtAmount > TotalAmount)
        {
            return Result.Failure(PurchaseOrderDomainErrors.DebtExceedsTotal.WithParams(
                ("Total", TotalAmount.ToString("0", System.Globalization.CultureInfo.InvariantCulture))));
        }

        Status = PurchaseOrderStatus.Completed;
        CompletedAt = now;
        CompletedDate = today;
        return Result.Success();
    }

    // Xoá mềm phiếu nháp (PTM-AC-01.12).
    public void Remove() => IsDeleted = true;

    // Đã trả = tổng − còn nợ (PTM-AC-01.8, P4-Q10).
    public decimal PaidAmount => TotalAmount - DebtAmount;

    // Thành tiền một dòng: số lượng × giá, làm tròn về đồng (xa số không) — tiền là số nguyên (PTM-BR-03).
    public static decimal AmountOf(decimal quantity, decimal unitPrice)
        => decimal.Round(quantity * unitPrice, 0, MidpointRounding.AwayFromZero);

    public static bool IsValidQuantity(decimal quantity) => quantity is > 0 and <= MaxQuantity;

    public static bool IsValidMoney(decimal amount) => amount >= 0 && amount <= MaxMoney && decimal.Truncate(amount) == amount;

    // Tỉ lệ đạt yêu cầu: 0–100, tối đa hai chữ số thập phân (PTM-AC-02.1b, P4-Q14).
    public static bool IsValidQualityRate(decimal rate) => rate is >= 0 and <= 100 && decimal.Round(rate, 2) == rate;

    private Result Apply(PurchaseOrderRefs refs, PurchaseOrderContent content, IReadOnlyList<PurchaseOrderSubProductContent> subProducts)
    {
        if (refs.ProductionGroupId == Guid.Empty || refs.SeasonId == Guid.Empty || refs.HouseholdId == Guid.Empty || refs.AgriProductId == Guid.Empty)
            return Result.Failure(CatalogDomainErrors.ParentRequired);

        // Hai ô kế hoạch và đợt đi cùng nhau: có cả hai (theo kế hoạch) hoặc không có ô nào (khác).
        if ((refs.ProcurementPlanId is null) != (refs.ProcurementPeriodId is null))
            return Result.Failure(PurchaseOrderDomainErrors.PlanAndPeriodTogether);

        var name = TextNormalizer.CollapseWhitespace(content.Name);
        if (name.Length == 0 || name.Length > NameMaxLength)
            return Result.Failure(CatalogDomainErrors.NameRequired);

        var note = TextNormalizer.CollapseWhitespace(content.Note);
        var unit = refs.Unit?.Trim();
        if (note.Length > NoteMaxLength || unit?.Length > UnitMaxLength || content.HarvestRound is < 1 or > MaxHarvestRound)
            return Result.Failure(PurchaseOrderDomainErrors.ContentInvalid);

        if (!IsValidQuantity(content.Quantity))
            return Result.Failure(PurchaseOrderDomainErrors.QuantityInvalid);

        if (!IsValidMoney(content.UnitPrice) || !IsValidMoney(content.DebtAmount))
            return Result.Failure(PurchaseOrderDomainErrors.AmountInvalid);

        if (content.QualityPassRate is { } rate && !IsValidQualityRate(rate))
            return Result.Failure(PurchaseOrderDomainErrors.QualityRateInvalid);

        if (subProducts.Count > MaxSubProducts)
            return Result.Failure(PurchaseOrderDomainErrors.ContentInvalid);

        // Sản phẩm phụ: không trùng sản phẩm chính, không trùng nhau (PTM-AC-02.3); số lượng > 0, giá ≥ 0 (PTM-AC-02.4).
        var seen = new HashSet<Guid> { refs.AgriProductId };
        var total = AmountOf(content.Quantity, content.UnitPrice);
        foreach (var line in subProducts)
        {
            if (line.AgriProductId == Guid.Empty || !seen.Add(line.AgriProductId))
                return Result.Failure(PurchaseOrderDomainErrors.SubProductDuplicate);

            if (!PurchaseOrderSubProduct.IsValid(line.Quantity, line.UnitPrice))
                return Result.Failure(PurchaseOrderDomainErrors.SubProductInvalid);

            total += AmountOf(line.Quantity, line.UnitPrice);
        }

        if (total > MaxMoney)
            return Result.Failure(PurchaseOrderDomainErrors.AmountInvalid);

        // PTM-BR-04: 0 ≤ còn nợ ≤ tổng tiền. Kiểm cả ở Lưu nháp vì tổng đã biết; Complete kiểm lại.
        if (content.DebtAmount > total)
        {
            return Result.Failure(PurchaseOrderDomainErrors.DebtExceedsTotal.WithParams(
                ("Total", total.ToString("0", System.Globalization.CultureInfo.InvariantCulture))));
        }

        ProductionGroupId = refs.ProductionGroupId;
        SeasonId = refs.SeasonId;
        HouseholdId = refs.HouseholdId;
        ProcurementPlanId = refs.ProcurementPlanId;
        ProcurementPeriodId = refs.ProcurementPeriodId;
        Kind = refs.ProcurementPlanId is null ? PurchaseOrderKind.Other : PurchaseOrderKind.Planned;
        AgriProductId = refs.AgriProductId;
        PlotId = refs.PlotId;
        Unit = string.IsNullOrEmpty(unit) ? null : unit;
        Name = name;
        PurchaseDate = content.PurchaseDate;
        HarvestRound = content.HarvestRound;
        Quantity = content.Quantity;
        UnitPrice = content.UnitPrice;
        TotalAmount = total;
        DebtAmount = content.DebtAmount;
        ExpiryDate = content.ExpiryDate;
        QualityPassRate = content.QualityPassRate;
        Note = note.Length == 0 ? null : note;
        return Result.Success();
    }
}

// Một dòng sản phẩm phụ của phiếu thu mua — bảng nong_nghiep.purchase_order_sub_product (P4-Q15): sản phẩm, số lượng, giá; tính vào tổng tiền. Có chủ thể nông hộ (`household_id` sao từ phiếu) để bộ lọc HouseholdScope
// giữ đúng dòng của hộ. Thay cả bộ mỗi lần sửa phiếu nháp: dòng cũ xoá mềm, dòng mới thêm.
public sealed class PurchaseOrderSubProduct : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public Guid TenantId { get; init; }

    public Guid PurchaseOrderId { get; private set; }

    public Guid HouseholdId { get; private set; }

    public Guid AgriProductId { get; private set; }

    public decimal Quantity { get; private set; }

    public decimal UnitPrice { get; private set; }

    public decimal Amount { get; private set; }

    public int SortOrder { get; private set; }

    private PurchaseOrderSubProduct()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<PurchaseOrderSubProduct> Create(Guid purchaseOrderId, Guid householdId, PurchaseOrderSubProductContent content, int sortOrder)
    {
        if (purchaseOrderId == Guid.Empty || householdId == Guid.Empty || content.AgriProductId == Guid.Empty)
            return Result.Failure<PurchaseOrderSubProduct>(CatalogDomainErrors.ParentRequired);

        if (!IsValid(content.Quantity, content.UnitPrice))
            return Result.Failure<PurchaseOrderSubProduct>(PurchaseOrderDomainErrors.SubProductInvalid);

        return Result.Success(new PurchaseOrderSubProduct
        {
            PurchaseOrderId = purchaseOrderId,
            HouseholdId = householdId,
            AgriProductId = content.AgriProductId,
            Quantity = content.Quantity,
            UnitPrice = content.UnitPrice,
            Amount = PurchaseOrder.AmountOf(content.Quantity, content.UnitPrice),
            SortOrder = sortOrder,
        });
    }

    public void Remove() => IsDeleted = true;

    public static bool IsValid(decimal quantity, decimal unitPrice) => PurchaseOrder.IsValidQuantity(quantity) && PurchaseOrder.IsValidMoney(unitPrice);
}

public static class PurchaseOrderDomainErrors
{
    public static readonly Error ContentInvalid = new(
        "NONGNGHIEP.PURCHASE_ORDER.CONTENT_INVALID", "Nội dung phiếu thu mua không hợp lệ.", ErrorType.BusinessRule);

    // PTM-TB-03 (phiếu đã hoàn thành). messageParams.Status.
    public static readonly Error InvalidStatus = new(
        "NONGNGHIEP.PURCHASE_ORDER.INVALID_STATUS", "Phiếu thu mua đang ở trạng thái {Status} nên không thực hiện được thao tác này.", ErrorType.BusinessRule);

    public static readonly Error PlanAndPeriodTogether = new(
        "NONGNGHIEP.PURCHASE_ORDER.PLAN_AND_PERIOD_TOGETHER", "Kế hoạch thu mua và đợt thu mua phải đi cùng nhau.", ErrorType.BusinessRule);

    public static readonly Error QuantityInvalid = new(
        "NONGNGHIEP.PURCHASE_ORDER.QUANTITY_INVALID", "Số lượng phải lớn hơn 0.", ErrorType.BusinessRule);

    public static readonly Error AmountInvalid = new(
        "NONGNGHIEP.PURCHASE_ORDER.AMOUNT_INVALID", "Số tiền phải là số nguyên đồng, không âm.", ErrorType.BusinessRule);

    // PTM-TB-01. messageParams.Total = tổng tiền = số còn nợ tối đa.
    public static readonly Error DebtExceedsTotal = new(
        "NONGNGHIEP.PURCHASE_ORDER.DEBT_EXCEEDS_TOTAL", "Số tiền còn nợ không được lớn hơn tổng tiền {Total}.", ErrorType.BusinessRule);

    // PTM-TB-04.
    public static readonly Error QualityRateInvalid = new(
        "NONGNGHIEP.PURCHASE_ORDER.QUALITY_RATE_INVALID", "Tỉ lệ đạt yêu cầu phải là số từ 0 đến 100.", ErrorType.BusinessRule);

    // PTM-TB-02.
    public static readonly Error SubProductDuplicate = new(
        "NONGNGHIEP.PURCHASE_ORDER.SUB_PRODUCT_DUPLICATE", "Sản phẩm phụ không được trùng sản phẩm chính hay sản phẩm phụ khác.", ErrorType.BusinessRule);

    public static readonly Error SubProductInvalid = new(
        "NONGNGHIEP.PURCHASE_ORDER.SUB_PRODUCT_INVALID", "Sản phẩm phụ phải có số lượng lớn hơn 0 và giá là số nguyên đồng không âm.", ErrorType.BusinessRule);
}
