using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

internal sealed class UpdateSubjectCommandValidator : AbstractValidator<UpdateSubjectCommand>
{
    public UpdateSubjectCommandValidator()
    {
        RuleFor(x => x.Name).NameRules();

        // KHÔNG validate Version ở đây, có chủ đích — luật 3 của 06-concurrency-control.md §6.3: thiếu thì 409, không phải 400.
    }
}
