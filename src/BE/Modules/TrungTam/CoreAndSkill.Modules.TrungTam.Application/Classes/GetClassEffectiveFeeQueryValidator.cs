using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

internal sealed class GetClassEffectiveFeeQueryValidator : AbstractValidator<GetClassEffectiveFeeQuery>
{
    public GetClassEffectiveFeeQueryValidator()
    {
        RuleFor(x => x.Month).FeeMonthRules();
    }
}
