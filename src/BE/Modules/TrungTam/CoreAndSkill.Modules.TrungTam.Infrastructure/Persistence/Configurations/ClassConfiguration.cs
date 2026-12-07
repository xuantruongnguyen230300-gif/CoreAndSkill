using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.TrungTam.Application.Classes;
using CoreAndSkill.Modules.TrungTam.Domain.Classes;
using CoreAndSkill.Modules.TrungTam.Domain.Subjects;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Configurations;

// Bảng trung_tam.class — spec/trung-tam-day-them/lop-hoc/business-rules.md §5. Tên lớp không bắt buộc duy nhất (LH-BR-01, Q-16), nên
// không có unique theo tên. Tên bảng `class` giữ như ERD (ADR-0167 quyết định 3): Npgsql đặt mọi định danh trong ngoặc kép.
internal sealed class ClassConfiguration : IEntityTypeConfiguration<Class>
{
    public void Configure(EntityTypeBuilder<Class> builder)
    {
        builder.ToTable("class", table => table.HasCheckConstraint(
            "ck_class_dates",
            "end_date IS NULL OR end_date >= start_date"));
        builder.HasKey(x => x.Id).HasName("pk_class");

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        // Cột chữ tiếng Việt người dùng nhập và API sắp xếp theo mang collation core.vi_vn (luật E25).
        builder.Property(x => x.Name)
            .HasMaxLength(ClassRules.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);
        builder.Property(x => x.Note).HasMaxLength(ClassRules.NoteMaxLength);

        builder.Property(x => x.SubjectId).IsRequired();
        builder.Property(x => x.TeacherId);
        builder.Property(x => x.StartDate).HasColumnType("date").IsRequired();
        builder.Property(x => x.EndDate).HasColumnType("date");

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        // FK thật cùng schema (erd.md §1). Môn, giáo viên đang được lớp dùng thì không xoá được (MH-BR-03, GV-BR-04)
        // nên không xoá lan.
        builder.HasOne<Subject>()
            .WithMany()
            .HasForeignKey(x => x.SubjectId)
            .HasConstraintName("fk_class_subject_id")
            .IsRequired()
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Teacher>()
            .WithMany()
            .HasForeignKey(x => x.TeacherId)
            .HasConstraintName("fk_class_teacher_id")
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);

        // Danh sách lớp theo môn (spec §5, index gợi ý).
        builder.HasIndex(x => new { x.TenantId, x.SubjectId }).HasDatabaseName("ix_class_tenant_subject");

        // Lịch học là con của aggregate — FK thật cùng schema, không xoá lan: xoá lớp là xoá mềm cả hai phía.
        builder.HasMany(x => x.Schedules)
            .WithOne()
            .HasForeignKey(x => x.ClassId)
            .HasConstraintName("fk_class_schedule_class_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Schedules).UsePropertyAccessMode(PropertyAccessMode.Field);

        // Mức học phí cũng là con của aggregate — FK thật cùng schema, không xoá lan (xoá lớp là xoá mềm cả hai phía).
        builder.HasMany(x => x.Fees)
            .WithOne()
            .HasForeignKey(x => x.ClassId)
            .HasConstraintName("fk_class_fee_class_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Fees).UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
