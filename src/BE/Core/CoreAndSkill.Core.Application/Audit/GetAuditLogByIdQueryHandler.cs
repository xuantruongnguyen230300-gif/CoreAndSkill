using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Audit;

internal sealed class GetAuditLogByIdQueryHandler(IAuditLogQueryService auditLogs)
    : IRequestHandler<GetAuditLogByIdQuery, Result<AuditLogDetailDto>>
{
    public async Task<Result<AuditLogDetailDto>> Handle(GetAuditLogByIdQuery query, CancellationToken ct)
    {
        var row = await auditLogs.FindByIdAsync(query.Id, ct);
        return row is null
            ? Result.Failure<AuditLogDetailDto>(AuditErrors.NotFound)
            : Result.Success(row);
    }
}
