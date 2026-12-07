using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Receivables;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// Bộ rule dùng chung cho các lệnh và truy vấn Học phí (HP-BR-04, HP-BR-07, CH-BR-01). Mỗi chuỗi rule dừng ở lỗi đầu tiên (Cascade Stop) để một
// ô chỉ ra MỘT mã.
internal static class ReceivableFieldRules
{
    // Số phải thu mới: bắt buộc, nguyên đồng không âm trong trần của cột (HP-AC-03.3 chỉ chặn thấp hơn đã thu ở handler; số 0 hợp lệ — CH-BR-01).
    public static IRuleBuilderOptions<T, decimal?> ReceivableAmountRules<T>(this IRuleBuilderInitial<T, decimal?> rule)
        => rule
            .Cascade(CascadeMode.Stop)
            .NotNull().WithErrorCode(CommonErrors.Required.Code)
            .Must(amount => amount is null || Receivable.IsValidAmount(amount.Value)).WithErrorCode(CommonErrors.Format.Code);

    // Số tiền thu: bắt buộc, nguyên đồng LỚN HƠN 0 trong trần của cột (HP-AC-02.3, CH-TB-07).
    public static IRuleBuilderOptions<T, decimal?> PaymentAmountRules<T>(this IRuleBuilderInitial<T, decimal?> rule)
        => rule
            .Cascade(CascadeMode.Stop)
            .NotNull().WithErrorCode(CommonErrors.Required.Code)
            .Must(amount => amount is null || (amount.Value > 0 && Receivable.IsValidAmount(amount.Value)))
            .WithErrorCode(CommonErrors.Format.Code);

    public static IRuleBuilderOptions<T, DateOnly?> RequiredDate<T>(this IRuleBuilder<T, DateOnly?> rule)
        => rule.NotNull().WithErrorCode(CommonErrors.Required.Code);

    // Nguồn khi ghi tay: bắt buộc, "cash" hoặc "bank_transfer" (HP-BR-07). "adjustment" không do người dùng gửi — chỉ lệnh Đánh dấu sinh ra.
    public static IRuleBuilderOptions<T, string?> ManualSourceRules<T>(this IRuleBuilderInitial<T, string?> rule)
        => rule
            .Cascade(CascadeMode.Stop)
            .Must(source => !string.IsNullOrWhiteSpace(source)).WithErrorCode(CommonErrors.Required.Code)
            .Must(source => source == PaymentSourceCodes.Cash || source == PaymentSourceCodes.BankTransfer)
            .WithErrorCode(CommonErrors.Format.Code);

    // Lý do bắt buộc (HP-TB-04): sửa số phải thu, đánh dấu đã thanh toán, huỷ giao dịch.
    public static IRuleBuilderOptions<T, string?> RequiredReason<T>(this IRuleBuilderInitial<T, string?> rule)
        => rule
            .Cascade(CascadeMode.Stop)
            .Must(reason => !string.IsNullOrWhiteSpace(reason)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(ReceivableRules.NoteMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

    public static IRuleBuilderOptions<T, string?> OptionalNote<T>(this IRuleBuilder<T, string?> rule)
        => rule.MaximumLength(ReceivableRules.NoteMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
}
