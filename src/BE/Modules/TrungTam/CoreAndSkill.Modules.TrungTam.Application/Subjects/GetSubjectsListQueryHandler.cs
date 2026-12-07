using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

internal sealed class GetSubjectsListQueryHandler(ISubjectQueryService subjects)
    : IRequestHandler<GetSubjectsListQuery, Result<PagedList<SubjectDto>>>
{
    public async Task<Result<PagedList<SubjectDto>>> Handle(GetSubjectsListQuery query, CancellationToken ct)
    {
        var criteria = new SubjectSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? SubjectRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText);

        return Result.Success(await subjects.SearchAsync(criteria, ct));
    }
}
