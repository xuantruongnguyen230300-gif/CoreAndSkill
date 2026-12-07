using System.Globalization;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Questions;

// Bốn loại câu hỏi cố định (CQ-BR-01). Mã ASCII trên dây và trong database; máy chủ nhận cả nhãn tiếng Việt qua bí danh đã gập dấu.
public static class QuestionTypes
{
    public const string SingleChoice = "SINGLE_CHOICE";
    public const string MultiChoice = "MULTI_CHOICE";
    public const string FreeText = "FREE_TEXT";
    public const string Scale = "SCALE";

    public const int MaxLength = 20;

    // Thang điểm số nguyên 1–10 (Nguồn: "Loại câu hỏi Thang điểm sẽ được tính theo thang điểm từ 1 đến 10"; CQ-BR-04) — lệch giả định cũ 1–5 của P6-Q02.
    public const int ScaleMin = 1;
    public const int ScaleMax = 10;

    public static readonly FixedChoices Choices = new(
        (SingleChoice, "chon 1 dap an"), (MultiChoice, "chon nhieu dap an"), (FreeText, "van ban tu do"), (Scale, "thang diem"));

    public static bool IsChoice(string type) => type is SingleChoice or MultiChoice;

    // Câu vào điểm (BCH-BR-04): loại chọn có bật đáp án đúng, hoặc thang điểm. Văn bản tự do, câu chọn không bật đáp án đúng không chấm.
    public static bool IsScorable(string type, bool hasCorrectAnswer) => type == Scale || (IsChoice(type) && hasCorrectAnswer);
}

public sealed record QuestionOptionInput(string? Text, bool IsCorrect);

// Toàn bộ nội dung nhập của một câu hỏi. `Options` chỉ có nghĩa với hai loại chọn; loại khác thì bị bỏ.
public sealed record QuestionContent(
    string? Code,
    string? Content,
    string? Type,
    bool HasCorrectAnswer,
    string? ScoringGuide,
    IReadOnlyList<QuestionOptionInput>? Options,
    bool IsActive = true);

// Câu hỏi của ngân hàng câu hỏi — bảng nong_nghiep.question kèm question_option (spec/nong-nghiep/cau-hoi/business-rules.md §5; card docs/contracts/du-an/questions.md). Không dùng khuôn CatalogEntity vì nội dung dài tới 1.000 ký tự
// (cột `name` của khuôn chỉ 200) và không có tên riêng. Mã duy nhất trong đơn vị không phân biệt hoa thường (CH-BR-05); đáp án là dòng con của aggregate, gỡ là xoá mềm.
// Việc cần đọc nơi khác — câu đã nằm trong bộ nào, bộ đã gắn kế hoạch đã chốt chưa (khoá nội dung, CQ-BR-05) — là của handler.
public sealed class Question : BaseEntity, ITenantScoped
{
    public const int CodeMaxLength = 50;
    public const int ContentMaxLength = 1000;
    public const int ScoringGuideMaxLength = 1000;
    public const int OptionTextMaxLength = 500;
    public const int OptionsMin = 2;
    public const int OptionsMax = 10;

    private readonly List<QuestionOption> _options = [];

    public Guid TenantId { get; init; }

    public string Code { get; private set; } = string.Empty;

    // Chữ hoa bất biến của Code — chỉ để index duy nhất không phân biệt hoa thường.
    public string CodeKey { get; private set; } = string.Empty;

    public string Content { get; private set; } = string.Empty;

    public string Type { get; private set; } = QuestionTypes.FreeText;

    public bool HasCorrectAnswer { get; private set; }

    public string? ScoringGuide { get; private set; }

    public bool IsActive { get; private set; } = true;

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    // Chỉ các dòng CHƯA xoá có nghĩa (bộ lọc xoá mềm áp cho dòng con); thứ tự bằng SortOrder.
    public IReadOnlyCollection<QuestionOption> Options => _options;

    private Question()
    {
        // EF Core cần ctor không tham số.
    }

    // Câu chấm được điểm: loại chọn CÓ đáp án đúng, hay thang điểm. Văn bản tự do và câu chọn không bật đáp án đúng chỉ lưu câu trả lời (P6-Q02 c, d).
    public bool IsScorable => QuestionTypes.IsScorable(Type, HasCorrectAnswer);

    public static Result<Question> Create(QuestionContent content)
    {
        var question = new Question();
        var applied = question.Apply(content);
        return applied.IsFailure ? Result.Failure<Question>(applied.Error!) : Result.Success(question);
    }

