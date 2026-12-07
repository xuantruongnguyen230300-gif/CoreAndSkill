using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Classes;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// Kiểm môn, giáo viên của lớp có thật trong trung tâm (cần đọc bảng khác nên là việc của handler, không của entity).
// Thêm lớp (current = null): kiểm cả ba. Sửa lớp: chỉ kiểm thứ ĐỔI so với lớp hiện tại — giữ nguyên giáo viên đã nghỉ là hợp lệ
// (GV-BR-02, LH-AC-01.9). Trả lỗi đầu tiên, null nếu hợp lệ.
internal static class ClassReferenceChecks
{
    public static async Task<Error?> CheckAsync(
        IClassRepository classes,
        Class? current,
        Guid subjectId,
        Guid? teacherId,
        CancellationToken ct)
    {
        if ((current is null || current.SubjectId != subjectId)
            && !await classes.SubjectExistsAsync(subjectId, ct))
        {
            return ClassErrors.SubjectNotFound;
        }

        if (teacherId is { } teacher && (current is null || current.TeacherId != teacher))
        {
            switch (await classes.GetTeacherAvailabilityAsync(teacher, ct))
            {
                case TeacherAvailability.NotFound:
                    return ClassErrors.TeacherNotFound;
                case TeacherAvailability.Inactive:
                    return ClassErrors.TeacherInactive;
            }
        }

        return null;
    }
}
