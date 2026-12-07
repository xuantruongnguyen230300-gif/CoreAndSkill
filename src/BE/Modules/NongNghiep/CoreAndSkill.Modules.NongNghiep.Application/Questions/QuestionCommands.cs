using System.Globalization;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Questions;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Questions;

// Một đáp án trong thân request. `Text` có thể null trên dây (validator/entity bắt).
public sealed record QuestionOptionRow(string? Text, bool IsCorrect);

// POST /api/v1/nong-nghiep/questions — docs/contracts/du-an/questions.md §3.
public sealed record CreateQuestionCommand(
    string Code,
    string Content,
    string Type,
    bool HasCorrectAnswer,
    string? ScoringGuide,
    IReadOnlyList<QuestionOptionRow>? Options,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/questions/{id} — §4. THAY toàn bộ đáp án bằng `Options`. Version là token đồng thời.
public sealed record UpdateQuestionCommand(
    Guid Id,
    string Code,
    string Content,
    string Type,
    bool HasCorrectAnswer,
    string? ScoringGuide,
    IReadOnlyList<QuestionOptionRow>? Options,
    bool IsActive,
    string? Version) : ICommand;

// DELETE /api/v1/nong-nghiep/questions/{id} — §5.
public sealed record DeleteQuestionCommand(Guid Id) : ICommand;

// Lệnh tạo dành riêng cho NHẬP TỆP (CQ-US-05, ADR-0158): cột tệp = tham số hàm dựng, nên các đáp án phải là mười ô phẳng và đáp án đúng là một ô chữ ("1;3"). Không dùng ở controller.
// Bản nhập vào luôn Hoạt động (IsActive không là cột). Loại là ô chữ, nhận mã lẫn nhãn tiếng Việt.
public sealed record ImportQuestionCommand(
    string Code,
    string Content,
    string Type,
    string? ScoringGuide = null,
    string? Option1 = null,
    string? Option2 = null,
    string? Option3 = null,
    string? Option4 = null,
    string? Option5 = null,
    string? Option6 = null,
    string? Option7 = null,
    string? Option8 = null,
    string? Option9 = null,
    string? Option10 = null,
    string? CorrectAnswers = null) : ICommand<CreatedIdDto>;

internal static class QuestionRowRules
{
    // Ô chữ chung của lệnh Thêm và Sửa: mã, nội dung bắt buộc và đúng độ dài; loại trong bốn mã; hướng dẫn chấm; đáp án có chữ, không quá dài (số đáp án, trùng, đúng sai số là việc của entity — CQ-TB-01).
    public static void Add<T>(
        AbstractValidator<T> validator,
        Func<T, string> code,
        Func<T, string> content,
        Func<T, string> type,
        Func<T, string?> guide,
        Func<T, IReadOnlyList<QuestionOptionRow>?> options)
    {
        validator.RuleFor(x => code(x))
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(Question.CodeMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("Code");

        validator.RuleFor(x => content(x))
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(Question.ContentMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("Content");

        validator.RuleFor(x => type(x))
            .Cascade(CascadeMode.Stop)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .Must(value => QuestionTypes.Choices.Contains(value)).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("Type");

        validator.RuleFor(x => guide(x))
            .MaximumLength(Question.ScoringGuideMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("ScoringGuide");

        // Mỗi đáp án một chuỗi có chữ, không quá dài — khoá `Options[i].Text`.
        validator.RuleForEach(x => options(x) ?? Array.Empty<QuestionOptionRow>()).ChildRules(option =>
        {
            option.RuleFor(o => o.Text)
                .Must(text => !string.IsNullOrWhiteSpace(text)).WithErrorCode(CommonErrors.Required.Code)
                .MaximumLength(Question.OptionTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        }).OverridePropertyName("Options");
    }
}

internal sealed class CreateQuestionCommandValidator : AbstractValidator<CreateQuestionCommand>
{
    public CreateQuestionCommandValidator() => QuestionRowRules.Add(this, x => x.Code, x => x.Content, x => x.Type, x => x.ScoringGuide, x => x.Options);
}

internal sealed class UpdateQuestionCommandValidator : AbstractValidator<UpdateQuestionCommand>
{
    public UpdateQuestionCommandValidator() => QuestionRowRules.Add(this, x => x.Code, x => x.Content, x => x.Type, x => x.ScoringGuide, x => x.Options);
}

internal sealed class ImportQuestionCommandValidator : AbstractValidator<ImportQuestionCommand>
{
    public ImportQuestionCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Content)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(Question.ContentMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.Type)
            .Cascade(CascadeMode.Stop)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .Must(value => QuestionTypes.Choices.Contains(value)).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.ScoringGuide).MaximumLength(Question.ScoringGuideMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

// Dựng câu và thêm vào kho: dùng chung cho Thêm và Nhập tệp để hai đường không lệch nhau.
internal static class QuestionCreation
{
    public static async Task<Result<CreatedIdDto>> CreateAsync(IQuestionRepository questions, IAuditTrail audit, QuestionContent content, CancellationToken ct)
    {
        var created = Question.Create(content);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(QuestionRules.AtField(created.Error!));

        var question = created.Value;

        // CH-BR-05: mã duy nhất trong đơn vị trên các bản chưa xoá, không phân biệt hoa thường.
        if (await questions.CodeTakenAsync(question.Code, null, ct))
            return Result.Failure<CreatedIdDto>(CatalogFailures.CodeTaken("Code", question.Code));

        await questions.AddAsync(question, ct);
        audit.Record(CatalogAudit.Of(QuestionRules.AuditSlug, CatalogAudit.Create, question.Id, question.Code, new { code = question.Code, type = question.Type }));
        return Result.Success(new CreatedIdDto(question.Id));
    }
}

internal sealed class CreateQuestionCommandHandler(IQuestionRepository questions, IAuditTrail audit)
    : IRequestHandler<CreateQuestionCommand, Result<CreatedIdDto>>
{
    public Task<Result<CreatedIdDto>> Handle(CreateQuestionCommand command, CancellationToken ct)
        => QuestionCreation.CreateAsync(
            questions,
            audit,
            QuestionMapping.ToContent(command.Code, command.Content, command.Type, command.HasCorrectAnswer, command.ScoringGuide, command.Options, command.IsActive),
            ct);
}

internal sealed class ImportQuestionCommandHandler(IQuestionRepository questions, IAuditTrail audit)
    : IRequestHandler<ImportQuestionCommand, Result<CreatedIdDto>>
{
    public Task<Result<CreatedIdDto>> Handle(ImportQuestionCommand command, CancellationToken ct)
    {
        // Mười ô đáp án: ô trống bị bỏ, nhưng số thứ tự ở cột Đáp án đúng là số CỦA Ô (Đáp án N) — nên giữ ánh xạ ô → vị trí sau khi bỏ ô trống.
        string?[] cells = [command.Option1, command.Option2, command.Option3, command.Option4, command.Option5, command.Option6, command.Option7, command.Option8, command.Option9, command.Option10];

        var positionOfCell = new Dictionary<int, int>();
        var texts = new List<string>();
        for (var i = 0; i < cells.Length; i++)
        {
            var text = cells[i]?.Trim();
            if (string.IsNullOrEmpty(text))
                continue;

            positionOfCell[i + 1] = texts.Count;
            texts.Add(text);
        }

        var isChoice = QuestionTypes.Choices.TryNormalize(command.Type, out var type) && QuestionTypes.IsChoice(type);

        var correctCells = new List<int>();
        foreach (var part in (command.CorrectAnswers ?? string.Empty).Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
        {
            if (!int.TryParse(part, NumberStyles.None, CultureInfo.InvariantCulture, out var cell) || !positionOfCell.ContainsKey(cell))
                return Task.FromResult(Result.Failure<CreatedIdDto>(CatalogFailures.At("CorrectAnswers", QuestionErrors.ImportCorrectInvalid)));

            correctCells.Add(cell);
        }

        var correctPositions = correctCells.Select(cell => positionOfCell[cell]).ToHashSet();
        var options = texts.Select((text, index) => new QuestionOptionRow(text, correctPositions.Contains(index))).ToList();

        // Có đáp án đúng ở tệp thì bật công tắc đáp án đúng (CQ-AC-05.2); loại không phải chọn thì đáp án bị bỏ.
        var content = QuestionMapping.ToContent(command.Code, command.Content, command.Type, isChoice && correctPositions.Count > 0, command.ScoringGuide, options, true);
        return QuestionCreation.CreateAsync(questions, audit, content, ct);
    }
}

internal sealed class UpdateQuestionCommandHandler(IQuestionRepository questions, IAuditTrail audit)
    : IRequestHandler<UpdateQuestionCommand, Result>
{
    public async Task<Result> Handle(UpdateQuestionCommand command, CancellationToken ct)
    {
        var question = await questions.FindByIdAsync(command.Id, ct);
        if (question is null)
            return Result.Failure(QuestionErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        questions.SetExpectedVersion(question, version);

        var content = QuestionMapping.ToContent(
            command.Code, command.Content, command.Type, command.HasCorrectAnswer, command.ScoringGuide, command.Options, command.IsActive);

        // CQ-AC-04.2, CQ-BR-05: câu nằm trong bộ đã gắn kế hoạch đã chốt — chỉ Hoạt động và Hướng dẫn chấm. Ô khác đổi giá trị là LOCKED.
        if (await questions.IsLockedAsync(question.Id, ct))
        {
            var requested = Question.SignatureOfContent(content);
            if (requested.IsFailure)
                return Result.Failure(QuestionRules.AtField(requested.Error!));

            if (requested.Value != question.LockedSignature())
                return Result.Failure(QuestionErrors.Locked);

            var lockedUpdate = question.UpdateLocked(command.ScoringGuide, command.IsActive);
            if (lockedUpdate.IsFailure)
                return Result.Failure(QuestionRules.AtField(lockedUpdate.Error!));
        }
        else
        {
            var updated = question.Update(content);
            if (updated.IsFailure)
                return Result.Failure(QuestionRules.AtField(updated.Error!));

            if (await questions.CodeTakenAsync(question.Code, question.Id, ct))
                return Result.Failure(CatalogFailures.CodeTaken("Code", question.Code));
        }

        audit.Record(CatalogAudit.Of(
            QuestionRules.AuditSlug, CatalogAudit.Update, question.Id, question.Code, new { code = question.Code, type = question.Type, isActive = question.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteQuestionCommandHandler(IQuestionRepository questions, IAuditTrail audit)
    : IRequestHandler<DeleteQuestionCommand, Result>
{
    public async Task<Result> Handle(DeleteQuestionCommand command, CancellationToken ct)
    {
        var question = await questions.FindByIdAsync(command.Id, ct);
        if (question is null)
            return Result.Failure(QuestionErrors.NotFound);

        // CH-BR-07, CQ-BR-05: câu đang nằm trong bộ câu hỏi chưa xoá thì không xoá được; cách thay thế là Ngừng hoạt động.
        var usage = await questions.GetUsageAsync(question.Id, ct);
        if (usage.IsInUse)
        {
            return Result.Failure(QuestionErrors.InUse.WithParams(
                ("Code", question.Code),
                ("SetCount", usage.SetCount),
                ("SetNames", string.Join(", ", usage.SetNames))));
        }

        question.Remove();
        audit.Record(CatalogAudit.Of(QuestionRules.AuditSlug, CatalogAudit.Delete, question.Id, question.Code, new { code = question.Code }));
        return Result.Success();
    }
}
