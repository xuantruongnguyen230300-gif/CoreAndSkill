using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.TrungTam.Domain.Attendances;
using CoreAndSkill.Modules.TrungTam.Domain.Classes;
using CoreAndSkill.Modules.TrungTam.Domain.Enrollments;
using CoreAndSkill.Modules.TrungTam.Domain.Receivables;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using CoreAndSkill.Modules.TrungTam.Domain.Subjects;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;

// DbContext của module — đăng ký qua AddModuleDbContext của Core.Infrastructure (luật B22, ADR-0166), KHÔNG tự AddDbContext.
// Không kế thừa IdentityDbContext. Bộ lọc đơn vị và xoá mềm dùng chung qua extension của Core
// (docs/quy-uoc/be-entity-domain.md §5.1). Chưa có entity: khối M2 trở đi.
public sealed class TrungTamDbContext(
    DbContextOptions<TrungTamDbContext> options,
    ITenantContext tenantContext)
    : DbContext(options), ITenantFilteredContext
{
    // Mỗi khối menu thêm DbSet của bảng nó sở hữu.
    public DbSet<Student> Students => Set<Student>();
    public DbSet<Subject> Subjects => Set<Subject>();
    public DbSet<Teacher> Teachers => Set<Teacher>();
    public DbSet<TeacherSubject> TeacherSubjects => Set<TeacherSubject>();
    public DbSet<Class> Classes => Set<Class>();
    public DbSet<ClassSchedule> ClassSchedules => Set<ClassSchedule>();
    public DbSet<ClassFee> ClassFees => Set<ClassFee>();
    public DbSet<Enrollment> Enrollments => Set<Enrollment>();
    public DbSet<ClassSession> ClassSessions => Set<ClassSession>();
    public DbSet<Attendance> Attendances => Set<Attendance>();
    public DbSet<Receivable> Receivables => Set<Receivable>();
    public DbSet<Payment> Payments => Set<Payment>();

    public Guid? CurrentTenantId => tenantContext.TenantId;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.HasDefaultSchema(TrungTamSchema.Name);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(TrungTamDbContext).Assembly);

        modelBuilder.ApplyCoreQueryFilters(this); // PHẢI chạy SAU dòng trên
        modelBuilder.ApplyBaseEntityColumnDefaults();
    }
}
