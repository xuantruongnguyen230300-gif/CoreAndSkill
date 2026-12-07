using System.Text.Json;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Modules.TrungTam.Domain.Receivables;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// Mã hành động của những dòng nhật ký hoạt động mà handler Học phí ghi TƯỜNG MINH (HP-BR-14) — khuôn "<tài nguyên>.<hành động>" như khoá quyền
// (docs/database/schema-core.md §9.4), tiền tố là khoá module. AuditLogInterceptor của Core chỉ thấy entity của Core, không thấy entity của module
// — nên mọi thao tác đổi tiền ghi qua IAuditTrail, cùng transaction với thao tác (TransactionBehavior commit cả hai hoặc không gì).
// Nhãn hiển thị do FE dịch theo mã. Giá trị jsonb chỉ chứa thứ đã chọn, không chứa nguyên đối tượng đầu vào (luật S13).
public static class TrungTamAuditActions
{
    public const string ReceivableCreateMonthly = "trung-tam.receivable.create_monthly";
    public const string ReceivableUpdateAmount = "trung-tam.receivable.update_amount";
    public const string ReceivableDelete = "trung-tam.receivable.delete";
    public const string ReceivableMarkPaid = "trung-tam.receivable.mark_paid";
    public const string PaymentCreate = "trung-tam.payment.create";
    public const string PaymentCancel = "trung-tam.payment.cancel";

    // Xuất tệp — dòng nhật ký do khung xuất chung của Core ghi (ExportExecutor, ADR-0066): ai xuất, bộ lọc, cột, số dòng. TargetId luôn "export".
    public const string StudentExport = "trung-tam.student.export";
    public const string ClassExport = "trung-tam.class.export";
    public const string ReceivableExport = "trung-tam.receivable.export";

    public const string StudentTarget = "trung-tam.student";
    public const string ClassTarget = "trung-tam.class";
    public const string ReceivableTarget = "trung-tam.receivable";
    public const string PaymentTarget = "trung-tam.payment";
}

internal static class ReceivableAudit
{
    // Đích là khoản; TargetDisplay là mã tham chiếu (HP-AC-03.9: "khoản liên quan"). AfterValue mang giá trị trước/sau và lý do khi có.
    public static AuditEntry ForReceivable(string action, Receivable receivable, object? after = null)
        => new(
            action,
            TrungTamAuditActions.ReceivableTarget,
            receivable.Id.ToString(),
            receivable.ReferenceCode,
            after is null ? null : JsonSerializer.Serialize(after));

    // Đích là giao dịch; TargetDisplay là mã tham chiếu của khoản chứa nó; AfterValue luôn nêu receivableId.
    public static AuditEntry ForPayment(string action, Receivable receivable, Payment payment, object? extra = null)
        => new(
            action,
            TrungTamAuditActions.PaymentTarget,
            payment.Id.ToString(),
            receivable.ReferenceCode,
            JsonSerializer.Serialize(new
            {
                receivableId = receivable.Id,
                amount = ReceivableRules.Money(payment.Amount),
                source = PaymentSourceCodes.ToCode(payment.Source),
                extra,
            }));
}
