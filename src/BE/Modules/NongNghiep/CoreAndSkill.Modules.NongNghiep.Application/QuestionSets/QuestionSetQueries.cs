using System.Globalization;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.QuestionSets;

// GET /api/v1/nong-nghiep/question-sets — docs/contracts/du-an/question-sets.md §1. Lọc `controlType` (bốn mã, nhận cả nhãn) và `isActive`.
public sealed record GetQuestionSetsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? ControlType = null,
    bool? IsActive = null) : IQuery<PagedList<QuestionSetDto>>;

// GET /api/v1/nong-nghiep/question-sets/{id} — §2.
public sealed record GetQuestionSetByIdQuery(Guid Id) : IQuery<QuestionSetDto>;

// GET /api/v1/nong-nghiep/question-sets/suggest-code — §7. Nút *Đặt mã tự động* (BCH-AC-02.11): một mã chưa dùng, người dùng sửa được.
public sealed record SuggestQuestionSetCodeQuery : IQuery<SuggestedCodeDto>;

internal sealed class GetQuestionSetsListQueryValidator : AbstractValidator<GetQuestionSetsListQuery>
{
    public GetQuestionSetsListQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SortBy).Must(sortBy => sortBy is null || QuestionSetRules.SortByAllowlist.Contains(sortBy)).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(QuestionSetRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.ControlType).Must(type => type is null || ControlTypes.Choices.Contains(type)).WithErrorCode(CommonErrors.Format.Code);
    }
}

internal static class QuestionSetCriteria
{
    public static QuestionSetSearchCriteria From(GetQuestionSetsListQuery query)
        => new(query.Page, query.PageSize, query.SortBy ?? QuestionSetRules.DefaultSortBy, query.SortDescending, query.SearchText, Normalize(query.ControlType), query.IsActive);

    public static QuestionSetSearchCriteria From(ExportQuestionSetsCommand command)
        => new(1, 1, command.SortBy ?? QuestionSetRules.DefaultSortBy, command.SortDescending, command.SearchText, Normalize(command.ControlType), command.IsActive);

    private static string? Normalize(string? type)
        => ControlTypes.Choices.TryNormalize(type, out var code) ? code : null;
}

internal sealed class GetQuestionSetsListQueryHandler(IQuestionSetQueryService sets)
    : IRequestHandler<GetQuestionSetsListQuery, Result<PagedList<QuestionSetDto>>>
{
    public async Task<Result<PagedList<QuestionSetDto>>> Handle(GetQuestionSetsListQuery query, CancellationToken ct)
        => Result.Success(await sets.SearchAsync(QuestionSetCriteria.From(query), ct));
}

internal sealed class GetQuestionSetByIdQueryHandler(IQuestionSetQueryService sets)
    : IRequestHandler<GetQuestionSetByIdQuery, Result<QuestionSetDto>>
{
    public async Task<Result<QuestionSetDto>> Handle(GetQuestionSetByIdQuery query, CancellationToken ct)
    {
        var set = await sets.FindByIdAsync(query.Id, ct);
        return set is null ? Result.Failure<QuestionSetDto>(QuestionSetErrors.NotFound) : Result.Success(set);
    }
}

internal sealed class SuggestQuestionSetCodeQueryHandler(IQuestionSetRepository sets)
    : IRequestHandler<SuggestQuestionSetCodeQuery, Result<SuggestedCodeDto>>
{
    public async Task<Result<SuggestedCodeDto>> Handle(SuggestQuestionSetCodeQuery query, CancellationToken ct)
        => Result.Success(new SuggestedCodeDto(await sets.SuggestCodeAsync(ct)));
}

// GET /api/v1/nong-nghiep/question-sets/export — §6. Là ICommand (không phải IQuery) có chủ đích: xuất GHI một dòng nhật ký (ADR-0066).
public sealed record ExportQuestionSetsCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? ControlType = null,
    bool? IsActive = null,
    IReadOnlyList<string>? Columns = null) : ICommand<ExportFile>;

// Bảng cột xuất của bộ câu hỏi (BCH-AC-05.1): Mã, Tên, Loại kiểm soát, Số câu hỏi, Ngưỡng đạt, Cách tính, Ngày tạo, Trạng thái. Tệp bằng TIẾNG VIỆT; ngày `dd/MM/yyyy`.
internal static class QuestionSetExport
{
    public static readonly ExportDefinition<QuestionSetDto> Definition = new(
        "bo-cau-hoi",
        "nong-nghiep.question-set.export",
        "nong-nghiep.question-set",
        new ExportColumn<QuestionSetDto>("code", "Mã bộ câu hỏi", s => s.Code),
        new ExportColumn<QuestionSetDto>("name", "Tên bộ câu hỏi", s => s.Name),
        new ExportColumn<QuestionSetDto>("controlType", "Loại kiểm soát", s => ControlExportText.ControlType(s.ControlType)),
        new ExportColumn<QuestionSetDto>("questionCount", "Số câu hỏi", s => s.QuestionCount.ToString(CultureInfo.InvariantCulture)),
        new ExportColumn<QuestionSetDto>("passThreshold", "Ngưỡng đạt (%)", s => s.PassThreshold.ToString(CultureInfo.InvariantCulture)),
        new ExportColumn<QuestionSetDto>("scoringMethod", "Cách thức tính điểm", s => ControlExportText.ScoringMethod(s.ScoringMethod)),
        new ExportColumn<QuestionSetDto>("createdAt", "Ngày tạo", s => s.CreatedAt?.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture)),
        new ExportColumn<QuestionSetDto>("isActive", "Trạng thái", s => ViExportText.Status(s.IsActive)));
}

internal sealed class ExportQuestionSetsCommandValidator : AbstractValidator<ExportQuestionSetsCommand>
{
    public ExportQuestionSetsCommandValidator()
    {
        RuleFor(x => x.Format).ExportFormat();
        RuleFor(x => x.SortBy).Must(sortBy => sortBy is null || QuestionSetRules.SortByAllowlist.Contains(sortBy)).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(QuestionSetRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.ControlType).Must(type => type is null || ControlTypes.Choices.Contains(type)).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.Columns).ExportColumns(QuestionSetExport.Definition.ColumnKeys);
    }
}

internal sealed class ExportQuestionSetsCommandHandler(IQuestionSetQueryService sets, ExportExecutor executor)
    : IRequestHandler<ExportQuestionSetsCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportQuestionSetsCommand command, CancellationToken ct)
    {
        var criteria = QuestionSetCriteria.From(command);

        return await executor.ExecuteAsync(
            QuestionSetExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            [
                new("sortBy", criteria.SortBy),
                new("sortDescending", criteria.SortDescending),
                new("searchText", criteria.SearchText),
                new("controlType", criteria.ControlType),
                new("isActive", criteria.IsActive),
            ],
            token => sets.CountAsync(criteria, token),
            (maxRows, token) => sets.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
