using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;

namespace CoreAndSkill.Modules.NongNghiep.Application.ControlPlans;

public sealed record ControlPlanAssessorDto(Guid UserId, string UserName, string FullName);

// Một nông hộ của kế hoạch kèm trạng thái phiếu của nó (DG-AC-01.1). `AssessmentId` null khi kế hoạch còn Mới (chưa chốt nên chưa có phiếu). Tài khoản liên kết nông hộ chỉ thấy dòng của hộ mình.
public sealed record ControlPlanHouseholdDto(
    Guid HouseholdId,
    string HouseholdCode,
    string HouseholdName,
    bool HouseholdIsActive,
    Guid? ProductionGroupId,
    string? ProductionGroupName,
    string? Phone,
    string ProvinceName,
    string WardName,
    string? AddressDetail,
    DateOnly? PlannedDate,
    Guid? AssessmentId,
    string? AssessmentStatus,
    decimal? ScorePercent,
    bool? Passed);

// Hình dạng một kế hoạch trên dây (card docs/contracts/du-an/control-plans.md). Danh sách để `Households` null; chi tiết có đủ danh sách nông hộ. `HouseholdCount` = số nông hộ trong kế hoạch (KS-BR-09), trong phạm vi người xem.
public sealed record ControlPlanDto(
    Guid Id,
    string Code,
    string Name,
    Guid QuestionSetId,
    string? QuestionSetCode,
    string? QuestionSetName,
    string Frequency,
    DateOnly StartDate,
    DateOnly EndDate,
    string Status,
    string? Note,
    int HouseholdCount,
    int CompletedCount,
    IReadOnlyList<ControlPlanAssessorDto> Assessors,
    DateTimeOffset? LockedAt,
    DateTimeOffset? CompletedAt,
    DateTimeOffset? CancelledAt,
    IReadOnlyList<ControlPlanHouseholdDto>? Households,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Một dòng của ô chọn người phụ trách / người nhận: người dùng Hoạt động của đơn vị.
public sealed record UserOptionDto(Guid Id, string UserName, string FullName);

public static class ControlPlanErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.CONTROL_PLAN.NOT_FOUND", "Không tìm thấy kế hoạch kiểm soát.", ErrorType.NotFound);

    // KS-AC-05.5 / CH-TB-06: kế hoạch đã chốt không xoá, gợi ý Hủy.
    public static readonly Error InUse = new(
        "NONGNGHIEP.CONTROL_PLAN.IN_USE", "Kế hoạch {Name} đã chốt nên không xoá được, hãy dùng Hủy kế hoạch.", ErrorType.BusinessRule);

    // KS-AC-04.3: kế hoạch đã chốt — chỉ Ghi chú và Người phụ trách đổi được.
    public static readonly Error Locked = new(
        "NONGNGHIEP.CONTROL_PLAN.LOCKED", "Kế hoạch đã chốt nên chỉ sửa được Ghi chú và Người phụ trách.", ErrorType.BusinessRule);

    public static readonly Error QuestionSetNotFound = new(
        "NONGNGHIEP.CONTROL_PLAN.QUESTION_SET_NOT_FOUND", "Không tìm thấy bộ câu hỏi.", ErrorType.BusinessRule);

    // KS-AC-04.4: bộ ngừng hoạt động. messageParams.Code.
    public static readonly Error QuestionSetInactive = new(
        "NONGNGHIEP.CONTROL_PLAN.QUESTION_SET_INACTIVE", "Bộ câu hỏi {Code} không còn hoạt động nên không chọn hay chốt được.", ErrorType.BusinessRule);

    public static readonly Error AssessorNotFound = new(
        "NONGNGHIEP.CONTROL_PLAN.ASSESSOR_NOT_FOUND", "Người phụ trách phải là người dùng đang hoạt động của đơn vị.", ErrorType.BusinessRule);

    public static readonly Error HouseholdNotFound = new(
        "NONGNGHIEP.CONTROL_PLAN.HOUSEHOLD_NOT_FOUND", "Nông hộ phải còn hoạt động trong đơn vị.", ErrorType.BusinessRule);
}

