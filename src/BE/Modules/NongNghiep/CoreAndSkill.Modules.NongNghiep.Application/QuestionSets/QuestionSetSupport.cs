using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;

namespace CoreAndSkill.Modules.NongNghiep.Application.QuestionSets;

public sealed record QuestionSetItemDto(Guid QuestionId, string QuestionCode, string QuestionContent, string QuestionType, bool Scorable, bool QuestionIsActive, string Level);

public sealed record QuestionSetGroupDto(Guid QuestionGroupId, string Code, string Name, bool GroupIsActive, int? Weight, IReadOnlyList<QuestionSetItemDto> Items);

// Hình dạng một bộ câu hỏi trên dây (card docs/contracts/du-an/question-sets.md). Danh sách để `Groups` null; chi tiết có cây nhóm → câu và `IsLocked`. `QuestionCount` = tổng số câu của mọi nhóm (BCH-BR-05).
public sealed record QuestionSetDto(
    Guid Id,
    string Code,
    string Name,
    string ControlType,
    int PassThreshold,
    string ScoringMethod,
    string? Note,
    bool IsActive,
    int GroupCount,
    int QuestionCount,
    bool? IsLocked,
    IReadOnlyList<QuestionSetGroupDto>? Groups,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

public sealed record SuggestedCodeDto(string Code);

public static class QuestionSetErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.QUESTION_SET.NOT_FOUND", "Không tìm thấy bộ câu hỏi.", ErrorType.NotFound);

    // CH-TB-06 / BCH-AC-04.3. messageParams: Name, PlanCount, PlanNames (tối đa 5 tên kế hoạch).
    public static readonly Error InUse = new(
        "NONGNGHIEP.QUESTION_SET.IN_USE",
        "Bộ câu hỏi {Name} đang gắn {PlanCount} kế hoạch kiểm soát ({PlanNames}) nên không xoá được.",
        ErrorType.BusinessRule);

    // BCH-AC-04.2: bộ gắn kế hoạch đã chốt — chỉ Tên, Ghi chú, Hoạt động đổi được.
    public static readonly Error Locked = new(
        "NONGNGHIEP.QUESTION_SET.LOCKED", "Bộ câu hỏi đã gắn kế hoạch đã chốt nên chỉ sửa được Tên, Ghi chú và Hoạt động.", ErrorType.BusinessRule);

    // Các lỗi cấu trúc BCH-TB-01 — đi trong fieldErrors, khoá có chỉ số: `Groups`, `Groups[i].Items`, `Groups[i].QuestionGroupId`, `Groups[i].Items[j].QuestionId`.
    public static readonly Error EmptyGroup = new(
        "NONGNGHIEP.QUESTION_SET.EMPTY_GROUP", "Nhóm chưa có câu hỏi nào.", ErrorType.BusinessRule);

    public static readonly Error DuplicateGroup = new(
        "NONGNGHIEP.QUESTION_SET.DUPLICATE_GROUP", "Một nhóm chỉ xuất hiện một lần trong một bộ câu hỏi.", ErrorType.BusinessRule);

    public static readonly Error DuplicateQuestion = new(
        "NONGNGHIEP.QUESTION_SET.DUPLICATE_QUESTION", "Một câu hỏi chỉ xuất hiện một lần trong một bộ câu hỏi.", ErrorType.BusinessRule);

    public static readonly Error NoScorableQuestion = new(
        "NONGNGHIEP.QUESTION_SET.NO_SCORABLE_QUESTION", "Bộ câu hỏi cần ít nhất một câu hỏi chấm được điểm.", ErrorType.BusinessRule);

    // Tổng trọng số các nhóm phải bằng 100% (trọng số mức độ cố định 2/1 nên không có tổng phải kiểm).
    public static readonly Error WeightSum = new(
        "NONGNGHIEP.QUESTION_SET.WEIGHT_SUM", "Tổng trọng số phải bằng 100%.", ErrorType.BusinessRule);

    // Nhóm hay câu không có thật, hay thuộc đơn vị khác.
    public static readonly Error ReferenceNotFound = new(
        "NONGNGHIEP.QUESTION_SET.REFERENCE_NOT_FOUND", "Không tìm thấy nhóm hoặc câu hỏi được chọn.", ErrorType.BusinessRule);

    // Nhóm/câu đã Ngừng hoạt động mà bộ chưa có sẵn. messageParams.Code.
    public static readonly Error InactiveReference = new(
        "NONGNGHIEP.QUESTION_SET.INACTIVE_REFERENCE", "{Code} đã ngừng hoạt động nên không thêm vào bộ câu hỏi được.", ErrorType.BusinessRule);
}

