using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.TrungTam.Application.Teachers;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Configurations;

// Bảng trung_tam.teacher — spec/trung-tam-day-them/giao-vien/business-rules.md §5. Trùng họ tên hợp lệ nên không unique theo tên.
internal sealed class TeacherConfiguration : IEntityTypeConfiguration<Teacher>
{
    public void Configure(EntityTypeBuilder<Teacher> builder)
    {
        builder.ToTable("teacher", table => table.HasCheckConstraint(
            "ck_teacher_status",
            "status IN ('active', 'inactive')"));
        builder.HasKey(x => x.Id).HasName("pk_teacher");

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        // Cột chữ tiếng Việt người dùng nhập và API sắp xếp theo mang collation core.vi_vn (luật E25).
        builder.Property(x => x.FullName)
            .HasMaxLength(TeacherRules.FullNameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);
        builder.Property(x => x.Phone).HasMaxLength(TeacherRules.PhoneMaxLength);
        builder.Property(x => x.Note).HasMaxLength(TeacherRules.NoteMaxLength);

        builder.Property(x => x.Status)
            .HasConversion(
                status => TeacherStatusCodes.ToCode(status),
                code => ToStatus(code))
            .HasMaxLength(20)
            .IsRequired()
            .HasDefaultValueSql("'active'")
            // Ứng dụng luôn ghi status tường minh: sentinel là giá trị không bao giờ dùng, để EF không bỏ cột khi trạng thái là
            // Active (CLR default). DEFAULT ở database chỉ phục vụ câu INSERT tay.
            .HasSentinel((TeacherStatus)(-1));

        // 📐 GV-BR-05: id trần tới core.app_user, KHÔNG foreign key (khác schema — luật E5); bản đầu luôn trống.
        builder.Property(x => x.UserId);

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        // Một tài khoản gắn tối đa một giáo viên (GV-BR-05). Gồm tenant_id (M3) và mệnh đề xoá mềm (be-entity-domain.md §5.3); dòng
        // chưa gắn tài khoản (user_id trống) nằm ngoài index.
        builder.HasIndex(x => new { x.TenantId, x.UserId })
            .IsUnique()
            .HasFilter("user_id IS NOT NULL AND is_deleted = false")
            .HasDatabaseName("ux_teacher_tenant_user_id_active");

        // Tập môn dạy là con của aggregate — FK thật cùng schema (erd.md §1), không xoá lan: xoá giáo viên là xoá mềm cả hai phía.
        builder.HasMany(x => x.Subjects)
            .WithOne()
            .HasForeignKey(x => x.TeacherId)
            .HasConstraintName("fk_teacher_subject_teacher_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Subjects).UsePropertyAccessMode(PropertyAccessMode.Field);
    }

    private static TeacherStatus ToStatus(string code)
        => TeacherStatusCodes.TryParse(code, out var status)
            ? status
            : throw new InvalidOperationException("Mã trạng thái giáo viên không hợp lệ trong database.");
}
