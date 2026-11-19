using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Audit;

// Đọc nhật ký KHÔNG ghi nhật ký (docs/contracts/audit-logs.md §3 điểm 3). Validator đã bảo đảm From, To có mặt và khoảng hợp lệ.
//
// From, To đổi sang UTC trước khi xuống truy vấn: FE gửi kèm múi giờ (audit-logs.md §1, `…T00:00:00+07:00`), mà Npgsql chỉ nhận
// DateTimeOffset độ lệch 0 cho cột timestamptz — để nguyên thì ném lỗi, ra 500 (docs/quy-uoc/be-performance.md "Luôn ghi UTC").
internal sealed class GetAuditLogsListQueryHandler(IAuditLogQueryService auditLogs)
    : IRequestHandler<GetAuditLogsListQuery, Result<PagedList<AuditLogListItemDto>>>
{
    public async Task<Result<PagedList<AuditLogListItemDto>>> Handle(GetAuditLogsListQuery query, CancellationToken ct)
    {
        var criteria = new AuditLogSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortDescending,
            query.From!.Value.ToUniversalTime(),
            query.To!.Value.ToUniversalTime(),
            string.IsNullOrWhiteSpace(query.Actor) ? null : query.Actor.Trim(),
            string.IsNullOrWhiteSpace(query.ActionCode) ? null : query.ActionCode.Trim());

        return Result.Success(await auditLogs.SearchAsync(criteria, ct));
    }
}
