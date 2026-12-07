using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Plots;

// GET /api/v1/nong-nghiep/plots — docs/contracts/du-an/gardens.md §1. Tài khoản liên kết nông hộ chỉ thấy vườn của hộ mình qua bộ lọc `HouseholdScope`.
public sealed record GetPlotsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    Guid? HouseholdId = null,
    Guid? ProductionGroupId = null,
    bool? IsActive = null) : IOrgListQuery, IQuery<PagedList<PlotDto>>;

public sealed record GetPlotByIdQuery(Guid Id) : IQuery<PlotDto>;

internal sealed class GetPlotsListQueryValidator : OrgListQueryValidator<GetPlotsListQuery>
{
    public GetPlotsListQueryValidator()
        : base(PlotRules.SortByAllowlist)
    {
    }
}

internal sealed class GetPlotsListQueryHandler(IPlotQueryService plots)
    : IRequestHandler<GetPlotsListQuery, Result<PagedList<PlotDto>>>
{
    public async Task<Result<PagedList<PlotDto>>> Handle(GetPlotsListQuery query, CancellationToken ct)
        => Result.Success(await plots.SearchAsync(
            new PlotSearchCriteria(
                query.Page,
                query.PageSize,
                query.SortBy ?? PlotRules.DefaultSortBy,
                query.SortDescending,
                query.SearchText,
                query.HouseholdId,
                query.ProductionGroupId,
                query.IsActive),
            ct));
}

internal sealed class GetPlotByIdQueryHandler(IPlotQueryService plots)
    : IRequestHandler<GetPlotByIdQuery, Result<PlotDto>>
{
    public async Task<Result<PlotDto>> Handle(GetPlotByIdQuery query, CancellationToken ct)
    {
        var plot = await plots.FindByIdAsync(query.Id, ct);
        return plot is null ? Result.Failure<PlotDto>(PlotErrors.NotFound) : Result.Success(plot);
    }
}
