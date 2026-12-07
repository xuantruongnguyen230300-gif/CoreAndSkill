using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;

namespace CoreAndSkill.Modules.NongNghiep.Application.Plots;

// Hình dạng một vườn trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/gardens.md §0). Chủ vườn và nhóm hiện tại của chủ vườn đọc ghép lúc truy vấn.
public sealed record PlotDto(
    Guid Id,
    string Code,
    string Name,
    Guid HouseholdId,
    string HouseholdCode,
    string HouseholdName,
    bool HouseholdIsActive,
    Guid? ProductionGroupId,
    AddressDto Address,
    decimal AreaHa,
    decimal? ProductionAreaHa,
    decimal? ProductionCapacity,
    string? LandTenure,
    DateOnly? LeaseExpiresOn,
    bool IsActive,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của vườn — card docs/contracts/du-an/gardens.md. Hai lỗi diện tích (AREA_INVALID, PRODUCTION_AREA_EXCEEDS_AREA, CAPACITY_INVALID) do chính Plot trả ra,
// khai ở Domain (PlotDomainErrors); nông hộ không có là HouseholdErrors.NotFound.
public static class PlotErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.PLOT.NOT_FOUND", "Không tìm thấy vườn.", ErrorType.NotFound);

    // Ô Nông hộ — đi trong fieldErrors["HouseholdId"] (VAC-AC-02.7).
    public static readonly Error HouseholdInactive = new(
        "NONGNGHIEP.PLOT.HOUSEHOLD_INACTIVE", "Nông hộ đã ngừng hoạt động.", ErrorType.BusinessRule);

    // CH-BR-07 / VAC-BR-06, CH-TB-06: vườn đang thuộc mùa vụ (mọi trạng thái — mùa vụ đã đóng vẫn là lịch sử dùng vườn). messageParams: Name; SeasonCount (chuỗi, luôn có); SeasonNames (tối đa 5 tên, cách nhau bởi dấu phẩy).
    public static readonly Error InUse = new(
        "NONGNGHIEP.PLOT.IN_USE",
        "Vườn {Name} đang thuộc {SeasonCount} mùa vụ ({SeasonNames}) nên không xoá được. Hãy chuyển sang ngừng hoạt động.",
        ErrorType.BusinessRule);
}

public static class PlotRules
{
    public const int NameMaxLength = Plot.NameMaxLength;
    public const int LandTenureMaxLength = Plot.LandTenureMaxLength;

    // Cột riêng nối vào allowlist sortBy.
    public static readonly IReadOnlyList<string> SortByAllowlist = ["code", "name", "householdName", "areaHa", "productionCapacity", "isActive"];

    public const string DefaultSortBy = "code";

    public const string AuditSlug = "plot";
}

// Tiêu chí danh sách vườn: tìm chữ (tên vườn, mã vườn, tên nông hộ) và ba bộ lọc riêng.
public sealed record PlotSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    Guid? HouseholdId,
    Guid? ProductionGroupId,
    bool? IsActive);

// Những mùa vụ đang dùng một vườn — seam nơi dùng (card gardens.md §5). Hiện thực ở Infrastructure/Seasons (SeasonPlotUsage): đếm mùa vụ chưa xoá có dòng vườn này, mọi trạng thái; vườn đã gỡ khỏi mùa vụ không còn bị đếm.
public interface IPlotUsage
{
    Task<ProductionProcesses.SeasonUsage> FindSeasonsAsync(Guid plotId, CancellationToken ct);
}

// Chủ vườn được chọn: mã (để cấp mã vườn) và còn Hoạt động không.
public sealed record PlotHouseholdState(Guid Id, string Code, bool IsActive);

// Repository của Plot — KHÔNG SaveChanges (docs/quy-uoc/be-cqrs-handler.md §3.1). Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext.
public interface IPlotRepository
{
    Task AddAsync(Plot plot, CancellationToken ct);

    // Bản ghi được theo dõi để ghi; null khi không có, đã xoá, đơn vị khác hay vườn của hộ khác với tài khoản liên kết.
    Task<Plot?> FindByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(Plot plot, uint version);

    // null khi nông hộ không có (hay đã xoá, ngoài phạm vi nông hộ) — ADR-0179 quyết định 5.3: tham chiếu ngoài phạm vi là không tồn tại.
    Task<PlotHouseholdState?> FindHouseholdAsync(Guid householdId, CancellationToken ct);

    // Số vườn ĐÃ TỪNG TẠO của hộ, kể cả đã xoá mềm — để mã vườn `<mã nông hộ>.nnn` không dùng lại số của vườn đã xoá (VAC-BR-04).
    Task<int> CountEverCreatedAsync(Guid householdId, CancellationToken ct);
}

public interface IPlotQueryService
{
    Task<PagedList<PlotDto>> SearchAsync(PlotSearchCriteria criteria, CancellationToken ct);

    Task<PlotDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
