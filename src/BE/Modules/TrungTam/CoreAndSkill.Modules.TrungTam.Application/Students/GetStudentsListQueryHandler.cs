using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

internal sealed class GetStudentsListQueryHandler(IStudentQueryService students)
    : IRequestHandler<GetStudentsListQuery, Result<PagedList<StudentDto>>>
{
    public async Task<Result<PagedList<StudentDto>>> Handle(GetStudentsListQuery query, CancellationToken ct)
    {
        // Validator đã chặn mã lạ nên TryParse ở đây luôn thành công.
        StudentStatusFilter.TryParse(query.Status, out var statuses);

        var criteria = new StudentSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? StudentRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText,
            statuses);

        return Result.Success(await students.SearchAsync(criteria, ct));
    }
}
