using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

internal sealed class CreateStudentCommandHandler(IStudentRepository students)
    : IRequestHandler<CreateStudentCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateStudentCommand command, CancellationToken ct)
    {
        var created = Student.Create(
            command.FullName,
            command.BirthDate,
            command.SchoolClass,
            command.ParentName,
            command.ParentPhone,
            command.Note);

        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        await students.AddAsync(created.Value, ct);
        return Result.Success(new CreatedIdDto(created.Value.Id));
    }
}
