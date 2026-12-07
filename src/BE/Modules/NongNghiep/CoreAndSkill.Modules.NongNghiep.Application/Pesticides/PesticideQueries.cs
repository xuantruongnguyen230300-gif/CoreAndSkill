using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Pesticides;

// GET /api/v1/nong-nghiep/pesticides — docs/contracts/du-an/pesticides.md §2, khuôn catalog.md §1. Bộ lọc riêng: class, supplierId, distributionForm. `searchText` khớp thêm
// tên hoạt chất (TBV-BR-06).
public sealed record GetPesticidesListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    string? Class = null,
    Guid? SupplierId = null,
    string? DistributionForm = null) : ICatalogListQuery, IQuery<PagedList<PesticideDto>>;

// GET /api/v1/nong-nghiep/pesticides/{id} — chi tiết kèm hoạt chất và đối tượng phòng trừ.
public sealed record GetPesticideByIdQuery(Guid Id) : IQuery<PesticideDetailDto>;

internal sealed class GetPesticidesListQueryValidator : CatalogListQueryValidator<GetPesticidesListQuery>
{
    public GetPesticidesListQueryValidator()
        : base(PesticideRules.ExtraSortBy)
    {
        RuleFor(x => x.Class).FilterChoice(MaterialChoices.PesticideClasses);
        RuleFor(x => x.DistributionForm).FilterChoice(MaterialChoices.DistributionForms);
    }
}

internal sealed class GetPesticidesListQueryHandler(IPesticideQueryService pesticides)
    : IRequestHandler<GetPesticidesListQuery, Result<PagedList<PesticideDto>>>
{
    public async Task<Result<PagedList<PesticideDto>>> Handle(GetPesticidesListQuery query, CancellationToken ct)
        => Result.Success(await pesticides.SearchAsync(
            new PesticideSearchCriteria(CatalogSearchCriteria.From(query), query.Class, query.SupplierId, query.DistributionForm), ct));
}

internal sealed class GetPesticideByIdQueryHandler(IPesticideQueryService pesticides)
    : IRequestHandler<GetPesticideByIdQuery, Result<PesticideDetailDto>>
{
    public async Task<Result<PesticideDetailDto>> Handle(GetPesticideByIdQuery query, CancellationToken ct)
    {
        var entity = await pesticides.FindByIdAsync(query.Id, ct);
        return entity is null ? Result.Failure<PesticideDetailDto>(PesticideErrors.NotFound) : Result.Success(entity);
    }
}

// GET /api/v1/nong-nghiep/pesticides/export — catalog.md §6. ICommand<ExportFile> vì xuất ghi dòng nhật ký (ADR-0066).
public sealed record ExportPesticidesCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    string? Class = null,
    Guid? SupplierId = null,
    string? DistributionForm = null,
    IReadOnlyList<string>? Columns = null) : ICatalogExportQuery, ICommand<ExportFile>;

// Bảng cột xuất — đúng các cột của danh sách (TBV-US-01), theo thứ tự lưới; tiếng Việt cả tiêu đề lẫn giá trị. Cột Hoạt chất nối tên bằng dấu phẩy.
internal static class PesticideExport
{
    public static readonly ExportDefinition<PesticideDto> Definition = new(
        "thuoc-bvtv",
        "nong-nghiep.pesticide.export",
        "nong-nghiep.pesticide",
        new ExportColumn<PesticideDto>("code", "Mã thuốc", p => p.Code),
        new ExportColumn<PesticideDto>("name", "Tên thuốc", p => p.Name),
        new ExportColumn<PesticideDto>("class", "Phân loại thuốc", p => ViExportText.MaterialClass(p.Class)),
        new ExportColumn<PesticideDto>("ingredients", "Hoạt chất", p => string.Join(", ", p.IngredientNames)),
        new ExportColumn<PesticideDto>("supplier", "Doanh nghiệp vật tư đầu vào", p => p.SupplierName),
        new ExportColumn<PesticideDto>("distributionForm", "Hình thức lưu hành", p => ViExportText.DistributionForm(p.DistributionForm)),
        new ExportColumn<PesticideDto>("source", "Nguồn dữ liệu", p => ViExportText.Source(p.Source)),
        new ExportColumn<PesticideDto>("isActive", "Trạng thái", p => ViExportText.Status(p.IsActive)));
}

internal sealed class ExportPesticidesCommandValidator : CatalogExportQueryValidator<ExportPesticidesCommand>
{
    public ExportPesticidesCommandValidator()
        : base(PesticideExport.Definition.ColumnKeys, PesticideRules.ExtraSortBy)
    {
        RuleFor(x => x.Class).FilterChoice(MaterialChoices.PesticideClasses);
        RuleFor(x => x.DistributionForm).FilterChoice(MaterialChoices.DistributionForms);
    }
}

internal sealed class ExportPesticidesCommandHandler(IPesticideQueryService pesticides, ExportExecutor executor)
    : IRequestHandler<ExportPesticidesCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportPesticidesCommand command, CancellationToken ct)
    {
        var criteria = new PesticideSearchCriteria(CatalogExportCriteria.From(command), command.Class, command.SupplierId, command.DistributionForm);

        return await executor.ExecuteAsync(
            PesticideExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            CatalogExportCriteria.AuditFilter(
                criteria.Base,
                new KeyValuePair<string, object?>("class", criteria.Class),
                new KeyValuePair<string, object?>("supplierId", criteria.SupplierId),
                new KeyValuePair<string, object?>("distributionForm", criteria.DistributionForm)),
            token => pesticides.CountAsync(criteria, token),
            (maxRows, token) => pesticides.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
