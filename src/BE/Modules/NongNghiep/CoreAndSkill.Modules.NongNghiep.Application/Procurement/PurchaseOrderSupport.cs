using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Attachments;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;

namespace CoreAndSkill.Modules.NongNghiep.Application.Procurement;

// ---- Hình dạng trên dây (card docs/contracts/du-an/purchase-orders.md §1) ---------------------------------------------------------------------------------------------------------

public sealed record PurchaseOrderSubProductDto(
    Guid Id,
    Guid AgriProductId,
    string? AgriProductName,
    string? Unit,
    decimal Quantity,
    decimal UnitPrice,
    decimal Amount);

// Danh sách và chi tiết dùng CHUNG một DTO: `SubProducts` chỉ có ở chi tiết. Bên bán (nông hộ) đọc ghép từ hồ sơ nông hộ lúc truy vấn (PTM-AC-01.3) — không chụp lại.
public sealed record PurchaseOrderDto(
    Guid Id,
    string Code,
    string Name,
    string Kind,
    string Status,
    Guid SeasonId,
    string? SeasonName,
    Guid ProductionGroupId,
    string? ProductionGroupName,
    Guid HouseholdId,
    string? HouseholdCode,
    string? HouseholdName,
    string? HouseholdPhone,
    string? HouseholdEmail,
    string? HouseholdAddress,
    Guid? ProcurementPlanId,
    string? ProcurementPlanName,
    Guid? ProcurementPeriodId,
    string? ProcurementPeriodName,
    int HarvestRound,
    Guid? PlotId,
    string? PlotName,
    Guid AgriProductId,
    string? AgriProductName,
    string? Unit,
    decimal Quantity,
    decimal UnitPrice,
    decimal TotalAmount,
    decimal DebtAmount,
    decimal PaidAmount,
    DateOnly ExpiryDate,
    DateOnly PurchaseDate,
    DateOnly? CompletedDate,
    DateTimeOffset? CompletedAt,
    decimal? QualityPassRate,
    string? Note,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version,
    IReadOnlyList<PurchaseOrderSubProductDto>? SubProducts,
    IReadOnlyList<AttachmentDto>? Attachments = null);

// Hai số đếm của hai nút chế độ xem: `Thu mua theo kế hoạch (n)`, `Thu mua khác (n)` (PTM-AC-03.5). Đếm theo CÙNG bộ lọc danh sách TRỪ `kind`.
public sealed record PurchaseOrderCountsDto(int Planned, int Other);

// ---- Catalog lỗi riêng. Khuôn NONGNGHIEP.PURCHASE_ORDER.<LÝ DO>. Lỗi do chính PurchaseOrder trả ra nằm ở PurchaseOrderDomainErrors ----------------------------------------------------

public static class PurchaseOrderErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.PURCHASE_ORDER.NOT_FOUND", "Không tìm thấy phiếu thu mua.", ErrorType.NotFound);

    public static readonly Error SeasonNotFound = new(
        "NONGNGHIEP.PURCHASE_ORDER.SEASON_NOT_FOUND", "Không tìm thấy mùa vụ.", ErrorType.BusinessRule);

    // Mùa vụ không có sản phẩm chính để làm sản phẩm của phiếu thu mua khác.
    public static readonly Error SeasonNoProduct = new(
        "NONGNGHIEP.PURCHASE_ORDER.SEASON_NO_PRODUCT", "Mùa vụ chưa có sản phẩm chính nên không lập được phiếu thu mua.", ErrorType.BusinessRule);

    public static readonly Error HouseholdNotFound = new(
        "NONGNGHIEP.PURCHASE_ORDER.HOUSEHOLD_NOT_FOUND", "Không tìm thấy nông hộ.", ErrorType.BusinessRule);

    // PTM-BR-08: nông hộ phải thuộc nhóm sản xuất của mùa vụ.
    public static readonly Error HouseholdNotInGroup = new(
        "NONGNGHIEP.PURCHASE_ORDER.HOUSEHOLD_NOT_IN_GROUP", "Nông hộ không thuộc nhóm sản xuất của mùa vụ.", ErrorType.BusinessRule);

    public static readonly Error PlanNotFound = new(
        "NONGNGHIEP.PURCHASE_ORDER.PLAN_NOT_FOUND", "Không tìm thấy kế hoạch thu mua của mùa vụ.", ErrorType.BusinessRule);

    // PTM-AC-01.15: chỉ chọn kế hoạch Đang tiến hành. messageParams.Status.
    public static readonly Error PlanNotOpen = new(
        "NONGNGHIEP.PURCHASE_ORDER.PLAN_NOT_OPEN", "Kế hoạch thu mua đang ở trạng thái {Status} nên không nhận phiếu thu mua.", ErrorType.BusinessRule);

    public static readonly Error PeriodNotFound = new(
        "NONGNGHIEP.PURCHASE_ORDER.PERIOD_NOT_FOUND", "Không tìm thấy đợt thu mua trong kế hoạch đã chọn.", ErrorType.BusinessRule);

    public static readonly Error ProductNotFound = new(
        "NONGNGHIEP.PURCHASE_ORDER.PRODUCT_NOT_FOUND", "Không tìm thấy sản phẩm nông nghiệp.", ErrorType.BusinessRule);

    public static readonly Error PlotNotInSeason = new(
        "NONGNGHIEP.PURCHASE_ORDER.PLOT_NOT_IN_SEASON", "Vườn không thuộc mùa vụ và nông hộ đã chọn.", ErrorType.BusinessRule);
}

