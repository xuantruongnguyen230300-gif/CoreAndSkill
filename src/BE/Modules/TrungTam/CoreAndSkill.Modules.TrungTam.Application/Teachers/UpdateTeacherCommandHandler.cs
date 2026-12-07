using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

internal sealed class UpdateTeacherCommandHandler(ITeacherRepository teachers)
    : IRequestHandler<UpdateTeacherCommand, Result>
{
    public async Task<Result> Handle(UpdateTeacherCommand command, CancellationToken ct)
    {
        var teacher = await teachers.FindByIdAsync(command.Id, ct);
        if (teacher is null)
            return Result.Failure(TeacherErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        teachers.SetExpectedVersion(teacher, version);

        // GV-BR-03: mỗi môn dạy phải là môn có thật của trung tâm.
        if (!await teachers.AllSubjectsExistAsync(command.SubjectIds, ct))
            return Result.Failure(TeacherErrors.SubjectNotFound);

        // Validator đã chặn Status sai nên TryParse luôn thành công. Đổi sang Đã nghỉ không đụng tới lớp cũ (GV-BR-02).
        TeacherStatusCodes.TryParse(command.Status, out var status);

        return teacher.Update(command.FullName, command.Phone, status, command.Note, command.SubjectIds);
    }
}
