using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

internal sealed class CreateTeacherCommandHandler(ITeacherRepository teachers)
    : IRequestHandler<CreateTeacherCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateTeacherCommand command, CancellationToken ct)
    {
        // GV-BR-03: mỗi môn dạy phải là môn có thật của trung tâm.
        if (!await teachers.AllSubjectsExistAsync(command.SubjectIds, ct))
            return Result.Failure<CreatedIdDto>(TeacherErrors.SubjectNotFound);

        var created = Teacher.Create(command.FullName, command.Phone, command.Note, command.SubjectIds);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        await teachers.AddAsync(created.Value, ct);
        return Result.Success(new CreatedIdDto(created.Value.Id));
    }
}
