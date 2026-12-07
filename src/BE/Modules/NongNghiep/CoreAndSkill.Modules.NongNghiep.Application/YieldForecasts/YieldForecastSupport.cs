using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.YieldForecasts;

namespace CoreAndSkill.Modules.NongNghiep.Application.YieldForecasts;

// ---- Hình dạng trên dây (card docs/contracts/du-an/yield-forecasts.md §1) -------------------------------------------------------------------------------------------------

// Danh sách và chi tiết dùng CHUNG một DTO: bảy field cuối (CropSpeciesName…ExpectedYieldUnit) chỉ có ở chi tiết, danh sách để null. `Status` TÍNH khi đọc theo ngày; `Forecast`, `HouseholdCount` chỉ cộng dòng của hộ trong phạm vi người xem.
public sealed record YieldForecastDto(
    Guid Id,
    string Name,
    Guid SeasonId,
    string? SeasonName,
    string? SeasonStatus,
    Guid ProductionGroupId,
    string? ProductionGroupName,
    string PeriodType,
    DateOnly StartDate,
    DateOnly EndDate,
    string Status,
    DateTimeOffset? ClosedAt,
    decimal? Forecast,
    int HouseholdCount,
    string? Unit,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version,
    string? CropSpeciesName,
    string? CropVarietyName,
    string? MainProductName,
    string? ProcessName,
    string? Standard,
    decimal? ExpectedYield,
    string? ExpectedYieldUnit);

// Bốn thẻ của dải tổng (DBSL-AC-03.1…10): khác đơn vị tính thì thẻ tương ứng null kèm HasMultipleUnits.
public sealed record YieldForecastSummaryDto(
    int PeriodCount,
    int HouseholdCount,
    decimal? ExpectedYield,
    string? ExpectedYieldUnit,
    decimal? CurrentForecast,
    string? CurrentForecastUnit,
    bool HasMultipleUnits);

// Một dòng của bảng "Dự báo theo nông hộ": mọi hộ có vườn trong mùa vụ, kể cả hộ chưa nhập (Quantity null).
public sealed record YieldEntryDto(
    Guid HouseholdId,
    string HouseholdCode,
    string HouseholdName,
    bool HouseholdIsActive,
    decimal? Quantity,
    string? Unit,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy);

// ---- Catalog lỗi riêng (card yield-forecasts.md). Khuôn NONGNGHIEP.YIELD_FORECAST.<LÝ DO>. Lỗi do chính YieldForecastPeriod trả ra nằm ở YieldForecastDomainErrors ---------------------------------------

public static class YieldForecastErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.YIELD_FORECAST.NOT_FOUND", "Không tìm thấy kỳ dự báo.", ErrorType.NotFound);

    public static readonly Error SeasonNotFound = new(
        "NONGNGHIEP.YIELD_FORECAST.SEASON_NOT_FOUND", "Không tìm thấy mùa vụ.", ErrorType.BusinessRule);

    // DBSL-BR-08, DBSL-AC-04.8: mùa vụ phải Khởi tạo hay Trong mùa vụ. messageParams.Status.
    public static readonly Error SeasonInvalidStatus = new(
        "NONGNGHIEP.YIELD_FORECAST.SEASON_INVALID_STATUS", "Mùa vụ đang ở trạng thái {Status} nên không thực hiện được thao tác này.", ErrorType.BusinessRule);

    // Nông hộ không có, hay không có vườn trong mùa vụ, hay (tài khoản liên kết) là hộ khác — như bản ghi không tồn tại. Loại NotFound: đi thẳng ra 404 ở đường nhập số.
    public static readonly Error HouseholdNotFound = new(
        "NONGNGHIEP.YIELD_FORECAST.HOUSEHOLD_NOT_FOUND", "Không tìm thấy nông hộ trong mùa vụ của kỳ dự báo.", ErrorType.NotFound);

    // DBSL-TB-02. messageParams.From, To = khoảng hợp lệ của mùa vụ (`yyyy-MM-dd`).
    public static readonly Error PeriodOutOfSeason = new(
        "NONGNGHIEP.YIELD_FORECAST.PERIOD_OUT_OF_SEASON", "Kỳ dự báo phải nằm trong khoảng từ {From} đến {To} của mùa vụ.", ErrorType.BusinessRule);

    // DBSL-TB-01. messageParams.Name = kỳ bị chồng.
    public static readonly Error PeriodOverlap = new(
        "NONGNGHIEP.YIELD_FORECAST.PERIOD_OVERLAP", "Kỳ này chồng lên kỳ {Name}.", ErrorType.BusinessRule);

    // P2-Q30: kỳ Đang diễn ra chỉ sửa ngày kết thúc — đi trong fieldErrors[<tên ô>].
    public static readonly Error FieldLocked = new(
        "NONGNGHIEP.YIELD_FORECAST.FIELD_LOCKED", "Kỳ đang diễn ra nên chỉ sửa được ngày kết thúc.", ErrorType.BusinessRule);
}

