using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Questions;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Questions;

// GET /api/v1/nong-nghiep/questions — docs/contracts/du-an/questions.md §1. Lọc `type` (bốn mã, nhận cả nhãn) và `isActive`.
public sealed record GetQuestionsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Type = null,
    bool? IsActive = null) : IQuery<PagedList<QuestionDto>>;

// GET /api/v1/nong-nghiep/questions/{id} — §2.
public sealed record GetQuestionByIdQuery(Guid Id) : IQuery<QuestionDto>;

// POST /api/v1/nong-nghiep/questions/preview — §8. Dựng câu như người đánh giá sẽ thấy, qua CÙNG bộ kiểm với Thêm/Sửa; KHÔNG lưu gì. Query (không ghi) dù đi bằng POST vì có thân.
public sealed record PreviewQuestionQuery(
    string? Code,
    string? Content,
    string? Type,
    bool HasCorrectAnswer,
    string? ScoringGuide,
    IReadOnlyList<QuestionOptionRow>? Options) : IQuery<QuestionDto>;

internal sealed class GetQuestionsListQueryValidator : AbstractValidator<GetQuestionsListQuery>
{
    public GetQuestionsListQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SortBy).Must(sortBy => sortBy is null || QuestionRules.SortByAllowlist.Contains(sortBy)).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(QuestionRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.Type).Must(type => type is null || QuestionTypes.Choices.Contains(type)).WithErrorCode(CommonErrors.Format.Code);
    }
}

