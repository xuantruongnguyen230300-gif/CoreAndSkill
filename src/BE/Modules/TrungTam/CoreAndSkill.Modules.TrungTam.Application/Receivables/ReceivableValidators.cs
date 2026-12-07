using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

internal sealed class CreateMonthlyReceivablesCommandValidator : AbstractValidator<CreateMonthlyReceivablesCommand>
{
    public CreateMonthlyReceivablesCommandValidator()
    {
        // Tháng: bắt buộc và là NGÀY ĐẦU tháng. Tháng xa hơn tháng kế tiếp là luật cần đồng hồ + messageParams nên do handler trả (HP-TB-10).
        RuleFor(x => x.Month)
            .Cascade(CascadeMode.Stop)
            .NotNull().WithErrorCode(CommonErrors.Required.Code)
            .Must(month => month is null || month.Value.Day == 1).WithErrorCode(CommonErrors.Format.Code);

        // Lớp tuỳ chọn; gửi uuid rỗng là sai định dạng (trống = mọi lớp thì bỏ trường).
        RuleFor(x => x.ClassId)
            .Must(id => id is null || id.Value != Guid.Empty).WithErrorCode(CommonErrors.Format.Code);
    }
}

internal sealed class RecordPaymentCommandValidator : AbstractValidator<RecordPaymentCommand>
{
    public RecordPaymentCommandValidator()
    {
        RuleFor(x => x.Amount).PaymentAmountRules();
        RuleFor(x => x.PaidDate).RequiredDate();
        RuleFor(x => x.Source).ManualSourceRules();
        RuleFor(x => x.Note).OptionalNote();
    }
}

internal sealed class MarkReceivablePaidCommandValidator : AbstractValidator<MarkReceivablePaidCommand>
{
    public MarkReceivablePaidCommandValidator()
    {
        RuleFor(x => x.Reason).RequiredReason();
    }
}

internal sealed class UpdateReceivableAmountCommandValidator : AbstractValidator<UpdateReceivableAmountCommand>
{
    public UpdateReceivableAmountCommandValidator()
    {
        RuleFor(x => x.Amount).ReceivableAmountRules();
        RuleFor(x => x.Reason).RequiredReason();

        // KHÔNG validate Version ở đây, có chủ đích — luật 3 của 06-concurrency-control.md §6.3: thiếu thì 409, không phải 400.
    }
}

internal sealed class CancelPaymentCommandValidator : AbstractValidator<CancelPaymentCommand>
{
    public CancelPaymentCommandValidator()
    {
        RuleFor(x => x.Reason).RequiredReason();
    }
}

internal sealed class GetReceivablesListQueryValidator : AbstractValidator<GetReceivablesListQuery>
{
    public GetReceivablesListQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.PageSize).InclusiveBetween(1, 200).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || ReceivableRules.SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SearchText)
            .MaximumLength(ReceivableRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.Status)
            .Must(status => ReceivableStatusFilter.TryParse(status, out _))
            .WithErrorCode(CommonErrors.Format.Code);
    }
}

internal sealed class GetReceivableTotalsQueryValidator : AbstractValidator<GetReceivableTotalsQuery>
{
    public GetReceivableTotalsQueryValidator()
    {
        RuleFor(x => x.SearchText)
            .MaximumLength(ReceivableRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.Status)
            .Must(status => ReceivableStatusFilter.TryParse(status, out _))
            .WithErrorCode(CommonErrors.Format.Code);
    }
}

internal sealed class GetReceivableStudentOptionsQueryValidator : AbstractValidator<GetReceivableStudentOptionsQuery>
{
    public GetReceivableStudentOptionsQueryValidator()
    {
        RuleFor(x => x.SearchText)
            .MaximumLength(ReceivableRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.Limit)
            .InclusiveBetween(1, ReceivableRules.StudentOptionsMaxLimit).WithErrorCode(CommonErrors.Format.Code);
    }
}
