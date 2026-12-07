using CoreAndSkill.Modules.TrungTam.Domain.Classes;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Configurations;

// Bảng trung_tam.class_schedule — spec/trung-tam-day-them/lop-hoc/business-rules.md §5. FK tới class cấu hình ở ClassConfiguration
// (phía sở hữu tập con).
internal sealed class ClassScheduleConfiguration : IEntityTypeConfiguration<ClassSchedule>
{
    public void Configure(EntityTypeBuilder<ClassSchedule> builder)
    {
        builder.ToTable("class_schedule", table =>
        {
            table.HasCheckConstraint("ck_class_schedule_day", "day_of_week BETWEEN 1 AND 7");
            table.HasCheckConstraint("ck_class_schedule_time", "end_time > start_time");
        });
        builder.HasKey(x => x.Id).HasName("pk_class_schedule");

        // Id do ứng dụng sinh (UUID v7). Không khai thì EF coi dòng con mới có khoá khác rỗng là dòng đã có và ghi UPDATE thay vì
        // INSERT khi nó được thêm qua danh sách của Class.
        builder.Property(x => x.Id).ValueGeneratedNever();

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ClassId).IsRequired();
        builder.Property(x => x.DayOfWeek).HasColumnType("smallint").IsRequired();
        builder.Property(x => x.StartTime).HasColumnType("time without time zone").IsRequired();
        builder.Property(x => x.EndTime).HasColumnType("time without time zone").IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        // Không lặp một dòng lịch của một lớp (LH-BR-02). Gồm tenant_id (M3) và mệnh đề xoá mềm (be-entity-domain.md §5.3).
        builder.HasIndex(x => new { x.TenantId, x.ClassId, x.DayOfWeek, x.StartTime })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_class_schedule_tenant_cls_day_start_active");
    }
}
