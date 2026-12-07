using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Application.Students;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

internal sealed class GetEnrollmentsListQueryHandler(IEnrollmentQueryService enrollments)
    : IRequestHandler<GetEnrollmentsListQuery, Result<PagedList<EnrollmentDto>>>
{
    public async Task<Result<PagedList<EnrollmentDto>>> Handle(GetEnrollmentsListQuery query, CancellationToken ct)
    {
        var criteria = new EnrollmentSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? EnrollmentRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText,
            query.ClassId,
            query.StudentId);

        return Result.Success(await enrollments.SearchAsync(criteria, ct));
    }
}

internal sealed class GetEnrollmentByIdQueryHandler(IEnrollmentQueryService enrollments)
    : IRequestHandler<GetEnrollmentByIdQuery, Result<EnrollmentDto>>
{
    public async Task<Result<EnrollmentDto>> Handle(GetEnrollmentByIdQuery query, CancellationToken ct)
    {
        var found = await enrollments.FindByIdAsync(query.Id, ct);
        return found is null ? Result.Failure<EnrollmentDto>(EnrollmentErrors.NotFound) : Result.Success(found);
    }
}

internal sealed class GetEnrollmentStudentOptionsQueryHandler(IEnrollmentQueryService enrollments)
    : IRequestHandler<GetEnrollmentStudentOptionsQuery, Result<IReadOnlyList<EnrollmentStudentOptionDto>>>
{
    public async Task<Result<IReadOnlyList<EnrollmentStudentOptionDto>>> Handle(
        GetEnrollmentStudentOptionsQuery query, CancellationToken ct)
        => Result.Success(await enrollments.SearchStudentOptionsAsync(query.SearchText, query.Limit, ct));
}

internal sealed class GetStudentOpenEnrollmentsQueryHandler(IEnrollmentQueryService enrollments)
    : IRequestHandler<GetStudentOpenEnrollmentsQuery, Result<IReadOnlyList<StudentOpenEnrollmentDto>>>
{
    public async Task<Result<IReadOnlyList<StudentOpenEnrollmentDto>>> Handle(
        GetStudentOpenEnrollmentsQuery query, CancellationToken ct)
    {
        var open = await enrollments.GetOpenByStudentAsync(query.StudentId, ct);
        return open is null
            ? Result.Failure<IReadOnlyList<StudentOpenEnrollmentDto>>(StudentErrors.NotFound)
            : Result.Success(open);
    }
}
