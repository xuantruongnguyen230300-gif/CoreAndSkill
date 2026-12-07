using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

internal sealed class UpdateSubjectCommandHandler(ISubjectRepository subjects)
    : IRequestHandler<UpdateSubjectCommand, Result>
{
    public async Task<Result> Handle(UpdateSubjectCommand command, CancellationToken ct)
    {
        var subject = await subjects.FindByIdAsync(command.Id, ct);
        if (subject is null)
            return Result.Failure(SubjectErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        subjects.SetExpectedVersion(subject, version);

        // MH-BR-01 (đổi 2026-11-21, Q-16): tên môn được trùng nên không kiểm trùng tên.
        return subject.Rename(command.Name);
    }
}