public static class YieldForecastRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist = ["name", "periodType", "startDate", "endDate", "status", "forecast"];

    public const string DefaultSortBy = "startDate";

    public const string AuditSlug = "yield-forecast";

    public const string CloseAction = "close";
    public const string ReportAction = "report";

    public const int MaxQuantityDecimals = 4;
}

// Tiêu chí danh sách đã qua kiểm. `Today` là ngày hôm nay giờ Việt Nam (để tính trạng thái). SearchText khớp tên mùa vụ HOẶC tên kỳ, không phân biệt hoa thường và dấu. Khoảng From/To: kỳ khớp khi khoảng ngày của nó GIAO khoảng lọc.
public sealed record YieldForecastSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    IReadOnlyList<string> PeriodTypes,
    IReadOnlyList<string> Statuses,
    Guid? ProductionGroupId,
    Guid? SeasonId,
    DateOnly? From,
    DateOnly? To,
    DateOnly Today);

// Mùa vụ cho việc thêm, sửa kỳ và nhập số: tên (cho tên kỳ tự sinh), trạng thái, nhóm, khoảng ngày của mùa vụ.
public sealed record YieldSeasonState(Guid Id, string Name, string Status, Guid ProductionGroupId, DateOnly StartDate, DateOnly ExpectedEndDate);

// Kỳ bị chồng (một kỳ đủ để nêu lý do).
public sealed record YieldPeriodOverlap(Guid Id, string Name);

public interface IYieldForecastRepository
{
    Task AddPeriodAsync(YieldForecastPeriod period, CancellationToken ct);

    // Kỳ được theo dõi để ghi; null khi không có, đã xoá, của đơn vị khác, hay (tài khoản liên kết) mùa vụ không có vườn của hộ mình.
    Task<YieldForecastPeriod?> FindPeriodByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(YieldForecastPeriod period, uint version);

    // Mùa vụ trong phạm vi người gọi (tài khoản liên kết: mùa vụ có vườn của hộ mình); null khi không có.
    Task<YieldSeasonState?> FindSeasonAsync(Guid seasonId, CancellationToken ct);

    // Kỳ KHÁC cùng mùa vụ có khoảng ngày giao [start, end] (kể cả ngày biên và kỳ đã đóng); sớm nhất trước.
    Task<YieldPeriodOverlap?> FindOverlapAsync(Guid seasonId, DateOnly start, DateOnly end, Guid? excludePeriodId, CancellationToken ct);

    // Nông hộ có vườn đang gắn vào mùa vụ, trong phạm vi người gọi.
    Task<bool> HouseholdHasPlotInSeasonAsync(Guid seasonId, Guid householdId, CancellationToken ct);

    // Dòng dự báo được theo dõi để ghi đè; null khi hộ chưa nhập.
    Task<YieldForecastEntry?> FindEntryAsync(Guid periodId, Guid householdId, CancellationToken ct);

    Task AddEntryAsync(YieldForecastEntry entry, CancellationToken ct);
}

public interface IYieldForecastQueryService
{
    Task<PagedList<YieldForecastDto>> SearchAsync(YieldForecastSearchCriteria criteria, CancellationToken ct);

    Task<YieldForecastSummaryDto> SummarizeAsync(YieldForecastSearchCriteria criteria, CancellationToken ct);

    Task<YieldForecastDto?> FindByIdAsync(Guid id, DateOnly today, CancellationToken ct);

    // null khi kỳ không có / ngoài phạm vi; ngược lại một trang các nông hộ có vườn trong mùa vụ (theo phạm vi), kể cả hộ chưa nhập.
    Task<PagedList<YieldEntryDto>?> SearchEntriesAsync(Guid periodId, int page, int pageSize, string? searchText, CancellationToken ct);
}
