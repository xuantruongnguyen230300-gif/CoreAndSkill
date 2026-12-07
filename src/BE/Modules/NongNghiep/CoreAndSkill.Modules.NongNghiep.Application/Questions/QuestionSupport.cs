using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Questions;

namespace CoreAndSkill.Modules.NongNghiep.Application.Questions;

public sealed record QuestionOptionDto(string Text, bool IsCorrect);

// Hình dạng một câu hỏi trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/questions.md). `IsLocked` chỉ có ở chi tiết (null ở danh sách và xem trước): câu nằm trong bộ đã gắn kế hoạch
// đã chốt thì khoá nội dung (CQ-BR-05).
public sealed record QuestionDto(
    Guid Id,
    string Code,
    string Content,
    string Type,
    bool HasCorrectAnswer,
    string? ScoringGuide,
    IReadOnlyList<QuestionOptionDto> Options,
    bool IsActive,
    bool? IsLocked,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

public static class QuestionErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.QUESTION.NOT_FOUND", "Không tìm thấy câu hỏi.", ErrorType.NotFound);

    // CH-TB-06 / CQ-AC-04.3. messageParams: Code, SetCount, SetNames (tối đa 5 tên bộ).
    public static readonly Error InUse = new(
        "NONGNGHIEP.QUESTION.IN_USE",
        "Câu hỏi {Code} đang nằm trong {SetCount} bộ câu hỏi ({SetNames}) nên không xoá được.",
        ErrorType.BusinessRule);

    // CQ-AC-04.2: câu nằm trong bộ đã gắn kế hoạch đã chốt — chỉ Hoạt động và Hướng dẫn chấm đổi được.
    public static readonly Error Locked = new(
        "NONGNGHIEP.QUESTION.LOCKED", "Câu hỏi đã được dùng trong kế hoạch đã chốt nên chỉ sửa được Hoạt động và Hướng dẫn chấm điểm.", ErrorType.BusinessRule);

    // Cột đáp án đúng của tệp nhập sai (không phải số, ngoài 1–10, trỏ vào ô đáp án trống). Gắn ở cột `correctAnswers`.
    public static readonly Error ImportCorrectInvalid = new(
        "NONGNGHIEP.QUESTION.IMPORT_CORRECT_INVALID", "Cột Đáp án đúng phải là số thứ tự của đáp án có chữ, cách nhau bằng dấu chấm phẩy.", ErrorType.BusinessRule);
}

public static class QuestionRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist = ["code", "content", "type", "isActive"];

    public const string DefaultSortBy = "code";

    public const string AuditSlug = "question";

    public const int SearchTextMaxLength = CatalogRules.SearchTextMaxLength;

    // Đáp án nào của lỗi miền thì hiện ở ô nào: các lỗi đáp án gắn vào khoá `Options`.
    public static Error AtField(Error error)
        => CatalogFailures.At(FieldOf(error), error);

    public static string FieldOf(Error error)
        => error.Code switch
        {
            "NONGNGHIEP.QUESTION.OPTIONS_MIN" or "NONGNGHIEP.QUESTION.OPTIONS_MAX" or "NONGNGHIEP.QUESTION.OPTION_DUPLICATE"
                or "NONGNGHIEP.QUESTION.CORRECT_COUNT" or "NONGNGHIEP.QUESTION.OPTION_TEXT_REQUIRED" => "Options",
            "NONGNGHIEP.QUESTION.TYPE_INVALID" => "Type",
            "NONGNGHIEP.CATALOG.CODE_REQUIRED" => "Code",
            _ => "Content",
        };
}

// Tiêu chí danh sách đã qua kiểm. SearchText khớp một phần Mã HOẶC Nội dung, không phân biệt hoa thường và dấu (CQ-AC-01.2).
public sealed record QuestionSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    string? Type,
    bool? IsActive);

// Nơi đang dùng một câu hỏi: số bộ câu hỏi chưa xoá chứa nó và tối đa năm tên bộ đầu.
public sealed record QuestionUsage(int SetCount, IReadOnlyList<string> SetNames)
{
    public bool IsInUse => SetCount > 0;
}

// Repository của Question — KHÔNG SaveChanges (docs/quy-uoc/be-cqrs-handler.md §3.1).
public interface IQuestionRepository
{
    Task AddAsync(Question question, CancellationToken ct);

    // Câu được theo dõi để ghi, kèm đáp án; null khi không có, đã xoá hay của đơn vị khác.
    Task<Question?> FindByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(Question question, uint version);

    Task<bool> CodeTakenAsync(string code, Guid? excludeId, CancellationToken ct);

    Task<QuestionUsage> GetUsageAsync(Guid questionId, CancellationToken ct);

    // Câu nằm trong một bộ đã gắn kế hoạch đã từng chốt (khoá nội dung, CQ-BR-05).
    Task<bool> IsLockedAsync(Guid questionId, CancellationToken ct);
}

public interface IQuestionQueryService
{
    Task<PagedList<QuestionDto>> SearchAsync(QuestionSearchCriteria criteria, CancellationToken ct);

    Task<int> CountAsync(QuestionSearchCriteria criteria, CancellationToken ct);

    IAsyncEnumerable<QuestionDto> StreamAsync(QuestionSearchCriteria criteria, int maxRows, CancellationToken ct);

    Task<QuestionDto?> FindByIdAsync(Guid id, CancellationToken ct);
}

internal static class QuestionMapping
{
    public static QuestionContent ToContent(
        string? code, string? content, string? type, bool hasCorrectAnswer, string? scoringGuide, IReadOnlyList<QuestionOptionRow>? options, bool isActive)
        => new(code, content, type, hasCorrectAnswer, scoringGuide, options?.Select(o => new QuestionOptionInput(o.Text, o.IsCorrect)).ToList(), isActive);

    // Entity → DTO cho xem trước (chưa lưu): không Id thật, không dấu thời gian.
    public static QuestionDto ToPreviewDto(Question question)
        => new(
            Guid.Empty, question.Code, question.Content, question.Type, question.HasCorrectAnswer, question.ScoringGuide,
            [.. question.Options.OrderBy(o => o.SortOrder).Select(o => new QuestionOptionDto(o.Text, o.IsCorrect))],
            question.IsActive, null, null, null, null, null, string.Empty);
}
