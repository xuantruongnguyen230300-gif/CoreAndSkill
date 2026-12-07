using System.Globalization;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;

// Bốn loại kiểm soát cố định (BCH-BR-01). Mã ASCII trên dây; nhận cả nhãn tiếng Việt qua bí danh đã gập dấu.
public static class ControlTypes
{
    public const string Survey = "SURVEY";
    public const string Inspection = "INSPECTION";
    public const string RiskAssessment = "RISK_ASSESSMENT";
    public const string InternalAudit = "INTERNAL_AUDIT";

    public const int MaxLength = 20;

    public static readonly FixedChoices Choices = new(
        (Survey, "khao sat nong ho"), (Inspection, "kiem tra, giam sat"), (RiskAssessment, "danh gia rui ro"), (InternalAudit, "thanh tra noi bo"));
}

// Ba cách tính điểm (BCH-BR-04): không trọng số, trọng số theo nhóm, trọng số theo mức độ.
public static class ScoringMethods
{
    public const string None = "NONE";
    public const string ByGroup = "BY_GROUP";
    public const string ByLevel = "BY_LEVEL";

    public const int MaxLength = 10;

    public static readonly FixedChoices Choices = new(
        (None, "khong ap dung trong so"), (ByGroup, "trong so theo nhom"), (ByLevel, "trong so theo muc do"));
}

// Mức độ của một câu trong bộ (BCH-BR-08, P6-Q18): thuộc tính của DÒNG CÂU trong bộ, mặc định Thứ yếu, chỉ dùng khi cách tính là theo mức độ — giá trị đã chọn vẫn được giữ khi đổi cách tính (BCH-AC-02.15). Trọng số mức CỐ ĐỊNH: Chính yếu 2, Thứ yếu 1.
public static class QuestionLevels
{
    public const string Primary = "PRIMARY";
    public const string Secondary = "SECONDARY";

    public const int MaxLength = 10;

    public const int PrimaryWeight = 2;
    public const int SecondaryWeight = 1;

    public static readonly FixedChoices Choices = new((Primary, "chinh yeu"), (Secondary, "thu yeu"));

    public static int WeightOf(string? level) => level == Primary ? PrimaryWeight : SecondaryWeight;
}

public sealed record QuestionSetItemInput(Guid QuestionId, string? Level);

public sealed record QuestionSetGroupInput(Guid QuestionGroupId, int? Weight, IReadOnlyList<QuestionSetItemInput> Items);

// Toàn bộ nội dung nhập của một bộ câu hỏi. Việc cần đọc nơi khác — nhóm, câu có thật và Hoạt động, câu chấm được, tổng trọng số — là của handler (QuestionSetStructureChecker); entity giữ giá trị hợp lệ từng ô.
public sealed record QuestionSetContent(
    string? Code,
    string? Name,
    string? ControlType,
    int? PassThreshold,
    string? ScoringMethod,
    string? Note,
    bool IsActive,
    IReadOnlyList<QuestionSetGroupInput> Groups);

// Bộ câu hỏi — bảng nong_nghiep.question_set (spec/nong-nghiep/bo-cau-hoi/business-rules.md §5; card docs/contracts/du-an/question-sets.md). Khuôn CatalogEntity (mã, tên, Hoạt động) kèm cấu trúc nhóm → câu hỏi ở hai bảng con.
// Bộ gắn kế hoạch đã chốt khoá nội dung (BCH-BR-06): chỉ Tên, Ghi chú, Hoạt động đổi được (UpdateLocked). Sửa cấu trúc là THAY cả cây — dòng cũ xoá mềm, dòng mới có id mới.
public sealed class QuestionSet : CatalogEntity
{
    public const int NoteMaxLength = 1000;

    private readonly List<QuestionSetGroup> _groups = [];

    public string ControlType { get; private set; } = ControlTypes.Inspection;

    public int PassThreshold { get; private set; }

    public string ScoringMethod { get; private set; } = ScoringMethods.None;

    public string? Note { get; private set; }

    // Chỉ các nhóm CHƯA xoá có nghĩa (bộ lọc xoá mềm áp cho dòng con); thứ tự bằng SortOrder.
    public IReadOnlyCollection<QuestionSetGroup> Groups => _groups;

    private QuestionSet()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<QuestionSet> Create(QuestionSetContent content)
    {
        var set = new QuestionSet();
        var applied = set.Apply(content);
        return applied.IsFailure ? Result.Failure<QuestionSet>(applied.Error!) : Result.Success(set);
    }

    // Sửa MỌI ô và THAY cấu trúc. Thất bại thì KHÔNG đổi gì.
    public Result Update(QuestionSetContent content) => Apply(content);

