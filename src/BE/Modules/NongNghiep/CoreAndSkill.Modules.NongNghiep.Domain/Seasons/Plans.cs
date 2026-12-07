using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Seasons;

// Kế hoạch sản xuất — bảng nong_nghiep.production_plan (spec ke-hoach-san-xuat §6). MỖI mùa vụ đúng MỘT kế hoạch, SINH khi Khởi chạy (KHSX-BR-01, P2-Q22); tên mặc định = tên mùa vụ; không sửa, không trạng thái riêng.
// Số nông hộ, vườn, diện tích, ngày, quy trình đọc ghép từ mùa vụ lúc truy vấn nên luôn khớp mùa vụ (KHSX-BR-02, KHSX-AC-02.4). Bản ghi CẤP NHÓM (IProductionGroupOwned): `ProductionGroupId` sao từ mùa vụ lúc tạo.
public sealed class ProductionPlan : BaseEntity, ITenantScoped, IProductionGroupOwned
{
    public const int NameMaxLength = 200;

    public Guid TenantId { get; init; }

    public Guid SeasonId { get; private set; }

    public Guid ProductionGroupId { get; private set; }

    public string Name { get; private set; } = string.Empty;

    private ProductionPlan()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<ProductionPlan> Create(Guid seasonId, Guid productionGroupId, string? name)
    {
        if (seasonId == Guid.Empty || productionGroupId == Guid.Empty)
            return Result.Failure<ProductionPlan>(CatalogDomainErrors.ParentRequired);

        var normalized = TextNormalizer.CollapseWhitespace(name);
        if (normalized.Length == 0 || normalized.Length > NameMaxLength)
            return Result.Failure<ProductionPlan>(CatalogDomainErrors.NameRequired);

        return Result.Success(new ProductionPlan { SeasonId = seasonId, ProductionGroupId = productionGroupId, Name = normalized });
    }
}

// Vật tư thiếu đơn giá lúc chốt dự toán — (nhóm, id) đa hình như dòng giá của Ngân hàng giá. Lưu trong cột jsonb của kế hoạch chi phí.
public sealed record MissingPriceMaterial(string MaterialGroup, Guid MaterialId);

// Tổng đã chốt của một kế hoạch chi phí. Số tiền là đồng, số nguyên, không âm (KHCP-BR-02); tổng = nhân công + vật tư (KHCP-BR-03).
public sealed record CostTotals(
    decimal LaborEstimate,
    decimal MaterialEstimate,
    int MissingPriceItemCount,
    int MissingLaborRateCount,
    IReadOnlyList<MissingPriceMaterial> MissingMaterials);

// Kế hoạch chi phí — bảng nong_nghiep.cost_plan (spec ke-hoach-chi-phi §6). MỖI mùa vụ đúng MỘT, SINH khi Khởi chạy; dự toán CHỐT lúc đó (P2-Q23): lưu số đã tính, không tính lại khi đơn giá hay công việc đổi (KHCP-AC-02.6/02.7).
// Các dòng chi tiết là CostPlanLine, thêm bằng repository (có thể rất nhiều: công việc × vườn × 2 loại) — không phải collection của aggregate. Bản ghi CẤP NHÓM (IProductionGroupOwned).
public sealed class CostPlan : BaseEntity, ITenantScoped, IProductionGroupOwned
{
    public const decimal MaxMoney = 9_999_999_999_999_999m;

    public Guid TenantId { get; init; }

    public Guid SeasonId { get; private set; }

    public Guid ProductionGroupId { get; private set; }

    public string Name { get; private set; } = string.Empty;

    public decimal TotalEstimate { get; private set; }

    public decimal LaborEstimate { get; private set; }

    public decimal MaterialEstimate { get; private set; }

    public int MissingPriceItemCount { get; private set; }

    public int MissingLaborRateCount { get; private set; }

    public List<MissingPriceMaterial> MissingMaterials { get; private set; } = [];

