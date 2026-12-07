using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.DiseaseLocations;

// GET /api/v1/nong-nghiep/disease-locations — docs/contracts/du-an/disease-locations.md §2, khuôn catalog.md §1. Không bộ lọc riêng.
public sealed record GetDiseaseLocationsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null) : ICatalogListQuery, IQuery<PagedList<DiseaseLocationDto>>;

public sealed record GetDiseaseLocationByIdQuery(Guid Id) : IQuery<DiseaseLocationDto>;

internal sealed class GetDiseaseLocationsListQueryValidator : CatalogListQueryValidator<GetDiseaseLocationsListQuery>
{
    public GetDiseaseLocationsListQueryValidator()
        : base(DiseaseLocationRules.ExtraSortBy)
    {
    }
}

internal sealed class GetDiseaseLocationsListQueryHandler(IDiseaseLocationQueryService locations)
    : IRequestHandler<GetDiseaseLocationsListQuery, Result<PagedList<DiseaseLocationDto>>>
{
    public async Task<Result<PagedList<DiseaseLocationDto>>> Handle(GetDiseaseLocationsListQuery query, CancellationToken ct)
        => Result.Success(await locations.SearchAsync(CatalogSearchCriteria.From(query), ct));
}

internal sealed class GetDiseaseLocationByIdQueryHandler(IDiseaseLocationQueryService locations)
    : IRequestHandler<GetDiseaseLocationByIdQuery, Result<DiseaseLocationDto>>
{
    public async Task<Result<DiseaseLocationDto>> Handle(GetDiseaseLocationByIdQuery query, CancellationToken ct)
    {
        var location = await locations.FindByIdAsync(query.Id, ct);
        return location is null ? Result.Failure<DiseaseLocationDto>(DiseaseLocationErrors.NotFound) : Result.Success(location);
    }
}

// GET /api/v1/nong-nghiep/disease-locations/export — catalog.md §6. ICommand<ExportFile> vì xuất ghi dòng nhật ký (ADR-0066).
public sealed record ExportDiseaseLocationsCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    IReadOnlyList<string>? Columns = null) : ICatalogExportQuery, ICommand<ExportFile>;

// Bảng cột xuất của vị trí gây bệnh — đúng các cột của danh sách (VTG-US-05), theo thứ tự lưới; tiếng Việt cả tiêu đề lẫn giá trị.
internal static class DiseaseLocationExport
{
    public static readonly ExportDefinition<DiseaseLocationDto> Definition = new(
        "vi-tri-gay-benh",
        "nong-nghiep.disease-location.export",
        "nong-nghiep.disease-location",
        new ExportColumn<DiseaseLocationDto>("code", "Mã vị trí gây bệnh", l => l.Code),
        new ExportColumn<DiseaseLocationDto>("name", "Tên vị trí gây bệnh", l => l.Name),
        new ExportColumn<DiseaseLocationDto>("field", "Lĩnh vực", l => ViExportText.Field(l.Field)),
        new ExportColumn<DiseaseLocationDto>("source", "Nguồn dữ liệu", l => ViExportText.Source(l.Source)),
        new ExportColumn<DiseaseLocationDto>("isActive", "Trạng thái", l => ViExportText.Status(l.IsActive)));
}

internal sealed class ExportDiseaseLocationsCommandValidator : CatalogExportQueryValidator<ExportDiseaseLocationsCommand>
{
    public ExportDiseaseLocationsCommandValidator()
        : base(DiseaseLocationExport.Definition.ColumnKeys, DiseaseLocationRules.ExtraSortBy)
    {
    }
}

internal sealed class ExportDiseaseLocationsCommandHandler(IDiseaseLocationQueryService locations, ExportExecutor executor)
    : IRequestHandler<ExportDiseaseLocationsCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportDiseaseLocationsCommand command, CancellationToken ct)
    {
        var criteria = CatalogExportCriteria.From(command);

        return await executor.ExecuteAsync(
            DiseaseLocationExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            CatalogExportCriteria.AuditFilter(criteria),
            token => locations.CountAsync(criteria, token),
            (maxRows, token) => locations.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
