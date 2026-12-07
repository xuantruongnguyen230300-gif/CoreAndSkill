using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

internal sealed class DeleteTeacherCommandHandler(ITeacherRepository teachers)
    : IRequestHandler<DeleteTeacherCommand, Result>
{
    public async Task<Result> Handle(DeleteTeacherCommand command, CancellationToken ct)
    {
        var teacher = await teachers.FindByIdAsync(command.Id, ct);
        if (teacher is null)
            return Result.Failure(TeacherErrors.NotFound);

        // GV-BR-04: đang được gán cho lớp thì không xoá, gợi ý chuyển Đã nghỉ (CH-TB-06).
        var usage = await teachers.GetUsageAsync(teacher.Id, ct);
        if (usage.IsInUse)
        {
            return Result.Failure(TeacherErrors.InUse.WithParams(
                ("Name", teacher.FullName),
                ("ClassCount", usage.ClassCount),
                ("ClassNames", string.Join(", ", usage.ClassNames))));
        }

        teacher.Remove();
        return Result.Success();
    }
}
