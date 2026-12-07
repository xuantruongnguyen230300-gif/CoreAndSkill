using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;

namespace CoreAndSkill.Modules.NongNghiep.Application.ControlAssessments;

// Một dòng của danh sách phiếu (DG-US-01, DG-US-03): nông hộ, trạng thái, điểm, kết quả. Tài khoản liên kết nông hộ chỉ thấy phiếu của hộ mình.
public sealed record ControlAssessmentRowDto(
    Guid Id,
    Guid ControlPlanId,
    string ControlPlanCode,
    string ControlPlanName,
    string ControlPlanStatus,
    Guid HouseholdId,
    string HouseholdCode,
    string HouseholdName,
    string? ProductionGroupName,
    DateOnly? PlannedDate,
    string Status,
    decimal? ScorePercent,
    bool? Passed,
    DateTimeOffset? StartedAt,
    DateTimeOffset? CompletedAt);

public sealed record AssessmentOptionDto(string Text, bool? IsCorrect);

// Một câu của phiếu — BẢN CHỤP lúc mở phiếu (DG-BR-05) cộng câu trả lời. `IsCorrect` của đáp án chỉ trả khi phiếu đã hoàn thành (không lộ đáp án trong lúc làm); `Credit`, `IsCorrect` của câu cũng vậy.
// `IsScorable` luôn trả: câu có vào điểm không (BCH-BR-04) — FE chỉ hiện ô Không áp dụng cho câu này.
public sealed record AssessmentQuestionDto(
    Guid QuestionId,
    string Code,
    string Content,
    string Type,
    string? ScoringGuide,
    string? Level,
    bool IsScorable,
    IReadOnlyList<AssessmentOptionDto> Options,
    bool IsNotApplicable,
    IReadOnlyList<int> SelectedOptions,
    string? AnswerText,
    int? AnswerNumber,
    bool? IsCorrect,
    decimal? Credit);

public sealed record AssessmentGroupDto(Guid GroupId, string GroupName, int? Weight, IReadOnlyList<AssessmentQuestionDto> Questions);

// Một dòng bảng Điểm theo nhóm: tỷ lệ đạt của nhóm (QuestionScoring.GroupPercents), null khi nhóm không còn câu chấm nào; `Weight` là trọng số nhóm của bản chụp.
public sealed record AssessmentGroupScoreDto(Guid GroupId, string GroupName, decimal? ScorePercent, int? Weight);

// Chi tiết một phiếu: các trường của dòng danh sách + cấu hình tính điểm đã chụp, ghi chú và cây nhóm → câu (rỗng khi phiếu còn Chưa làm); `GroupScores` chỉ có khi phiếu đã hoàn thành. `IsAssessor`: người đang xem có trong người phụ trách của kế hoạch không (DG-BR-02).
public sealed record ControlAssessmentDto(
    Guid Id,
    Guid ControlPlanId,
    string ControlPlanCode,
    string ControlPlanName,
    string ControlPlanStatus,
    Guid HouseholdId,
    string HouseholdCode,
    string HouseholdName,
    string? ProductionGroupName,
    DateOnly? PlannedDate,
    string Status,
    decimal? ScorePercent,
    bool? Passed,
    DateTimeOffset? StartedAt,
    DateTimeOffset? CompletedAt,
    string? ScoringMethod,
    int? PassThreshold,
    string? Note,
    bool IsAssessor,
    IReadOnlyList<AssessmentGroupDto> Groups,
    IReadOnlyList<AssessmentGroupScoreDto> GroupScores);

// Bốn thẻ của kết quả kế hoạch (DG-AC-03.1): số phiếu theo trạng thái, số Đạt / Không đạt, điểm trung bình các phiếu đã hoàn thành.
public sealed record ControlAssessmentSummaryDto(
    int Total,
    int NotStarted,
    int InProgress,
    int Completed,
    int Passed,
    int Failed,
    decimal? AverageScore);

