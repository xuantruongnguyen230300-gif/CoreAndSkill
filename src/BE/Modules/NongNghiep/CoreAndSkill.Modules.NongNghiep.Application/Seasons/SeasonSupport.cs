using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;

namespace CoreAndSkill.Modules.NongNghiep.Application.Seasons;

// ---- Hình dạng trên dây (card docs/contracts/du-an/seasons.md §1) --------------------------------------------------------------------------------------------------------------

public sealed record SeasonPlotDto(
    Guid PlotId,
    string PlotCode,
    string PlotName,
    Guid HouseholdId,
    string HouseholdCode,
    string HouseholdName,
    AddressDto Address,
    decimal AreaHa);

// Một mốc của "lịch sử trạng thái" (MV-BR-14): CREATED lúc tạo, rồi IN_SEASON / COMPLETED / CANCELLED kèm lý do huỷ.
public sealed record SeasonStatusEntryDto(string Status, DateTimeOffset? At, string? Reason);

// Danh sách và chi tiết dùng CHUNG một DTO: bốn field cuối (Plots…CostPlanId) chỉ có ở chi tiết, danh sách để null. Số nông hộ, vườn, diện tích, sản lượng dự kiến TÍNH khi đọc theo phạm vi của tài khoản.
public sealed record SeasonDto(
    Guid Id,
    Guid ProductionGroupId,
    string? ProductionGroupCode,
    string? ProductionGroupName,
    bool? ProductionGroupIsActive,
    string Name,
    string Field,
    Guid CropSpeciesId,
    string? CropSpeciesCode,
    string? CropSpeciesName,
    Guid? CropVarietyId,
    string? CropVarietyCode,
    string? CropVarietyName,
    bool? CropVarietyIsActive,
    string? ProvinceCode,
    string? ProvinceName,
    string? SeasonType,
    Guid? MainProductId,
    string? MainProductCode,
    string? MainProductName,
    bool? MainProductIsActive,
    Guid ProcessId,
    string? ProcessName,
    string? ProcessStatus,
    int ProcessVersionNo,
    string Standard,
    Guid? DiseaseRegulationId,
    string? DiseaseRegulationName,
    bool? DiseaseRegulationIsActive,
    DateOnly StartDate,
    DateOnly ExpectedEndDate,
    DateOnly HarvestFrom,
    DateOnly HarvestTo,
    DateOnly LastLaunchDate,
    string? Note,
    string Status,
    DateTimeOffset? LaunchedAt,
    DateTimeOffset? CompletedAt,
    DateTimeOffset? CancelledAt,
    string? CancelReason,
    int HouseholdCount,
    int PlotCount,
    decimal AreaHa,
    decimal? ExpectedYield,
    string? YieldUnit,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version,
    IReadOnlyList<SeasonPlotDto>? Plots,
    IReadOnlyList<SeasonStatusEntryDto>? StatusHistory,
    int? TaskCount,
    int? RequiredTasksOpen,
    Guid? ProductionPlanId,
    Guid? CostPlanId);

// Dải tổng theo bộ lọc (MV-AC-06.1, 06.4, 06.11): khác đơn vị tính thì sản lượng null kèm HasMultipleYieldUnits.
public sealed record SeasonSummaryDto(int SeasonCount, int HouseholdCount, decimal AreaHa, decimal? ExpectedYield, string? YieldUnit, bool HasMultipleYieldUnits);

// Một vườn trong hộp chọn vườn (card §8) — kèm lý do không chọn được và mùa vụ đang giữ.
public sealed record SeasonPlotOptionDto(
    Guid PlotId,
    string PlotCode,
    string PlotName,
    decimal AreaHa,
    AddressDto Address,
    Guid HouseholdId,
    string HouseholdCode,
    string HouseholdName,
    bool Selectable,
    string? UnselectableReason,
    Guid? HeldBySeasonId,
    string? HeldBySeasonName,
    DateOnly? HeldByEndDate);

public sealed record LaunchBlockerDto(string Code, IReadOnlyDictionary<string, string> Params);

// Lời đọc "xem trước khởi chạy" (card §9). Dùng đúng bộ tính của lệnh Khởi chạy.
public sealed record LaunchPreviewDto(
    bool CanLaunch,
    IReadOnlyList<LaunchBlockerDto> Blockers,
    Guid ProcessId,
    string? ProcessName,
    int ProcessVersionNo,
    int TaskTemplateCount,
    int PlotCount,
    int HouseholdCount,
    int TaskCount,
    decimal AreaHa,
    DateOnly LastLaunchDate,
    int MissingPriceMaterialCount,
    int MissingPriceItemCount,
    int MissingLaborRateCount);

public sealed record LaunchResultDto(int TaskCount, int PlotCount, int HouseholdCount, int MissingPriceItemCount);

