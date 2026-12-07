using CoreAndSkill.Modules.TrungTam.Application.Students;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Students;

internal sealed class EfStudentRepository(TrungTamDbContext db) : IStudentRepository
{
    public async Task AddAsync(Student student, CancellationToken ct)
        => await db.Students.AddAsync(student, ct);

    // Bộ lọc đơn vị và xoá mềm áp tự động.
    public Task<Student?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.Students.FirstOrDefaultAsync(s => s.Id == id, ct);

    public void SetExpectedVersion(Student student, uint version)
    {
        var entry = db.Entry(student);
        entry.Property(s => s.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        // Đánh dấu updated_at đổi để lượt sửa luôn UPDATE dòng (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(s => s.UpdatedAt).IsModified = true;
    }

    // Mọi ghi danh chưa huỷ của học sinh, KỂ CẢ ghi danh đã có ngày ra (HS-BR-03). Ghi danh nhầm đã huỷ (xoá mềm) không tính.
    public Task<int> CountEnrollmentsAsync(Guid studentId, CancellationToken ct)
        => db.Enrollments.AsNoTracking().CountAsync(e => e.StudentId == studentId, ct);
}
