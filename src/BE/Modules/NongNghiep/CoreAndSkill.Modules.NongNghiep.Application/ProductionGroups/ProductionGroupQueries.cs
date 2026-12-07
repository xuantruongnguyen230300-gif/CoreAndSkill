using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.ProductionGroups;

// GET /api/v1/nong-nghiep/production-groups — docs/contracts/du-an/production-groups.md §1. Không có xuất tệp (P1-Q29).
public sealed record GetProductionGroupsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    Guid? CropSpeciesId = null,
    string? Standard = null,
    string? ProvinceCode = null,
    bool? IsPublic = null,
    bool? IsActive = null) : IOrgListQuery, IQuery<PagedList<ProductionGroupDto>>;

public sealed record GetProductionGroupByIdQuery(Guid Id) : IQuery<ProductionGroupDto>;

internal sealed class GetProductionGroupsListQueryValidator : OrgListQueryValidator<GetProductionGroupsListQuery>
{
    public GetProductionGroupsListQueryValidator()
        : base(ProductionGroupRules.SortByAllowlist)
    {
        RuleFor(x => x.Standard)
            .Must(standard => standard is null || ProductionStandards.Choices.Contains(standard))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.ProvinceCode).MaximumLength(Domain.Addresses.AdministrativeAddress.CodeMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal sealed class GetProductionGroupsListQueryHandler(IProductionGroupQueryService groups)
    : IRequestHandler<GetProductionGroupsListQuery, Result<PagedList<ProductionGroupDto>>>
{
    public async Task<Result<PagedList<ProductionGroupDto>>> Handle(GetProductionGroupsListQuery query, CancellationToken ct)
    {
        // `standard` đã qua validator nên là mã hợp lệ (hay null); chuẩn hoá về mã để so đúng cột.
        string? standard = null;
        if (query.Standard is not null)
            ProductionStandards.Choices.TryNormalize(query.Standard, out standard);

        var criteria = new ProductionGroupSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? ProductionGroupRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText,
            query.CropSpeciesId,
            standard,
            query.ProvinceCode,
            query.IsPublic,
            query.IsActive);

        return Result.Success(await groups.SearchAsync(criteria, ct));
    }
}

internal sealed class GetProductionGroupByIdQueryHandler(IProductionGroupQueryService groups)
    : IRequestHandler<GetProductionGroupByIdQuery, Result<ProductionGroupDto>>
{
    public async Task<Result<ProductionGroupDto>> Handle(GetProductionGroupByIdQuery query, CancellationToken ct)
    {
        var group = await groups.FindByIdAsync(query.Id, ct);
        return group is null ? Result.Failure<ProductionGroupDto>(ProductionGroupErrors.NotFound) : Result.Success(group);
    }
}
