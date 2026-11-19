using CoreAndSkill.Core.Application.Common.Bulk;
using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Core.Application.Users;

// POST /api/v1/core/users/bulk-delete — docs/contracts/users.md §13. Mỗi mục là đúng lệnh đơn lẻ §10 — `version` của mục bị bỏ qua; quyền core.user.delete
// kiểm một lần cho cả request ở controller.
public sealed record BulkDeleteUsersCommand(IReadOnlyList<BulkItem> Items) : IBulkCommand<BulkOutcome>;
