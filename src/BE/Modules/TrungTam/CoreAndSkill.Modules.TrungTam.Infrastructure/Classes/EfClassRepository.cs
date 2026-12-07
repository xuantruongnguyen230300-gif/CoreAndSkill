using CoreAndSkill.Modules.TrungTam.Application.Classes;
using CoreAndSkill.Modules.TrungTam.Domain.Classes;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Classes;

internal sealed class EfClassRepository(TrungTamDbContext db) : IClassRepository
{
    public async Task AddAsync(Class classEntity, CancellationToken ct)
        => await db.Classes.AddAsync(classEntity, ct);

    // Bộ lọc đơn vị và xoá mềm áp tự động, cả với các dòng con được nạp kèm. Hai tập con nạp bằng truy vấn tách để không nhân tích
    // Descartes (dòng lịch × mức học phí).
    public Task<Class?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.Classes
            .Include(c => c.Schedules)
            .Include(c => c.Fees)
            .AsSplitQuery()
            .FirstOrDefaultAsync(c => c.Id == id, ct);

    public void SetExpectedVersion(Class classEntity, uint version)
    {
        var entry = db.Entry(classEntity);
        entry.Property(c => c.Version).OriginalValue = version;

        // Chỉ lịch học đổi thì dòng class không có cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất. Đánh dấu updated_at
        // đổi để lượt sửa luôn UPDATE dòng lớp (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(c => c.UpdatedAt).IsModified = true;
    }

    public Task<bool> SubjectExistsAsync(Guid subjectId, CancellationToken ct)
        => db.Subjects.AsNoTracking().AnyAsync(s => s.Id == subjectId, ct);

    public async Task<TeacherAvailability> GetTeacherAvailabilityAsync(Guid teacherId, CancellationToken ct)
    {
        var status = await db.Teachers
            .AsNoTracking()
            .Where(t => t.Id == teacherId)
            .Select(t => (TeacherStatus?)t.Status)
            .SingleOrDefaultAsync(ct);

        return status switch
        {
            null => TeacherAvailability.NotFound,
            TeacherStatus.Active => TeacherAvailability.Active,
            _ => TeacherAvailability.Inactive,
        };
    }

    // Mọi ghi danh chưa huỷ của lớp, kể cả ghi danh đã có ngày ra (LH-BR-08).
    public Task<int> CountEnrollmentsAsync(Guid classId, CancellationToken ct)
        => db.Enrollments.AsNoTracking().CountAsync(e => e.ClassId == classId, ct);
}
