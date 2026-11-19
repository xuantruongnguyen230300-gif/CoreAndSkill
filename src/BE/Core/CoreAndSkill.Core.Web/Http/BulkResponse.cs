using CoreAndSkill.Core.Application.Common.Bulk;

namespace CoreAndSkill.Core.Web.Http;

// Hình dạng dây của `data` ở hành động hàng loạt — docs/contracts/users.md §13 (khuôn ADR-0147 quyết định 3). Response 200 kể cả
// khi mọi mục hỏng; `items[].error` cùng hình với khối `error` của envelope — dựng bằng chính Envelope.ToApiError, nên mã, type,
// message, messageParams của một mục y hệt khi gọi endpoint đơn lẻ.
public sealed record BulkResponse(int Succeeded, int FailedCount, IReadOnlyList<BulkItemResponse> Items)
{
    internal static BulkResponse From(BulkOutcome outcome)
        => new(
            outcome.Succeeded,
            outcome.FailedCount,
            [.. outcome.Items.Select(item => new BulkItemResponse(item.Id, item.Error is null ? null : Envelope.ToApiError(item.Error)))]);
}

public sealed record BulkItemResponse(Guid Id, ApiError? Error);
