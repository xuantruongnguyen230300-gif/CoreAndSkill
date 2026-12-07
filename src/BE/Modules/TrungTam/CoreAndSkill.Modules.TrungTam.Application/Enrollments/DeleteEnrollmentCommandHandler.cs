using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

internal sealed class DeleteEnrollmentCommandHandler(IEnrollmentRepository enrollments)
    : IRequestHandler<DeleteEnrollmentCommand, Result>
{
    public async Task<Result> Handle(DeleteEnrollmentCommand command, CancellationToken ct)
    {
        var enrollment = await enrollments.FindByIdAsync(command.Id, ct);
        if (enrollment is null)
            return Result.Failure(EnrollmentErrors.NotFound);

        // GD-BR-06 / GD-AC-01.10: đã có điểm danh hoặc khoản phải thu thì không xoá, gợi ý ghi ngày ra (CH-TB-06).
        var usage = await enrollments.GetUsageAsync(enrollment.Id, ct);
        if (usage.IsInUse)
        {
            var student = await enrollments.GetStudentBriefAsync(enrollment.StudentId, ct);
            var className = await enrollments.GetClassNameAsync(enrollment.ClassId, ct);
            return Result.Failure(EnrollmentErrors.InUse.WithParams(
                ("StudentName", student?.FullName ?? string.Empty),
                ("ClassName", className ?? string.Empty),
                ("AttendanceCount", usage.AttendanceCount),
                ("ReceivableCount", usage.ReceivableCount)));
        }

        enrollment.Remove();
        return Result.Success();
    }
}