internal sealed class PreviewQuestionQueryValidator : AbstractValidator<PreviewQuestionQuery>
{
    public PreviewQuestionQueryValidator()
    {
        RuleFor(x => x.Content).MaximumLength(Question.ContentMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.ScoringGuide).MaximumLength(Question.ScoringGuideMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal static class QuestionCriteria
{
    public static QuestionSearchCriteria From(GetQuestionsListQuery query)
        => new(
            query.Page,
            query.PageSize,
            query.SortBy ?? QuestionRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText,
            Normalize(query.Type),
            query.IsActive);

    public static QuestionSearchCriteria From(ExportQuestionsCommand command)
        => new(1, 1, command.SortBy ?? QuestionRules.DefaultSortBy, command.SortDescending, command.SearchText, Normalize(command.Type), command.IsActive);

    private static string? Normalize(string? type)
        => QuestionTypes.Choices.TryNormalize(type, out var code) ? code : null;
}

internal sealed class GetQuestionsListQueryHandler(IQuestionQueryService questions)
    : IRequestHandler<GetQuestionsListQuery, Result<PagedList<QuestionDto>>>
{
    public async Task<Result<PagedList<QuestionDto>>> Handle(GetQuestionsListQuery query, CancellationToken ct)
        => Result.Success(await questions.SearchAsync(QuestionCriteria.From(query), ct));
}

internal sealed class GetQuestionByIdQueryHandler(IQuestionQueryService questions)
    : IRequestHandler<GetQuestionByIdQuery, Result<QuestionDto>>
{
    public async Task<Result<QuestionDto>> Handle(GetQuestionByIdQuery query, CancellationToken ct)
    {
        var question = await questions.FindByIdAsync(query.Id, ct);
        return question is null ? Result.Failure<QuestionDto>(QuestionErrors.NotFound) : Result.Success(question);
    }
}

internal sealed class PreviewQuestionQueryHandler : IRequestHandler<PreviewQuestionQuery, Result<QuestionDto>>
{
    public Task<Result<QuestionDto>> Handle(PreviewQuestionQuery query, CancellationToken ct)
    {
        // Mã chưa nhập vẫn xem trước được (CQ-AC-02.9): dùng mã giữ chỗ chỉ để qua bộ kiểm của entity, không trả ra.
        var content = QuestionMapping.ToContent(
            string.IsNullOrWhiteSpace(query.Code) ? "-" : query.Code, query.Content, query.Type, query.HasCorrectAnswer, query.ScoringGuide, query.Options, true);

        var created = Question.Create(content);
        if (created.IsFailure)
            return Task.FromResult(Result.Failure<QuestionDto>(QuestionRules.AtField(created.Error!)));

        var dto = QuestionMapping.ToPreviewDto(created.Value);
        return Task.FromResult(Result.Success(string.IsNullOrWhiteSpace(query.Code) ? dto with { Code = string.Empty } : dto));
    }
}

// GET /api/v1/nong-nghiep/questions/export — §6. Là ICommand (không phải IQuery) có chủ đích: xuất GHI một dòng nhật ký nên phải nằm trong giao dịch của TransactionBehavior (ADR-0066).
public sealed record ExportQuestionsCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Type = null,
    bool? IsActive = null,
    IReadOnlyList<string>? Columns = null) : ICommand<ExportFile>;

// Bảng cột xuất của câu hỏi — CÙNG cột như tệp mẫu nhập (CQ-AC-05.7): Mã, Nội dung, Loại, Hướng dẫn chấm, Đáp án 1…10, Đáp án đúng; thêm Trạng thái. Tệp bằng TIẾNG VIỆT; khoá cột `columns` là khoá kỹ thuật ổn định.
internal static class QuestionExport
{
    private const int OptionColumns = Question.OptionsMax;

    public static readonly ExportDefinition<QuestionDto> Definition = new(
        "cau-hoi",
        "nong-nghiep.question.export",
        "nong-nghiep.question",
        [
            new ExportColumn<QuestionDto>("code", "Mã câu hỏi", q => q.Code),
            new ExportColumn<QuestionDto>("content", "Nội dung câu hỏi", q => q.Content),
            new ExportColumn<QuestionDto>("type", "Loại câu hỏi", q => ControlExportText.QuestionType(q.Type)),
            new ExportColumn<QuestionDto>("scoringGuide", "Hướng dẫn chấm điểm", q => q.ScoringGuide),
            .. Enumerable.Range(1, OptionColumns).Select(OptionColumn),
            new ExportColumn<QuestionDto>("correctAnswers", "Đáp án đúng", q => CorrectAnswers(q)),
            new ExportColumn<QuestionDto>("isActive", "Trạng thái", q => ViExportText.Status(q.IsActive)),
        ]);

    private static ExportColumn<QuestionDto> OptionColumn(int number)
        => new ExportColumn<QuestionDto>($"option{number}", $"Đáp án {number}", q => q.Options.Count >= number ? q.Options.ElementAt(number - 1).Text : null);

    // Số thứ tự (1-based) của các đáp án đúng, nối bằng dấu chấm phẩy — đúng khuôn của cột nhập.
    private static string? CorrectAnswers(QuestionDto question)
    {
        var numbers = question.Options.Select((option, index) => (option, index)).Where(pair => pair.option.IsCorrect).Select(pair => (pair.index + 1).ToString(System.Globalization.CultureInfo.InvariantCulture)).ToList();
        return numbers.Count == 0 ? null : string.Join(';', numbers);
    }
}

internal sealed class ExportQuestionsCommandValidator : AbstractValidator<ExportQuestionsCommand>
{
    public ExportQuestionsCommandValidator()
    {
        RuleFor(x => x.Format).ExportFormat();
        RuleFor(x => x.SortBy).Must(sortBy => sortBy is null || QuestionRules.SortByAllowlist.Contains(sortBy)).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(QuestionRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.Type).Must(type => type is null || QuestionTypes.Choices.Contains(type)).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.Columns).ExportColumns(QuestionExport.Definition.ColumnKeys);
    }
}

internal sealed class ExportQuestionsCommandHandler(IQuestionQueryService questions, ExportExecutor executor)
    : IRequestHandler<ExportQuestionsCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportQuestionsCommand command, CancellationToken ct)
    {
        var criteria = QuestionCriteria.From(command);

        return await executor.ExecuteAsync(
            QuestionExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            [
                new("sortBy", criteria.SortBy),
                new("sortDescending", criteria.SortDescending),
                new("searchText", criteria.SearchText),
                new("type", criteria.Type),
                new("isActive", criteria.IsActive),
            ],
            token => questions.CountAsync(criteria, token),
            (maxRows, token) => questions.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
