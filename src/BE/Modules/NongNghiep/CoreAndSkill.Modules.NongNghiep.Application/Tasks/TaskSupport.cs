using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;

namespace CoreAndSkill.Modules.NongNghiep.Application.Tasks;

// ---- Hình dạng trên dây (card docs/contracts/du-an/tasks.md §1) ----------------------------------------------------------------------------------------------------------------

// Một dòng vật tư của công việc: vật tư đa hình (nhóm + id) đọc ghép, định mức trên MỘT đơn vị cơ sở và nhu cầu = định mức × diện tích vườn (CV-BR-13).
public sealed record TaskMaterialDto(
    string MaterialGroup,
    Guid MaterialId,
    string? MaterialCode,
    string? MaterialName,
    bool? MaterialIsActive,
    string? Unit,
    decimal Norm,
    decimal Requirement);

// Danh sách và chi tiết dùng CHUNG một DTO: bốn field cuối (BaseUnit…Materials) chỉ có ở chi tiết, danh sách để null. `Status` là trạng thái LƯU; `IsOverdue`, `DisplayStatus` TÍNH khi đọc (CV-BR-07).
public sealed record TaskDto(
    Guid Id,
    Guid SeasonId,
    string? SeasonName,
    string? SeasonStatus,
    Guid HouseholdId,
    string? HouseholdCode,
    string? HouseholdName,
    bool? HouseholdIsActive,
    Guid PlotId,
    string? PlotCode,
    string? PlotName,
    decimal PlotAreaHa,
    string Source,
    string? Reason,
    string Name,
    string? Instruction,
    bool IsRequired,
    bool NeedsTechnicalCheck,
    bool NeedsApproval,
    DateOnly PlannedStartDate,
    DateOnly PlannedEndDate,
    DateOnly? ActualDate,
    string Status,
    bool IsOverdue,
    string DisplayStatus,
    string? ReportNote,
    string? ReportedBy,
    DateTimeOffset? ReportedAt,
    string? ApprovedBy,
    DateTimeOffset? ApprovedAt,
    string? ReworkReason,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version,
    string? BaseUnit,
    string? LaborCostType,
    decimal? LaborNorm,
    IReadOnlyList<TaskMaterialDto>? Materials);

// Số đếm cho `Segmented` + `Tabs` (CV-AC-01.4): `Pending` gộp Chờ duyệt và Chờ duyệt phát sinh; `Rework` và `Overdue` có thể chồng nhau (card §2).
public sealed record TaskSummaryDto(int All, int NotStarted, int Pending, int Rework, int Overdue, int Completed);

// 201 của Thêm công việc phát sinh: một id cho mỗi vườn đã chọn (CV-AC-04.6).
public sealed record CreatedIdsDto(IReadOnlyList<Guid> Ids);

// ---- Catalog lỗi riêng (card tasks.md). Khuôn NONGNGHIEP.TASK.<LÝ DO>. Lỗi do chính SeasonTask trả ra (INVALID_STATUS, SELF_APPROVAL…) nằm ở TaskDomainErrors ------------------------------------------------

public static class TaskErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.TASK.NOT_FOUND", "Không tìm thấy công việc.", ErrorType.NotFound);

    public static readonly Error SeasonNotFound = new(
        "NONGNGHIEP.TASK.SEASON_NOT_FOUND", "Không tìm thấy mùa vụ.", ErrorType.BusinessRule);

    // CV-BR-12, P2-TB-05. messageParams.Status.
    public static readonly Error SeasonNotInSeason = new(
        "NONGNGHIEP.TASK.SEASON_NOT_IN_SEASON", "Mùa vụ đang ở trạng thái {Status} nên chỉ xem được công việc, không thực hiện được thao tác này.", ErrorType.BusinessRule);

    // Vườn không thuộc mùa vụ (hay, tài khoản liên kết, không thuộc hộ mình) — đi trong fieldErrors["PlotIds[i]"].
    public static readonly Error PlotNotInSeason = new(
        "NONGNGHIEP.TASK.PLOT_NOT_IN_SEASON", "Vườn không thuộc mùa vụ này.", ErrorType.BusinessRule);

    public static readonly Error MaterialNotFound = new(
        "NONGNGHIEP.TASK.MATERIAL_NOT_FOUND", "Không tìm thấy nguyên vật liệu.", ErrorType.BusinessRule);

    public static readonly Error MaterialInactive = new(
        "NONGNGHIEP.TASK.MATERIAL_INACTIVE", "Nguyên vật liệu đã ngừng hoạt động.", ErrorType.BusinessRule);

    // CV-BR-17, P2-Q42: tài khoản liên kết có hộ Ngừng hoạt động không tạo việc phát sinh mới.
    public static readonly Error HouseholdInactive = new(
        "NONGNGHIEP.TASK.HOUSEHOLD_INACTIVE", "Nông hộ đã ngừng hoạt động nên không thêm được công việc phát sinh.", ErrorType.BusinessRule);

    // CV-AC-05.3: việc theo quy trình chỉ sửa ngày dự kiến — đi trong fieldErrors[<tên ô>].
    public static readonly Error FieldLocked = new(
        "NONGNGHIEP.TASK.FIELD_LOCKED", "Công việc theo quy trình chỉ sửa được ngày dự kiến.", ErrorType.BusinessRule);
}

