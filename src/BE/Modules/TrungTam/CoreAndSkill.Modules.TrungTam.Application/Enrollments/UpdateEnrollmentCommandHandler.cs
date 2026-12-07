using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

internal sealed class UpdateEnrollmentCommandHandler(IEnrollmentRepository enrollments)
    : IRequestHandler<UpdateEnrollmentCommand, Result>
{
    public async Task<Result> Handle(UpdateEnrollmentCommand command, CancellationToken ct)
    {
        var enrollment = await enrollments.FindByIdAsync(command.Id, ct);
        if (enrollment is null)
            return Result.Failure(EnrollmentErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        enrollments.SetExpectedVersion(enrollment, version);

        // Mở lại (xoá ngày ra của ghi danh đã đóng) thì học sinh phải đang Đang học — cùng lỗi, cùng GD-BR-03 như lúc ghi danh mới
        // (chốt 21/11/2026). Ghi danh đang mở mà chỉ sửa ghi chú / ngày vào không phải mở lại nên không kiểm.
        if (!enrollment.IsOpen && command.EndDate is null)
        {
            var student = await enrollments.GetStudentBriefAsync(enrollment.StudentId, ct);
            if (student is null)
                return Result.Failure(EnrollmentErrors.StudentNotFound);

            if (student.Status != StudentStatus.Studying)
                return Result.Failure(EnrollmentErrors.StudentNotStudying.WithParams(("Name", student.FullName)));
        }

        // Validator đã chặn ngày vào vắng. GD-BR-02: khoảng mới không trùng / chồng ghi danh KHÁC của cùng (học sinh, lớp).
        var startDate = command.StartDate!.Value;
        var spans = await enrollments.GetSpansAsync(enrollment.StudentId, enrollment.ClassId, excludeId: enrollment.Id, ct);
        var placementError = EnrollmentRules.CheckPlacement(spans, startDate, command.EndDate, reportDuplicateOpen: false);
        if (placementError is not null)
            return Result.Failure(placementError);

        // Chốt 21/11/2026: khoảng ngày mới không được bỏ rơi buổi đã điểm danh của ghi danh này. Chỉ đếm khi ngày đổi — thân y hệt bản
        // đang lưu thì khoảng cũ đã hợp lệ (buổi cũ nằm trong), khỏi tốn một câu truy vấn.
        if (startDate != enrollment.StartDate || command.EndDate != enrollment.EndDate)
        {
            var outside = await enrollments.CountAttendedSessionsOutsideAsync(enrollment.Id, startDate, command.EndDate, ct);
            if (outside > 0)
                return Result.Failure(EnrollmentErrors.SessionsOutOfRange.WithParams(("SessionCount", outside)));
        }

        // Mở lại phải đọc TRƯỚC khi Update đổi ngày ra.
        var reopening = !enrollment.IsOpen && command.EndDate is null;

        var updated = enrollment.Update(startDate, command.EndDate, command.Note);
        if (updated.IsFailure)
            return updated;

        // Hai lượt cùng mở lại ghi danh của một cặp (học sinh, lớp), hay mở lại trong khi một lượt khác vừa ghi danh mới mở, chạy đồng thời: lượt thua
        // vướng index unique ở lúc lưu sớm này. 409 CORE.CONCURRENCY.CONFLICT, không START_DATE_OVERLAP — dựng messageParams của nó phải đọc database sau
        // lượt hỏng. Không đọc, không ghi gì sau đó.
        if (reopening && !await enrollments.FlushReopenAsync(ct))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        return updated;
    }
}