// ---- Catalog lỗi riêng (card seasons.md). Khuôn NONGNGHIEP.SEASON.<LÝ DO>. Lỗi do chính Season trả ra (INVALID_STATUS, END_BEFORE_START…) nằm ở SeasonDomainErrors ----------------------------------

public static class SeasonErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.SEASON.NOT_FOUND", "Không tìm thấy mùa vụ.", ErrorType.NotFound);

    // Trùng tên trong nhóm (P2-Q31, MV-AC-01.10) — đi trong fieldErrors["Name"]. messageParams.Name.
    public static readonly Error NameTaken = new(
        "NONGNGHIEP.SEASON.NAME_TAKEN", "Nhóm này đã có mùa vụ tên {Name}.", ErrorType.BusinessRule);

    public static readonly Error ProductionGroupNotFound = new(
        "NONGNGHIEP.SEASON.PRODUCTION_GROUP_NOT_FOUND", "Không tìm thấy nhóm sản xuất.", ErrorType.BusinessRule);

    public static readonly Error ProductionGroupInactive = new(
        "NONGNGHIEP.SEASON.PRODUCTION_GROUP_INACTIVE", "Nhóm sản xuất đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error CropVarietyNotFound = new(
        "NONGNGHIEP.SEASON.CROP_VARIETY_NOT_FOUND", "Không tìm thấy giống cây trồng.", ErrorType.BusinessRule);

    public static readonly Error CropVarietyInactive = new(
        "NONGNGHIEP.SEASON.CROP_VARIETY_INACTIVE", "Giống cây trồng đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error CropVarietyNotOfSpecies = new(
        "NONGNGHIEP.SEASON.CROP_VARIETY_NOT_OF_SPECIES", "Giống cây trồng không thuộc loài cây trồng của nhóm sản xuất.", ErrorType.BusinessRule);

    public static readonly Error ProvinceNotFound = new(
        "NONGNGHIEP.SEASON.PROVINCE_NOT_FOUND", "Không tìm thấy tỉnh, thành phố trong danh mục hành chính.", ErrorType.BusinessRule);

    public static readonly Error MainProductNotFound = new(
        "NONGNGHIEP.SEASON.MAIN_PRODUCT_NOT_FOUND", "Không tìm thấy sản phẩm nông nghiệp.", ErrorType.BusinessRule);

    public static readonly Error MainProductInactive = new(
        "NONGNGHIEP.SEASON.MAIN_PRODUCT_INACTIVE", "Sản phẩm nông nghiệp đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error MainProductNotOfSpecies = new(
        "NONGNGHIEP.SEASON.MAIN_PRODUCT_NOT_OF_SPECIES", "Sản phẩm nông nghiệp không thuộc loài cây trồng của nhóm sản xuất.", ErrorType.BusinessRule);

    // Sáu lỗi của ô Quy trình (MV-BR-08, P2-Q08) — đi trong fieldErrors["ProcessId"].
    public static readonly Error ProcessNotFound = new(
        "NONGNGHIEP.SEASON.PROCESS_NOT_FOUND", "Không tìm thấy quy trình sản xuất.", ErrorType.BusinessRule);

    public static readonly Error ProcessNotPublished = new(
        "NONGNGHIEP.SEASON.PROCESS_NOT_PUBLISHED", "Quy trình chưa xuất bản phiên bản nào nên chưa chọn được.", ErrorType.BusinessRule);

    public static readonly Error ProcessInactive = new(
        "NONGNGHIEP.SEASON.PROCESS_INACTIVE", "Quy trình đã dừng hoạt động nên không chọn được cho mùa vụ.", ErrorType.BusinessRule);

    public static readonly Error ProcessNotOfSpecies = new(
        "NONGNGHIEP.SEASON.PROCESS_NOT_OF_SPECIES", "Quy trình không thuộc loài cây trồng của nhóm sản xuất.", ErrorType.BusinessRule);

    public static readonly Error ProcessVarietyMismatch = new(
        "NONGNGHIEP.SEASON.PROCESS_VARIETY_MISMATCH", "Quy trình áp dụng cho một giống cây trồng khác giống của mùa vụ.", ErrorType.BusinessRule);

    public static readonly Error ProcessProvinceMismatch = new(
        "NONGNGHIEP.SEASON.PROCESS_PROVINCE_MISMATCH", "Khu vực của mùa vụ nằm ngoài khu vực áp dụng của quy trình.", ErrorType.BusinessRule);

    // Ba lỗi của ô Quy định xử lý — đi trong fieldErrors["DiseaseRegulationId"].
    public static readonly Error RegulationNotFound = new(
        "NONGNGHIEP.SEASON.REGULATION_NOT_FOUND", "Không tìm thấy quy định xử lý dịch bệnh.", ErrorType.BusinessRule);

    public static readonly Error RegulationInactive = new(
        "NONGNGHIEP.SEASON.REGULATION_INACTIVE", "Quy định xử lý dịch bệnh đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error RegulationNotOfSpecies = new(
        "NONGNGHIEP.SEASON.REGULATION_NOT_OF_SPECIES", "Quy định xử lý dịch bệnh không thuộc loài cây trồng của nhóm sản xuất.", ErrorType.BusinessRule);

    // Bốn lỗi của dòng vườn — đi trong fieldErrors["PlotIds[i]"] (MV-AC-02.3, 02.6).
    public static readonly Error PlotNotFound = new(
        "NONGNGHIEP.SEASON.PLOT_NOT_FOUND", "Không tìm thấy vườn.", ErrorType.BusinessRule);

    public static readonly Error PlotInactive = new(
        "NONGNGHIEP.SEASON.PLOT_INACTIVE", "Vườn hay nông hộ của vườn đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error PlotNotInGroup = new(
        "NONGNGHIEP.SEASON.PLOT_NOT_IN_GROUP", "Nông hộ của vườn không thuộc nhóm sản xuất của mùa vụ.", ErrorType.BusinessRule);

    // MV-BR-07, MV-TB-03. messageParams: PlotName, SeasonName, EndDate (`yyyy-MM-dd`) của mùa vụ đang giữ.
    public static readonly Error PlotHeld = new(
        "NONGNGHIEP.SEASON.PLOT_HELD", "Vườn {PlotName} đang thuộc mùa vụ {SeasonName}, chạy tới {EndDate}.", ErrorType.BusinessRule);

    // P2-Q07: ô bị khoá khi mùa vụ đang chạy — đi trong fieldErrors[<tên ô>].
    public static readonly Error FieldLocked = new(
        "NONGNGHIEP.SEASON.FIELD_LOCKED", "Mùa vụ đang chạy nên không sửa được ô này.", ErrorType.BusinessRule);

    // C10, MV-TB-02. messageParams.Reasons = các mã điều kiện thiếu, cách nhau bởi dấu phẩy.
    public static readonly Error LaunchNotReady = new(
        "NONGNGHIEP.SEASON.LAUNCH_NOT_READY", "Mùa vụ chưa đủ điều kiện khởi chạy: {Reasons}.", ErrorType.BusinessRule);

    // MV-AC-04.4, MV-TB-05. messageParams.Count.
    public static readonly Error RequiredTasksOpen = new(
        "NONGNGHIEP.SEASON.REQUIRED_TASKS_OPEN", "Còn {Count} công việc bắt buộc chưa hoàn thành nên chưa hoàn thành được mùa vụ.", ErrorType.BusinessRule);
}