public static class PurchaseOrderRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist =
    [
        "code", "name", "agriProductName", "productionGroupName", "seasonName", "procurementPlanName", "procurementPeriodName",
        "harvestRound", "householdName", "totalAmount", "purchaseDate", "completedDate", "status",
    ];

    public const string DefaultSortBy = "purchaseDate";

    public const string AuditSlug = "purchase-order";

    public const string CompleteAction = "complete";

    public const int MaxQuantityDecimals = 4;

    // Tiền tố mã phiếu (PTM-BR-07); dãy số do database cấp (không cấp lại mã đã dùng, kể cả phiếu nháp đã xoá).
    public const string CodePrefix = "PTM";
}

// Tiêu chí danh sách đã qua kiểm. SearchText khớp mã, tên phiếu, sản phẩm, nhóm sản xuất, tên nông hộ, không phân biệt hoa thường và dấu. Hai khoảng ngày: ngày thu mua, ngày hoàn thành (phiếu nháp không có ngày hoàn thành
// nên không hiện khi lọc ngày hoàn thành — PTM-AC-03.2).
public sealed record PurchaseOrderSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    string? Kind,
    IReadOnlyList<string> Statuses,
    Guid? SeasonId,
    Guid? ProductionGroupId,
    Guid? HouseholdId,
    Guid? ProcurementPlanId,
    Guid? ProcurementPeriodId,
    int? HarvestRound,
    DateOnly? PurchaseFrom,
    DateOnly? PurchaseTo,
    DateOnly? CompletedFrom,
    DateOnly? CompletedTo);

public interface IPurchaseOrderRepository
{
    Task AddAsync(PurchaseOrder order, CancellationToken ct);

    // Phiếu được theo dõi để ghi; null khi không có, đã xoá, hay của đơn vị khác.
    Task<PurchaseOrder?> FindByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(PurchaseOrder order, uint version);

    // Các dòng sản phẩm phụ CHƯA xoá của phiếu, được theo dõi.
    Task<IReadOnlyList<PurchaseOrderSubProduct>> FindSubProductsAsync(Guid orderId, CancellationToken ct);

    Task AddSubProductAsync(PurchaseOrderSubProduct line, CancellationToken ct);
}

public interface IPurchaseOrderQueryService
{
    Task<PagedList<PurchaseOrderDto>> SearchAsync(PurchaseOrderSearchCriteria criteria, CancellationToken ct);

    Task<int> CountAsync(PurchaseOrderSearchCriteria criteria, CancellationToken ct);

    IAsyncEnumerable<PurchaseOrderDto> StreamAsync(PurchaseOrderSearchCriteria criteria, int maxRows, CancellationToken ct);

    // Kèm `SubProducts`; null khi không có hay ngoài phạm vi (tài khoản liên kết: chỉ phiếu Hoàn thành của hộ mình).
    Task<PurchaseOrderDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
