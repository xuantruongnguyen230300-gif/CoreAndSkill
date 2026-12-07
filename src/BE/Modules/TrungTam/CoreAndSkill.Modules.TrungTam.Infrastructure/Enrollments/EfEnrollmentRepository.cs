using CoreAndSkill.Modules.TrungTam.Application.Enrollments;
using CoreAndSkill.Modules.TrungTam.Domain.Enrollments;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Enrollments;

internal sealed class EfEnrollmentRepository(TrungTamDbContext db) : IEnrollmentRepository
{
    // Ngoại lệ có tên của luật "repository không tự SaveChanges" (be-performance.md §2.1): lưu sớm, trong transaction của UnitOfWork, để hai lượt cùng ghi
    // danh mở chạy đồng thời — lượt thua vướng ux_enrollment_tenant_student_class_active — nhận false thay vì 500 ở commit.
    public async Task<bool> AddAsync(Enrollment enrollment, CancellationToken ct)
    {
        db.Enrollments.Add(enrollment);
        return await UniqueViolations.TrySaveAsync(db, UniqueViolations.EnrollmentOpenKey, ct);
    }

    // Cùng ngoại lệ, cho ca MỞ LẠI ghi danh (xoá ngày ra): hai lượt mở lại cùng một cặp (học sinh, lớp) đồng thời thì lượt thua vướng cùng chỉ mục.
    // Lượt lưu này cũng mang token xmin đã đặt ở SetExpectedVersion: lệch token vẫn là DbUpdateConcurrencyException, đi tiếp như cũ.
    public Task<bool> FlushReopenAsync(CancellationToken ct)
        => UniqueViolations.TrySaveAsync(db, UniqueViolations.EnrollmentOpenKey, ct);

    // Bộ lọc đơn vị và xoá mềm áp tự động.
    public Task<Enrollment?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.Enrollments.FirstOrDefaultAsync(e => e.Id == id, ct);

    public void SetExpectedVersion(Enrollment enrollment, uint version)
    {
        var entry = db.Entry(enrollment);
        entry.Property(e => e.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        // Đánh dấu updated_at đổi để lượt sửa luôn UPDATE dòng (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public Task<EnrollmentStudentBrief?> GetStudentBriefAsync(Guid studentId, CancellationToken ct)
        => db.Students
            .AsNoTracking()
            .Where(s => s.Id == studentId)
            .Select(s => new EnrollmentStudentBrief(s.FullName, s.Status))
            .SingleOrDefaultAsync(ct);

    public Task<bool> ClassExistsAsync(Guid classId, CancellationToken ct)
        => db.Classes.AsNoTracking().AnyAsync(c => c.Id == classId, ct);

    public Task<string?> GetClassNameAsync(Guid classId, CancellationToken ct)
        => db.Classes
            .AsNoTracking()
            .Where(c => c.Id == classId)
            .Select(c => (string?)c.Name)
            .SingleOrDefaultAsync(ct);

    public async Task<IReadOnlyList<EnrollmentSpan>> GetSpansAsync(Guid studentId, Guid classId, Guid? excludeId, CancellationToken ct)
        => await db.Enrollments
            .AsNoTracking()
            .Where(e => e.StudentId == studentId && e.ClassId == classId && (excludeId == null || e.Id != excludeId))
            .Select(e => new EnrollmentSpan(e.Id, e.StartDate, e.EndDate))
            .ToListAsync(ct);

    public async Task<IReadOnlyList<Enrollment>> GetOpenByStudentAsync(Guid studentId, CancellationToken ct)
        => await db.Enrollments
            .Where(e => e.StudentId == studentId && e.EndDate == null)
            .ToListAsync(ct);

    // Buổi đã điểm danh của ghi danh nằm ngoài khoảng ngày: join dòng điểm danh với buổi (bộ lọc đơn vị, xoá mềm áp cho cả hai bảng), đếm
    // buổi khác nhau — mỗi (buổi, ghi danh) có đúng một dòng nên Count cũng đúng, Distinct chỉ để chắc.
    public Task<int> CountAttendedSessionsOutsideAsync(Guid enrollmentId, DateOnly start, DateOnly? end, CancellationToken ct)
        => (from a in db.Attendances.AsNoTracking()
            join s in db.ClassSessions.AsNoTracking() on a.SessionId equals s.Id
            where a.EnrollmentId == enrollmentId && (s.SessionDate < start || (end != null && s.SessionDate > end))
            select s.Id)
            .Distinct()
            .CountAsync(ct);

    // GD-BR-06: số dòng điểm danh chưa xoá có enrollment_id = enrollmentId (khối Điểm danh) và số khoản phải thu chưa xoá có enrollment_id =
    // enrollmentId (khối Học phí). Khoản đã xoá mềm (tạo nhầm) không tính — ghi danh chỉ còn khoản đã xoá thì xoá được.
    public async Task<EnrollmentUsage> GetUsageAsync(Guid enrollmentId, CancellationToken ct)
    {
        var attendanceCount = await db.Attendances.AsNoTracking().CountAsync(a => a.EnrollmentId == enrollmentId, ct);
        var receivableCount = await db.Receivables.AsNoTracking().CountAsync(r => r.EnrollmentId == enrollmentId, ct);
        return new EnrollmentUsage(attendanceCount, receivableCount);
    }
}
