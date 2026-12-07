using CoreAndSkill.Modules.TrungTam.Application.Attendances;
using CoreAndSkill.Modules.TrungTam.Domain.Attendances;
using CoreAndSkill.Modules.TrungTam.Domain.Enrollments;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Configurations;

// Bảng trung_tam.attendance — spec/trung-tam-day-them/diem-danh/business-rules.md §5. FK tới class_session cấu hình ở
// ClassSessionConfiguration (phía sở hữu tập con). Không có cột nào mang collation.
internal sealed class AttendanceConfiguration : IEntityTypeConfiguration<Attendance>
{
    public void Configure(EntityTypeBuilder<Attendance> builder)
    {
        builder.ToTable("attendance", table => table.HasCheckConstraint(
            "ck_attendance_status",
            "status IN ('present', 'excused', 'unexcused')"));
        builder.HasKey(x => x.Id).HasName("pk_attendance");

        // Id do ứng dụng sinh (UUID v7). Không khai thì EF coi dòng con mới có khoá khác rỗng là dòng đã có và ghi UPDATE thay vì
        // INSERT khi nó được thêm qua danh sách của ClassSession.
        builder.Property(x => x.Id).ValueGeneratedNever();

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        builder.Property(x => x.SessionId).IsRequired();
        builder.Property(x => x.EnrollmentId).IsRequired();

        // Mã chuỗi của AttendanceStatusCodes; ứng dụng luôn ghi status tường minh nên cột không có DEFAULT.
        builder.Property(x => x.Status)
            .HasConversion(
                status => AttendanceStatusCodes.ToCode(status),
                code => ToStatus(code))
            .HasMaxLength(20)
            .IsRequired();
        builder.Property(x => x.Note).HasMaxLength(AttendanceRules.NoteMaxLength);

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        // FK thật cùng schema (erd.md §1). Ghi danh đã có điểm danh thì không xoá được (GD-BR-06) nên không xoá lan.
        builder.HasOne<Enrollment>()
            .WithMany()
            .HasForeignKey(x => x.EnrollmentId)
            .HasConstraintName("fk_attendance_enrollment_id")
            .IsRequired()
            .OnDelete(DeleteBehavior.Restrict);

        // DD-BR-02: mỗi ghi danh tối đa MỘT dòng điểm danh trong một buổi. Gồm tenant_id (M3) và mệnh đề xoá mềm (be-entity-domain.md §5.3).
        builder.HasIndex(x => new { x.TenantId, x.SessionId, x.EnrollmentId })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_attendance_tenant_session_enrollment_active");

        // Phép đếm lượt điểm danh của ghi danh (GD-BR-06) và khoá ngoại fk_attendance_enrollment_id (PostgreSQL quét bảng con theo cột này khi xoá/sửa
        // ghi danh); tenant_id đứng đầu. KHÔNG phục vụ trang chủ doanh thu: tỉ lệ đi học theo tháng đi từ buổi (ngày buổi) sang dòng điểm danh theo
        // session_id — đã có ux_attendance_tenant_session_enrollment_active. Còn cần vì lý do trên, không vì báo cáo.
        builder.HasIndex(x => new { x.TenantId, x.EnrollmentId }).HasDatabaseName("ix_attendance_tenant_enrollment");
    }

    private static AttendanceStatus ToStatus(string code)
        => AttendanceStatusCodes.TryParse(code, out var status)
            ? status
            : throw new InvalidOperationException("Mã trạng thái điểm danh không hợp lệ trong database.");
}
