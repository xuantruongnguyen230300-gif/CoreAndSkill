using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Questions;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;

// Ba trạng thái của phiếu đánh giá (DG-BR-01): Chưa làm → Đang làm → Đã hoàn thành.
public static class AssessmentStatus
{
    public const string NotStarted = "NOT_STARTED";
    public const string InProgress = "IN_PROGRESS";
    public const string Completed = "COMPLETED";

    public const int MaxLength = 15;

    public static readonly IReadOnlyList<string> All = [NotStarted, InProgress, Completed];
}

// Một đáp án trong BẢN CHỤP câu hỏi (lưu jsonb ở dòng trả lời).
public sealed record OptionSnapshot(string Text, bool IsCorrect);

// Nguồn dựng bản chụp: một câu của bộ, theo ĐÚNG thứ tự nhóm → câu của bộ (query service trả).
public sealed record AssessmentQuestionSource(
    Guid GroupId,
    string GroupName,
    int? GroupWeight,
    Guid QuestionId,
    string QuestionCode,
    string QuestionContent,
    string QuestionType,
    bool HasCorrectAnswer,
    string? ScoringGuide,
    string? Level,
    IReadOnlyList<OptionSnapshot> Options);

// Cấu hình tính điểm CHÉP từ bộ lúc mở phiếu — bộ sửa sau đó (chỉ Tên, Ghi chú, Hoạt động) không đổi điểm của phiếu.
public sealed record AssessmentScoringSnapshot(string Method, int PassThreshold);

// Câu trả lời người đánh giá gửi lên cho MỘT câu. `SelectedOptions` là chỉ số đáp án (0 là đáp án đầu theo thứ tự của bộ).
public sealed record AssessmentAnswerInput(Guid QuestionId, bool NotApplicable, IReadOnlyList<int>? SelectedOptions, string? Text, int? Number);