public static class ControlAssessmentErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.CONTROL_ASSESSMENT.NOT_FOUND", "Không tìm thấy phiếu đánh giá.", ErrorType.NotFound);

    // DG-BR-02: chỉ người phụ trách của kế hoạch làm phiếu.
    public static readonly Error NotAssessor = new(
        "NONGNGHIEP.CONTROL_ASSESSMENT.NOT_ASSESSOR", "Chỉ người phụ trách của kế hoạch mới làm được phiếu đánh giá.", ErrorType.Forbidden);

    // DG-AC-02.13: kế hoạch Hủy (hay chưa chốt, đã hoàn thành) thì không làm phiếu. messageParams.Status.
    public static readonly Error PlanNotOpen = new(
        "NONGNGHIEP.CONTROL_ASSESSMENT.PLAN_NOT_OPEN", "Kế hoạch đang ở trạng thái {Status} nên không làm được phiếu đánh giá.", ErrorType.BusinessRule);

    // DG-TB-01: gắn vào khoá `Answers[<questionId>]`.
    public static readonly Error AnswerRequired = new(
        "NONGNGHIEP.CONTROL_ASSESSMENT.ANSWER_REQUIRED", "Câu hỏi này chưa được trả lời.", ErrorType.BusinessRule);
}

public static class ControlAssessmentRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist = ["householdCode", "householdName", "plannedDate", "status", "scorePercent", "completedAt"];

    public const string DefaultSortBy = "householdCode";

    public const string AuditSlug = "control-assessment";

    public const int SearchTextMaxLength = 100;

    public static string AnswerPath(Guid questionId) => $"Answers[{questionId}]";

    // Lỗi miền của một câu trả lời (mang Params.QuestionId) → khoá `Answers[<questionId>]`; lỗi khác đi nguyên.
    public static Error AtAnswer(Error error)
        => error.Params.TryGetValue("QuestionId", out var id) && Guid.TryParse(id, out var questionId)
            ? CatalogFailures.At(AnswerPath(questionId), error)
            : error;
}

public sealed record ControlAssessmentSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    Guid? ControlPlanId,
    Guid? HouseholdId,
    string? Status);

// Mẫu để mở phiếu: cấu hình tính điểm đã chụp và danh sách câu của bộ theo ĐÚNG thứ tự nhóm → câu.
public sealed record AssessmentTemplate(AssessmentScoringSnapshot Scoring, IReadOnlyList<AssessmentQuestionSource> Sources);

// Repository của ControlAssessment — KHÔNG SaveChanges. Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext.
public interface IControlAssessmentRepository
{
    // Phiếu được theo dõi để ghi, kèm các dòng trả lời; null khi không có, đã xoá, của đơn vị khác hay của hộ khác (tài khoản liên kết).
    Task<ControlAssessment?> FindByIdAsync(Guid id, CancellationToken ct);

    // Kế hoạch được theo dõi để ghi (chuyển trạng thái), kèm người phụ trách; null khi không có.
    Task<ControlPlan?> FindPlanAsync(Guid controlPlanId, CancellationToken ct);

    Task<AssessmentTemplate?> LoadTemplateAsync(Guid questionSetId, CancellationToken ct);

    // Số phiếu CHƯA hoàn thành của kế hoạch, không tính phiếu `excludeId` (phiếu đang hoàn thành, chưa lưu).
    Task<int> CountUnfinishedAsync(Guid controlPlanId, Guid excludeId, CancellationToken ct);
}

public interface IControlAssessmentQueryService
{
    Task<PagedList<ControlAssessmentRowDto>> SearchAsync(ControlAssessmentSearchCriteria criteria, CancellationToken ct);

    Task<ControlAssessmentDto?> FindByIdAsync(Guid id, CancellationToken ct);

    Task<ControlAssessmentSummaryDto> SummarizeAsync(Guid controlPlanId, CancellationToken ct);
}
