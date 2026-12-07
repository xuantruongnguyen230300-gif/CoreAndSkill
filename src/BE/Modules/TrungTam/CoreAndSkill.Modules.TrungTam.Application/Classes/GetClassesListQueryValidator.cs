using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

internal sealed class GetClassesListQueryValidator : AbstractValidator<GetClassesListQuery>
{
    public GetClassesListQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.PageSize).InclusiveBetween(1, 200).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || ClassRules.SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SearchText)
            .MaximumLength(ClassRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}
