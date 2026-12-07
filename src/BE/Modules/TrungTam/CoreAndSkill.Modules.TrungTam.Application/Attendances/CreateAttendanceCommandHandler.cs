using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Attendances;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Attendances;

internal sealed class CreateAttendanceCommandHandler(IAttendanceRepository attendance)
    : IRequestHandler<CreateAttendanceCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateAttendanceCommand command, CancellationToken ct)
    {
        // Validator đã chặn lớp, ngày vắng và ngày tương lai nên `!.Value` luôn có giá trị (DD-BR-03).
        var classId = command.ClassId!.Value;
        var sessionDate = command.SessionDate!.Value;

        if (!await attendance.ClassExistsAsync(classId, ct))
            return Result.Failure<CreatedIdDto>(AttendanceErrors.ClassNotFound);

        // DD-BR-02, DD-AC-01.4: mỗi lớp tối đa một buổi mỗi ngày. Buổi đã có (người khác lưu trước) thì KHÔNG tạo buổi thứ hai và KHÔNG đè
        // im lặng: trả 409 để màn tải lại thấy dữ liệu của người lưu trước. Hai lượt cùng tạo đồng thời còn bị index unique
        // ux_class_session_tenant_class_date_active chặn ở database.
        if (await attendance.SessionExistsAsync(classId, sessionDate, ct))
            return Result.Failure<CreatedIdDto>(CommonErrors.ConcurrencyConflict);

        // DD-BR-02: đúng các học sinh có ghi danh hiệu lực vào ngày buổi — không thiếu, không thừa.
        var roster = await attendance.GetRosterAsync(classId, sessionDate, ct);
        var inputs = AttendanceFieldRules.ToInputs(command.Rows);
        var rosterError = AttendanceRules.CheckRoster(roster, inputs.Select(i => i.EnrollmentId).ToList());
        if (rosterError is not null)
            return Result.Failure<CreatedIdDto>(rosterError);

        var created = ClassSession.Create(classId, sessionDate, command.Note, inputs);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        // Hai lượt cùng tạo buổi của một (lớp, ngày) chạy đồng thời: lượt thua vướng index unique ở lúc lưu sớm này — cùng 409 như khi tự thấy buổi đã có.
        if (!await attendance.AddAsync(created.Value, ct))
            return Result.Failure<CreatedIdDto>(CommonErrors.ConcurrencyConflict);

        return Result.Success(new CreatedIdDto(created.Value.Id));
    }
}
