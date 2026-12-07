using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Attendances;

internal sealed class GetAttendanceSheetQueryHandler(IAttendanceQueryService attendance)
    : IRequestHandler<GetAttendanceSheetQuery, Result<AttendanceSheetDto>>
{
    public async Task<Result<AttendanceSheetDto>> Handle(GetAttendanceSheetQuery query, CancellationToken ct)
    {
        // Validator đã chặn lớp, ngày vắng và ngày tương lai nên `!.Value` luôn có giá trị.
        var sheet = await attendance.GetSheetAsync(query.ClassId!.Value, query.SessionDate!.Value, ct);
        return sheet is null
            ? Result.Failure<AttendanceSheetDto>(AttendanceErrors.ClassNotFound)
            : Result.Success(sheet);
    }
}

internal sealed class GetAttendanceClassOptionsQueryHandler(IAttendanceQueryService attendance)
    : IRequestHandler<GetAttendanceClassOptionsQuery, Result<IReadOnlyList<AttendanceClassOptionDto>>>
{
    public async Task<Result<IReadOnlyList<AttendanceClassOptionDto>>> Handle(
        GetAttendanceClassOptionsQuery query, CancellationToken ct)
        => Result.Success(await attendance.GetClassOptionsAsync(ct));
}
