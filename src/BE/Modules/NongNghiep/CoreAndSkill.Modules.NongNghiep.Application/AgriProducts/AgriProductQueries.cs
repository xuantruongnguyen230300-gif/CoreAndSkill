using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.AgriProducts;

// GET /api/v1/nong-nghiep/agri-products — docs/contracts/du-an/agri-products.md §2, khuôn catalog.md §1. Bộ lọc riêng: cropGroupId, cropSpeciesId.
public sealed record GetAgriProductsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    Guid? CropGroupId = null,
    Guid? CropSpeciesId = null) : ICatalogListQuery, IQuery<PagedList<AgriProductDto>>;

public sealed record GetAgriProductByIdQuery(Guid Id) : IQuery<AgriProductDto>;

internal sealed class GetAgriProductsListQueryValidator : CatalogListQueryValidator<GetAgriProductsListQuery>
{
    public GetAgriProductsListQueryValidator()
        : base(AgriProductRules.ExtraSortBy)
    {
    }
}

internal sealed class GetAgriProductsListQueryHandler(IAgriProductQueryService products)
    : IRequestHandler<GetAgriProductsListQuery, Result<PagedList<AgriProductDto>>>
{
    public async Task<Result<PagedList<AgriProductDto>>> Handle(GetAgriProductsListQuery query, CancellationToken ct)
        => Result.Success(await products.SearchAsync(
            new AgriProductSearchCriteria(CatalogSearchCriteria.From(query), query.CropGroupId, query.CropSpeciesId), ct));
}

internal sealed class GetAgriProductByIdQueryHandler(IAgriProductQueryService products)
    : IRequestHandler<GetAgriProductByIdQuery, Result<AgriProductDto>>
{
    public async Task<Result<AgriProductDto>> Handle(GetAgriProductByIdQuery query, CancellationToken ct)
    {
        var product = await products.FindByIdAsync(query.Id, ct);
        return product is null ? Result.Failure<AgriProductDto>(AgriProductErrors.NotFound) : Result.Success(product);
    }
}

// GET /api/v1/nong-nghiep/agri-products/export — catalog.md §6. ICommand<ExportFile> vì xuất ghi dòng nhật ký (ADR-0066).
public sealed record ExportAgriProductsCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    Guid? CropGroupId = null,
    Guid? CropSpeciesId = null,
    IReadOnlyList<string>? Columns = null) : ICatalogExportQuery, ICommand<ExportFile>;

// Bảng cột xuất của sản phẩm nông nghiệp — đúng các cột của danh sách (SPN-US-05), theo thứ tự lưới; tiếng Việt cả tiêu đề lẫn giá trị.
internal static class AgriProductExport
{
    public static readonly ExportDefinition<AgriProductDto> Definition = new(
        "san-pham-nong-nghiep",
        "nong-nghiep.agri-product.export",
        "nong-nghiep.agri-product",
        new ExportColumn<AgriProductDto>("code", "Mã sản phẩm nông nghiệp", p => p.Code),
        new ExportColumn<AgriProductDto>("name", "Tên sản phẩm", p => p.Name),
        new ExportColumn<AgriProductDto>("unit", "Đơn vị tính", p => ViExportText.Unit(p.Unit)),
        new ExportColumn<AgriProductDto>("cropSpecies", "Loài nuôi trồng", p => p.CropSpeciesName),
        new ExportColumn<AgriProductDto>("cropGroup", "Nhóm nuôi trồng", p => p.CropGroupName),
        new ExportColumn<AgriProductDto>("field", "Lĩnh vực", p => ViExportText.Field(p.Field)),
        new ExportColumn<AgriProductDto>("source", "Nguồn dữ liệu", p => ViExportText.Source(p.Source)),
        new ExportColumn<AgriProductDto>("isActive", "Trạng thái", p => ViExportText.Status(p.IsActive)));
}

internal sealed class ExportAgriProductsCommandValidator : CatalogExportQueryValidator<ExportAgriProductsCommand>
{
    public ExportAgriProductsCommandValidator()
        : base(AgriProductExport.Definition.ColumnKeys, AgriProductRules.ExtraSortBy)
    {
    }
}

internal sealed class ExportAgriProductsCommandHandler(IAgriProductQueryService products, ExportExecutor executor)
    : IRequestHandler<ExportAgriProductsCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportAgriProductsCommand command, CancellationToken ct)
    {
        var criteria = new AgriProductSearchCriteria(CatalogExportCriteria.From(command), command.CropGroupId, command.CropSpeciesId);

        return await executor.ExecuteAsync(
            AgriProductExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            CatalogExportCriteria.AuditFilter(
                criteria.Base,
                new KeyValuePair<string, object?>("cropGroupId", criteria.CropGroupId),
                new KeyValuePair<string, object?>("cropSpeciesId", criteria.CropSpeciesId)),
            token => products.CountAsync(criteria, token),
            (maxRows, token) => products.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