    // Bộ đã khoá: chỉ Tên, Ghi chú, Hoạt động (BCH-AC-04.2).
    public Result UpdateLocked(string? name, string? note, bool isActive)
    {
        var normalizedName = TextNormalizer.CollapseWhitespace(name);
        if (normalizedName.Length == 0)
            return Result.Failure(CatalogDomainErrors.NameRequired);

        var normalizedNote = TextNormalizer.NormalizeOptional(note);
        if (normalizedNote is not null && normalizedNote.Length > NoteMaxLength)
            return Result.Failure(QuestionSetDomainErrors.ContentInvalid);

        var named = SetCodeAndName(Code, normalizedName);
        if (named.IsFailure)
            return named;

        Note = normalizedNote;
        SetActive(isActive);
        return Result.Success();
    }

    // Xoá mềm kéo theo nhóm và câu của bộ. Việc chặn "đang gắn kế hoạch" là của handler.
    public override void Remove()
    {
        base.Remove();
        foreach (var group in _groups)
        {
            group.IsDeleted = true;
            foreach (var item in group.Items)
                item.IsDeleted = true;
        }
    }

    // Chữ ký nội dung KHOÁ được — so bản đang lưu với bản gửi lên (hai phía qua cùng một hàm chuẩn hoá).
    public string LockedSignature()
        => Signature(
            Code,
            ControlType,
            PassThreshold,
            ScoringMethod,
            _groups.Where(g => !g.IsDeleted).OrderBy(g => g.SortOrder).Select(g => new QuestionSetGroupInput(
                g.QuestionGroupId,
                g.Weight,
                [.. g.Items.Where(i => !i.IsDeleted).OrderBy(i => i.SortOrder).Select(i => new QuestionSetItemInput(i.QuestionId, i.Level))])));

    public static Result<string> SignatureOfContent(QuestionSetContent content)
    {
        var n = Normalize(content);
        return n.IsFailure
            ? Result.Failure<string>(n.Error!)
            : Result.Success(Signature(n.Value.Code, n.Value.ControlType, n.Value.PassThreshold, n.Value.Method, n.Value.Groups));
    }

    private static string Signature(
        string code, string controlType, int threshold, string method, IEnumerable<QuestionSetGroupInput> groups)
    {
        static string N(int? value) => value?.ToString(CultureInfo.InvariantCulture) ?? "-";

        var parts = new List<string> { code, controlType, threshold.ToString(CultureInfo.InvariantCulture), method };
        foreach (var group in groups)
        {
            parts.Add($"G{group.QuestionGroupId:N}:{N(group.Weight)}");
            parts.AddRange(group.Items.Select(i => $"I{i.QuestionId:N}:{i.Level ?? QuestionLevels.Secondary}"));
        }

        return string.Join("|", parts);
    }

    private sealed record Normalized(
        string Code, string Name, string ControlType, int PassThreshold, string Method, string? Note, IReadOnlyList<QuestionSetGroupInput> Groups);

    private static Result<Normalized> Normalize(QuestionSetContent content)
    {
        var code = TextNormalizer.TrimCode(content.Code);
        if (code.Length == 0)
            return Result.Failure<Normalized>(CatalogDomainErrors.CodeRequired);

        var name = TextNormalizer.CollapseWhitespace(content.Name);
        if (name.Length == 0)
            return Result.Failure<Normalized>(CatalogDomainErrors.NameRequired);

        if (!ControlTypes.Choices.TryNormalize(content.ControlType, out var controlType))
            return Result.Failure<Normalized>(QuestionSetDomainErrors.ControlTypeInvalid);

        if (content.PassThreshold is not (>= 0 and <= 100))
            return Result.Failure<Normalized>(QuestionSetDomainErrors.ThresholdInvalid);

        if (!ScoringMethods.Choices.TryNormalize(content.ScoringMethod, out var method))
            return Result.Failure<Normalized>(QuestionSetDomainErrors.ScoringMethodInvalid);

        var note = TextNormalizer.NormalizeOptional(content.Note);
        if (note is not null && note.Length > NoteMaxLength)
            return Result.Failure<Normalized>(QuestionSetDomainErrors.ContentInvalid);

        if (content.Groups.Count == 0)
            return Result.Failure<Normalized>(QuestionSetDomainErrors.NoGroup);

        var groups = new List<QuestionSetGroupInput>();
        foreach (var group in content.Groups)
        {
            if (group.QuestionGroupId == Guid.Empty || group.Items.Any(i => i.QuestionId == Guid.Empty))
                return Result.Failure<Normalized>(CatalogDomainErrors.ParentRequired);

            int? weight = null;
            if (method == ScoringMethods.ByGroup)
            {
                if (group.Weight is not (>= 0 and <= 100))
                    return Result.Failure<Normalized>(QuestionSetDomainErrors.WeightInvalid);

                weight = group.Weight;
            }

            var items = new List<QuestionSetItemInput>();
            foreach (var item in group.Items)
            {
                // Mức độ mặc định Thứ yếu; ô có giá trị thì phải hợp lệ. Giá trị được GIỮ dù cách tính không dùng đến (BCH-AC-02.15).
                var level = QuestionLevels.Secondary;
                if (!string.IsNullOrWhiteSpace(item.Level))
                {
                    if (!QuestionLevels.Choices.TryNormalize(item.Level, out var levelCode))
                        return Result.Failure<Normalized>(QuestionSetDomainErrors.LevelInvalid);

                    level = levelCode;
                }

                items.Add(new QuestionSetItemInput(item.QuestionId, level));
            }

            groups.Add(new QuestionSetGroupInput(group.QuestionGroupId, weight, items));
        }

        return Result.Success(new Normalized(code, name, controlType, content.PassThreshold.Value, method, note, groups));
    }

