using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Classes;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

internal sealed class CreateClassCommandHandler(IClassRepository classes)
    : IRequestHandler<CreateClassCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateClassCommand command, CancellationToken ct)
    {
        // Validator đã chặn các giá trị bắt buộc vắng nên `!.Value` ở đây luôn có giá trị.
        var subjectId = command.SubjectId!.Value;

        // LH-BR-01: môn là môn có thật; giáo viên (nếu có) tồn tại và đang dạy (GV-BR-02).
        var referenceError = await ClassReferenceChecks.CheckAsync(classes, current: null, subjectId, command.TeacherId, ct);
        if (referenceError is not null)
            return Result.Failure<CreatedIdDto>(referenceError);

        // LH-BR-03 / Q-19: không kiểm trùng giáo viên giữa các lớp.
        var created = Class.Create(
            command.Name,
            subjectId,
            command.TeacherId,
            command.StartDate!.Value,
            command.EndDate,
            command.Note,
            ClassFieldRules.ToScheduleInputs(command.Schedules),
            command.InitialFee!.Value);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        await classes.AddAsync(created.Value, ct);
        return Result.Success(new CreatedIdDto(created.Value.Id));
    }
}
