using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

internal sealed class UpdateClassCommandHandler(IClassRepository classes)
    : IRequestHandler<UpdateClassCommand, Result>
{
    public async Task<Result> Handle(UpdateClassCommand command, CancellationToken ct)
    {
        var classEntity = await classes.FindByIdAsync(command.Id, ct);
        if (classEntity is null)
            return Result.Failure(ClassErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        classes.SetExpectedVersion(classEntity, version);

        var subjectId = command.SubjectId!.Value;
        var referenceError = await ClassReferenceChecks.CheckAsync(classes, classEntity, subjectId, command.TeacherId, ct);
        if (referenceError is not null)
            return Result.Failure(referenceError);

        // Không đụng học phí: đặt mức là lệnh riêng, quyền riêng (LH-BR-07).
        return classEntity.Update(
            command.Name,
            subjectId,
            command.TeacherId,
            command.StartDate!.Value,
            command.EndDate,
            command.Note,
            ClassFieldRules.ToScheduleInputs(command.Schedules));
    }
}
