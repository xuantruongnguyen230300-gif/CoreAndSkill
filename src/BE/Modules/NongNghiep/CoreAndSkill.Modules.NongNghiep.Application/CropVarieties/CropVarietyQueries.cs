using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.CropVarieties;

// GET /api/v1/nong-nghiep/crop-varieties — docs/contracts/du-an/crop-varieties.md §2, khuôn catalog.md §1. Bộ lọc riêng: cropGroupId, cropSpeciesId.
public sealed record GetCropVarietiesListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    Guid? CropGroupId = null,
    Guid? CropSpeciesId = null) : ICatalogListQuery, IQuery<PagedList<CropVarietyDto>>;

public sealed record GetCropVarietyByIdQuery(Guid Id) : IQuery<CropVarietyDto>;

internal sealed class GetCropVarietiesListQueryValidator : CatalogListQueryValidator<GetCropVarietiesListQuery>
{
    public GetCropVarietiesListQueryValidator()
        : base(CropVarietyRules.ExtraSortBy)
    {
    }
}

internal sealed class GetCropVarietiesListQueryHandler(ICropVarietyQueryService varieties)
    : IRequestHandler<GetCropVarietiesListQuery, Result<PagedList<CropVarietyDto>>>
{
    public async Task<Result<PagedList<CropVarietyDto>>> Handle(GetCropVarietiesListQuery query, CancellationToken ct)
        => Result.Success(await varieties.SearchAsync(
            new CropVarietySearchCriteria(CatalogSearchCriteria.From(query), query.CropGroupId, query.CropSpeciesId), ct));
}

internal sealed class GetCropVarietyByIdQueryHandler(ICropVarietyQueryService varieties)
    : IRequestHandler<GetCropVarietyByIdQuery, Result<CropVarietyDto>>
{
    public async Task<Result<CropVarietyDto>> Handle(GetCropVarietyByIdQuery query, CancellationToken ct)
    {
        var variety = await varieties.FindByIdAsync(query.Id, ct);
        return variety is null ? Result.Failure<CropVarietyDto>(CropVarietyErrors.NotFound) : Result.Success(variety);
    }
}

// GET /api/v1/nong-nghiep/crop-varieties/export — catalog.md §6. ICommand<ExportFile> vì xuất ghi dòng nhật ký (ADR-0066).
public sealed record ExportCropVarietiesCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    Guid? CropGroupId = null,
    Guid? CropSpeciesId = null,
    IReadOnlyList<string>? Columns = null) : ICatalogExportQuery, ICommand<ExportFile>;

// Bảng cột xuất của giống cây trồng — đúng các cột của danh sách (GCT-US-05), theo thứ tự lưới; tiếng Việt cả tiêu đề lẫn giá trị.
internal static class CropVarietyExport
{
    public static readonly ExportDefinition<CropVarietyDto> Definition = new(
        "giong-cay-trong",
        "nong-nghiep.crop-variety.export",
        "nong-nghiep.crop-variety",
        new ExportColumn<CropVarietyDto>("code", "Mã giống cây trồng", v => v.Code),
        new ExportColumn<CropVarietyDto>("name", "Tên giống cây trồng", v => v.Name),
        new ExportColumn<CropVarietyDto>("cropSpecies", "Loài cây trồng", v => v.CropSpeciesName),
        new ExportColumn<CropVarietyDto>("cropGroup", "Nhóm cây trồng", v => v.CropGroupName),
        new ExportColumn<CropVarietyDto>("source", "Nguồn dữ liệu", v => ViExportText.Source(v.Source)),
        new ExportColumn<CropVarietyDto>("isActive", "Trạng thái", v => ViExportText.Status(v.IsActive)));
}

internal sealed class ExportCropVarietiesCommandValidator : CatalogExportQueryValidator<ExportCropVarietiesCommand>
{
    public ExportCropVarietiesCommandValidator()
        : base(CropVarietyExport.Definition.ColumnKeys, CropVarietyRules.ExtraSortBy)
    {
    }
}

internal sealed class ExportCropVarietiesCommandHandler(ICropVarietyQueryService varieties, ExportExecutor executor)
    : IRequestHandler<ExportCropVarietiesCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportCropVarietiesCommand command, CancellationToken ct)
    {
        var criteria = new CropVarietySearchCriteria(CatalogExportCriteria.From(command), command.CropGroupId, command.CropSpeciesId);

        return await executor.ExecuteAsync(
            CropVarietyExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            CatalogExportCriteria.AuditFilter(
                criteria.Base,
                new KeyValuePair<string, object?>("cropGroupId", criteria.CropGroupId),
                new KeyValuePair<string, object?>("cropSpeciesId", criteria.CropSpeciesId)),
            token => varieties.CountAsync(criteria, token),
            (maxRows, token) => varieties.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
