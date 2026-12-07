using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

internal sealed class CreateClassCommandValidator : AbstractValidator<CreateClassCommand>
{
    public CreateClassCommandValidator()
    {
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.SubjectId).RequiredId();
        RuleFor(x => x.StartDate).RequiredDate();
        RuleFor(x => x.EndDate).EndDateNotBeforeStart(x => x.StartDate);
        RuleFor(x => x.Note).OptionalText(ClassRules.NoteMaxLength);
        RuleFor(x => x.Schedules).ScheduleRules();
        RuleFor(x => x.InitialFee).FeeAmountRules();
    }
}
