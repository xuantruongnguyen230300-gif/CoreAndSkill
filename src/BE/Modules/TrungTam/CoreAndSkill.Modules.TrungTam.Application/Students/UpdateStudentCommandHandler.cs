using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Application.Enrollments;
using CoreAndSkill.Modules.TrungTam.Domain.Enrollments;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

internal sealed class UpdateStudentCommandHandler(
    IStudentRepository students,
    IEnrollmentRepository enrollments,
    TimeProvider timeProvider)
    : IRequestHandler<UpdateStudentCommand, Result>
{
    public async Task<Result> Handle(UpdateStudentCommand command, CancellationToken ct)
    {
        var student = await students.FindByIdAsync(command.Id, ct);
        if (student is null)
            return Result.Failure(StudentErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        students.SetExpectedVersion(student, version);

        // Validator đã chặn Status sai nên TryParse luôn thành công.
        StudentStatusCodes.TryParse(command.Status, out var status);

        var updated = student.Update(
            command.FullName,
            command.BirthDate,
            command.SchoolClass,
            command.ParentName,
            command.ParentPhone,
            command.Note,
            status);
        if (updated.IsFailure)
            return updated;

        // HS-BR-04: sang Bảo lưu/Nghỉ mà người dùng chọn "đóng" thì đặt ngày ra cho mọi ghi danh đang mở — cùng giao dịch với lượt lưu
        // hồ sơ (TransactionBehavior chỉ commit khi Result thành công), nên không có học sinh đã Bảo lưu mà ghi danh chưa đóng. Chọn
        // "giữ nguyên" (không gửi hoặc false) thì không đụng ghi danh. Khoản phải thu đã tạo giữ nguyên — không đụng tới.
        if (status != StudentStatus.Studying && command.CloseEnrollments == true)
        {
            var open = await enrollments.GetOpenByStudentAsync(student.Id, ct);

            // Không gửi ngày ra thì lấy max(hôm nay +07:00, ngày vào muộn nhất của các ghi danh đang mở) — chốt 21/11/2026: ghi danh vào
            // sau "hôm nay" (đặt trước ngày vào) không bị đóng với ngày ra trước ngày vào.
            var endDate = command.EnrollmentEndDate ?? DefaultEndDate(open);

            // Cùng luật với Sửa ghi danh (chốt 21/11/2026): ngày ra mới không được bỏ rơi buổi đã điểm danh. Cộng số buổi của mọi ghi danh.
            var outside = 0;
            foreach (var enrollment in open)
                outside += await enrollments.CountAttendedSessionsOutsideAsync(enrollment.Id, enrollment.StartDate, endDate, ct);

            if (outside > 0)
                return Result.Failure(EnrollmentErrors.SessionsOutOfRange.WithParams(("SessionCount", outside)));

            foreach (var enrollment in open)
            {
                var closed = enrollment.Close(endDate);
                if (closed.IsFailure)
                    return closed;
            }
        }

        return Result.Success();
    }

    // max(hôm nay theo giờ trung tâm, ngày vào muộn nhất của các ghi danh đang mở); không có ghi danh mở thì hôm nay (không dùng tới).
    private DateOnly DefaultEndDate(IReadOnlyList<Enrollment> open)
    {
        var today = Today();
        return open.Count == 0 ? today : DateOnly.FromDayNumber(Math.Max(today.DayNumber, open.Max(e => e.StartDate.DayNumber)));
    }

    // Hôm nay theo giờ của trung tâm (StudentRules.CenterUtcOffset) — ngày ra mặc định khi đóng ghi danh.
    private DateOnly Today()
        => DateOnly.FromDateTime(timeProvider.GetUtcNow().ToOffset(StudentRules.CenterUtcOffset).DateTime);
}
