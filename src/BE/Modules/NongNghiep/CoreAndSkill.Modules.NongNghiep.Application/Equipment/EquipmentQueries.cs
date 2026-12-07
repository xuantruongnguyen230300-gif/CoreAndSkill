using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Equipment;

// GET /api/v1/nong-nghiep/equipment — docs/contracts/du-an/equipment.md §2, khuôn catalog.md §1. Không bộ lọc riêng.
public sealed record GetEquipmentListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null) : ICatalogListQuery, IQuery<PagedList<EquipmentDto>>;

public sealed record GetEquipmentByIdQuery(Guid Id) : IQuery<EquipmentDto>;

internal sealed class GetEquipmentListQueryValidator : CatalogListQueryValidator<GetEquipmentListQuery>
{
    public GetEquipmentListQueryValidator()
        : base(EquipmentRules.ExtraSortBy)
    {
    }
}

internal sealed class GetEquipmentListQueryHandler(IEquipmentQueryService equipment)
    : IRequestHandler<GetEquipmentListQuery, Result<PagedList<EquipmentDto>>>
{
    public async Task<Result<PagedList<EquipmentDto>>> Handle(GetEquipmentListQuery query, CancellationToken ct)
        => Result.Success(await equipment.SearchAsync(CatalogSearchCriteria.From(query), ct));
}

internal sealed class GetEquipmentByIdQueryHandler(IEquipmentQueryService equipment)
    : IRequestHandler<GetEquipmentByIdQuery, Result<EquipmentDto>>
{
    public async Task<Result<EquipmentDto>> Handle(GetEquipmentByIdQuery query, CancellationToken ct)
    {
        var entity = await equipment.FindByIdAsync(query.Id, ct);
        return entity is null ? Result.Failure<EquipmentDto>(EquipmentErrors.NotFound) : Result.Success(entity);
    }
}

// GET /api/v1/nong-nghiep/equipment/export — catalog.md §6. ICommand<ExportFile> vì xuất ghi dòng nhật ký (ADR-0066).
public sealed record ExportEquipmentCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    IReadOnlyList<string>? Columns = null) : ICatalogExportQuery, ICommand<ExportFile>;

// Bảng cột xuất — đúng các cột của danh sách (TDC-US-01), theo thứ tự lưới; tiếng Việt cả tiêu đề lẫn giá trị.
internal static class EquipmentExport
{
    public static readonly ExportDefinition<EquipmentDto> Definition = new(
        "thiet-bi-dung-cu",
        "nong-nghiep.equipment.export",
        "nong-nghiep.equipment",
        new ExportColumn<EquipmentDto>("code", "Mã thiết bị - dụng cụ", e => e.Code),
        new ExportColumn<EquipmentDto>("name", "Tên thiết bị - dụng cụ", e => e.Name),
        new ExportColumn<EquipmentDto>("unit", "Đơn vị tính", e => ViExportText.Unit(e.Unit)),
        new ExportColumn<EquipmentDto>("source", "Nguồn dữ liệu", e => ViExportText.Source(e.Source)),
        new ExportColumn<EquipmentDto>("isActive", "Trạng thái", e => ViExportText.Status(e.IsActive)));
}

internal sealed class ExportEquipmentCommandValidator : CatalogExportQueryValidator<ExportEquipmentCommand>
{
    public ExportEquipmentCommandValidator()
        : base(EquipmentExport.Definition.ColumnKeys, EquipmentRules.ExtraSortBy)
    {
    }
}

internal sealed class ExportEquipmentCommandHandler(IEquipmentQueryService equipment, ExportExecutor executor)
    : IRequestHandler<ExportEquipmentCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportEquipmentCommand command, CancellationToken ct)
    {
        var criteria = CatalogExportCriteria.From(command);

        return await executor.ExecuteAsync(
            EquipmentExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            CatalogExportCriteria.AuditFilter(criteria),
            token => equipment.CountAsync(criteria, token),
            (maxRows, token) => equipment.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
