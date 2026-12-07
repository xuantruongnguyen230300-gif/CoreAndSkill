using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Receivables;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// Ghi nhận thu tiền (HP-US-02). Mọi lệnh ghi tiền của một khoản đọc tổng đã thu rồi mới ghi, nên đều gọi GuardAgainstConcurrentWrite: hai lượt đồng
// thời không cùng vượt số còn lại — lượt sau nhận 409 (CORE.CONCURRENCY.CONFLICT) và màn tải lại khoản.
internal sealed class RecordPaymentCommandHandler(IReceivableRepository receivables, IAuditTrail auditTrail)
    : IRequestHandler<RecordPaymentCommand, Result<PaymentRecordedDto>>
{
    public async Task<Result<PaymentRecordedDto>> Handle(RecordPaymentCommand command, CancellationToken ct)
    {
        var receivable = await receivables.FindByIdAsync(command.ReceivableId, ct);
        if (receivable is null)
            return Result.Failure<PaymentRecordedDto>(ReceivableErrors.NotFound);

        receivables.GuardAgainstConcurrentWrite(receivable);

        // Validator đã chặn số tiền, ngày thu, nguồn vắng hay sai nên `!.Value` và TryParse luôn thành công.
        var amount = command.Amount!.Value;
        PaymentSourceCodes.TryParse(command.Source, out var source);

        // HP-BR-08 / HP-TB-09: ghi tay không được vượt phần còn lại. Khoản đã đóng đủ thì còn lại 0 — mọi số tiền > 0 đều vượt.
        var paid = await receivables.GetPaidTotalAsync(receivable.Id, ct);
        var remaining = ReceivableRules.RemainingOf(receivable.Amount, paid);
        if (amount > remaining)
            return Result.Failure<PaymentRecordedDto>(
                ReceivableErrors.AmountExceedsRemaining.WithParams(("Remaining", ReceivableRules.Money(remaining))));

        var created = Payment.Create(receivable.Id, amount, ReceivableRules.ToPaidAt(command.PaidDate!.Value), source, command.Note);
        if (created.IsFailure)
            return Result.Failure<PaymentRecordedDto>(created.Error!);

        await receivables.AddPaymentAsync(created.Value, ct);

        // HP-BR-14: ghi nhận thu tiền để lại dòng nhật ký.
        auditTrail.Record(ReceivableAudit.ForPayment(TrungTamAuditActions.PaymentCreate, receivable, created.Value));

        var newPaid = paid + amount;
        return Result.Success(new PaymentRecordedDto(
            created.Value.Id,
            ReceivableRules.StatusOf(receivable.Amount, newPaid),
            newPaid,
            ReceivableRules.RemainingOf(receivable.Amount, newPaid)));
    }
}

// Đánh dấu đã thanh toán thủ công (HP-US-03 phần b) = ghi MỘT giao dịch nguồn "Điều chỉnh thủ công" cho đúng phần còn lại, kèm lý do (HP-BR-06).
// Không có đường "đặt trạng thái" tách rời tổng đã thu — trạng thái vẫn suy ra từ tổng (HP-BR-05).
internal sealed class MarkReceivablePaidCommandHandler(
    IReceivableRepository receivables,
    IAuditTrail auditTrail,
    TimeProvider timeProvider)
    : IRequestHandler<MarkReceivablePaidCommand, Result<PaymentRecordedDto>>
{
    public async Task<Result<PaymentRecordedDto>> Handle(MarkReceivablePaidCommand command, CancellationToken ct)
    {
        var receivable = await receivables.FindByIdAsync(command.Id, ct);
        if (receivable is null)
            return Result.Failure<PaymentRecordedDto>(ReceivableErrors.NotFound);

        receivables.GuardAgainstConcurrentWrite(receivable);

        // HP-TB-06, HP-AC-03.5: khoản đã đóng đủ thì không có gì để đánh dấu.
        var paid = await receivables.GetPaidTotalAsync(receivable.Id, ct);
        var remaining = ReceivableRules.RemainingOf(receivable.Amount, paid);
        if (remaining <= 0)
            return Result.Failure<PaymentRecordedDto>(ReceivableErrors.AlreadyPaid);

        var created = Payment.Create(receivable.Id, remaining, timeProvider.GetUtcNow(), PaymentSource.Adjustment, command.Reason);
        if (created.IsFailure)
            return Result.Failure<PaymentRecordedDto>(created.Error!);

        await receivables.AddPaymentAsync(created.Value, ct);

        auditTrail.Record(ReceivableAudit.ForPayment(
            TrungTamAuditActions.ReceivableMarkPaid, receivable, created.Value, new { reason = created.Value.Note }));

        return Result.Success(new PaymentRecordedDto(
            created.Value.Id,
            ReceivableRules.StatusOf(receivable.Amount, receivable.Amount),
            paid + remaining,
            0m));
    }
}

// Huỷ giao dịch thu (HP-BR-09): xoá mềm, bắt buộc lý do, giao dịch không còn tính vào tổng đã thu (khoản tính lại ngay vì trạng thái suy ra); lý do và
// dấu vết ở nhật ký hoạt động. Giao dịch nhận từ ngân hàng 📐 không huỷ được (PaymentDomainErrors.NotCancellable).
internal sealed class CancelPaymentCommandHandler(IReceivableRepository receivables, IAuditTrail auditTrail)
    : IRequestHandler<CancelPaymentCommand, Result>
{
    public async Task<Result> Handle(CancelPaymentCommand command, CancellationToken ct)
    {
        var receivable = await receivables.FindByIdAsync(command.ReceivableId, ct);
        if (receivable is null)
            return Result.Failure(ReceivableErrors.NotFound);

        receivables.GuardAgainstConcurrentWrite(receivable);

        var payment = await receivables.FindPaymentAsync(receivable.Id, command.PaymentId, ct);
        if (payment is null)
            return Result.Failure(ReceivableErrors.PaymentNotFound);

        var cancelled = payment.Cancel();
        if (cancelled.IsFailure)
            return cancelled;

        auditTrail.Record(ReceivableAudit.ForPayment(
            TrungTamAuditActions.PaymentCancel, receivable, payment, new { reason = command.Reason!.Trim() }));
        return Result.Success();
    }
}
