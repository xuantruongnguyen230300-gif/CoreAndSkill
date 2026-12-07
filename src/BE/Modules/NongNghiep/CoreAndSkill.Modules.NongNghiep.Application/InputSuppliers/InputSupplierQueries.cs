using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.InputSuppliers;

// GET /api/v1/nong-nghiep/input-suppliers — docs/contracts/du-an/input-suppliers.md §2, khuôn catalog.md §1. Không bộ lọc riêng. Không có xuất tệp (không có khoá `export`).
public sealed record GetInputSuppliersListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null) : ICatalogListQuery, IQuery<PagedList<InputSupplierDto>>;

public sealed record GetInputSupplierByIdQuery(Guid Id) : IQuery<InputSupplierDto>;

internal sealed class GetInputSuppliersListQueryValidator : CatalogListQueryValidator<GetInputSuppliersListQuery>
{
    public GetInputSuppliersListQueryValidator()
        : base(InputSupplierRules.ExtraSortBy)
    {
    }
}

internal sealed class GetInputSuppliersListQueryHandler(IInputSupplierQueryService suppliers)
    : IRequestHandler<GetInputSuppliersListQuery, Result<PagedList<InputSupplierDto>>>
{
    public async Task<Result<PagedList<InputSupplierDto>>> Handle(GetInputSuppliersListQuery query, CancellationToken ct)
        => Result.Success(await suppliers.SearchAsync(CatalogSearchCriteria.From(query), ct));
}

internal sealed class GetInputSupplierByIdQueryHandler(IInputSupplierQueryService suppliers)
    : IRequestHandler<GetInputSupplierByIdQuery, Result<InputSupplierDto>>
{
    public async Task<Result<InputSupplierDto>> Handle(GetInputSupplierByIdQuery query, CancellationToken ct)
    {
        var entity = await suppliers.FindByIdAsync(query.Id, ct);
        return entity is null ? Result.Failure<InputSupplierDto>(InputSupplierErrors.NotFound) : Result.Success(entity);
    }
}
