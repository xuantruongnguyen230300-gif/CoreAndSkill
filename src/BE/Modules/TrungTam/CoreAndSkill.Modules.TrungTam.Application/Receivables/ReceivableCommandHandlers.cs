using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// Sửa số phải thu của RIÊNG khoản này (HP-US-03 phần a, HP-BR-04): khoản khác và mức học phí của lớp không đổi. Bắt buộc lý do; không thấp hơn tổng đã
// thu (Q-09). Khoản đã có giao dịch vẫn sửa được miễn không thấp hơn tổng đã thu.
internal sealed class UpdateReceivableAmountCommandHandler(IReceivableRepository receivables, IAuditTrail auditTrail)
    : IRequestHandler<UpdateReceivableAmountCommand, Result>
{
    public async Task<Result> Handle(UpdateReceivableAmountCommand command, CancellationToken ct)
    {
        var receivable = await receivables.FindByIdAsync(command.Id, ct);
        if (receivable is null)
            return Result.Failure(ReceivableErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        receivables.SetExpectedVersion(receivable, version);

        // Validator đã chặn số tiền vắng hay sai nên `!.Value` luôn có giá trị.
        var newAmount = command.Amount!.Value;

        // HP-TB-03, HP-AC-03.3: số mới không thấp hơn tổng đã thu. Đọc tổng ở đây rồi ghi — một lượt ghi nhận thu tiền đồng thời cũng chạm dòng khoản
        // nên lượt đến sau nhận 409 thay vì để số phải thu lọt xuống dưới tổng đã thu.
        var paid = await receivables.GetPaidTotalAsync(receivable.Id, ct);
        if (newAmount < paid)
            return Result.Failure(ReceivableErrors.AmountBelowPaid.WithParams(("Paid", ReceivableRules.Money(paid))));

        var before = receivable.Amount;
        var updated = receivable.SetAmount(newAmount, command.Reason);
        if (updated.IsFailure)
            return updated;

        // HP-AC-03.9: nhật ký ghi giá trị trước và sau cùng lý do (AuditEntry chỉ có AfterValue — trước/sau đều nằm trong đó).
        auditTrail.Record(ReceivableAudit.ForReceivable(
            TrungTamAuditActions.ReceivableUpdateAmount,
            receivable,
            new { before = ReceivableRules.Money(before), after = ReceivableRules.Money(receivable.Amount), reason = receivable.Note }));

        return Result.Success();
    }
}

// Xoá khoản tạo nhầm (HP-BR-12, Q-15): chỉ khi chưa có giao dịch thu chưa huỷ. Mã tham chiếu không được cấp lại (index không lọc xoá mềm).
internal sealed class DeleteReceivableCommandHandler(IReceivableRepository receivables, IAuditTrail auditTrail)
    : IRequestHandler<DeleteReceivableCommand, Result>
{
    public async Task<Result> Handle(DeleteReceivableCommand command, CancellationToken ct)
    {
        var receivable = await receivables.FindByIdAsync(command.Id, ct);
        if (receivable is null)
            return Result.Failure(ReceivableErrors.NotFound);

        // Một lượt ghi nhận thu tiền đồng thời cũng chạm dòng khoản: lượt đến sau nhận 409, không xoá khoản vừa có giao dịch.
        receivables.GuardAgainstConcurrentWrite(receivable);

        // HP-TB-07, HP-AC-03.6: đã có giao dịch thì không xoá, gợi ý huỷ giao dịch trước (CH-TB-06).
        var paymentCount = await receivables.CountPaymentsAsync(receivable.Id, ct);
        if (paymentCount > 0)
            return Result.Failure(ReceivableErrors.HasPayments.WithParams(("PaymentCount", paymentCount)));

        receivable.Remove();

        auditTrail.Record(ReceivableAudit.ForReceivable(
            TrungTamAuditActions.ReceivableDelete,
            receivable,
            new
            {
                enrollmentId = receivable.EnrollmentId,
                billingMonth = receivable.BillingMonth.ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture),
                amount = ReceivableRules.Money(receivable.Amount),
            }));

        return Result.Success();
    }
}
