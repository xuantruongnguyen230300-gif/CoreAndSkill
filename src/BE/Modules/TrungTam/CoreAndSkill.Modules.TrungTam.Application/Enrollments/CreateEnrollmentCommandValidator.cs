using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

internal sealed class CreateEnrollmentCommandValidator : AbstractValidator<CreateEnrollmentCommand>
{
    public CreateEnrollmentCommandValidator()
    {
        RuleFor(x => x.StudentId).RequiredId();
        RuleFor(x => x.ClassId).RequiredId();
        RuleFor(x => x.StartDate).RequiredDate();
        RuleFor(x => x.EndDate).EndDateNotBeforeStart(x => x.StartDate);
        RuleFor(x => x.Note).OptionalNote();
    }
}