public static class SeasonRules
{
    public const int NameMaxLength = Season.NameMaxLength;
    public const int NoteMaxLength = Season.NoteMaxLength;
    public const int CancelReasonMaxLength = Season.CancelReasonMaxLength;

    public static readonly IReadOnlyList<string> SortByAllowlist =
        ["name", "productionGroupName", "cropSpeciesName", "processName", "startDate", "expectedEndDate", "householdCount", "areaHa", "status"];

    public const string DefaultSortBy = "startDate";

    public const string AuditSlug = "season";

    // Múi giờ Việt Nam (UTC+7) cho phép so "hôm nay" với hạn khởi chạy.
    public static readonly TimeSpan LocalOffset = TimeSpan.FromHours(7);

    // Mã điều kiện thiếu của lời đọc xem trước (card §9).
    public const string BlockerNoPlots = "NO_PLOTS";
    public const string BlockerDeadlinePassed = "LAUNCH_DEADLINE_PASSED";
    public const string BlockerProcessVersionNotFound = "PROCESS_VERSION_NOT_FOUND";
    public const string BlockerPlotInactive = "PLOT_INACTIVE";
    public const string BlockerPlotHeld = "PLOT_HELD";
    public const string BlockerInvalidStatus = "INVALID_STATUS";
}

// Tiêu chí danh sách đã qua kiểm. SearchText khớp một phần tên mùa vụ, không phân biệt hoa thường và dấu. Khoảng From/To: mùa vụ khớp khi khoảng ngày của nó GIAO khoảng lọc (P2-Q46).
public sealed record SeasonSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    IReadOnlyList<string> Statuses,
    Guid? ProductionGroupId,
    DateOnly? From,
    DateOnly? To);

public sealed record SeasonPlotOptionsCriteria(
    int Page,
    int PageSize,
    Guid ProductionGroupId,
    Guid? SeasonId,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string? SearchText,
    bool? Selectable);

// Trạng thái nhóm sản xuất cho việc chọn nhóm: còn Hoạt động không, loài của nhóm.
public sealed record SeasonGroupState(Guid Id, bool IsActive, Guid CropSpeciesId);

