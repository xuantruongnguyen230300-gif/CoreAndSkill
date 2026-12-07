using CoreAndSkill.Modules.TrungTam.Application.Enrollments;
using CoreAndSkill.Modules.TrungTam.Domain.Classes;
using CoreAndSkill.Modules.TrungTam.Domain.Enrollments;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Configurations;

// Bảng trung_tam.enrollment — spec/trung-tam-day-them/ghi-danh/business-rules.md §5. Không có cột nào mang collation: họ tên, tên lớp
// nằm ở student, class; danh sách sắp theo chúng qua join.
internal sealed class EnrollmentConfiguration : IEntityTypeConfiguration<Enrollment>
{
    public void Configure(EntityTypeBuilder<Enrollment> builder)
    {
        builder.ToTable("enrollment", table => table.HasCheckConstraint(
            "ck_enrollment_dates",
            "end_date IS NULL OR end_date >= start_date"));
        builder.HasKey(x => x.Id).HasName("pk_enrollment");

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        builder.Property(x => x.StudentId).IsRequired();
        builder.Property(x => x.ClassId).IsRequired();
        builder.Property(x => x.StartDate).HasColumnType("date").IsRequired();
        builder.Property(x => x.EndDate).HasColumnType("date");
        builder.Property(x => x.Note).HasMaxLength(EnrollmentRules.NoteMaxLength);

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        // `IsOpen` chỉ là phép suy ra từ EndDate, không phải cột.
        builder.Ignore(x => x.IsOpen);

        // FK thật cùng schema (erd.md §1). Học sinh, lớp đã có ghi danh thì không xoá được (HS-BR-03, LH-BR-08) nên không xoá lan.
        builder.HasOne<Student>()
            .WithMany()
            .HasForeignKey(x => x.StudentId)
            .HasConstraintName("fk_enrollment_student_id")
            .IsRequired()
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Class>()
            .WithMany()
            .HasForeignKey(x => x.ClassId)
            .HasConstraintName("fk_enrollment_class_id")
            .IsRequired()
            .OnDelete(DeleteBehavior.Restrict);

        // GD-BR-02: MỘT ghi danh mở cho mỗi (học sinh, lớp). Gồm tenant_id (M3) và mệnh đề xoá mềm (hậu tố _active,
        // be-entity-domain.md §5.3): ghi danh nhầm đã huỷ không chặn ghi danh lại. Spec §5 chỉ viết `WHERE end_date IS NULL`; mệnh đề
        // xoá mềm là luật chung của erd.md §1 — đã báo architect.
        builder.HasIndex(x => new { x.TenantId, x.StudentId, x.ClassId })
            .IsUnique()
            .HasFilter("end_date IS NULL AND is_deleted = false")
            .HasDatabaseName("ux_enrollment_tenant_student_class_active");

        // Danh sách học sinh của lớp, và lớp của một học sinh; tenant_id đứng đầu (be-performance.md §5.2).
        builder.HasIndex(x => new { x.TenantId, x.ClassId }).HasDatabaseName("ix_enrollment_tenant_class");
        builder.HasIndex(x => new { x.TenantId, x.StudentId }).HasDatabaseName("ix_enrollment_tenant_student");
    }
}