public static class QuestionSetRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist = ["code", "name", "controlType", "questionCount", "createdAt", "isActive"];

    public const string DefaultSortBy = "code";

    public const string AuditSlug = "question-set";

    public const int SearchTextMaxLength = CatalogRules.SearchTextMaxLength;

    public const string CodePrefix = "BCH-";

    // Lỗi miền (một Error) → khoá ô để FE đặt thông báo dưới đúng chỗ.
    public static Error AtField(Error error)
        => CatalogFailures.At(FieldOf(error), error);

    public static string FieldOf(Error error)
        => error.Code switch
        {
            "NONGNGHIEP.QUESTION_SET.THRESHOLD_INVALID" => "PassThreshold",
            "NONGNGHIEP.QUESTION_SET.CONTROL_TYPE_INVALID" => "ControlType",
            "NONGNGHIEP.QUESTION_SET.SCORING_METHOD_INVALID" => "ScoringMethod",
            "NONGNGHIEP.QUESTION_SET.WEIGHT_INVALID" or "NONGNGHIEP.QUESTION_SET.LEVEL_INVALID" or "NONGNGHIEP.QUESTION_SET.NO_GROUP" or "NONGNGHIEP.CATALOG.PARENT_REQUIRED" => "Groups",
            "NONGNGHIEP.CATALOG.CODE_REQUIRED" => "Code",
            "NONGNGHIEP.CATALOG.NAME_REQUIRED" => "Name",
            _ => "Note",
        };
}

public sealed record QuestionSetSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    string? ControlType,
    bool? IsActive);

// Nơi đang dùng một bộ: số kế hoạch chưa xoá trỏ tới nó và tối đa năm tên đầu.
public sealed record QuestionSetUsage(int PlanCount, IReadOnlyList<string> PlanNames)
{
    public bool IsInUse => PlanCount > 0;
}

// Trạng thái một nhóm / một câu mà bộ trỏ tới — đủ cho luật "chọn từ danh mục Hoạt động" và "có câu chấm được".
public sealed record ReferenceState(string Code, bool IsActive, bool IsScorable);

public interface IQuestionSetRepository : ICatalogRepository<QuestionSet>
{
    Task<QuestionSetUsage> GetUsageAsync(Guid questionSetId, CancellationToken ct);

    // Bộ gắn một kế hoạch đã từng chốt (khoá nội dung, BCH-BR-06).
    Task<bool> IsLockedAsync(Guid questionSetId, CancellationToken ct);

    // Nhóm / câu có thật trong đơn vị, theo id; id không có thì vắng trong kết quả.
    Task<IReadOnlyDictionary<Guid, ReferenceState>> FindGroupStatesAsync(IReadOnlyCollection<Guid> groupIds, CancellationToken ct);

    Task<IReadOnlyDictionary<Guid, ReferenceState>> FindQuestionStatesAsync(IReadOnlyCollection<Guid> questionIds, CancellationToken ct);

    // Một mã `BCH-nnnn` chưa dùng (BCH-AC-02.11) — số thứ tự đếm cả bộ đã xoá.
    Task<string> SuggestCodeAsync(CancellationToken ct);
}

public interface IQuestionSetQueryService
{
    Task<PagedList<QuestionSetDto>> SearchAsync(QuestionSetSearchCriteria criteria, CancellationToken ct);

    Task<int> CountAsync(QuestionSetSearchCriteria criteria, CancellationToken ct);