public static class ControlPlanRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist = ["code", "name", "frequency", "startDate", "endDate", "status", "householdCount"];

    public const string DefaultSortBy = "startDate";

    public const string AuditSlug = "control-plan";

    // Tiền tố của mã `KS-nnnn`; dấu `-` do khuôn của bộ đếm thêm.
    public const string CodePrefix = "KS";

    public const int SearchTextMaxLength = 100;

    // Lỗi miền (một Error) → khoá ô để FE đặt thông báo dưới đúng chỗ.
    public static Error AtField(Error error)
        => CatalogFailures.At(FieldOf(error), error);

    public static string FieldOf(Error error)
        => error.Code switch
        {
            "NONGNGHIEP.CONTROL_PLAN.FREQUENCY_INVALID" => "Frequency",
            "NONGNGHIEP.CONTROL_PLAN.END_BEFORE_START" => "EndDate",
            "NONGNGHIEP.CONTROL_PLAN.PLANNED_DATE_OUT_OF_RANGE" or "NONGNGHIEP.CONTROL_PLAN.DUPLICATE_HOUSEHOLD" or "NONGNGHIEP.CONTROL_PLAN.NO_HOUSEHOLD" => "Households",
            "NONGNGHIEP.CONTROL_PLAN.NO_ASSESSOR" => "AssessorUserIds",
            "NONGNGHIEP.CATALOG.PARENT_REQUIRED" => "QuestionSetId",
            _ => "Name",
        };
}

// Tiêu chí danh sách đã qua kiểm. Khoảng From/To: kế hoạch khớp khi khoảng ngày của nó GIAO khoảng lọc (KS-AC-01.4, giả định).
public sealed record ControlPlanSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    string? Status,
    DateOnly? From,
    DateOnly? To,
    Guid? AssessorUserId);

// Bộ câu hỏi cho việc kiểm khi lưu / chốt: tên, mã, còn Hoạt động.
public sealed record QuestionSetState(Guid Id, string Code, string Name, bool IsActive);

// Repository của ControlPlan — KHÔNG SaveChanges (docs/quy-uoc/be-cqrs-handler.md §3.1). Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext.
public interface IControlPlanRepository
{
    Task AddAsync(ControlPlan plan, CancellationToken ct);

    // Kế hoạch được theo dõi để ghi, kèm người phụ trách và nông hộ; null khi không có, đã xoá, của đơn vị khác hay (tài khoản liên kết) không có hộ mình trong đó.
    Task<ControlPlan?> FindByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(ControlPlan plan, uint version);

    // Mã đã có kế hoạch dùng, kể cả kế hoạch đã xoá — mã cấp từ bộ đếm trùng dữ liệu cũ (trước khi có bộ đếm) thì cấp số kế tiếp.
    Task<bool> IsCodeTakenAsync(string code, CancellationToken ct);

    Task<QuestionSetState?> FindQuestionSetAsync(Guid questionSetId, CancellationToken ct);

    // Trong các id, những nông hộ CÓ THẬT và đang Hoạt động trong đơn vị.
    Task<IReadOnlySet<Guid>> FindActiveHouseholdIdsAsync(IReadOnlyCollection<Guid> householdIds, CancellationToken ct);

    // Chốt kế hoạch: thêm một phiếu `Chưa làm` cho mỗi nông hộ (KS-AC-04.1).
    Task AddAssessmentsAsync(IReadOnlyCollection<ControlAssessment> assessments, CancellationToken ct);
}

public interface IControlPlanQueryService
{
    Task<PagedList<ControlPlanDto>> SearchAsync(ControlPlanSearchCriteria criteria, CancellationToken ct);

    Task<ControlPlanDto?> FindByIdAsync(Guid id, CancellationToken ct);

    // Ô chọn người phụ trách: người dùng Hoạt động của đơn vị, tìm theo tên đăng nhập / họ tên.
    Task<PagedList<UserOptionDto>> SearchUserOptionsAsync(string? searchText, int page, int pageSize, CancellationToken ct);
}
