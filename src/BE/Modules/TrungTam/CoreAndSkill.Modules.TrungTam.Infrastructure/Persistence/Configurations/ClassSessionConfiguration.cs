using CoreAndSkill.Modules.TrungTam.Application.Attendances;
using CoreAndSkill.Modules.TrungTam.Domain.Attendances;
using CoreAndSkill.Modules.TrungTam.Domain.Classes;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Configurations;

// Bảng trung_tam.class_session — spec/trung-tam-day-them/diem-danh/business-rules.md §5. Tên bảng `class_session` và cột `class_id` giữ như
// ERD (ADR-0167 quyết định 3). Không có cột nào mang collation: tên lớp, họ tên học sinh nằm ở class, student.
internal sealed class ClassSessionConfiguration : IEntityTypeConfiguration<ClassSession>
{
    public void Configure(EntityTypeBuilder<ClassSession> builder)
    {
        builder.ToTable("class_session");
        builder.HasKey(x => x.Id).HasName("pk_class_session");

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        builder.Property(x => x.ClassId).IsRequired();
        builder.Property(x => x.SessionDate).HasColumnType("date").IsRequired();
        builder.Property(x => x.Note).HasMaxLength(AttendanceRules.NoteMaxLength);

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        // FK thật cùng schema (erd.md §1). Lớp đã có buổi thì không xoá được (đã có ghi danh — LH-BR-08) nên không xoá lan.
        builder.HasOne<Class>()
            .WithMany()
            .HasForeignKey(x => x.ClassId)
            .HasConstraintName("fk_class_session_class_id")
            .IsRequired()
            .OnDelete(DeleteBehavior.Restrict);

        // DD-BR-02: mỗi lớp tối đa MỘT buổi mỗi ngày. Gồm tenant_id (M3) và mệnh đề xoá mềm (hậu tố _active, be-entity-domain.md §5.3).
        builder.HasIndex(x => new { x.TenantId, x.ClassId, x.SessionDate })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_class_session_tenant_class_date_active");

        // Các dòng điểm danh là con của aggregate — FK thật cùng schema, không xoá lan (buổi không xoá, DD §4).
        builder.HasMany(x => x.Attendances)
            .WithOne()
            .HasForeignKey(x => x.SessionId)
            .HasConstraintName("fk_attendance_session_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Attendances).UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
