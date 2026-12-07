using CoreAndSkill.Modules.TrungTam.Domain.Subjects;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Configurations;

// Bảng trung_tam.teacher_subject — spec/trung-tam-day-them/giao-vien/business-rules.md §5. FK tới teacher cấu hình ở
// TeacherConfiguration (phía sở hữu tập con).
internal sealed class TeacherSubjectConfiguration : IEntityTypeConfiguration<TeacherSubject>
{
    public void Configure(EntityTypeBuilder<TeacherSubject> builder)
    {
        builder.ToTable("teacher_subject");
        builder.HasKey(x => x.Id).HasName("pk_teacher_subject");

        // Id do ứng dụng sinh (UUID v7). Không khai thì EF coi dòng con mới có khoá khác rỗng là dòng đã có và ghi UPDATE thay vì
        // INSERT khi nó được thêm qua danh sách của Teacher.
        builder.Property(x => x.Id).ValueGeneratedNever();

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.TeacherId).IsRequired();
        builder.Property(x => x.SubjectId).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        // FK thật cùng schema; môn đang được giáo viên dùng thì không xoá được (MH-BR-03) nên không xoá lan.
        builder.HasOne<Subject>()
            .WithMany()
            .HasForeignKey(x => x.SubjectId)
            .HasConstraintName("fk_teacher_subject_subject_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Không lặp một môn của một giáo viên (GV-BR-03). Gồm tenant_id (M3) và mệnh đề xoá mềm (be-entity-domain.md §5.3).
        builder.HasIndex(x => new { x.TenantId, x.TeacherId, x.SubjectId })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_teacher_subject_tenant_pair_active");
    }
}