// Giống hay sản phẩm cha: loài của nó và còn Hoạt động không.
public sealed record SeasonSpeciesChildState(Guid CropSpeciesId, bool IsActive);

public sealed record SeasonProcessState(Guid Id, string Status, int PublishedVersionNo, Guid CropSpeciesId);

// Nội dung phiên bản đã xuất bản mà mùa vụ ghim — đủ cho luật giống, khu vực, tiêu chuẩn, sản lượng.
public sealed record SeasonProcessVersionState(
    int VersionNo,
    Guid? CropVarietyId,
    IReadOnlyList<string> ProvinceCodes,
    string Standard,
    decimal? ExpectedYield,
    string? YieldUnit);

public sealed record SeasonRegulationState(Guid CropSpeciesId, bool IsActive);

// Vườn cùng nông hộ của nó — đọc qua bộ lọc phạm vi nên vườn ngoài phạm vi là "không có".
public sealed record SeasonPlotState(
    Guid PlotId,
    string PlotCode,
    string PlotName,
    decimal AreaHa,
    bool PlotIsActive,
    Guid HouseholdId,
    bool HouseholdIsActive,
    Guid? HouseholdGroupId);

// Mùa vụ đang giữ một vườn trong một khoảng ngày (MV-BR-07).
public sealed record PlotHold(Guid PlotId, Guid SeasonId, string SeasonName, DateOnly EndDate);

public interface ISeasonRepository
{
    Task AddAsync(Season season, CancellationToken ct);

    // Bản ghi được theo dõi để ghi; null khi không có, đã xoá, của đơn vị khác hay ngoài phạm vi nhóm.
    Task<Season?> FindByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(Season season, uint version);

    // Tên (đã cắt khoảng trắng) trùng một mùa vụ CHƯA XOÁ khác trong cùng nhóm, không phân biệt hoa thường và dấu (P2-Q31).
    Task<bool> NameTakenAsync(Guid productionGroupId, string name, Guid? excludeId, CancellationToken ct);

    Task<SeasonGroupState?> FindGroupAsync(Guid groupId, CancellationToken ct);

    Task<SeasonSpeciesChildState?> FindVarietyAsync(Guid varietyId, CancellationToken ct);

    Task<SeasonSpeciesChildState?> FindProductAsync(Guid productId, CancellationToken ct);

    Task<SeasonProcessState?> FindProcessAsync(Guid processId, CancellationToken ct);

    Task<SeasonProcessVersionState?> FindProcessVersionAsync(Guid processId, int versionNo, CancellationToken ct);

    // Tên hiện hành của quy trình (lời đọc xem trước); null khi không có.
    Task<string?> GetProcessNameAsync(Guid processId, CancellationToken ct);

    Task<SeasonRegulationState?> FindRegulationAsync(Guid regulationId, CancellationToken ct);

    // Vườn theo id, đọc qua bộ lọc phạm vi; id không có thì vắng khỏi kết quả.
    Task<IReadOnlyList<SeasonPlotState>> FindPlotsAsync(IReadOnlyCollection<Guid> plotIds, CancellationToken ct);

    // Vườn hiện gắn vào mùa vụ, sắp theo mã nông hộ rồi mã vườn.
    Task<IReadOnlyList<SeasonPlotState>> GetSeasonPlotsAsync(Guid seasonId, CancellationToken ct);

    // Dòng gắn vườn ĐƯỢC THEO DÕI để gỡ.
    Task<IReadOnlyList<SeasonPlot>> GetSeasonPlotRowsAsync(Guid seasonId, CancellationToken ct);

    Task AddPlotsAsync(IEnumerable<SeasonPlot> rows, CancellationToken ct);

    // Mùa vụ KHÁC đang giữ (Khởi tạo hay Trong mùa vụ) một trong các vườn với khoảng ngày giao [start, end] (kể cả ngày biên).
    Task<IReadOnlyList<PlotHold>> FindHoldsAsync(IReadOnlyCollection<Guid> plotIds, DateOnly start, DateOnly end, Guid? excludeSeasonId, CancellationToken ct);

    Task<int> CountOpenRequiredTasksAsync(Guid seasonId, CancellationToken ct);
}

public interface ISeasonQueryService
{
    Task<PagedList<SeasonDto>> SearchAsync(SeasonSearchCriteria criteria, CancellationToken ct);

    Task<SeasonSummaryDto> SummarizeAsync(SeasonSearchCriteria criteria, CancellationToken ct);

    Task<SeasonDto?> FindByIdAsync(Guid id, CancellationToken ct);

    Task<PagedList<SeasonPlotOptionDto>> SearchPlotOptionsAsync(SeasonPlotOptionsCriteria criteria, CancellationToken ct);
}

