using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

internal sealed class GetTeacherByIdQueryHandler(ITeacherQueryService teachers)
    : IRequestHandler<GetTeacherByIdQuery, Result<TeacherDto>>
{
    public async Task<Result<TeacherDto>> Handle(GetTeacherByIdQuery query, CancellationToken ct)
    {
        var teacher = await teachers.FindByIdAsync(query.Id, ct);
        return teacher is null ? Result.Failure<TeacherDto>(TeacherErrors.NotFound) : Result.Success(teacher);
    }
}
