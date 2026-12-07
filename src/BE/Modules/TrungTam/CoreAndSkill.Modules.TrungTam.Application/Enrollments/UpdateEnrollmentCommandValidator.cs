using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

internal sealed class UpdateEnrollmentCommandValidator : AbstractValidator<UpdateEnrollmentCommand>
{
    public UpdateEnrollmentCommandValidator()
    {
        RuleFor(x => x.StartDate).RequiredDate();
        RuleFor(x => x.EndDate).EndDateNotBeforeStart(x => x.StartDate);
        RuleFor(x => x.Note).OptionalNote();

        // KHÔNG validate Version ở đây, có chủ đích — luật 3 của 06-concurrency-control.md §6.3: thiếu thì 409, không phải 400.
    }
}
