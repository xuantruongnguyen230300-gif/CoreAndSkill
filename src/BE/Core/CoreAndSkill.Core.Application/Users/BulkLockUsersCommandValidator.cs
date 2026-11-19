using CoreAndSkill.Core.Application.Common.Bulk;
using FluentValidation;

namespace CoreAndSkill.Core.Application.Users;

// Lỗi của request — docs/contracts/users.md §13. Luật dùng chung của khuôn hàng loạt: BulkItemsRuleExtensions.
internal sealed class BulkLockUsersCommandValidator : AbstractValidator<BulkLockUsersCommand>
{
    public BulkLockUsersCommandValidator() => RuleFor(x => x.Items).BulkItems();
}
