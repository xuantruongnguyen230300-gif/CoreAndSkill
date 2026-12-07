using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// POST /api/v1/trung-tam/receivables/monthly — "Tạo phiếu thu tháng" (HP-US-01). Month: NGÀY ĐẦU tháng, tối đa tháng kế tiếp (HP-TB-10).
// ClassId trống = mọi lớp. Chạy lại chỉ bổ sung khoản còn thiếu (HP-BR-01).
public sealed record CreateMonthlyReceivablesCommand(DateOnly? Month, Guid? ClassId) : ICommand<MonthlyReceivablesResultDto>;

// POST /api/v1/trung-tam/receivables/{id}/payments — ghi nhận thu tiền (HP-US-02). Source: "cash" | "bank_transfer" (ghi tay đối chiếu sao kê —
// HP-BR-07); "adjustment" chỉ do lệnh Đánh dấu đã thanh toán sinh ra. PaidDate: ngày thu theo giờ trung tâm.
public sealed record RecordPaymentCommand(
    Guid ReceivableId,
    decimal? Amount,
    DateOnly? PaidDate,
    string? Source,
    string? Note) : ICommand<PaymentRecordedDto>;

// POST /api/v1/trung-tam/receivables/{id}/mark-paid — đánh dấu đã thanh toán = ghi MỘT giao dịch Điều chỉnh thủ công cho đúng phần còn lại,
// kèm lý do (HP-BR-06).
public sealed record MarkReceivablePaidCommand(Guid Id, string? Reason) : ICommand<PaymentRecordedDto>;

// PUT /api/v1/trung-tam/receivables/{id} — sửa số phải thu của RIÊNG khoản này, bắt buộc lý do, không thấp hơn tổng đã thu (HP-BR-04).
// Version: token nhận từ GET gần nhất — 06-concurrency-control.md §6.3.
public sealed record UpdateReceivableAmountCommand(Guid Id, decimal? Amount, string? Reason, string? Version) : ICommand;

// DELETE /api/v1/trung-tam/receivables/{id} — xoá khoản tạo nhầm; chặn khi đã có giao dịch thu chưa huỷ (HP-BR-12).
public sealed record DeleteReceivableCommand(Guid Id) : ICommand;

// POST /api/v1/trung-tam/receivables/{id}/payments/{paymentId}/cancel — huỷ giao dịch thu (xoá mềm), bắt buộc lý do (HP-BR-09).
public sealed record CancelPaymentCommand(Guid ReceivableId, Guid PaymentId, string? Reason) : ICommand;
