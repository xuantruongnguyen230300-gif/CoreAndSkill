using CoreAndSkill.Modules.TrungTam.Domain.Receivables;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Configurations;

// Bảng trung_tam.payment — spec/trung-tam-day-them/hoc-phi/business-rules.md §5. Không có cột nào mang collation. Không có concurrency token:
// giao dịch không sửa (chỉ huỷ); hai lượt ghi cùng khoản được chặn ở dòng receivable (xmin — ReceivableConfiguration).
internal sealed class PaymentConfiguration : IEntityTypeConfiguration<Payment>
{
    public void Configure(EntityTypeBuilder<Payment> builder)
    {
        builder.ToTable("payment", table =>
        {
            table.HasCheckConstraint("ck_payment_amount", "amount > 0");
            table.HasCheckConstraint("ck_payment_source", "source IN ('cash', 'bank_transfer', 'adjustment')");

            // HP-BR-07: Điều chỉnh thủ công luôn có lý do.
            table.HasCheckConstraint("ck_payment_adjustment_note", "source <> 'adjustment' OR note IS NOT NULL");

            // HP-BR-11 📐: giao dịch ngoài luôn có dữ liệu gốc.
            table.HasCheckConstraint("ck_payment_external_has_payload", "external_txn_id IS NULL OR raw_payload IS NOT NULL");
        });
        builder.HasKey(x => x.Id).HasName("pk_payment");

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        builder.Property(x => x.ReceivableId).IsRequired();

        // Tiền là đồng, số nguyên (CH-BR-01, Q-24): numeric(18,0).
        builder.Property(x => x.Amount).HasPrecision(18, 0).IsRequired();

        builder.Property(x => x.PaidAt).HasColumnType("timestamp with time zone").IsRequired();

        // Mã chuỗi của PaymentSourceCodes; ứng dụng luôn ghi source tường minh nên cột không có DEFAULT.
        builder.Property(x => x.Source)
            .HasConversion(
                source => PaymentSourceCodes.ToCode(source),
                code => ToSource(code))
            .HasMaxLength(20)
            .IsRequired();

        // 📐 Chừa chỗ cho giai đoạn nhận thanh toán ngân hàng (HP-BR-11, erd.md §4): có từ bản đầu, chưa lối ghi nào.
        builder.Property(x => x.ExternalTxnId).HasMaxLength(100);
        builder.Property(x => x.RawPayload).HasColumnType("jsonb");

        builder.Property(x => x.Note).HasMaxLength(Payment.NoteMaxLength);

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        // FK thật cùng schema (erd.md §1). Khoản đã có giao dịch thì không xoá được (HP-BR-12) nên không xoá lan.
        builder.HasOne<Receivable>()
            .WithMany()
            .HasForeignKey(x => x.ReceivableId)
            .HasConstraintName("fk_payment_receivable_id")
            .IsRequired()
            .OnDelete(DeleteBehavior.Restrict);

        // HP-BR-11 📐: không ghi hai giao dịch cùng mã giao dịch ngoài — ngân hàng gửi lại cùng thông báo không làm ghi trùng. Gồm
        // tenant_id (M3) và mệnh đề xoá mềm (hậu tố _active, erd.md §1). Spec §5 chỉ viết `WHERE external_txn_id IS NOT NULL`; mệnh đề xoá
        // mềm là luật chung của erd.md §1 — cùng cách đã làm với ux_enrollment_tenant_student_class_active, báo architect.
        builder.HasIndex(x => new { x.TenantId, x.ExternalTxnId })
            .IsUnique()
            .HasFilter("external_txn_id IS NOT NULL AND is_deleted = false")
            .HasDatabaseName("ux_payment_tenant_external_txn_id_active");

        // Tổng đã thu của khoản và danh sách giao dịch của khoản; tenant_id đứng đầu (be-performance.md §5.2).
        builder.HasIndex(x => new { x.TenantId, x.ReceivableId }).HasDatabaseName("ix_payment_tenant_receivable");
    }

    private static PaymentSource ToSource(string code)
        => PaymentSourceCodes.TryParse(code, out var source)
            ? source
            : throw new InvalidOperationException("Mã nguồn giao dịch thu không hợp lệ trong database.");
}
