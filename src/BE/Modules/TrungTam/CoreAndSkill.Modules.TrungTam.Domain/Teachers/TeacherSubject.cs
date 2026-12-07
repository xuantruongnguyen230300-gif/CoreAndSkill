using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Teachers;

// Một môn giáo viên dạy — bảng trung_tam.teacher_subject (GV-BR-03, Q-03). Thuộc aggregate Teacher: chỉ Teacher tạo và gỡ nó.
// Gỡ là xoá mềm; cặp (giáo viên, môn) đang hoạt động là duy nhất (unique có mệnh đề is_deleted = false), nên gỡ rồi thêm lại tạo dòng mới.
public sealed class TeacherSubject : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid TeacherId { get; private set; }
    public Guid SubjectId { get; private set; }

    private TeacherSubject()
    {
        // EF Core cần ctor không tham số.
    }

    internal static TeacherSubject Create(Guid teacherId, Guid subjectId)
        => new() { TeacherId = teacherId, SubjectId = subjectId };
}
