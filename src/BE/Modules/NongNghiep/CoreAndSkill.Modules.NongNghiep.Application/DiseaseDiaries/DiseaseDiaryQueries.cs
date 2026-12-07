using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseDiaries;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.DiseaseDiaries;

// GET /api/v1/nong-nghiep/disease-diaries — docs/contracts/du-an/disease-diaries.md §2. `RequisitionStatus` lặp được (HOẶC).
public sealed record GetDiseaseDiariesListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = true,
    string? SearchText = null,
    IReadOnlyList<string>? RequisitionStatus = null,
    Guid? SeasonId = null,
    Guid? HouseholdId = null,
    Guid? PlotId = null,
    Guid? DiseaseId = null,
    DateOnly? RecordedFrom = null,
    DateOnly? RecordedTo = null) : IOrgListQuery, IQuery<PagedList<DiseaseDiaryDto>>;

// §3.
public sealed record GetDiseaseDiaryByIdQuery(Guid Id) : IQuery<DiseaseDiaryDto>;

internal sealed class GetDiseaseDiariesListQueryValidator : OrgListQueryValidator<GetDiseaseDiariesListQuery>
{
    public GetDiseaseDiariesListQueryValidator()
        : base(DiseaseDiaryRules.SortByAllowlist)
    {
        RuleFor(x => x.RequisitionStatus!)
            .Must(values => values is null || values.All(v => RequisitionStatuses.All.Contains(v?.Trim().ToUpperInvariant() ?? string.Empty)))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("RequisitionStatus");

        RuleFor(x => x.RecordedTo)
            .Must((model, value) => value is null || model.RecordedFrom is not { } start || start <= value).WithErrorCode(CommonErrors.DateRangeInvalid.Code)
            .OverridePropertyName("RecordedTo");
    }
}

internal sealed class GetDiseaseDiariesListQueryHandler(IDiseaseDiaryQueryService diaries)
    : IRequestHandler<GetDiseaseDiariesListQuery, Result<PagedList<DiseaseDiaryDto>>>
{
    public async Task<Result<PagedList<DiseaseDiaryDto>>> Handle(GetDiseaseDiariesListQuery query, CancellationToken ct)
    {
        var statuses = query.RequisitionStatus is null ? [] : (IReadOnlyList<string>)[.. query.RequisitionStatus.Select(v => v.Trim().ToUpperInvariant()).Distinct()];
        var criteria = new DiseaseDiarySearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? DiseaseDiaryRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText,
            statuses,
            query.SeasonId,
            query.HouseholdId,
            query.PlotId,
            query.DiseaseId,
            query.RecordedFrom,
            query.RecordedTo);

        return Result.Success(await diaries.SearchAsync(criteria, ct));
    }
}

internal sealed class GetDiseaseDiaryByIdQueryHandler(IDiseaseDiaryQueryService diaries)
    : IRequestHandler<GetDiseaseDiaryByIdQuery, Result<DiseaseDiaryDto>>
{
    public async Task<Result<DiseaseDiaryDto>> Handle(GetDiseaseDiaryByIdQuery query, CancellationToken ct)
    {
        var diary = await diaries.FindByIdAsync(query.Id, ct);
        return diary is null ? Result.Failure<DiseaseDiaryDto>(DiseaseDiaryErrors.NotFound) : Result.Success(diary);
    }
}
