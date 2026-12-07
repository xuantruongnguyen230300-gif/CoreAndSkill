using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

internal sealed class GetTeachersListQueryHandler(ITeacherQueryService teachers)
    : IRequestHandler<GetTeachersListQuery, Result<PagedList<TeacherDto>>>
{
    public async Task<Result<PagedList<TeacherDto>>> Handle(GetTeachersListQuery query, CancellationToken ct)
    {
        // Validator đã chặn mã lạ nên TryParse ở đây luôn thành công.
        TeacherStatusFilter.TryParse(query.Status, out var statuses);

        var criteria = new TeacherSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? TeacherRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText,
            statuses);

        return Result.Success(await teachers.SearchAsync(criteria, ct));
    }
}
