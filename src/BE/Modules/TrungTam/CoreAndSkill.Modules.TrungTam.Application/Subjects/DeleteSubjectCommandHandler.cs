using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

internal sealed class DeleteSubjectCommandHandler(ISubjectRepository subjects)
    : IRequestHandler<DeleteSubjectCommand, Result>
{
    public async Task<Result> Handle(DeleteSubjectCommand command, CancellationToken ct)
    {
        var subject = await subjects.FindByIdAsync(command.Id, ct);
        if (subject is null)
            return Result.Failure(SubjectErrors.NotFound);

        // MH-BR-03: còn lớp hoặc giáo viên dùng thì không xoá.
        var usage = await subjects.GetUsageAsync(subject.Id, ct);
        if (usage.IsInUse)
        {
            return Result.Failure(SubjectErrors.InUse.WithParams(
                ("Name", subject.Name),
                ("ClassCount", usage.ClassCount),
                ("TeacherCount", usage.TeacherCount)));
        }

        subject.Remove();
        return Result.Success();
    }
}
