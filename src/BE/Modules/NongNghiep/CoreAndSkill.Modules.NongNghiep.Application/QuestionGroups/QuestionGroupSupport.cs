using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionGroups;

namespace CoreAndSkill.Modules.NongNghiep.Application.QuestionGroups;

// Hình dạng một nhóm câu hỏi trên dây — danh sách (từng phần tử) và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/question-groups.md).
public sealed record QuestionGroupDto(
    Guid Id,
    string Code,
    string Name,
    string? Description,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của nhóm câu hỏi — khuôn NONGNGHIEP.<TÀI NGUYÊN>.<LÝ DO>.
public static class QuestionGroupErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.QUESTION_GROUP.NOT_FOUND", "Không tìm thấy nhóm câu hỏi.", ErrorType.NotFound);

    // CH-TB-06 / NCH-AC-01.6. messageParams: Name, SetCount, SetNames (tối đa 5 tên bộ, nối bằng dấu phẩy).
    public static readonly Error InUse = new(
        "NONGNGHIEP.QUESTION_GROUP.IN_USE",
        "Nhóm câu hỏi {Name} đang nằm trong {SetCount} bộ câu hỏi ({SetNames}) nên không xoá được.",
        ErrorType.BusinessRule);
}

public static class QuestionGroupRules
{
    public const int DescriptionMaxLength = QuestionGroup.DescriptionMaxLength;

    // Cột riêng nối vào allowlist sortBy chung — không có.
    public static readonly IReadOnlyList<string> ExtraSortBy = [];

    public const string AuditSlug = "question-group";
}

// Nơi đang dùng một nhóm: số bộ câu hỏi chưa xoá chứa nó và tối đa năm tên bộ đầu.
public sealed record QuestionGroupUsage(int SetCount, IReadOnlyList<string> SetNames)
{
    public bool IsInUse => SetCount > 0;
}

// Repository của QuestionGroup — KHÔNG SaveChanges (docs/quy-uoc/be-cqrs-handler.md §3.1).
public interface IQuestionGroupRepository : ICatalogRepository<QuestionGroup>
{
    Task<QuestionGroupUsage> GetUsageAsync(Guid questionGroupId, CancellationToken ct);
}

public interface IQuestionGroupQueryService : ICatalogQueryService<QuestionGroupDto, CatalogSearchCriteria>
{
    Task<QuestionGroupDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
