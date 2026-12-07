using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

internal sealed class UpdateClassCommandValidator : AbstractValidator<UpdateClassCommand>
{
    public UpdateClassCommandValidator()
    {
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.SubjectId).RequiredId();
        RuleFor(x => x.StartDate).RequiredDate();
        RuleFor(x => x.EndDate).EndDateNotBeforeStart(x => x.StartDate);
        RuleFor(x => x.Note).OptionalText(ClassRules.NoteMaxLength);
        RuleFor(x => x.Schedules).ScheduleRules();

        // KHÔNG validate Version ở đây, có chủ đích — luật 3 của 06-concurrency-control.md §6.3: thiếu thì 409, không phải 400.
    }
}
