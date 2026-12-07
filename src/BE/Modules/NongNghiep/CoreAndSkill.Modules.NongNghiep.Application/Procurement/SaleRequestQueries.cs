using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Procurement;

// GET /api/v1/nong-nghiep/sale-requests — docs/contracts/du-an/sale-requests.md §2. `Status` nhiều giá trị (HOẶC): lặp tham số hoặc nối dấu phẩy (StatusFilter). Tài khoản liên kết nông hộ chỉ thấy phiếu của hộ mình (bộ lọc HouseholdScope); nhân viên thấy mọi hộ của đơn vị (YCBH-AC-02.5).
public sealed record GetSaleRequestsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = true,
    string? SearchText = null,
    IReadOnlyList<string>? Status = null,
    Guid? SeasonId = null,
    Guid? ProductionGroupId = null,
    Guid? HouseholdId = null,
    DateOnly? SubmittedFrom = null,
    DateOnly? SubmittedTo = null) : IOrgListQuery, IQuery<PagedList<SaleRequestDto>>;

// GET /api/v1/nong-nghiep/sale-requests/{id} — §3.
public sealed record GetSaleRequestByIdQuery(Guid Id) : IQuery<SaleRequestDto>;

internal sealed class GetSaleRequestsListQueryValidator : OrgListQueryValidator<GetSaleRequestsListQuery>
{
    public GetSaleRequestsListQueryValidator()
        : base(SaleRequestRules.SortByAllowlist)
    {
        RuleFor(x => x.Status)
            .Must(values => StatusFilter.AreAllowed(values, SaleRequestStatus.All)).WithErrorCode(CommonErrors.Format.Code);

        // Khoảng ngày không đảo: `from > to` là DATE_RANGE_INVALID ở khoá `SubmittedTo` (C4).
        RuleFor(x => x.SubmittedTo)
            .Must((model, value) => value is null || model.SubmittedFrom is not { } start || start <= value).WithErrorCode(CommonErrors.DateRangeInvalid.Code);
    }
}

internal sealed class GetSaleRequestsListQueryHandler(ISaleRequestQueryService requests)
    : IRequestHandler<GetSaleRequestsListQuery, Result<PagedList<SaleRequestDto>>>
{
    public async Task<Result<PagedList<SaleRequestDto>>> Handle(GetSaleRequestsListQuery query, CancellationToken ct)
    {
        var criteria = new SaleRequestSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? SaleRequestRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText,
            StatusFilter.Normalize(query.Status),
            query.SeasonId,
            query.ProductionGroupId,
            query.HouseholdId,
            query.SubmittedFrom,
            query.SubmittedTo);

        return Result.Success(await requests.SearchAsync(criteria, ct));
    }
}

internal sealed class GetSaleRequestByIdQueryHandler(ISaleRequestQueryService requests)
    : IRequestHandler<GetSaleRequestByIdQuery, Result<SaleRequestDto>>
{
    public async Task<Result<SaleRequestDto>> Handle(GetSaleRequestByIdQuery query, CancellationToken ct)
    {
        var request = await requests.FindByIdAsync(query.Id, ct);
        return request is null ? Result.Failure<SaleRequestDto>(SaleRequestErrors.NotFound) : Result.Success(request);
    }
}
