using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Species;

// GET /api/v1/nong-nghiep/crop-species — docs/contracts/du-an/crop-species.md §2, khuôn catalog.md §1. Bộ lọc riêng: cropGroupId.
public sealed record GetCropSpeciesListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    Guid? CropGroupId = null) : ICatalogListQuery, IQuery<PagedList<CropSpeciesDto>>;

// GET /api/v1/nong-nghiep/crop-species/{id} — chi tiết kèm giai đoạn.
public sealed record GetCropSpeciesByIdQuery(Guid Id) : IQuery<CropSpeciesDetailDto>;

internal sealed class GetCropSpeciesListQueryValidator : CatalogListQueryValidator<GetCropSpeciesListQuery>
{
    public GetCropSpeciesListQueryValidator()
        : base(CropSpeciesRules.ExtraSortBy)
    {
    }
}

internal sealed class GetCropSpeciesListQueryHandler(ICropSpeciesQueryService species)
    : IRequestHandler<GetCropSpeciesListQuery, Result<PagedList<CropSpeciesDto>>>
{
    public async Task<Result<PagedList<CropSpeciesDto>>> Handle(GetCropSpeciesListQuery query, CancellationToken ct)
        => Result.Success(await species.SearchAsync(new CropSpeciesSearchCriteria(CatalogSearchCriteria.From(query), query.CropGroupId), ct));
}

internal sealed class GetCropSpeciesByIdQueryHandler(ICropSpeciesQueryService species)
    : IRequestHandler<GetCropSpeciesByIdQuery, Result<CropSpeciesDetailDto>>
{
    public async Task<Result<CropSpeciesDetailDto>> Handle(GetCropSpeciesByIdQuery query, CancellationToken ct)
    {
        var entity = await species.FindByIdAsync(query.Id, ct);
        return entity is null ? Result.Failure<CropSpeciesDetailDto>(CropSpeciesErrors.NotFound) : Result.Success(entity);
    }
}

// GET /api/v1/nong-nghiep/crop-species/export — catalog.md §6. ICommand<ExportFile> vì xuất ghi dòng nhật ký (ADR-0066).
public sealed record ExportCropSpeciesCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    Guid? CropGroupId = null,
    IReadOnlyList<string>? Columns = null) : ICatalogExportQuery, ICommand<ExportFile>;

// Bảng cột xuất của loài cây trồng — đúng các cột của danh sách (LCT-US-05), theo thứ tự lưới; tiếng Việt cả tiêu đề lẫn giá trị.
internal static class CropSpeciesExport
{
    public static readonly ExportDefinition<CropSpeciesDto> Definition = new(
        "loai-cay-trong",
        "nong-nghiep.crop-species.export",
        "nong-nghiep.crop-species",
        new ExportColumn<CropSpeciesDto>("code", "Mã loài cây trồng", s => s.Code),
        new ExportColumn<CropSpeciesDto>("name", "Tên loài cây trồng", s => s.Name),
        new ExportColumn<CropSpeciesDto>("scientificName", "Tên khoa học", s => s.ScientificName),
        new ExportColumn<CropSpeciesDto>("cropGroup", "Nhóm cây trồng", s => s.CropGroupName),
        new ExportColumn<CropSpeciesDto>("source", "Nguồn dữ liệu", s => ViExportText.Source(s.Source)),
        new ExportColumn<CropSpeciesDto>("isActive", "Trạng thái", s => ViExportText.Status(s.IsActive)));
}

internal sealed class ExportCropSpeciesCommandValidator : CatalogExportQueryValidator<ExportCropSpeciesCommand>
{
    public ExportCropSpeciesCommandValidator()
        : base(CropSpeciesExport.Definition.ColumnKeys, CropSpeciesRules.ExtraSortBy)
    {
    }
}

internal sealed class ExportCropSpeciesCommandHandler(ICropSpeciesQueryService species, ExportExecutor executor)
    : IRequestHandler<ExportCropSpeciesCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportCropSpeciesCommand command, CancellationToken ct)
    {
        var criteria = new CropSpeciesSearchCriteria(CatalogExportCriteria.From(command), command.CropGroupId);

        return await executor.ExecuteAsync(
            CropSpeciesExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            CatalogExportCriteria.AuditFilter(criteria.Base, new KeyValuePair<string, object?>("cropGroupId", criteria.CropGroupId)),
            token => species.CountAsync(criteria, token),
            (maxRows, token) => species.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