// Phiếu đánh giá — bảng nong_nghiep.control_assessment kèm control_assessment_answer (spec/nong-nghiep/thuc-hien-danh-gia/business-rules.md §5; card docs/contracts/du-an/control-assessments.md). Mỗi nông hộ của kế hoạch đã chốt có MỘT phiếu.
// Có CHỦ THỂ NÔNG HỘ (IHouseholdOwned). Phiếu lưu BẢN CHỤP câu hỏi và đáp án ở dòng trả lời (DG-BR-05), nên sửa bộ/câu hỏi gốc sau đó không đổi phiếu. Phiếu hoàn thành thì khoá (DG-BR-03).
public sealed class ControlAssessment : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public const int NoteMaxLength = 1000;
    public const int TextAnswerMaxLength = 1000;

    private readonly List<ControlAssessmentAnswer> _answers = [];

    public Guid TenantId { get; init; }

    public Guid ControlPlanId { get; private set; }

    public Guid HouseholdId { get; private set; }

    public string Status { get; private set; } = AssessmentStatus.NotStarted;

    // Cấu hình tính điểm chụp lúc mở phiếu — null khi còn Chưa làm.
    public string? ScoringMethod { get; private set; }

    public int? PassThreshold { get; private set; }

    public decimal? ScorePercent { get; private set; }

    public bool? Passed { get; private set; }

    public string? Note { get; private set; }

    public DateTimeOffset? StartedAt { get; private set; }

    public DateTimeOffset? CompletedAt { get; private set; }

    // Id trần tới người dùng Core đã hoàn thành phiếu.
    public Guid? CompletedByUserId { get; private set; }

    // Concurrency token — cột hệ thống xmin của PostgreSQL. Chỉ EF ghi.
    public uint Version { get; private set; }

    public IReadOnlyCollection<ControlAssessmentAnswer> Answers => _answers;

    private ControlAssessment()
    {
        // EF Core cần ctor không tham số.
    }

    public static ControlAssessment Create(Guid controlPlanId, Guid householdId)
        => new() { ControlPlanId = controlPlanId, HouseholdId = householdId };

    // Mở phiếu: Chưa làm → Đang làm, dựng bản chụp câu hỏi (DG-AC-02.1). Đã Đang làm thì không làm gì; đã hoàn thành thì lỗi.
    public Result Start(DateTimeOffset now, AssessmentScoringSnapshot scoring, IReadOnlyList<AssessmentQuestionSource> sources)
    {
        if (Status == AssessmentStatus.InProgress)
            return Result.Success();

        if (Status != AssessmentStatus.NotStarted)
            return Result.Failure(ControlAssessmentDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        if (sources.Count == 0)
            return Result.Failure(ControlAssessmentDomainErrors.NoQuestion);

        Status = AssessmentStatus.InProgress;
        StartedAt = now;
        ScoringMethod = scoring.Method;
        PassThreshold = scoring.PassThreshold;

        for (var i = 0; i < sources.Count; i++)
            _answers.Add(ControlAssessmentAnswer.Create(Id, i + 1, sources[i]));

        return Result.Success();
    }

    // Lưu nháp (DG-AC-02.6): ghi đè câu trả lời của các câu có trong `inputs`; câu vắng giữ nguyên. Giá trị sai kiểu, sai miền là lỗi (nêu câu đầu tiên sai ở Params.QuestionId). Thất bại thì KHÔNG đổi gì.
    public Result SaveAnswers(IReadOnlyList<AssessmentAnswerInput> inputs, string? note)
    {
        if (Status != AssessmentStatus.InProgress)
            return Result.Failure(ControlAssessmentDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        var noteText = TextNormalizer.NormalizeOptional(note);
        if (noteText is not null && noteText.Length > NoteMaxLength)
            return Result.Failure(ControlAssessmentDomainErrors.NoteTooLong);

        var byQuestion = _answers.ToDictionary(a => a.QuestionId);
        foreach (var input in inputs)
        {
            if (!byQuestion.TryGetValue(input.QuestionId, out var row))
                return Result.Failure(ControlAssessmentDomainErrors.QuestionUnknown.WithParams(("QuestionId", input.QuestionId)));

            var check = row.Validate(input);
            if (check.IsFailure)
                return check;
        }

        foreach (var input in inputs)
            byQuestion[input.QuestionId].Apply(input);

        Note = noteText;
        return Result.Success();
    }

    // Câu CHƯA có trả lời (và không đánh dấu Không áp dụng) — mọi câu bắt buộc trả lời để hoàn thành (DG-AC-02.7).
    public IReadOnlyList<Guid> UnansweredQuestionIds()
        => [.. _answers.Where(a => !a.IsNotApplicable && !a.IsAnswered).OrderBy(a => a.SortOrder).Select(a => a.QuestionId)];

    // Hoàn thành: chấm từng câu, tính điểm %, đối chiếu ngưỡng (DG-AC-02.8…10, DG-BR-04). Người gọi đã kiểm UnansweredQuestionIds rỗng.
    public Result Complete(DateTimeOffset now, Guid? userId)
    {
        if (Status != AssessmentStatus.InProgress)
            return Result.Failure(ControlAssessmentDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        if (UnansweredQuestionIds().Count > 0)
            return Result.Failure(ControlAssessmentDomainErrors.Incomplete);

        foreach (var answer in _answers)
            answer.Grade();

        var scored = ScoredOf(_answers);

        var groupWeights = _answers
            .GroupBy(a => a.GroupId)
            .ToDictionary(g => g.Key, g => g.First().GroupWeight ?? 0);

        var config = new ScoringConfig(ScoringMethod ?? ScoringMethods.None, groupWeights);
        var score = QuestionScoring.Score(config, scored);

        ScorePercent = score;
        Passed = QuestionScoring.Passed(score, PassThreshold ?? 0);
        Status = AssessmentStatus.Completed;
        CompletedAt = now;
        CompletedByUserId = userId;
        return Result.Success();
    }

    // Các câu đã chấm (có `Credit`) — đầu vào của QuestionScoring, dùng chung cho lúc hoàn thành và lúc đọc điểm theo nhóm.
    public static IReadOnlyList<ScoredQuestion> ScoredOf(IEnumerable<ControlAssessmentAnswer> answers)
        => [.. answers.Where(a => a.Credit is not null).Select(a => new ScoredQuestion(a.GroupId, a.Level, a.Credit!.Value))];

    // Xoá mềm cùng kế hoạch bị xoá — không xảy ra ở bản đầu (kế hoạch đã chốt không xoá); giữ để kế hoạch gỡ phiếu nếu cần.
    public void Remove()
    {
        IsDeleted = true;
        foreach (var answer in _answers)
            answer.IsDeleted = true;
    }
}

// Một dòng trả lời — bảng nong_nghiep.control_assessment_answer: BẢN CHỤP câu hỏi lúc mở phiếu (nhóm, nội dung, loại, đáp án, mức độ) cộng câu trả lời. Không có cột nông hộ: luôn đọc qua phiếu cha.
public sealed class ControlAssessmentAnswer : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid ControlAssessmentId { get; private set; }

    public int SortOrder { get; private set; }

    public Guid GroupId { get; private set; }

    public string GroupName { get; private set; } = string.Empty;

    public int? GroupWeight { get; private set; }

    public Guid QuestionId { get; private set; }

    public string QuestionCode { get; private set; } = string.Empty;

    public string QuestionContent { get; private set; } = string.Empty;

    public string QuestionType { get; private set; } = string.Empty;

    public bool HasCorrectAnswer { get; private set; }

    public string? ScoringGuide { get; private set; }

    public string? Level { get; private set; }

    public List<OptionSnapshot> Options { get; private set; } = [];

    public bool IsNotApplicable { get; private set; }

    // Chỉ số các đáp án đã chọn (loại chọn).
    public List<int> SelectedOptions { get; private set; } = [];

    public string? AnswerText { get; private set; }

    public int? AnswerNumber { get; private set; }

    // Điểm của câu ∈ [0, 1]; null khi câu không chấm được hoặc Không áp dụng. Đặt lúc hoàn thành phiếu.
    public decimal? Credit { get; private set; }

    // Câu chọn có đáp án đúng: trả lời trùng tập đáp án đúng hay không; null ở loại khác.
    public bool? IsCorrect { get; private set; }

    private ControlAssessmentAnswer()
    {
        // EF Core cần ctor không tham số.
    }

    public bool IsScorable => QuestionTypes.IsScorable(QuestionType, HasCorrectAnswer);

    public bool IsAnswered
        => QuestionType switch
        {
            QuestionTypes.SingleChoice or QuestionTypes.MultiChoice => SelectedOptions.Count > 0,
            QuestionTypes.FreeText => !string.IsNullOrWhiteSpace(AnswerText),
            QuestionTypes.Scale => AnswerNumber is not null,
            _ => false,
        };

    internal static ControlAssessmentAnswer Create(Guid assessmentId, int sortOrder, AssessmentQuestionSource source)
        => new()
        {
            ControlAssessmentId = assessmentId,
            SortOrder = sortOrder,
            GroupId = source.GroupId,
            GroupName = source.GroupName,
            GroupWeight = source.GroupWeight,
            QuestionId = source.QuestionId,
            QuestionCode = source.QuestionCode,
            QuestionContent = source.QuestionContent,
            QuestionType = source.QuestionType,
            HasCorrectAnswer = source.HasCorrectAnswer,
            ScoringGuide = source.ScoringGuide,
            Level = source.Level,
            Options = [.. source.Options],
        };

    // Kiểm giá trị theo loại câu (DG-AC-02.2…5). Không áp dụng thì mọi giá trị khác bị bỏ qua. Vắng cả giá trị lẫn Không áp dụng là chưa trả lời — hợp lệ ở lưu nháp.
    internal Result Validate(AssessmentAnswerInput input)
    {
        if (input.NotApplicable)
            return Result.Success();

        var invalid = ControlAssessmentDomainErrors.AnswerInvalid.WithParams(("QuestionId", QuestionId));
        var selected = input.SelectedOptions ?? [];
        switch (QuestionType)
        {
            case QuestionTypes.SingleChoice:
                if (selected.Count > 1 || selected.Any(i => i < 0 || i >= Options.Count))
                    return Result.Failure(invalid);

                break;

            case QuestionTypes.MultiChoice:
                if (selected.Any(i => i < 0 || i >= Options.Count) || selected.Distinct().Count() != selected.Count)
                    return Result.Failure(invalid);

                break;

            case QuestionTypes.FreeText:
                if (TextNormalizer.NormalizeOptional(input.Text) is { Length: > ControlAssessment.TextAnswerMaxLength })
                    return Result.Failure(invalid);

                break;

            case QuestionTypes.Scale:
                if (input.Number is { } number && (number < QuestionTypes.ScaleMin || number > QuestionTypes.ScaleMax))
                    return Result.Failure(invalid);

                break;
        }

        return Result.Success();
    }

    // Ghi đè câu trả lời (đã qua Validate). Chỉ giữ giá trị đúng loại của câu.
    internal void Apply(AssessmentAnswerInput input)
    {
        IsNotApplicable = input.NotApplicable;
        SelectedOptions = [];
        AnswerText = null;
        AnswerNumber = null;
        Credit = null;
        IsCorrect = null;

        if (input.NotApplicable)
            return;

        switch (QuestionType)
        {
            case QuestionTypes.SingleChoice or QuestionTypes.MultiChoice:
                SelectedOptions = [.. (input.SelectedOptions ?? []).Order()];
                break;
            case QuestionTypes.FreeText:
                AnswerText = TextNormalizer.NormalizeOptional(input.Text);
                break;
            case QuestionTypes.Scale:
                AnswerNumber = input.Number;
                break;
        }
    }

    // Chấm điểm câu (lúc hoàn thành): loại chọn có đáp án đúng — đúng khi tập chọn BẰNG tập đáp án đúng (P6-Q02 b) → 1 hay 0; thang điểm → giá trị / 10; còn lại và Không áp dụng → null (không vào tử, mẫu).
    internal void Grade()
    {
        Credit = null;
        IsCorrect = null;
        if (IsNotApplicable)
            return;

        if (QuestionTypes.IsChoice(QuestionType) && HasCorrectAnswer)
        {
            var correct = Options.Select((option, index) => (option, index)).Where(pair => pair.option.IsCorrect).Select(pair => pair.index).Order();
            IsCorrect = SelectedOptions.Order().SequenceEqual(correct);
            Credit = IsCorrect == true ? 1m : 0m;
        }
        else if (QuestionType == QuestionTypes.Scale && AnswerNumber is { } number)
        {
            Credit = (decimal)number / QuestionTypes.ScaleMax;
        }
    }
}

public static class ControlAssessmentDomainErrors
{
    // messageParams.Status.
    public static readonly Error InvalidStatus = new(
        "NONGNGHIEP.CONTROL_ASSESSMENT.INVALID_STATUS", "Phiếu đánh giá đang ở trạng thái {Status} nên không thực hiện được thao tác này.", ErrorType.BusinessRule);

    public static readonly Error NoQuestion = new(
        "NONGNGHIEP.CONTROL_ASSESSMENT.NO_QUESTION", "Bộ câu hỏi của kế hoạch không có câu hỏi nào để đánh giá.", ErrorType.BusinessRule);

    public static readonly Error NoteTooLong = new(
        "NONGNGHIEP.CONTROL_ASSESSMENT.NOTE_TOO_LONG", "Ghi chú tối đa 1.000 ký tự.", ErrorType.BusinessRule);

    // messageParams.QuestionId.
    public static readonly Error QuestionUnknown = new(
        "NONGNGHIEP.CONTROL_ASSESSMENT.QUESTION_UNKNOWN", "Câu hỏi {QuestionId} không thuộc phiếu đánh giá này.", ErrorType.BusinessRule);

    // messageParams.QuestionId.
    public static readonly Error AnswerInvalid = new(
        "NONGNGHIEP.CONTROL_ASSESSMENT.ANSWER_INVALID", "Câu trả lời của câu hỏi {QuestionId} không hợp lệ.", ErrorType.BusinessRule);

    // DG-TB-01.
    public static readonly Error Incomplete = new(
        "NONGNGHIEP.CONTROL_ASSESSMENT.INCOMPLETE", "Còn câu hỏi chưa trả lời.", ErrorType.BusinessRule);
}
