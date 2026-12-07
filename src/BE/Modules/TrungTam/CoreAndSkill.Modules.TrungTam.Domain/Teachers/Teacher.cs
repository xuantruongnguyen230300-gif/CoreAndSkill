using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Teachers;

// Giáo viên — bảng trung_tam.teacher kèm teacher_subject (spec/trung-tam-day-them/giao-vien/business-rules.md §5). Dữ liệu của một
// trung tâm (ITenantScoped); xoá mềm qua BaseEntity. Chỉ Họ tên bắt buộc (GV-BR-01). Tập môn dạy là con của aggregate: thêm, gỡ
// qua ReplaceSubjects — việc môn có tồn tại (cần đọc bảng khác) là của handler.
public sealed class Teacher : BaseEntity, ITenantScoped
{
    private readonly List<TeacherSubject> _subjects = [];

    public Guid TenantId { get; init; }

    public string FullName { get; private set; } = string.Empty;
    public string? Phone { get; private set; }
    public TeacherStatus Status { get; private set; } = TeacherStatus.Active;
    public string? Note { get; private set; }

    // 📐 GV-BR-05: id trần tới core.app_user, chừa chỗ cho giáo viên có đăng nhập (Q-01). Bản đầu luôn trống; chưa có hành vi nào ghi nó.
    public Guid? UserId { get; private set; }

    // Môn đang dạy — chỉ dòng chưa xoá mềm (query filter lúc nạp; Replace đánh dấu IsDeleted ngay trên bản đang theo dõi).
    public IReadOnlyCollection<TeacherSubject> Subjects => _subjects;

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private Teacher()
    {
        // EF Core cần ctor không tham số.
    }

    // Giáo viên mới luôn `Đang dạy` (GV-BR-02; màn Thêm không có ô trạng thái).
    public static Result<Teacher> Create(string fullName, string? phone, string? note, IReadOnlyCollection<Guid> subjectIds)
    {
        var name = fullName?.Trim();
        if (string.IsNullOrEmpty(name))
            return Result.Failure<Teacher>(TeacherDomainErrors.FullNameRequired);

        var teacher = new Teacher
        {
            FullName = name,
            Phone = TextNormalizer.NormalizeOptional(phone),
            Note = TextNormalizer.NormalizeOptional(note),
            Status = TeacherStatus.Active,
        };
        teacher.ReplaceSubjects(subjectIds);
        return Result.Success(teacher);
    }

    // Sửa hồ sơ, kể cả đổi trạng thái và tập môn dạy (GV-US-01). Đổi sang `Đã nghỉ` không đụng tới lớp cũ (GV-BR-02).
    public Result Update(string fullName, string? phone, TeacherStatus status, string? note, IReadOnlyCollection<Guid> subjectIds)
    {
        var name = fullName?.Trim();
        if (string.IsNullOrEmpty(name))
            return Result.Failure(TeacherDomainErrors.FullNameRequired);

        FullName = name;
        Phone = TextNormalizer.NormalizeOptional(phone);
        Status = status;
        Note = TextNormalizer.NormalizeOptional(note);
        ReplaceSubjects(subjectIds);
        return Result.Success();
    }

    // Xoá mềm cả các dòng môn dạy để bộ đếm "môn đang được giáo viên dùng" (MH-BR-03) không đếm giáo viên đã xoá.
    // Việc chặn "đang được gán cho lớp" (GV-BR-04) là của handler, vì cần đọc bảng khác.
    public void Remove()
    {
        IsDeleted = true;
        foreach (var subject in _subjects)
            subject.IsDeleted = true;
    }

    // Thay toàn bộ tập môn dạy: gỡ môn không còn trong tập mới, thêm môn mới, giữ nguyên môn đã có (không đổi dòng).
    private void ReplaceSubjects(IReadOnlyCollection<Guid> subjectIds)
    {
        var wanted = new HashSet<Guid>(subjectIds);

        foreach (var current in _subjects.Where(s => !s.IsDeleted))
        {
            if (!wanted.Remove(current.SubjectId))
                current.IsDeleted = true;
        }

        foreach (var subjectId in wanted)
            _subjects.Add(TeacherSubject.Create(Id, subjectId));
    }
}