    private CostPlan()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<CostPlan> Create(Guid seasonId, Guid productionGroupId, string? name, CostTotals totals)
    {
        ArgumentNullException.ThrowIfNull(totals);

        if (seasonId == Guid.Empty || productionGroupId == Guid.Empty)
            return Result.Failure<CostPlan>(CatalogDomainErrors.ParentRequired);

        var normalized = TextNormalizer.CollapseWhitespace(name);
        if (normalized.Length == 0 || normalized.Length > ProductionPlan.NameMaxLength)
            return Result.Failure<CostPlan>(CatalogDomainErrors.NameRequired);

        if (!IsValidMoney(totals.LaborEstimate) || !IsValidMoney(totals.MaterialEstimate) || !IsValidMoney(totals.LaborEstimate + totals.MaterialEstimate)
            || totals.MissingPriceItemCount < 0 || totals.MissingLaborRateCount < 0)
        {
            return Result.Failure<CostPlan>(CostPlanDomainErrors.AmountInvalid);
        }

        return Result.Success(new CostPlan
        {
            SeasonId = seasonId,
            ProductionGroupId = productionGroupId,
            Name = normalized,
            LaborEstimate = totals.LaborEstimate,
            MaterialEstimate = totals.MaterialEstimate,
            TotalEstimate = totals.LaborEstimate + totals.MaterialEstimate,
            MissingPriceItemCount = totals.MissingPriceItemCount,
            MissingLaborRateCount = totals.MissingLaborRateCount,
            MissingMaterials = [.. totals.MissingMaterials],
        });
    }

    // Đồng, số nguyên, không âm (KHCP-BR-02).
    public static bool IsValidMoney(decimal amount) => amount >= 0 && amount <= MaxMoney && decimal.Truncate(amount) == amount;
}

// Một dòng dự toán — bảng nong_nghiep.cost_plan_line: (công việc mẫu × vườn × loại nhân công/vật tư). KHÔNG có chủ thể nông hộ/nhóm riêng: chỉ đọc qua kế hoạch chi phí (quyền `cost-plans.read`).
public sealed class CostPlanLine : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid CostPlanId { get; private set; }

    public Guid TemplateItemId { get; private set; }

    public string TaskName { get; private set; } = string.Empty;

    public Guid PlotId { get; private set; }

    public string Kind { get; private set; } = CostKind.Material;

    // Số giờ công của dòng nhân công (định mức × diện tích); null ở dòng vật tư (nhiều vật tư, nhiều đơn vị).
    public decimal? Quantity { get; private set; }

    public decimal Amount { get; private set; }

    // Số khoản thiếu đơn giá: vật tư — số vật tư của dòng chưa có đơn giá; nhân công — 1 khi chưa có đơn giá giờ.
    public int MissingPriceCount { get; private set; }

    private CostPlanLine()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<CostPlanLine> Create(Guid costPlanId, Guid templateItemId, string? taskName, Guid plotId, string kind, decimal? quantity, decimal amount, int missingPriceCount)
    {
        if (costPlanId == Guid.Empty || templateItemId == Guid.Empty || plotId == Guid.Empty)
            return Result.Failure<CostPlanLine>(CatalogDomainErrors.ParentRequired);

        if (!CostKind.All.Contains(kind) || !CostPlan.IsValidMoney(amount) || missingPriceCount < 0 || quantity < 0)
            return Result.Failure<CostPlanLine>(CostPlanDomainErrors.AmountInvalid);

        return Result.Success(new CostPlanLine
        {
            CostPlanId = costPlanId,
            TemplateItemId = templateItemId,
            TaskName = TextNormalizer.CollapseWhitespace(taskName),
            PlotId = plotId,
            Kind = kind,
            Quantity = quantity,
            Amount = amount,
            MissingPriceCount = missingPriceCount,
        });
    }
}

public static class CostPlanDomainErrors
{
    public static readonly Error AmountInvalid = new(
        "NONGNGHIEP.COST_PLAN.AMOUNT_INVALID", "Số tiền dự toán phải là số nguyên đồng, không âm.", ErrorType.BusinessRule);
}
