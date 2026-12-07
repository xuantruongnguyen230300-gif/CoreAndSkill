using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;

namespace CoreAndSkill.Modules.NongNghiep.Application.Procurement;

// ---- Hình dạng trên dây (card docs/contracts/du-an/procurement-plans.md §1) -------------------------------------------------------------------------------------------------------

public sealed record ProcurementPeriodDto(
    Guid Id,
    string Name,
    DateOnly StartDate,
    DateOnly EndDate,
    decimal? ForecastQuantity,
    decimal? PlannedQuantity,
    decimal? UnitPrice,
    Guid ResponsibleUserId,
    string? ResponsibleName);

// Danh sách và chi tiết dùng CHUNG một DTO: `Periods` chỉ có ở chi tiết. `MissingPriceCount` = số đợt chưa có đơn giá — trống hoặc 0, như ProcurementPeriod.HasPrice (nhắc KHTM-AC-01.12 — không chặn lưu).
public sealed record ProcurementPlanDto(
    Guid Id,
    string Name,
    Guid SeasonId,
    string? SeasonName,
    Guid ProductionGroupId,
    string? ProductionGroupName,
    Guid AgriProductId,
    string? AgriProductName,
    string? Unit,
    Guid? ForecastPeriodId,
    string? ForecastPeriodName,
    DateOnly StartDate,
    DateOnly EndDate,
    int? DelayDays,
    string? Note,
    string Status,
    DateTimeOffset? ConfirmedAt,
    DateTimeOffset? CompletedAt,
    int PeriodCount,
    int MissingPriceCount,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version,
    IReadOnlyList<ProcurementPeriodDto>? Periods);

// ---- Catalog lỗi riêng. Khuôn NONGNGHIEP.PROCUREMENT_PLAN.<LÝ DO>. Lỗi do chính ProcurementPlan trả ra nằm ở ProcurementDomainErrors ---------------------------------------------------

public static class ProcurementPlanErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.NOT_FOUND", "Không tìm thấy kế hoạch thu mua.", ErrorType.NotFound);

    public static readonly Error SeasonNotFound = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.SEASON_NOT_FOUND", "Không tìm thấy mùa vụ.", ErrorType.BusinessRule);

    // Mùa vụ đã huỷ không lập kế hoạch thu mua. messageParams.Status.
    public static readonly Error SeasonInvalidStatus = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.SEASON_INVALID_STATUS", "Mùa vụ đang ở trạng thái {Status} nên không lập được kế hoạch thu mua.", ErrorType.BusinessRule);

    // Kế hoạch cần một sản phẩm: lấy từ sản phẩm chính của mùa vụ (P4-Q04).
    public static readonly Error SeasonNoProduct = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.SEASON_NO_PRODUCT", "Mùa vụ chưa có sản phẩm chính nên không lập được kế hoạch thu mua.", ErrorType.BusinessRule);

    // KHTM-TB-02. messageParams.From, To = khoảng của kế hoạch (`yyyy-MM-dd`), Name = đợt.
    public static readonly Error PeriodOutOfPlan = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_OUT_OF_PLAN", "Đợt {Name} phải nằm trong khoảng từ {From} đến {To} của kế hoạch.", ErrorType.BusinessRule);

    public static readonly Error PeriodNotFound = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_NOT_FOUND", "Không tìm thấy đợt thu mua trong kế hoạch.", ErrorType.BusinessRule);

    public static readonly Error ResponsibleNotFound = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.RESPONSIBLE_NOT_FOUND", "Người phụ trách không có trong đơn vị hay đang bị khoá.", ErrorType.BusinessRule);

    // KHTM-AC-02.6. messageParams.Count = số phiếu thu mua đã dùng kế hoạch.
    public static readonly Error InUse = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.IN_USE", "Kế hoạch đã có {Count} phiếu thu mua nên không xoá được.", ErrorType.BusinessRule);
}

public static class ProcurementPlanRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist =
        ["name", "productionGroupName", "seasonName", "agriProductName", "startDate", "endDate", "status"];

    public const string DefaultSortBy = "startDate";

    public const string AuditSlug = "procurement-plan";

    public const string ConfirmAction = "confirm";
    public const string CompleteAction = "complete";
    public const string NoteAction = "note";

    public const int MaxPeriods = 100;
    public const int MaxQuantityDecimals = 4;

    public static string ToIso(DateOnly date) => date.ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture);
}

