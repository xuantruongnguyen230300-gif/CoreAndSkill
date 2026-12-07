using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

internal sealed class GetStudentByIdQueryHandler(IStudentQueryService students)
    : IRequestHandler<GetStudentByIdQuery, Result<StudentDto>>
{
    public async Task<Result<StudentDto>> Handle(GetStudentByIdQuery query, CancellationToken ct)
    {
        var student = await students.FindByIdAsync(query.Id, ct);
        return student is null ? Result.Failure<StudentDto>(StudentErrors.NotFound) : Result.Success(student);
    }
}