public static class TaskRules
{
    public const int NameMaxLength = SeasonTask.NameMaxLength;
    public const int InstructionMaxLength = SeasonTask.InstructionMaxLength;
    public const int LaborCostTypeMaxLength = SeasonTask.LaborCostTypeMaxLength;
    public const int NoteMaxLength = SeasonTask.NoteMaxLength;
    public const int ReworkReasonMaxLength = SeasonTask.ReworkReasonMaxLength;

    // Trần số vườn một lượt giao việc — chặn một lời gọi kéo trọn bảng (docs/contracts/README.md §8 luật 2).
    public const int MaxPlots = 500;

    public const decimal MaxLaborNorm = 9_999_999_999.99m;
    public const decimal MaxMaterialNorm = 9_999_999_999.9999m;

    public static readonly IReadOnlyList<string> SortByAllowlist = ["name", "householdName", "plotName", "seasonName", "plannedEndDate", "actualDate", "status"];

    public const string DefaultSortBy = "plannedEndDate";

    public const string AuditSlug = "task";

    // Năm giá trị của bộ lọc `status` (card §2): bốn nhóm theo vòng đời cộng Quá hạn (nhãn tính).
    public const string FilterNotStarted = "NOT_STARTED";
    public const string FilterPending = "PENDING";
    public const string FilterRework = "REWORK";
    public const string FilterOverdue = "OVERDUE";
    public const string FilterCompleted = "COMPLETED";

    public static readonly IReadOnlyList<string> StatusFilters = [FilterNotStarted, FilterPending, FilterRework, FilterOverdue, FilterCompleted];

    // Trạng thái hiển thị: Quá hạn khi tính ra, còn lại là trạng thái lưu.
    public const string DisplayOverdue = "OVERDUE";
}

public static class TaskAudit
{
    public const string Report = "report";
    public const string Approve = "approve";
    public const string Rework = "rework";
}

// Tiêu chí danh sách đã qua kiểm. `Today` là ngày hôm nay giờ Việt Nam (để tính Quá hạn). SearchText khớp tên công việc HOẶC tên nông hộ, không phân biệt hoa thường và dấu.
public sealed record TaskSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    string? Source,
    IReadOnlyList<string> Statuses,
    Guid? SeasonId,
    Guid? PlotId,
    Guid? HouseholdId,
    Guid? ProductionGroupId,
    DateOnly? PlannedFrom,
    DateOnly? PlannedTo,
    DateOnly? DoneFrom,
    DateOnly? DoneTo,
    DateOnly Today);

// Mùa vụ của một công việc: còn nhìn thấy trong phạm vi người gọi không, trạng thái, nhóm, và quy trình đã ghim có bật cờ duyệt phát sinh không.
public sealed record TaskSeasonState(Guid Id, string Name, string Status, Guid ProductionGroupId, bool RequireTaskApproval);

// Vườn đang gắn vào mùa vụ, cùng nông hộ của nó — đọc qua bộ lọc phạm vi nên vườn của hộ khác là "không có".
public sealed record TaskPlotState(Guid PlotId, string PlotName, Guid HouseholdId, bool HouseholdIsActive);

public interface ITaskRepository
{
    // Bản ghi được theo dõi để ghi; null khi không có, đã xoá, của đơn vị khác hay của hộ khác (tài khoản liên kết).
    Task<SeasonTask?> FindByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(SeasonTask task, uint version);

    Task AddRangeAsync(IEnumerable<SeasonTask> tasks, CancellationToken ct);

    // Mùa vụ trong phạm vi người gọi (tài khoản liên kết: mùa vụ có vườn của hộ mình); null khi không có.
    Task<TaskSeasonState?> FindSeasonAsync(Guid seasonId, CancellationToken ct);

    // Vườn (trong số `plotIds`) đang gắn vào mùa vụ, trong phạm vi người gọi; id không có thì vắng khỏi kết quả.
    Task<IReadOnlyList<TaskPlotState>> FindSeasonPlotsAsync(Guid seasonId, IReadOnlyCollection<Guid> plotIds, CancellationToken ct);
}

public interface ITaskQueryService
{
    Task<PagedList<TaskDto>> SearchAsync(TaskSearchCriteria criteria, CancellationToken ct);

    // Số đếm theo bộ lọc, BỎ tiêu chí trạng thái (card §3).
    Task<TaskSummaryDto> SummarizeAsync(TaskSearchCriteria criteria, CancellationToken ct);

    Task<TaskDto?> FindByIdAsync(Guid id, DateOnly today, CancellationToken ct);
}