// Tiêu chí danh sách đã qua kiểm. SearchText khớp tên kế hoạch HOẶC tên mùa vụ HOẶC tên sản phẩm, không phân biệt hoa thường và dấu. Khoảng From/To: kế hoạch khớp khi khoảng ngày của nó GIAO khoảng lọc.
public sealed record ProcurementPlanSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    IReadOnlyList<string> Statuses,
    Guid? ProductionGroupId,
    Guid? SeasonId,
    DateOnly? From,
    DateOnly? To);

// Mùa vụ cho việc lập kế hoạch thu mua, phiếu thu mua, yêu cầu bán hàng: tên, trạng thái, nhóm, sản phẩm chính.
public sealed record ProcurementSeasonState(Guid Id, string Name, string Status, Guid ProductionGroupId, Guid? MainProductId);

public sealed record ProcurementHouseholdState(Guid Id, string Code, string Name, Guid? ProductionGroupId);

public sealed record ProcurementPlanState(Guid Id, Guid SeasonId, string Name, string Status, Guid AgriProductId);

public sealed record ProcurementPeriodState(Guid Id, Guid PlanId);

public sealed record ProcurementProductState(Guid Id, string Name, string? Unit);

// Việc đọc nơi khác dùng CHUNG của ba tài nguyên (kế hoạch, phiếu thu mua, yêu cầu bán hàng). Mọi truy vấn qua bộ lọc HouseholdScope: tài khoản liên kết chỉ thấy mùa vụ có vườn của hộ mình, chính hộ mình và kế hoạch của nhóm mình;
// thứ ngoài phạm vi là null/false — như không tồn tại.
public interface IProcurementLookup
{
    Task<ProcurementSeasonState?> FindSeasonAsync(Guid seasonId, CancellationToken ct);

    // Kỳ dự báo gần nhất của mùa vụ (bắt đầu muộn nhất) — căn cứ kế hoạch (P4-Q04); null khi mùa vụ chưa có kỳ.
    Task<Guid?> FindLatestForecastPeriodIdAsync(Guid seasonId, CancellationToken ct);

    Task<ProcurementHouseholdState?> FindHouseholdAsync(Guid householdId, CancellationToken ct);

    Task<ProcurementPlanState?> FindPlanAsync(Guid planId, CancellationToken ct);

    Task<ProcurementPeriodState?> FindPeriodAsync(Guid periodId, CancellationToken ct);

    Task<IReadOnlyList<ProcurementProductState>> FindProductsAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct);

    // Vườn thuộc mùa vụ VÀ đúng nông hộ (season_plot) — YCBH-AC-01.7.
    Task<bool> PlotInSeasonAsync(Guid seasonId, Guid householdId, Guid plotId, CancellationToken ct);

    // Số phiếu thu mua (kể cả nháp) đã dùng kế hoạch — chặn xoá (KHTM-AC-02.6). Đếm toàn đơn vị: tài khoản liên kết không xoá nên không cần phạm vi.
    Task<int> CountPurchaseOrdersOfPlanAsync(Guid planId, CancellationToken ct);
}

public interface IProcurementPlanRepository
{
    Task AddPlanAsync(ProcurementPlan plan, CancellationToken ct);

    // Kế hoạch được theo dõi để ghi; null khi không có, đã xoá, của đơn vị khác, hay (tài khoản liên kết) của nhóm khác.
    Task<ProcurementPlan?> FindPlanByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(ProcurementPlan plan, uint version);

    // Các đợt CHƯA xoá của kế hoạch, được theo dõi, theo thứ tự `sort_order`.
    Task<IReadOnlyList<ProcurementPeriod>> FindPeriodsAsync(Guid planId, CancellationToken ct);

    Task AddPeriodAsync(ProcurementPeriod period, CancellationToken ct);
}

public interface IProcurementPlanQueryService
{
    Task<PagedList<ProcurementPlanDto>> SearchAsync(ProcurementPlanSearchCriteria criteria, CancellationToken ct);

    Task<int> CountAsync(ProcurementPlanSearchCriteria criteria, CancellationToken ct);

    IAsyncEnumerable<ProcurementPlanDto> StreamAsync(ProcurementPlanSearchCriteria criteria, int maxRows, CancellationToken ct);

    // Kèm `Periods` (chưa có tên người phụ trách — handler điền qua seam người dùng của Core); null khi không có hay ngoài phạm vi.
    Task<ProcurementPlanDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
