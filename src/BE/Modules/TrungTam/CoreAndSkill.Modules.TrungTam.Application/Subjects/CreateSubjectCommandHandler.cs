using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Subjects;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

internal sealed class CreateSubjectCommandHandler(ISubjectRepository subjects)
    : IRequestHandler<CreateSubjectCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateSubjectCommand command, CancellationToken ct)
    {
        var created = Subject.Create(command.Name);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        // MH-BR-01 (đổi 2026-11-21, Q-16): tên môn được trùng — nhiều ca của một môn là nhiều Lớp học — nên không kiểm trùng tên.
        var subject = created.Value;
        await subjects.AddAsync(subject, ct);
        return Result.Success(new CreatedIdDto(subject.Id));
    }
}
