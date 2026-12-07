using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.CropGroups;

// GET /api/v1/nong-nghiep/crop-groups — docs/contracts/du-an/crop-groups.md, khuôn catalog.md §1.
public sealed record GetCropGroupsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null) : ICatalogListQuery, IQuery<PagedList<CropGroupDto>>;

// GET /api/v1/nong-nghiep/crop-groups/{id} — catalog.md §2.
public sealed record GetCropGroupByIdQuery(Guid Id) : IQuery<CropGroupDto>;

internal sealed class GetCropGroupsListQueryValidator : CatalogListQueryValidator<GetCropGroupsListQuery>
{
    public GetCropGroupsListQueryValidator()
        : base(CropGroupRules.ExtraSortBy)
    {
    }
}

internal sealed class GetCropGroupsListQueryHandler(ICropGroupQueryService groups)
    : IRequestHandler<GetCropGroupsListQuery, Result<PagedList<CropGroupDto>>>
{
    public async Task<Result<PagedList<CropGroupDto>>> Handle(GetCropGroupsListQuery query, CancellationToken ct)
        => Result.Success(await groups.SearchAsync(CatalogSearchCriteria.From(query), ct));
}

internal sealed class GetCropGroupByIdQueryHandler(ICropGroupQueryService groups)
    : IRequestHandler<GetCropGroupByIdQuery, Result<CropGroupDto>>
{
    public async Task<Result<CropGroupDto>> Handle(GetCropGroupByIdQuery query, CancellationToken ct)
    {
        var group = await groups.FindByIdAsync(query.Id, ct);
        return group is null ? Result.Failure<CropGroupDto>(CropGroupErrors.NotFound) : Result.Success(group);
    }
}

// GET /api/v1/nong-nghiep/crop-groups/export — catalog.md §6. Là ICommand (không phải IQuery) có chủ đích: xuất GHI một dòng nhật ký nên phải nằm trong
// giao dịch của TransactionBehavior (ADR-0066).
public sealed record ExportCropGroupsCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    IReadOnlyList<string>? Columns = null) : ICatalogExportQuery, ICommand<ExportFile>;

// Bảng cột xuất của nhóm nuôi trồng — đúng các cột của danh sách (NNT-US-05), theo thứ tự lưới. Tệp bằng TIẾNG VIỆT cả tiêu đề lẫn giá trị (ViExportText).
// Khoá cột `columns` trên dây là khoá kỹ thuật ổn định.
internal static class CropGroupExport
{
    public static readonly ExportDefinition<CropGroupDto> Definition = new(
        "nhom-nuoi-trong",
        "nong-nghiep.crop-group.export",
        "nong-nghiep.crop-group",
        new ExportColumn<CropGroupDto>("code", "Mã nhóm", g => g.Code),
        new ExportColumn<CropGroupDto>("name", "Tên nhóm", g => g.Name),
        new ExportColumn<CropGroupDto>("field", "Lĩnh vực", g => ViExportText.Field(g.Field)),
        new ExportColumn<CropGroupDto>("source", "Nguồn dữ liệu", g => ViExportText.Source(g.Source)),
        new ExportColumn<CropGroupDto>("isActive", "Trạng thái", g => ViExportText.Status(g.IsActive)));
}

internal sealed class ExportCropGroupsCommandValidator : CatalogExportQueryValidator<ExportCropGroupsCommand>
{
    public ExportCropGroupsCommandValidator()
        : base(CropGroupExport.Definition.ColumnKeys, CropGroupRules.ExtraSortBy)
    {
    }
}

// Phần xuất dùng chung (đếm, trần, nhật ký, dựng tệp) ở ExportExecutor của Core — ADR-0158 quyết định 17. Handler chỉ dựng tiêu chí TỪ CÙNG bộ lọc với màn
// danh sách (SearchAsync / CountAsync / StreamAsync đi qua một chỗ dựng truy vấn).
internal sealed class ExportCropGroupsCommandHandler(ICropGroupQueryService groups, ExportExecutor executor)
    : IRequestHandler<ExportCropGroupsCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportCropGroupsCommand command, CancellationToken ct)
    {
        var criteria = CatalogExportCriteria.From(command);

        return await executor.ExecuteAsync(
            CropGroupExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            CatalogExportCriteria.AuditFilter(criteria),
            token => groups.CountAsync(criteria, token),
            (maxRows, token) => groups.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
