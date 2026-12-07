using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

internal sealed class CreateSubjectCommandValidator : AbstractValidator<CreateSubjectCommand>
{
    public CreateSubjectCommandValidator()
    {
        RuleFor(x => x.Name).NameRules();
    }
}
