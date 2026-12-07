using CoreAndSkill.Modules.TrungTam.Application.Subjects;
using CoreAndSkill.Modules.TrungTam.Domain.Subjects;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Subjects;

internal sealed class EfSubjectRepository(TrungTamDbContext db) : ISubjectRepository
{
    public async Task AddAsync(Subject subject, CancellationToken ct)
        => await db.Subjects.AddAsync(subject, ct);

    // Bộ lọc đơn vị và xoá mềm áp tự động.
    public Task<Subject?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.Subjects.FirstOrDefaultAsync(s => s.Id == id, ct);

    public void SetExpectedVersion(Subject subject, uint version)
    {
        var entry = db.Entry(subject);
        entry.Property(s => s.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        // Đánh dấu updated_at đổi để lượt sửa luôn UPDATE dòng (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(s => s.UpdatedAt).IsModified = true;
    }

    public async Task<SubjectUsage> GetUsageAsync(Guid subjectId, CancellationToken ct)
    {
        // Lớp dùng môn trực tiếp qua class.subject_id — lớp đã xoá mềm không tính (query filter).
        var classCount = await db.Classes.AsNoTracking().CountAsync(c => c.SubjectId == subjectId, ct);

        // Giáo viên dùng môn qua teacher_subject; dòng của giáo viên đã xoá mềm cũng đã xoá mềm theo (Teacher.Remove).
        var teacherCount = await db.TeacherSubjects
            .AsNoTracking()
            .Where(ts => ts.SubjectId == subjectId)
            .Select(ts => ts.TeacherId)
            .Distinct()
            .CountAsync(ct);

        return new SubjectUsage(classCount, teacherCount);
    }
}
