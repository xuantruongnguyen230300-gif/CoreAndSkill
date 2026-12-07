using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

internal sealed class SetClassFeeCommandValidator : AbstractValidator<SetClassFeeCommand>
{
    public SetClassFeeCommandValidator()
    {
        RuleFor(x => x.FeeMonth).FeeMonthRules();
        RuleFor(x => x.Amount).FeeAmountRules();
    }
}
