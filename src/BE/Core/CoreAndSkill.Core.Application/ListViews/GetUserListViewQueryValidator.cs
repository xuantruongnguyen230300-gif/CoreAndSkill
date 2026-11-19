using FluentValidation;

namespace CoreAndSkill.Core.Application.ListViews;

internal sealed class GetUserListViewQueryValidator : AbstractValidator<GetUserListViewQuery>
{
    public GetUserListViewQueryValidator()
    {
        RuleFor(x => x.ListKey).MustBeAListKey();
    }
}
