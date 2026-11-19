using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Core.Application.Audit;

// GET /api/v1/core/audit-logs/{id} — docs/contracts/audit-logs.md §2.
public sealed record GetAuditLogByIdQuery(Guid Id) : IQuery<AuditLogDetailDto>;
