using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

internal sealed class DeleteClassCommandHandler(IClassRepository classes)
    : IRequestHandler<DeleteClassCommand, Result>
{
    public async Task<Result> Handle(DeleteClassCommand command, CancellationToken ct)
    {
        var classEntity = await classes.FindByIdAsync(command.Id, ct);
        if (classEntity is null)
            return Result.Failure(ClassErrors.NotFound);

        // LH-BR-08: đã có ghi danh thì không xoá, gợi ý đặt ngày kết thúc (CH-TB-06).
        var enrollmentCount = await classes.CountEnrollmentsAsync(classEntity.Id, ct);
        if (enrollmentCount > 0)
        {
            return Result.Failure(ClassErrors.InUse.WithParams(
                ("Name", classEntity.Name),
                ("EnrollmentCount", enrollmentCount)));
        }

        classEntity.Remove();
        return Result.Success();
    }
}
