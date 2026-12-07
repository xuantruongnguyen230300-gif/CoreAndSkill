using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.ControlAssessments;

// GET /api/v1/nong-nghiep/control-assessments — docs/contracts/du-an/control-assessments.md §1. Lọc theo `controlPlanId` (danh sách phiếu của kế hoạch), `householdId` (các lần đánh giá của một nông hộ, DG-AC-03.2), `status`.
public sealed record GetControlAssessmentsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    Guid? ControlPlanId = null,
    Guid? HouseholdId = null,
    string? Status = null) : IQuery<PagedList<ControlAssessmentRowDto>>;

// GET /api/v1/nong-nghiep/control-assessments/{id} — §2.
public sealed record GetControlAssessmentByIdQuery(Guid Id) : IQuery<ControlAssessmentDto>;

// GET /api/v1/nong-nghiep/control-assessments/summary?controlPlanId= — §3. Bốn thẻ kết quả của kế hoạch.
public sealed record GetControlAssessmentSummaryQuery(Guid ControlPlanId) : IQuery<ControlAssessmentSummaryDto>;

internal sealed class GetControlAssessmentsListQueryValidator : AbstractValidator<GetControlAssessmentsListQuery>
{
    public GetControlAssessmentsListQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SortBy).Must(sortBy => sortBy is null || ControlAssessmentRules.SortByAllowlist.Contains(sortBy)).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(ControlAssessmentRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.Status).Must(status => status is null || AssessmentStatus.All.Contains(status)).WithErrorCode(CommonErrors.Format.Code);
    }
}

internal sealed class GetControlAssessmentSummaryQueryValidator : AbstractValidator<GetControlAssessmentSummaryQuery>
{
    public GetControlAssessmentSummaryQueryValidator() => RuleFor(x => x.ControlPlanId).RequiredId();
}

internal sealed class GetControlAssessmentsListQueryHandler(IControlAssessmentQueryService assessments)
    : IRequestHandler<GetControlAssessmentsListQuery, Result<PagedList<ControlAssessmentRowDto>>>
{
    public async Task<Result<PagedList<ControlAssessmentRowDto>>> Handle(GetControlAssessmentsListQuery query, CancellationToken ct)
        => Result.Success(await assessments.SearchAsync(
            new ControlAssessmentSearchCriteria(
                query.Page, query.PageSize, query.SortBy ?? ControlAssessmentRules.DefaultSortBy, query.SortDescending, query.SearchText, query.ControlPlanId, query.HouseholdId, query.Status),
            ct));
}

internal sealed class GetControlAssessmentByIdQueryHandler(IControlAssessmentQueryService assessments)
    : IRequestHandler<GetControlAssessmentByIdQuery, Result<ControlAssessmentDto>>
{
    public async Task<Result<ControlAssessmentDto>> Handle(GetControlAssessmentByIdQuery query, CancellationToken ct)
    {
        var assessment = await assessments.FindByIdAsync(query.Id, ct);
        return assessment is null ? Result.Failure<ControlAssessmentDto>(ControlAssessmentErrors.NotFound) : Result.Success(assessment);
    }
}

internal sealed class GetControlAssessmentSummaryQueryHandler(IControlAssessmentQueryService assessments)
    : IRequestHandler<GetControlAssessmentSummaryQuery, Result<ControlAssessmentSummaryDto>>
{
    public async Task<Result<ControlAssessmentSummaryDto>> Handle(GetControlAssessmentSummaryQuery query, CancellationToken ct)
        => Result.Success(await assessments.SummarizeAsync(query.ControlPlanId, ct));
}
