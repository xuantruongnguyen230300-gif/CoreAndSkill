using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.ControlPlans;

// GET /api/v1/nong-nghiep/control-plans — docs/contracts/du-an/control-plans.md §1. Lọc `status` (năm mã), `from`/`to` (khoảng ngày giao), `assessorUserId`.
public sealed record GetControlPlansListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Status = null,
    DateOnly? From = null,
    DateOnly? To = null,
    Guid? AssessorUserId = null) : IQuery<PagedList<ControlPlanDto>>;

// GET /api/v1/nong-nghiep/control-plans/{id} — §2.
public sealed record GetControlPlanByIdQuery(Guid Id) : IQuery<ControlPlanDto>;

// GET /api/v1/nong-nghiep/control-plans/assessor-options — §8. Ô chọn người phụ trách: người dùng Hoạt động của đơn vị.
public sealed record GetControlPlanAssessorOptionsQuery(string? SearchText = null, int Page = 1, int PageSize = 20) : IQuery<PagedList<UserOptionDto>>;

internal sealed class GetControlPlansListQueryValidator : AbstractValidator<GetControlPlansListQuery>
{
    public GetControlPlansListQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SortBy).Must(sortBy => sortBy is null || ControlPlanRules.SortByAllowlist.Contains(sortBy)).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(ControlPlanRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.Status).Must(status => status is null || ControlPlanStatus.All.Contains(status)).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.To).Must((query, to) => to is null || query.From is null || to >= query.From).WithErrorCode(CommonErrors.Format.Code);
    }
}

internal sealed class GetControlPlanAssessorOptionsQueryValidator : AbstractValidator<GetControlPlanAssessorOptionsQuery>
{
    public GetControlPlanAssessorOptionsQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(ControlPlanRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal sealed class GetControlPlansListQueryHandler(IControlPlanQueryService plans)
    : IRequestHandler<GetControlPlansListQuery, Result<PagedList<ControlPlanDto>>>
{
    public async Task<Result<PagedList<ControlPlanDto>>> Handle(GetControlPlansListQuery query, CancellationToken ct)
        => Result.Success(await plans.SearchAsync(
            new ControlPlanSearchCriteria(
                query.Page, query.PageSize, query.SortBy ?? ControlPlanRules.DefaultSortBy, query.SortDescending, query.SearchText, query.Status, query.From, query.To, query.AssessorUserId),
            ct));
}

internal sealed class GetControlPlanByIdQueryHandler(IControlPlanQueryService plans)
    : IRequestHandler<GetControlPlanByIdQuery, Result<ControlPlanDto>>
{
    public async Task<Result<ControlPlanDto>> Handle(GetControlPlanByIdQuery query, CancellationToken ct)
    {
        var plan = await plans.FindByIdAsync(query.Id, ct);
        return plan is null ? Result.Failure<ControlPlanDto>(ControlPlanErrors.NotFound) : Result.Success(plan);
    }
}

internal sealed class GetControlPlanAssessorOptionsQueryHandler(IControlPlanQueryService plans)
    : IRequestHandler<GetControlPlanAssessorOptionsQuery, Result<PagedList<UserOptionDto>>>
{
    public async Task<Result<PagedList<UserOptionDto>>> Handle(GetControlPlanAssessorOptionsQuery query, CancellationToken ct)
        => Result.Success(await plans.SearchUserOptionsAsync(query.SearchText, query.Page, query.PageSize, ct));
}