    IAsyncEnumerable<QuestionSetDto> StreamAsync(QuestionSetSearchCriteria criteria, int maxRows, CancellationToken ct);

    Task<QuestionSetDto?> FindByIdAsync(Guid id, CancellationToken ct);
}

// Kiểm cấu trúc bộ câu hỏi (BCH-TB-01): trả MỌI chỗ sai một lượt, khoá có chỉ số. Không đọc database — nhận trạng thái nhóm, câu đã tra sẵn. `alreadyGroups`, `alreadyQuestions` là các nhóm, câu bộ ĐÃ có
// (khi sửa): chúng được giữ dù đã Ngừng hoạt động — chỉ nhóm, câu THÊM MỚI mới phải Hoạt động (BCH-AC-02.7).
internal static class QuestionSetStructureChecker
{
    public static List<(string Path, Error Error)> Check(
        string? scoringMethod,
        IReadOnlyList<QuestionSetGroupRow> groups,
        IReadOnlyDictionary<Guid, ReferenceState> groupStates,
        IReadOnlyDictionary<Guid, ReferenceState> questionStates,
        IReadOnlySet<Guid> alreadyGroups,
        IReadOnlySet<Guid> alreadyQuestions)
    {
        var errors = new List<(string, Error)>();
        ScoringMethods.Choices.TryNormalize(scoringMethod, out var method);

        if (groups.Count == 0)
        {
            errors.Add(("Groups", QuestionSetDomainErrors.NoGroup));
            return errors;
        }

        var seenGroups = new HashSet<Guid>();
        var seenQuestions = new HashSet<Guid>();
        var anyScorable = false;
        var weightTotal = 0;

        for (var g = 0; g < groups.Count; g++)
        {
            var group = groups[g];
            var groupPath = $"Groups[{g}]";

            if (!seenGroups.Add(group.QuestionGroupId))
                errors.Add(($"{groupPath}.QuestionGroupId", QuestionSetErrors.DuplicateGroup));

            if (!groupStates.TryGetValue(group.QuestionGroupId, out var groupState))
                errors.Add(($"{groupPath}.QuestionGroupId", QuestionSetErrors.ReferenceNotFound));
            else if (!groupState.IsActive && !alreadyGroups.Contains(group.QuestionGroupId))
                errors.Add(($"{groupPath}.QuestionGroupId", QuestionSetErrors.InactiveReference.WithParams(("Code", groupState.Code))));

            if (method == ScoringMethods.ByGroup)
            {
                if (group.Weight is null)
                    errors.Add(($"{groupPath}.Weight", CommonErrors.Required));
                else
                    weightTotal += group.Weight.Value;
            }

            var items = group.Items ?? [];
            if (items.Count == 0)
                errors.Add(($"{groupPath}.Items", QuestionSetErrors.EmptyGroup));

            for (var i = 0; i < items.Count; i++)
            {
                var item = items[i];
                var itemPath = $"{groupPath}.Items[{i}]";

                if (!seenQuestions.Add(item.QuestionId))
                    errors.Add(($"{itemPath}.QuestionId", QuestionSetErrors.DuplicateQuestion));

                if (!questionStates.TryGetValue(item.QuestionId, out var questionState))
                {
                    errors.Add(($"{itemPath}.QuestionId", QuestionSetErrors.ReferenceNotFound));
                }
                else
                {
                    if (!questionState.IsActive && !alreadyQuestions.Contains(item.QuestionId))
                        errors.Add(($"{itemPath}.QuestionId", QuestionSetErrors.InactiveReference.WithParams(("Code", questionState.Code))));

                    anyScorable |= questionState.IsScorable;
                }
            }
        }

        if (!anyScorable)
            errors.Add(("Groups", QuestionSetErrors.NoScorableQuestion));

        // Tổng trọng số phải bằng 100 (BCH-AC-03.7, 03.9); ô vắng đã được báo Required ở trên.
        if (method == ScoringMethods.ByGroup && groups.All(g => g.Weight is not null) && weightTotal != 100)
            errors.Add(("Groups", QuestionSetErrors.WeightSum));

        return errors;
    }

}