    // Sửa MỌI ô và THAY danh sách đáp án. Thất bại thì KHÔNG đổi gì.
    public Result Update(QuestionContent content) => Apply(content);

    // Câu đã dùng trong bộ khoá: chỉ Hoạt động và Hướng dẫn chấm (CQ-AC-04.2).
    public Result UpdateLocked(string? scoringGuide, bool isActive)
    {
        var guide = TextNormalizer.NormalizeOptional(scoringGuide);
        if (guide is not null && guide.Length > ScoringGuideMaxLength)
            return Result.Failure(QuestionDomainErrors.ContentInvalid);

        ScoringGuide = guide;
        IsActive = isActive;
        return Result.Success();
    }

    // Xoá mềm kéo theo đáp án. Việc chặn "đang nằm trong bộ" là của handler.
    public void Remove()
    {
        IsDeleted = true;
        foreach (var option in _options)
            option.IsDeleted = true;
    }

    // Chữ ký nội dung KHOÁ được (mã, nội dung, loại, đáp án) — so bản đang lưu với bản người dùng gửi để biết có đổi ô bị khoá không (CQ-AC-04.2). Hai phía dựng từ MỘT chỗ chuẩn hoá (NormalizedOf) nên không lệch nhau.
    public string LockedSignature()
        => SignatureOf(Code, Content, Type, HasCorrectAnswer, _options.Where(o => !o.IsDeleted).OrderBy(o => o.SortOrder).Select(o => (o.Text, o.IsCorrect)));

    public static Result<string> SignatureOfContent(QuestionContent content)
    {
        var normalized = NormalizedOf(content);
        if (normalized.IsFailure)
            return Result.Failure<string>(normalized.Error!);

        var n = normalized.Value;
        return Result.Success(SignatureOf(n.Code, n.Content, n.Type, n.HasCorrect, n.Options.Select(o => (o.Text ?? string.Empty, o.IsCorrect))));
    }

    private static string SignatureOf(string code, string content, string type, bool hasCorrect, IEnumerable<(string Text, bool IsCorrect)> options)
        => string.Join(
            "\u001f",
            [code, content, type, hasCorrect ? "1" : "0", .. options.Select(o => string.Create(CultureInfo.InvariantCulture, $"{o.Text}\u001e{(o.IsCorrect ? 1 : 0)}"))]);

    private sealed record Normalized(string Code, string Content, string Type, bool HasCorrect, string? Guide, IReadOnlyList<QuestionOptionInput> Options);

    private static Result<Normalized> NormalizedOf(QuestionContent content)
    {
        var code = TextNormalizer.TrimCode(content.Code);
        if (code.Length == 0)
            return Result.Failure<Normalized>(CatalogDomainErrors.CodeRequired);

        var text = TextNormalizer.CollapseWhitespace(content.Content);
        if (text.Length == 0)
            return Result.Failure<Normalized>(QuestionDomainErrors.ContentRequired);

        if (code.Length > CodeMaxLength || text.Length > ContentMaxLength)
            return Result.Failure<Normalized>(QuestionDomainErrors.ContentInvalid);

        if (!QuestionTypes.Choices.TryNormalize(content.Type, out var type))
            return Result.Failure<Normalized>(QuestionDomainErrors.TypeInvalid);

        var guide = TextNormalizer.NormalizeOptional(content.ScoringGuide);
        if (guide is not null && guide.Length > ScoringGuideMaxLength)
            return Result.Failure<Normalized>(QuestionDomainErrors.ContentInvalid);

        if (!QuestionTypes.IsChoice(type))
            return Result.Success(new Normalized(code, text, type, false, guide, []));

        // Loại chọn: ≥ 2 và ≤ 10 đáp án, mỗi đáp án có chữ, không trùng chữ (CQ-BR-02).
        var options = (content.Options ?? [])
            .Select(o => new QuestionOptionInput(TextNormalizer.CollapseWhitespace(o.Text), o.IsCorrect))
            .ToList();

        if (options.Any(o => o.Text!.Length == 0))
            return Result.Failure<Normalized>(QuestionDomainErrors.OptionTextRequired);

        if (options.Any(o => o.Text!.Length > OptionTextMaxLength))
            return Result.Failure<Normalized>(QuestionDomainErrors.ContentInvalid);

        if (options.Count < OptionsMin)
            return Result.Failure<Normalized>(QuestionDomainErrors.OptionsMin);

        if (options.Count > OptionsMax)
            return Result.Failure<Normalized>(QuestionDomainErrors.OptionsMax);

        if (options.Select(o => TextFolding.Fold(o.Text)).Distinct(StringComparer.Ordinal).Count() != options.Count)
            return Result.Failure<Normalized>(QuestionDomainErrors.OptionDuplicate);

        // Công tắc đáp án đúng (CQ-BR-03): bật → Chọn 1 đúng một, Chọn nhiều ≥ 1; tắt → không đáp án nào được đánh dấu đúng.
        if (!content.HasCorrectAnswer)
            return Result.Success(new Normalized(code, text, type, false, guide, [.. options.Select(o => o with { IsCorrect = false })]));

        var correct = options.Count(o => o.IsCorrect);
        if (type == QuestionTypes.SingleChoice ? correct != 1 : correct < 1)
            return Result.Failure<Normalized>(QuestionDomainErrors.CorrectCount);

        return Result.Success(new Normalized(code, text, type, true, guide, options));
    }

