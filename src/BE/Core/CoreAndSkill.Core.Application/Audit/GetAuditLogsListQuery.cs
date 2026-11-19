using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;

namespace CoreAndSkill.Core.Application.Audit;

// GET /api/v1/core/audit-logs — docs/contracts/audit-logs.md §1. From, To nullable chỉ để thiếu thì validator trả
// CORE.VALIDATION.REQUIRED trên đúng khoá "From"/"To" thay vì model binding trả lỗi chung; BẮT BUỘC cả hai. SortBy null ⇒ occurredAt.
// Không SearchText.
public sealed record GetAuditLogsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    DateTimeOffset? From = null,
    DateTimeOffset? To = null,
    string? Actor = null,
    string? ActionCode = null) : IQuery<PagedList<AuditLogListItemDto>>;
