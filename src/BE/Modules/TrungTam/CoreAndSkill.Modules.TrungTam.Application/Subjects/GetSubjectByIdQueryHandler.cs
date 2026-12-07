using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

internal sealed class GetSubjectByIdQueryHandler(ISubjectQueryService subjects)
    : IRequestHandler<GetSubjectByIdQuery, Result<SubjectDto>>
{
    public async Task<Result<SubjectDto>> Handle(GetSubjectByIdQuery query, CancellationToken ct)
    {
        var subject = await subjects.FindByIdAsync(query.Id, ct);
        return subject is null ? Result.Failure<SubjectDto>(SubjectErrors.NotFound) : Result.Success(subject);
    }
}
