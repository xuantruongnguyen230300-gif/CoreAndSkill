using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

internal sealed class CreateStudentCommandValidator : AbstractValidator<CreateStudentCommand>
{
    public CreateStudentCommandValidator(TimeProvider timeProvider)
    {
        RuleFor(x => x.FullName).FullNameRules();
        RuleFor(x => x.BirthDate).BirthDateNotInFuture(timeProvider);
        RuleFor(x => x.SchoolClass).OptionalText(StudentRules.SchoolClassMaxLength);
        RuleFor(x => x.ParentName).OptionalText(StudentRules.ParentNameMaxLength);
        RuleFor(x => x.ParentPhone).OptionalText(StudentRules.ParentPhoneMaxLength);
        RuleFor(x => x.Note).OptionalText(StudentRules.NoteMaxLength);
    }
}
