using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Receivables;

// Catalog lỗi mà chính entity Receivable và Payment trả ra — cùng project với code trả nó (docs/quy-uoc/be-entity-domain.md §3.3).
// Validator của Application chặn các ca này trước khi tới entity (và gắn đúng khoá fieldErrors); entity vẫn tự giữ bất biến để lối gọi bỏ
// qua validator không ghi được dữ liệu sai. Loại BusinessRule, KHÔNG Validation: entity không biết tên trường trên dây.
public static class ReceivableDomainErrors
{
    public static readonly Error BillingMonthInvalid = new(
        "TRUNGTAM.RECEIVABLE.BILLING_MONTH_INVALID", "Tháng học phí phải là ngày đầu tháng.", ErrorType.BusinessRule);

    public static readonly Error AmountInvalid = new(
        "TRUNGTAM.RECEIVABLE.AMOUNT_INVALID", "Số phải thu phải là số nguyên đồng, không âm.", ErrorType.BusinessRule);

    public static readonly Error ReferenceCodeInvalid = new(
        "TRUNGTAM.RECEIVABLE.REFERENCE_CODE_INVALID", "Mã tham chiếu không đúng định dạng.", ErrorType.BusinessRule);

    // HP-BR-04: sửa số phải thu bắt buộc lý do.
    public static readonly Error ReasonRequired = new(
        "TRUNGTAM.RECEIVABLE.REASON_REQUIRED", "Thao tác này bắt buộc ghi lý do.", ErrorType.BusinessRule);
}

public static class PaymentDomainErrors
{
    public static readonly Error AmountInvalid = new(
        "TRUNGTAM.PAYMENT.AMOUNT_INVALID", "Số tiền phải là số nguyên đồng lớn hơn 0.", ErrorType.BusinessRule);

    // HP-BR-07: giao dịch Điều chỉnh thủ công bắt buộc lý do (ck_payment_adjustment_note).
    public static readonly Error AdjustmentNoteRequired = new(
        "TRUNGTAM.PAYMENT.ADJUSTMENT_NOTE_REQUIRED", "Giao dịch điều chỉnh thủ công bắt buộc ghi lý do.", ErrorType.BusinessRule);

    // HP-BR-09: giao dịch chuyển khoản có dữ liệu gốc từ ngân hàng không huỷ được ở bản đầu.
    public static readonly Error NotCancellable = new(
        "TRUNGTAM.PAYMENT.NOT_CANCELLABLE", "Giao dịch nhận từ ngân hàng không huỷ được.", ErrorType.BusinessRule);
}
