using CoreAndSkill.Modules.TrungTam.Domain.Enrollments;
using CoreAndSkill.Modules.TrungTam.Domain.Receivables;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Configurations;

// Bảng trung_tam.receivable — spec/trung-tam-day-them/hoc-phi/business-rules.md §5. Không có cột nào mang collation: tên học sinh, tên lớp
// nằm ở student, class; danh sách sắp theo chúng qua join. Không có cột trạng thái (HP-BR-05): suy ra từ amount và tổng payment.
internal sealed class ReceivableConfiguration : IEntityTypeConfiguration<Receivable>
{
    public void Configure(EntityTypeBuilder<Receivable> builder)
    {
        builder.ToTable("receivable", table =>
        {
            table.HasCheckConstraint("ck_receivable_month_first_day", "EXTRACT(DAY FROM billing_month) = 1");
            table.HasCheckConstraint("ck_receivable_amount", "amount >= 0");
        });
        builder.HasKey(x => x.Id).HasName("pk_receivable");

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        builder.Property(x => x.EnrollmentId).IsRequired();
        builder.Property(x => x.BillingMonth).HasColumnType("date").IsRequired();

        // Tiền là đồng, số nguyên (CH-BR-01, Q-24): numeric(18,0).
        builder.Property(x => x.Amount).HasPrecision(18, 0).IsRequired();

        builder.Property(x => x.ReferenceCode).HasMaxLength(Receivable.ReferenceCodeMaxLength).IsRequired();
        builder.Property(x => x.Note).HasMaxLength(500);

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        // FK thật cùng schema (erd.md §1). Ghi danh đã có khoản phải thu thì không xoá được (GD-BR-06) nên không xoá lan.
        builder.HasOne<Enrollment>()
            .WithMany()
            .HasForeignKey(x => x.EnrollmentId)
            .HasConstraintName("fk_receivable_enrollment_id")
            .IsRequired()
            .OnDelete(DeleteBehavior.Restrict);

        // HP-BR-01: MỘT khoản cho mỗi (ghi danh, tháng) — làm cho "Tạo phiếu thu tháng" chạy lại được, không trùng. Gồm tenant_id (M3) và
        // mệnh đề xoá mềm (hậu tố _active): khoản tạo nhầm đã xoá không chặn tạo lại.
        builder.HasIndex(x => new { x.TenantId, x.EnrollmentId, x.BillingMonth })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_receivable_tenant_enrollment_month_active");

        // HP-BR-10: mã tham chiếu duy nhất trong trung tâm. NGOẠI LỆ CÓ CHỦ Ý của erd.md §1 / ADR-0167: KHÔNG có mệnh đề lọc xoá mềm —
        // tính cả khoản đã xoá, để database tự ép "mã không được cấp lại cho khoản khác".
        builder.HasIndex(x => new { x.TenantId, x.ReferenceCode })
            .IsUnique()
            .HasDatabaseName("ux_receivable_tenant_reference_code");

        // Danh sách theo tháng; tenant_id đứng đầu (be-performance.md §5.2).
        builder.HasIndex(x => new { x.TenantId, x.BillingMonth }).HasDatabaseName("ix_receivable_tenant_month");
    }
}
