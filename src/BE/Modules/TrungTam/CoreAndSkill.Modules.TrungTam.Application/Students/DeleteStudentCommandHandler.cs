using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

internal sealed class DeleteStudentCommandHandler(IStudentRepository students)
    : IRequestHandler<DeleteStudentCommand, Result>
{
    public async Task<Result> Handle(DeleteStudentCommand command, CancellationToken ct)
    {
        var student = await students.FindByIdAsync(command.Id, ct);
        if (student is null)
            return Result.Failure(StudentErrors.NotFound);

        // HS-BR-03: đã có ít nhất một ghi danh (kể cả đã có ngày ra) thì không xoá, gợi ý chuyển Nghỉ.
        var enrollmentCount = await students.CountEnrollmentsAsync(student.Id, ct);
        if (enrollmentCount > 0)
        {
            return Result.Failure(StudentErrors.InUse.WithParams(
                ("Name", student.FullName),
                ("EnrollmentCount", enrollmentCount)));
        }

        student.Remove();
        return Result.Success();
    }
}
