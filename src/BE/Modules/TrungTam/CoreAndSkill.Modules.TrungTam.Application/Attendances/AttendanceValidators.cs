using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Attendances;

internal sealed class CreateAttendanceCommandValidator : AbstractValidator<CreateAttendanceCommand>
{
    public CreateAttendanceCommandValidator(TimeProvider timeProvider)
    {
        RuleFor(x => x.ClassId).RequiredId();
        RuleFor(x => x.SessionDate).SessionDateRules(timeProvider);
        RuleFor(x => x.Note).OptionalNote();
        RuleFor(x => x.Rows).RowsRules();
    }
}

internal sealed class UpdateAttendanceCommandValidator : AbstractValidator<UpdateAttendanceCommand>
{
    public UpdateAttendanceCommandValidator()
    {
        RuleFor(x => x.Note).OptionalNote();
        RuleFor(x => x.Rows).RowsRules();

        // KHÔNG validate Version ở đây, có chủ đích — luật 3 của 06-concurrency-control.md §6.3: thiếu thì 409, không phải 400.
    }
}

internal sealed class GetAttendanceSheetQueryValidator : AbstractValidator<GetAttendanceSheetQuery>
{
    public GetAttendanceSheetQueryValidator(TimeProvider timeProvider)
    {
        RuleFor(x => x.ClassId).RequiredId();
        RuleFor(x => x.SessionDate).SessionDateRules(timeProvider);
    }
}
