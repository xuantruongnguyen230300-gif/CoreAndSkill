using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Diseases;

// GET /api/v1/nong-nghiep/diseases — docs/contracts/du-an/diseases.md §2, khuôn catalog.md §1. Bộ lọc riêng: pathogenGroup, cropGroupId, pathogenId, diseaseLocationId, legalCategory.
public sealed record GetDiseasesListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    string? PathogenGroup = null,
    Guid? CropGroupId = null,
    Guid? PathogenId = null,
    Guid? DiseaseLocationId = null,
    string? LegalCategory = null) : ICatalogListQuery, IQuery<PagedList<DiseaseDto>>;

public sealed record GetDiseaseByIdQuery(Guid Id) : IQuery<DiseaseDetailDto>;

internal sealed class GetDiseasesListQueryValidator : CatalogListQueryValidator<GetDiseasesListQuery>
{
    public GetDiseasesListQueryValidator()
        : base(DiseaseRules.ExtraSortBy)
    {
        RuleFor(x => x.PathogenGroup).FilterChoice(DiseaseChoices.PathogenGroups);
        RuleFor(x => x.LegalCategory).FilterChoice(DiseaseChoices.LegalCategories);
    }
}

internal sealed class GetDiseasesListQueryHandler(IDiseaseQueryService diseases)
    : IRequestHandler<GetDiseasesListQuery, Result<PagedList<DiseaseDto>>>
{
    public async Task<Result<PagedList<DiseaseDto>>> Handle(GetDiseasesListQuery query, CancellationToken ct)
        => Result.Success(await diseases.SearchAsync(
            new DiseaseSearchCriteria(
                CatalogSearchCriteria.From(query), query.PathogenGroup, query.CropGroupId, query.PathogenId, query.DiseaseLocationId, query.LegalCategory),
            ct));
}

internal sealed class GetDiseaseByIdQueryHandler(IDiseaseQueryService diseases)
    : IRequestHandler<GetDiseaseByIdQuery, Result<DiseaseDetailDto>>
{
    public async Task<Result<DiseaseDetailDto>> Handle(GetDiseaseByIdQuery query, CancellationToken ct)
    {
        var disease = await diseases.FindByIdAsync(query.Id, ct);
        return disease is null ? Result.Failure<DiseaseDetailDto>(DiseaseErrors.NotFound) : Result.Success(disease);
    }
}

// GET /api/v1/nong-nghiep/diseases/export — catalog.md §6. ICommand<ExportFile> vì xuất ghi dòng nhật ký (ADR-0066).
public sealed record ExportDiseasesCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    string? PathogenGroup = null,
    Guid? CropGroupId = null,
    Guid? PathogenId = null,
    Guid? DiseaseLocationId = null,
    string? LegalCategory = null,
    IReadOnlyList<string>? Columns = null) : ICatalogExportQuery, ICommand<ExportFile>;

// Bảng cột xuất của dịch bệnh — đúng các cột của danh sách (DBH-US-05), theo thứ tự lưới; tiếng Việt cả tiêu đề lẫn giá trị.
internal static class DiseaseExport
{
    public static readonly ExportDefinition<DiseaseDto> Definition = new(
        "dich-benh-dich-hai",
        "nong-nghiep.disease.export",
        "nong-nghiep.disease",
        new ExportColumn<DiseaseDto>("code", "Mã dịch bệnh, dịch hại", d => d.Code),
        new ExportColumn<DiseaseDto>("name", "Tên dịch bệnh, dịch hại", d => d.Name),
        new ExportColumn<DiseaseDto>("scientificName", "Tên khoa học", d => d.ScientificName),
        new ExportColumn<DiseaseDto>("pathogen", "Tác nhân gây bệnh", d => d.PathogenName),
        new ExportColumn<DiseaseDto>("species", "Loài nuôi trồng mắc bệnh", d => string.Join(", ", d.SpeciesNames)),
        new ExportColumn<DiseaseDto>("source", "Nguồn dữ liệu", d => ViExportText.Source(d.Source)),
        new ExportColumn<DiseaseDto>("isActive", "Trạng thái", d => ViExportText.Status(d.IsActive)));
}

internal sealed class ExportDiseasesCommandValidator : CatalogExportQueryValidator<ExportDiseasesCommand>
{
    public ExportDiseasesCommandValidator()
        : base(DiseaseExport.Definition.ColumnKeys, DiseaseRules.ExtraSortBy)
    {
        RuleFor(x => x.PathogenGroup).FilterChoice(DiseaseChoices.PathogenGroups);
        RuleFor(x => x.LegalCategory).FilterChoice(DiseaseChoices.LegalCategories);
    }
}

internal sealed class ExportDiseasesCommandHandler(IDiseaseQueryService diseases, ExportExecutor executor)
    : IRequestHandler<ExportDiseasesCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportDiseasesCommand command, CancellationToken ct)
    {
        var criteria = new DiseaseSearchCriteria(
            CatalogExportCriteria.From(command), command.PathogenGroup, command.CropGroupId, command.PathogenId, command.DiseaseLocationId, command.LegalCategory);

        return await executor.ExecuteAsync(
            DiseaseExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            CatalogExportCriteria.AuditFilter(
                criteria.Base,
                new KeyValuePair<string, object?>("pathogenGroup", criteria.PathogenGroup),
                new KeyValuePair<string, object?>("cropGroupId", criteria.CropGroupId),
                new KeyValuePair<string, object?>("pathogenId", criteria.PathogenId),
                new KeyValuePair<string, object?>("diseaseLocationId", criteria.DiseaseLocationId),
                new KeyValuePair<string, object?>("legalCategory", criteria.LegalCategory)),
            token => diseases.CountAsync(criteria, token),
            (maxRows, token) => diseases.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
