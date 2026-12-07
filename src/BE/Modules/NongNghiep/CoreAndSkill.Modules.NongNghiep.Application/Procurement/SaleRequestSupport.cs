using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;

namespace CoreAndSkill.Modules.NongNghiep.Application.Procurement;

// ---- Hình dạng trên dây (card docs/contracts/du-an/sale-requests.md §1) ---------------------------------------------------------------------------------------------------------------

public sealed record SaleRequestDto(
    Guid Id,
    string Code,
    string Name,
    string Status,
    Guid SeasonId,
    string? SeasonName,
    Guid ProductionGroupId,
    string? ProductionGroupName,
    Guid HouseholdId,
    string? HouseholdCode,
    string? HouseholdName,
    Guid PlotId,
    string? PlotCode,
    string? PlotName,
    Guid AgriProductId,
    string? AgriProductName,
    string? Unit,
    decimal Quantity,
    DateOnly? ExpectedHarvestDate,
    string? Note,
    DateOnly SubmittedDate,
    string? HandledBy,
    DateTimeOffset? HandledAt,
    string? RejectReason,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// ---- Catalog lỗi riêng. Khuôn NONGNGHIEP.SALE_REQUEST.<LÝ DO>. Lỗi do chính SaleRequest trả ra nằm ở SaleRequestDomainErrors -----------------------------------------------------------

public static class SaleRequestErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.SALE_REQUEST.NOT_FOUND", "Không tìm thấy phiếu yêu cầu bán hàng.", ErrorType.NotFound);

    public static readonly Error SeasonNotFound = new(
        "NONGNGHIEP.SALE_REQUEST.SEASON_NOT_FOUND", "Không tìm thấy mùa vụ.", ErrorType.BusinessRule);

    // Mùa vụ đã kết thúc hay huỷ không nhận yêu cầu bán hàng. messageParams.Status.
    public static readonly Error SeasonInvalidStatus = new(
        "NONGNGHIEP.SALE_REQUEST.SEASON_INVALID_STATUS", "Mùa vụ đang ở trạng thái {Status} nên không nhận yêu cầu bán hàng.", ErrorType.BusinessRule);

    public static readonly Error SeasonNoProduct = new(
        "NONGNGHIEP.SALE_REQUEST.SEASON_NO_PRODUCT", "Mùa vụ chưa có sản phẩm chính nên không lập được yêu cầu bán hàng.", ErrorType.BusinessRule);

    // YCBH-TB-04: nông hộ không có trong đơn vị (hay, tài khoản liên kết, là hộ khác).
    public static readonly Error HouseholdNotFound = new(
        "NONGNGHIEP.SALE_REQUEST.HOUSEHOLD_NOT_FOUND", "Không tìm thấy nông hộ.", ErrorType.BusinessRule);

    public static readonly Error HouseholdNotInGroup = new(
        "NONGNGHIEP.SALE_REQUEST.HOUSEHOLD_NOT_IN_GROUP", "Nông hộ không thuộc nhóm sản xuất của mùa vụ.", ErrorType.BusinessRule);

    // YCBH-TB-03: vườn phải thuộc mùa vụ đã chọn (và đúng nông hộ).
    public static readonly Error PlotNotInSeason = new(
        "NONGNGHIEP.SALE_REQUEST.PLOT_NOT_IN_SEASON", "Chọn vườn thuộc mùa vụ đã chọn.", ErrorType.BusinessRule);
}

public static class SaleRequestRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist =
        ["code", "name", "agriProductName", "productionGroupName", "seasonName", "householdName", "plotName", "submittedDate", "status"];

    public const string DefaultSortBy = "submittedDate";

    public const string AuditSlug = "sale-request";

    public const string ConfirmAction = "confirm";
    public const string RejectAction = "reject";

    public const int MaxQuantityDecimals = 4;

    // Tiền tố mã phiếu; dãy số do database cấp.
    public const string CodePrefix = "YCBH";
}

// Tiêu chí danh sách đã qua kiểm. SearchText khớp mã, tên phiếu, sản phẩm, nhóm SX, tên nông hộ, tên vườn (YCBH-AC-02.2). Khoảng ngày gửi theo giờ Việt Nam.
public sealed record SaleRequestSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    IReadOnlyList<string> Statuses,
    Guid? SeasonId,
    Guid? ProductionGroupId,
    Guid? HouseholdId,
    DateOnly? SubmittedFrom,
    DateOnly? SubmittedTo);

public interface ISaleRequestRepository
{
    Task AddAsync(SaleRequest request, CancellationToken ct);

    // Phiếu được theo dõi để ghi; null khi không có, đã xoá, của đơn vị khác, hay (tài khoản liên kết) của hộ khác.
    Task<SaleRequest?> FindByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(SaleRequest request, uint version);
}

public interface ISaleRequestQueryService
{
    Task<PagedList<SaleRequestDto>> SearchAsync(SaleRequestSearchCriteria criteria, CancellationToken ct);

    Task<SaleRequestDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
