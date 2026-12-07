using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.ActiveIngredients;

// GET /api/v1/nong-nghiep/active-ingredients — docs/contracts/du-an/active-ingredients.md §2, khuôn catalog.md §1. Bộ lọc riêng: materialGroup, materialClass.
public sealed record GetActiveIngredientsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    string? MaterialGroup = null,
    string? MaterialClass = null) : ICatalogListQuery, IQuery<PagedList<ActiveIngredientDto>>;

public sealed record GetActiveIngredientByIdQuery(Guid Id) : IQuery<ActiveIngredientDto>;

internal sealed class GetActiveIngredientsListQueryValidator : CatalogListQueryValidator<GetActiveIngredientsListQuery>
{
    public GetActiveIngredientsListQueryValidator()
        : base(ActiveIngredientRules.ExtraSortBy)
    {
        RuleFor(x => x.MaterialGroup).FilterChoice(MaterialChoices.MaterialGroups);
        RuleFor(x => x.MaterialClass).FilterChoice(MaterialChoices.AllMaterialClasses);
    }
}

internal sealed class GetActiveIngredientsListQueryHandler(IActiveIngredientQueryService ingredients)
    : IRequestHandler<GetActiveIngredientsListQuery, Result<PagedList<ActiveIngredientDto>>>
{
    public async Task<Result<PagedList<ActiveIngredientDto>>> Handle(GetActiveIngredientsListQuery query, CancellationToken ct)
        => Result.Success(await ingredients.SearchAsync(
            new ActiveIngredientSearchCriteria(CatalogSearchCriteria.From(query), query.MaterialGroup, query.MaterialClass), ct));
}

internal sealed class GetActiveIngredientByIdQueryHandler(IActiveIngredientQueryService ingredients)
    : IRequestHandler<GetActiveIngredientByIdQuery, Result<ActiveIngredientDto>>
{
    public async Task<Result<ActiveIngredientDto>> Handle(GetActiveIngredientByIdQuery query, CancellationToken ct)
    {
        var entity = await ingredients.FindByIdAsync(query.Id, ct);
        return entity is null ? Result.Failure<ActiveIngredientDto>(ActiveIngredientErrors.NotFound) : Result.Success(entity);
    }
}

// GET /api/v1/nong-nghiep/active-ingredients/export — catalog.md §6. ICommand<ExportFile> vì xuất ghi dòng nhật ký (ADR-0066).
public sealed record ExportActiveIngredientsCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    string? MaterialGroup = null,
    string? MaterialClass = null,
    IReadOnlyList<string>? Columns = null) : ICatalogExportQuery, ICommand<ExportFile>;

// Bảng cột xuất — đúng các cột của danh sách (HC-US-01), theo thứ tự lưới; tiếng Việt cả tiêu đề lẫn giá trị.
internal static class ActiveIngredientExport
{
    public static readonly ExportDefinition<ActiveIngredientDto> Definition = new(
        "hoat-chat",
        "nong-nghiep.active-ingredient.export",
        "nong-nghiep.active-ingredient",
        new ExportColumn<ActiveIngredientDto>("code", "Mã hoạt chất / thành phần", a => a.Code),
        new ExportColumn<ActiveIngredientDto>("name", "Tên hoạt chất / thành phần", a => a.Name),
        new ExportColumn<ActiveIngredientDto>("materialGroup", "Nhóm vật tư", a => ViExportText.MaterialGroup(a.MaterialGroup)),
        new ExportColumn<ActiveIngredientDto>("materialClass", "Phân loại vật tư", a => ViExportText.MaterialClass(a.MaterialClass)),
        new ExportColumn<ActiveIngredientDto>("controlStatus", "Tình trạng kiểm soát", a => ViExportText.ControlStatus(a.ControlStatus)),
        new ExportColumn<ActiveIngredientDto>("source", "Nguồn dữ liệu", a => ViExportText.Source(a.Source)),
        new ExportColumn<ActiveIngredientDto>("isActive", "Trạng thái", a => ViExportText.Status(a.IsActive)));
}

internal sealed class ExportActiveIngredientsCommandValidator : CatalogExportQueryValidator<ExportActiveIngredientsCommand>
{
    public ExportActiveIngredientsCommandValidator()
        : base(ActiveIngredientExport.Definition.ColumnKeys, ActiveIngredientRules.ExtraSortBy)
    {
        RuleFor(x => x.MaterialGroup).FilterChoice(MaterialChoices.MaterialGroups);
        RuleFor(x => x.MaterialClass).FilterChoice(MaterialChoices.AllMaterialClasses);
    }
}

internal sealed class ExportActiveIngredientsCommandHandler(IActiveIngredientQueryService ingredients, ExportExecutor executor)
    : IRequestHandler<ExportActiveIngredientsCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportActiveIngredientsCommand command, CancellationToken ct)
    {
        var criteria = new ActiveIngredientSearchCriteria(CatalogExportCriteria.From(command), command.MaterialGroup, command.MaterialClass);

        return await executor.ExecuteAsync(
            ActiveIngredientExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            CatalogExportCriteria.AuditFilter(
                criteria.Base,
                new KeyValuePair<string, object?>("materialGroup", criteria.MaterialGroup),
                new KeyValuePair<string, object?>("materialClass", criteria.MaterialClass)),
            token => ingredients.CountAsync(criteria, token),
            (maxRows, token) => ingredients.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
