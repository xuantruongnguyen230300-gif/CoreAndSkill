using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Fertilizers;

// GET /api/v1/nong-nghiep/fertilizers — docs/contracts/du-an/fertilizers.md §2, khuôn catalog.md §1. Bộ lọc riêng: class, supplierId, distributionForm.
public sealed record GetFertilizersListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    string? Class = null,
    Guid? SupplierId = null,
    string? DistributionForm = null) : ICatalogListQuery, IQuery<PagedList<FertilizerDto>>;

// GET /api/v1/nong-nghiep/fertilizers/{id} — chi tiết kèm thành phần.
public sealed record GetFertilizerByIdQuery(Guid Id) : IQuery<FertilizerDetailDto>;

internal sealed class GetFertilizersListQueryValidator : CatalogListQueryValidator<GetFertilizersListQuery>
{
    public GetFertilizersListQueryValidator()
        : base(FertilizerRules.ExtraSortBy)
    {
        RuleFor(x => x.Class).FilterChoice(MaterialChoices.FertilizerClasses);
        RuleFor(x => x.DistributionForm).FilterChoice(MaterialChoices.DistributionForms);
    }
}

internal sealed class GetFertilizersListQueryHandler(IFertilizerQueryService fertilizers)
    : IRequestHandler<GetFertilizersListQuery, Result<PagedList<FertilizerDto>>>
{
    public async Task<Result<PagedList<FertilizerDto>>> Handle(GetFertilizersListQuery query, CancellationToken ct)
        => Result.Success(await fertilizers.SearchAsync(
            new FertilizerSearchCriteria(CatalogSearchCriteria.From(query), query.Class, query.SupplierId, query.DistributionForm), ct));
}

internal sealed class GetFertilizerByIdQueryHandler(IFertilizerQueryService fertilizers)
    : IRequestHandler<GetFertilizerByIdQuery, Result<FertilizerDetailDto>>
{
    public async Task<Result<FertilizerDetailDto>> Handle(GetFertilizerByIdQuery query, CancellationToken ct)
    {
        var entity = await fertilizers.FindByIdAsync(query.Id, ct);
        return entity is null ? Result.Failure<FertilizerDetailDto>(FertilizerErrors.NotFound) : Result.Success(entity);
    }
}

// GET /api/v1/nong-nghiep/fertilizers/export — catalog.md §6. ICommand<ExportFile> vì xuất ghi dòng nhật ký (ADR-0066).
public sealed record ExportFertilizersCommand(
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

// Bảng cột xuất — đúng các cột của danh sách (PB-US-01), theo thứ tự lưới; tiếng Việt cả tiêu đề lẫn giá trị.
internal static class FertilizerExport
{
    public static readonly ExportDefinition<FertilizerDto> Definition = new(
        "phan-bon",
        "nong-nghiep.fertilizer.export",
        "nong-nghiep.fertilizer",
        new ExportColumn<FertilizerDto>("code", "Mã phân bón", f => f.Code),
        new ExportColumn<FertilizerDto>("name", "Tên phân bón", f => f.Name),
        new ExportColumn<FertilizerDto>("class", "Phân loại phân bón", f => ViExportText.MaterialClass(f.Class)),
        new ExportColumn<FertilizerDto>("supplier", "Doanh nghiệp vật tư đầu vào", f => f.SupplierName),
        new ExportColumn<FertilizerDto>("source", "Nguồn dữ liệu", f => ViExportText.Source(f.Source)),
        new ExportColumn<FertilizerDto>("isActive", "Trạng thái", f => ViExportText.Status(f.IsActive)));
}

internal sealed class ExportFertilizersCommandValidator : CatalogExportQueryValidator<ExportFertilizersCommand>
{
    public ExportFertilizersCommandValidator()
        : base(FertilizerExport.Definition.ColumnKeys, FertilizerRules.ExtraSortBy)
    {
        RuleFor(x => x.Class).FilterChoice(MaterialChoices.FertilizerClasses);
        RuleFor(x => x.DistributionForm).FilterChoice(MaterialChoices.DistributionForms);
    }
}

internal sealed class ExportFertilizersCommandHandler(IFertilizerQueryService fertilizers, ExportExecutor executor)
    : IRequestHandler<ExportFertilizersCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportFertilizersCommand command, CancellationToken ct)
    {
        var criteria = new FertilizerSearchCriteria(CatalogExportCriteria.From(command), command.Class, command.SupplierId, command.DistributionForm);

        return await executor.ExecuteAsync(
            FertilizerExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            CatalogExportCriteria.AuditFilter(
                criteria.Base,
                new KeyValuePair<string, object?>("class", criteria.Class),
                new KeyValuePair<string, object?>("supplierId", criteria.SupplierId),
                new KeyValuePair<string, object?>("distributionForm", criteria.DistributionForm)),
            token => fertilizers.CountAsync(criteria, token),
            (maxRows, token) => fertilizers.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
