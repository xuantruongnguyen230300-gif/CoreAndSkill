using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.QuestionGroups;

// GET /api/v1/nong-nghiep/question-groups — docs/contracts/du-an/question-groups.md, khuôn catalog.md §1.
public sealed record GetQuestionGroupsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null) : ICatalogListQuery, IQuery<PagedList<QuestionGroupDto>>;

// GET /api/v1/nong-nghiep/question-groups/{id}.
public sealed record GetQuestionGroupByIdQuery(Guid Id) : IQuery<QuestionGroupDto>;

internal sealed class GetQuestionGroupsListQueryValidator : CatalogListQueryValidator<GetQuestionGroupsListQuery>
{
    public GetQuestionGroupsListQueryValidator()
        : base(QuestionGroupRules.ExtraSortBy)
    {
    }
}

internal sealed class GetQuestionGroupsListQueryHandler(IQuestionGroupQueryService groups)
    : IRequestHandler<GetQuestionGroupsListQuery, Result<PagedList<QuestionGroupDto>>>
{
    public async Task<Result<PagedList<QuestionGroupDto>>> Handle(GetQuestionGroupsListQuery query, CancellationToken ct)
        => Result.Success(await groups.SearchAsync(CatalogSearchCriteria.From(query), ct));
}

internal sealed class GetQuestionGroupByIdQueryHandler(IQuestionGroupQueryService groups)
    : IRequestHandler<GetQuestionGroupByIdQuery, Result<QuestionGroupDto>>
{
    public async Task<Result<QuestionGroupDto>> Handle(GetQuestionGroupByIdQuery query, CancellationToken ct)
    {
        var group = await groups.FindByIdAsync(query.Id, ct);
        return group is null ? Result.Failure<QuestionGroupDto>(QuestionGroupErrors.NotFound) : Result.Success(group);
    }
}
