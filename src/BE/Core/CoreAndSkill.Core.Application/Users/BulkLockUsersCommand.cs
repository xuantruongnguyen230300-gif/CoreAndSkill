using CoreAndSkill.Core.Application.Common.Bulk;
using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Core.Application.Users;

// POST /api/v1/core/users/bulk-lock — docs/contracts/users.md §13. Mỗi mục là đúng lệnh đơn lẻ §8 `lock`; quyền core.user.lock
// kiểm một lần cho cả request ở controller.
public sealed record BulkLockUsersCommand(IReadOnlyList<BulkItem> Items) : IBulkCommand<BulkOutcome>;