    private Result Apply(QuestionSetContent content)
    {
        var normalized = Normalize(content);
        if (normalized.IsFailure)
            return Result.Failure(normalized.Error!);

        var n = normalized.Value;
        var named = SetCodeAndName(n.Code, n.Name);
        if (named.IsFailure)
            return named;

        ControlType = n.ControlType;
        PassThreshold = n.PassThreshold;
        ScoringMethod = n.Method;
        Note = n.Note;
        SetActive(content.IsActive);

        // Cấu trúc không đổi thì GIỮ dòng cũ (không đẻ thêm dòng xoá mềm); đổi thì xoá mềm cả cây cũ và dựng cây mới.
        var wanted = Signature(n.Code, n.ControlType, n.PassThreshold, n.Method, n.Groups);
        if (_groups.Count > 0 && LockedSignature() == wanted)
            return Result.Success();

        foreach (var group in _groups.Where(g => !g.IsDeleted))
        {
            group.IsDeleted = true;
            foreach (var item in group.Items)
                item.IsDeleted = true;
        }

        for (var i = 0; i < n.Groups.Count; i++)
            _groups.Add(QuestionSetGroup.Create(Id, i + 1, n.Groups[i]));

        return Result.Success();
    }
}

// Một nhóm trong bộ — bảng nong_nghiep.question_set_group. Trọng số (%) chỉ khi cách tính theo nhóm.
public sealed class QuestionSetGroup : BaseEntity, ITenantScoped
{
    private readonly List<QuestionSetItem> _items = [];

    public Guid TenantId { get; init; }

    public Guid QuestionSetId { get; private set; }

    public Guid QuestionGroupId { get; private set; }

    public int SortOrder { get; private set; }

    public int? Weight { get; private set; }

    public IReadOnlyCollection<QuestionSetItem> Items => _items;

    private QuestionSetGroup()
    {
        // EF Core cần ctor không tham số.
    }

    internal static QuestionSetGroup Create(Guid questionSetId, int sortOrder, QuestionSetGroupInput input)
    {
        var group = new QuestionSetGroup { QuestionSetId = questionSetId, QuestionGroupId = input.QuestionGroupId, SortOrder = sortOrder, Weight = input.Weight };
        for (var i = 0; i < input.Items.Count; i++)
            group._items.Add(QuestionSetItem.Create(group.Id, i + 1, input.Items[i]));

        return group;
    }
}

// Một câu trong nhóm của bộ — bảng nong_nghiep.question_set_item. `Level` mặc định Thứ yếu, giữ dù cách tính không dùng đến.
public sealed class QuestionSetItem : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid QuestionSetGroupId { get; private set; }

    public Guid QuestionId { get; private set; }

    public int SortOrder { get; private set; }

    public string Level { get; private set; } = QuestionLevels.Secondary;

    private QuestionSetItem()
    {
        // EF Core cần ctor không tham số.
    }

    internal static QuestionSetItem Create(Guid groupId, int sortOrder, QuestionSetItemInput input)
        => new() { QuestionSetGroupId = groupId, QuestionId = input.QuestionId, SortOrder = sortOrder, Level = input.Level ?? QuestionLevels.Secondary };
}

public static class QuestionSetDomainErrors
{
    public static readonly Error ContentInvalid = new(
        "NONGNGHIEP.QUESTION_SET.CONTENT_INVALID", "Nội dung bộ câu hỏi không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error ControlTypeInvalid = new(
        "NONGNGHIEP.QUESTION_SET.CONTROL_TYPE_INVALID", "Loại kiểm soát không hợp lệ.", ErrorType.BusinessRule);

    // BCH-TB-02.
    public static readonly Error ThresholdInvalid = new(
        "NONGNGHIEP.QUESTION_SET.THRESHOLD_INVALID", "Ngưỡng đạt phải là số nguyên từ 0 đến 100.", ErrorType.BusinessRule);

    public static readonly Error ScoringMethodInvalid = new(
        "NONGNGHIEP.QUESTION_SET.SCORING_METHOD_INVALID", "Cách thức tính điểm không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error WeightInvalid = new(
        "NONGNGHIEP.QUESTION_SET.WEIGHT_INVALID", "Trọng số phải là số nguyên từ 0 đến 100.", ErrorType.BusinessRule);

    public static readonly Error LevelInvalid = new(
        "NONGNGHIEP.QUESTION_SET.LEVEL_INVALID", "Mức độ của câu hỏi phải là Chính yếu hoặc Thứ yếu.", ErrorType.BusinessRule);

    public static readonly Error NoGroup = new(
        "NONGNGHIEP.QUESTION_SET.NO_GROUP", "Bộ câu hỏi cần ít nhất một nhóm.", ErrorType.BusinessRule);
}
