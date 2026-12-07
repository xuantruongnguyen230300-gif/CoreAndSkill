using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

internal sealed class CreateTeacherCommandValidator : AbstractValidator<CreateTeacherCommand>
{
    public CreateTeacherCommandValidator()
    {
        RuleFor(x => x.FullName).FullNameRules();
        RuleFor(x => x.Phone).OptionalText(TeacherRules.PhoneMaxLength);
        RuleFor(x => x.Note).OptionalText(TeacherRules.NoteMaxLength);
        RuleFor(x => x.SubjectIds).SubjectIdsRules();
    }
}
