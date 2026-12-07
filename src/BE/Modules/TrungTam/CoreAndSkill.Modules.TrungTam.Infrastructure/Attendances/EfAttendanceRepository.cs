using CoreAndSkill.Modules.TrungTam.Application.Attendances;
using CoreAndSkill.Modules.TrungTam.Domain.Attendances;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Attendances;

internal sealed class EfAttendanceRepository(TrungTamDbContext db) : IAttendanceRepository
{
    // Ngoại lệ có tên của luật "repository không tự SaveChanges" (be-performance.md §2.1): lưu sớm, trong transaction của UnitOfWork, để hai lượt cùng
    // tạo buổi của một (lớp, ngày) — lượt thua vướng ux_class_session_tenant_class_date_active — nhận false thay vì 500 ở commit. Vướng chỉ mục
    // khác (kể cả dòng điểm danh con) đi tiếp ra 500.
    public async Task<bool> AddAsync(ClassSession session, CancellationToken ct)
    {
        db.ClassSessions.Add(session);
        return await UniqueViolations.TrySaveAsync(db, UniqueViolations.ClassSessionDateKey, ct);
    }

    // Bộ lọc đơn vị và xoá mềm áp tự động, cả với các dòng con được nạp kèm.
    public Task<ClassSession?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.ClassSessions
            .Include(s => s.Attendances)
            .FirstOrDefaultAsync(s => s.Id == id, ct);

    public void SetExpectedVersion(ClassSession session, uint version)
    {
        var entry = db.Entry(session);
        entry.Property(s => s.Version).OriginalValue = version;

        // Chỉ dòng điểm danh đổi thì dòng class_session không có cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất. Đánh dấu
        // updated_at đổi để lượt sửa luôn UPDATE dòng buổi (và AuditInterceptor ghi lại người sửa, giờ sửa) — hai người sửa cùng buổi thì
        // người lưu sau nhận 409 thay vì đè im lặng.
        entry.Property(s => s.UpdatedAt).IsModified = true;
    }

    public Task<bool> ClassExistsAsync(Guid classId, CancellationToken ct)
        => db.Classes.AsNoTracking().AnyAsync(c => c.Id == classId, ct);

    public Task<bool> SessionExistsAsync(Guid classId, DateOnly sessionDate, CancellationToken ct)
        => db.ClassSessions.AsNoTracking().AnyAsync(s => s.ClassId == classId && s.SessionDate == sessionDate, ct);

    // Join với student để cùng tập với bảng điểm danh (EfAttendanceQueryService) — học sinh đã xoá mềm không có trong cả hai.
    public async Task<IReadOnlyList<Guid>> GetRosterAsync(Guid classId, DateOnly date, CancellationToken ct)
        => await (
                from e in db.Enrollments.AsNoTracking()
                join s in db.Students.AsNoTracking() on e.StudentId equals s.Id
                where e.ClassId == classId && e.StartDate <= date && (e.EndDate == null || e.EndDate >= date)
                select e.Id)
            .ToListAsync(ct);
}
