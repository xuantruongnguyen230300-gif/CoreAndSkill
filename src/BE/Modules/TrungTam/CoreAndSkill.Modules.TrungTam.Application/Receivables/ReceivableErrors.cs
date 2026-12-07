using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// Catalog lỗi của handler Học phí — card docs/contracts/du-an/receivables.md và payments.md. Khuôn TRUNGTAM.<TÀI NGUYÊN>.<LÝ DO>.
// Mã lỗi của chính entity (số tiền sai, thiếu lý do, giao dịch không huỷ được) nằm ở ReceivableDomainErrors, PaymentDomainErrors. Lỗi gốc
// dưới đây không phải fieldErrors: FE gắn vào ô theo mã (cùng khuôn EnrollmentErrors). Hai lượt ghi tiền đồng thời cùng một khoản KHÔNG có mã
// riêng: là CORE.CONCURRENCY.CONFLICT (409) — màn đã xử lý bằng cách tải lại khoản.
public static class ReceivableErrors
{
    public static readonly Error NotFound = new(
        "TRUNGTAM.RECEIVABLE.NOT_FOUND", "Không tìm thấy khoản phải thu.", ErrorType.NotFound);

    public static readonly Error PaymentNotFound = new(
        "TRUNGTAM.PAYMENT.NOT_FOUND", "Không tìm thấy giao dịch thu.", ErrorType.NotFound);

    // Lớp trong payload của Tạo phiếu thu tháng không phải lớp của trung tâm này (không có, hoặc đã xoá) — id trong payload nên
    // BusinessRule (be-cqrs-handler.md §3.2). Không messageParams.
    public static readonly Error ClassNotFound = new(
        "TRUNGTAM.RECEIVABLE.CLASS_NOT_FOUND", "Lớp học không tồn tại.", ErrorType.BusinessRule);

    // HP-TB-10 / HP-AC-01.10: tháng xa hơn tháng kế tiếp. Hiện ở ô Tháng. messageParams: MaxMonth (ngày đầu của tháng tối đa, yyyy-MM-dd).
    public static readonly Error MonthTooFar = new(
        "TRUNGTAM.RECEIVABLE.MONTH_TOO_FAR", "Chỉ tạo được tới tháng {MaxMonth}.", ErrorType.BusinessRule);

    // HP-BR-04 / HP-TB-03, HP-AC-03.3: số phải thu mới thấp hơn tổng đã thu. Hiện ở ô Số phải thu. messageParams: Paid (đồng, nguyên).
    public static readonly Error AmountBelowPaid = new(
        "TRUNGTAM.RECEIVABLE.AMOUNT_BELOW_PAID", "Số phải thu không được thấp hơn số đã thu ({Paid}).", ErrorType.BusinessRule);

    // HP-BR-08 / HP-TB-09, HP-AC-02.4: ghi nhận vượt phần còn lại. Hiện ở ô Số tiền. messageParams: Remaining (đồng, nguyên; 0 khi đã đóng đủ).
    public static readonly Error AmountExceedsRemaining = new(
        "TRUNGTAM.PAYMENT.AMOUNT_EXCEEDS_REMAINING", "Số tiền vượt phần còn nợ. Tối đa {Remaining}.", ErrorType.BusinessRule);

    // HP-BR-06 / HP-TB-06, HP-AC-03.5: đánh dấu đã thanh toán cho khoản đã đóng đủ. Không messageParams.
    public static readonly Error AlreadyPaid = new(
        "TRUNGTAM.RECEIVABLE.ALREADY_PAID", "Khoản đã đóng đủ, không có gì để đánh dấu.", ErrorType.BusinessRule);

    // HP-BR-12 / HP-TB-07, HP-AC-03.6: khoản đã có giao dịch thu chưa huỷ thì không xoá. messageParams: PaymentCount.
    public static readonly Error HasPayments = new(
        "TRUNGTAM.RECEIVABLE.HAS_PAYMENTS",
        "Khoản đã có {PaymentCount} giao dịch thu nên không xoá được. Hãy huỷ các giao dịch trước.",
        ErrorType.BusinessRule);
}