    private Result Apply(QuestionContent content)
    {
        var normalized = NormalizedOf(content);
        if (normalized.IsFailure)
            return Result.Failure(normalized.Error!);

        var n = normalized.Value;
        Code = n.Code;
        CodeKey = ToCodeKey(n.Code);
        Content = n.Content;
        Type = n.Type;
        HasCorrectAnswer = n.HasCorrect;
        ScoringGuide = n.Guide;
        IsActive = content.IsActive;

        ChildRows.Replace(
            _options,
            n.Options,
            (order, input) => QuestionOption.Create(Id, order, input),
            (row, order, input) => row.Set(order, input));
        return Result.Success();
    }

    public static string ToCodeKey(string trimmedCode) => trimmedCode.ToUpperInvariant();
}

// Một đáp án của câu hỏi chọn — bảng nong_nghiep.question_option. Thuộc aggregate Question; gỡ là xoá mềm.
public sealed class QuestionOption : BaseEntity, ITenantScoped, ISortedRow
{
    public Guid TenantId { get; init; }

    public Guid QuestionId { get; private set; }

    public int SortOrder { get; private set; }

    public string Text { get; private set; } = string.Empty;

    public bool IsCorrect { get; private set; }

    private QuestionOption()
    {
        // EF Core cần ctor không tham số.
    }

    internal static QuestionOption Create(Guid questionId, int sortOrder, QuestionOptionInput input)
    {
        var row = new QuestionOption { QuestionId = questionId };
        row.Set(sortOrder, input);
        return row;
    }

    internal void Set(int sortOrder, QuestionOptionInput input)
    {
        SortOrder = sortOrder;
        Text = input.Text ?? string.Empty;
        IsCorrect = input.IsCorrect;
        IsDeleted = false;
    }
}

public static class QuestionDomainErrors
{
    public static readonly Error ContentRequired = new(
        "NONGNGHIEP.QUESTION.CONTENT_REQUIRED", "Nội dung câu hỏi không được để trống.", ErrorType.BusinessRule);

    public static readonly Error ContentInvalid = new(
        "NONGNGHIEP.QUESTION.CONTENT_INVALID", "Nội dung câu hỏi không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error TypeInvalid = new(
        "NONGNGHIEP.QUESTION.TYPE_INVALID", "Loại câu hỏi không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error OptionTextRequired = new(
        "NONGNGHIEP.QUESTION.OPTION_TEXT_REQUIRED", "Đáp án không được để trống.", ErrorType.BusinessRule);

    // CQ-TB-01.
    public static readonly Error OptionsMin = new(
        "NONGNGHIEP.QUESTION.OPTIONS_MIN", "Câu hỏi chọn đáp án cần ít nhất 2 đáp án.", ErrorType.BusinessRule);

    public static readonly Error OptionsMax = new(
        "NONGNGHIEP.QUESTION.OPTIONS_MAX", "Câu hỏi chọn đáp án có tối đa 10 đáp án.", ErrorType.BusinessRule);

    public static readonly Error OptionDuplicate = new(
        "NONGNGHIEP.QUESTION.OPTION_DUPLICATE", "Các đáp án không được trùng nhau.", ErrorType.BusinessRule);

    public static readonly Error CorrectCount = new(
        "NONGNGHIEP.QUESTION.CORRECT_COUNT", "Số đáp án đúng không hợp lệ: câu chọn 1 đáp án cần đúng một đáp án đúng, câu chọn nhiều đáp án cần ít nhất một.", ErrorType.BusinessRule);
}
