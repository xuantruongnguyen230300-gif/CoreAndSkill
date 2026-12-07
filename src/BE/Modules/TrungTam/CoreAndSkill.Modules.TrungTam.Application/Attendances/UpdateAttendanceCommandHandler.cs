using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Attendances;

internal sealed class UpdateAttendanceCommandHandler(IAttendanceRepository attendance)
    : IRequestHandler<UpdateAttendanceCommand, Result>
{
    public async Task<Result> Handle(UpdateAttendanceCommand command, CancellationToken ct)
    {
        var session = await attendance.FindByIdAsync(command.Id, ct);
        if (session is null)
            return Result.Failure(AttendanceErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        attendance.SetExpectedVersion(session, version);

        // DD-BR-02: tập học sinh phải khớp ghi danh hiệu lực vào ngày của buổi (ngày buổi không đổi). Buổi cũ vẫn sửa được — không khoá theo
        // thời gian (DD-BR-03).
        var roster = await attendance.GetRosterAsync(session.ClassId, session.SessionDate, ct);
        var inputs = AttendanceFieldRules.ToInputs(command.Rows);
        var rosterError = AttendanceRules.CheckRoster(roster, inputs.Select(i => i.EnrollmentId).ToList());
        if (rosterError is not null)
            return Result.Failure(rosterError);

        return session.Update(command.Note, inputs);
    }
}
