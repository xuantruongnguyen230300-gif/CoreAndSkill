using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Enrollments;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

internal sealed class CreateEnrollmentCommandHandler(IEnrollmentRepository enrollments)
    : IRequestHandler<CreateEnrollmentCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateEnrollmentCommand command, CancellationToken ct)
    {
        // Validator đã chặn Id, ngày vào vắng nên `!.Value` luôn có giá trị.
        var studentId = command.StudentId!.Value;
        var classId = command.ClassId!.Value;
        var startDate = command.StartDate!.Value;

        var student = await enrollments.GetStudentBriefAsync(studentId, ct);
        if (student is null)
            return Result.Failure<CreatedIdDto>(EnrollmentErrors.StudentNotFound);

        // GD-BR-03: chỉ ghi danh học sinh Đang học.
        if (student.Status != StudentStatus.Studying)
            return Result.Failure<CreatedIdDto>(EnrollmentErrors.StudentNotStudying.WithParams(("Name", student.FullName)));

        if (!await enrollments.ClassExistsAsync(classId, ct))
            return Result.Failure<CreatedIdDto>(EnrollmentErrors.ClassNotFound);

        // GD-BR-02: một ghi danh mở cho mỗi (học sinh, lớp); ra rồi vào lại thì không chồng khoảng ngày. KHÔNG có luật sĩ số (GD-BR-04).
        // Hai lượt cùng ghi danh mở chạy đồng thời còn bị index unique ux_enrollment_tenant_student_class_active chặn ở database — AddAsync lưu sớm để lượt thua nhận DuplicateOpen.
        var spans = await enrollments.GetSpansAsync(studentId, classId, excludeId: null, ct);
        var placementError = EnrollmentRules.CheckPlacement(spans, startDate, command.EndDate, reportDuplicateOpen: true);
        if (placementError is not null)
            return Result.Failure<CreatedIdDto>(placementError);

        var created = Enrollment.Create(studentId, classId, startDate, command.EndDate, command.Note);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        // Hai lượt cùng ghi danh mở chạy đồng thời: lượt thua vướng index unique ở lúc lưu sớm này — cùng lỗi như khi tự thấy ghi danh mở lúc đọc.
        if (!await enrollments.AddAsync(created.Value, ct))
            return Result.Failure<CreatedIdDto>(EnrollmentErrors.DuplicateOpen);

        return Result.Success(new CreatedIdDto(created.Value.Id));
    }
}
