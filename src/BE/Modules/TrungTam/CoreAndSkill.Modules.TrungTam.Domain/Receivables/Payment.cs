using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Receivables;

// Giao dịch thu — bảng trung_tam.payment (spec/trung-tam-day-them/hoc-phi/business-rules.md §5): một lần nhận tiền cho một khoản phải thu.
// Dữ liệu của một trung tâm (ITenantScoped). KHÔNG sửa — chỉ huỷ (xoá mềm) rồi ghi lại (payments không có quyền update); tổng đã thu của
// khoản = tổng các giao dịch chưa xoá mềm (HP-BR-05).
//
// Entity chỉ giữ bất biến của CHÍNH nó: số tiền nguyên đồng > 0, Điều chỉnh thủ công bắt buộc lý do (HP-BR-07), giao dịch nhận từ ngân hàng
// không huỷ được (HP-BR-09). "Không vượt phần còn lại" (HP-BR-08) cần đọc tổng đã thu nên là của handler.
//
// ExternalTxnId, RawPayload: cột chừa chỗ cho giai đoạn nhận thanh toán ngân hàng 📐 (HP-BR-11) — có từ bản đầu, chưa có lối ghi nào nên luôn null.
public sealed class Payment : BaseEntity, ITenantScoped
{
    public const int NoteMaxLength = 500;

    public Guid TenantId { get; init; }

    public Guid ReceivableId { get; private set; }

    // Đồng, số nguyên, > 0 (ck_payment_amount).
    public decimal Amount { get; private set; }

    // Thời điểm thu thực tế, UTC (luật E27).
    public DateTimeOffset PaidAt { get; private set; }

    public PaymentSource Source { get; private set; }

    // 📐 Mã giao dịch ngoài, duy nhất khi có (HP-BR-11).
    public string? ExternalTxnId { get; private set; }

    // 📐 Dữ liệu gốc ngân hàng gửi, JSON, lưu nguyên, không sửa.
    public string? RawPayload { get; private set; }

    public string? Note { get; private set; }

    private Payment()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<Payment> Create(Guid receivableId, decimal amount, DateTimeOffset paidAt, PaymentSource source, string? note)
    {
        if (!Receivable.IsValidAmount(amount) || amount <= 0)
            return Result.Failure<Payment>(PaymentDomainErrors.AmountInvalid);

        var normalizedNote = TextNormalizer.NormalizeOptional(note);
        if (source == PaymentSource.Adjustment && normalizedNote is null)
            return Result.Failure<Payment>(PaymentDomainErrors.AdjustmentNoteRequired);

        return Result.Success(new Payment
        {
            ReceivableId = receivableId,
            Amount = amount,
            PaidAt = paidAt.ToUniversalTime(),
            Source = source,
            Note = normalizedNote,
        });
    }

    // Huỷ giao dịch (HP-BR-09): xoá mềm — giao dịch không còn tính vào tổng đã thu. Lý do huỷ đi vào nhật ký hoạt động (handler ghi), không
    // đè Note của giao dịch. Giao dịch có mã giao dịch ngoài (nhận từ ngân hàng 📐) không huỷ được.
    public Result Cancel()
    {
        if (ExternalTxnId is not null)
            return Result.Failure(PaymentDomainErrors.NotCancellable);

        IsDeleted = true;
        return Result.Success();
    }
}
