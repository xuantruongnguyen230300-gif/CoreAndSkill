using CoreAndSkill.Core.Application.Common.Bulk;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Users;

// Chỉ điều phối — gửi đúng lệnh đơn lẻ cho từng mục, theo thứ tự gửi (IBulkCommand, ADR-0147 quyết định 2). Không luật, không mã
// lỗi nào viết lại ở đây.
internal sealed class BulkUnlockUsersCommandHandler(ISender sender)
    : IRequestHandler<BulkUnlockUsersCommand, Result<BulkOutcome>>
{
    public Task<Result<BulkOutcome>> Handle(BulkUnlockUsersCommand command, CancellationToken ct)
        => BulkRunner.RunAsync(command.Items, (item, token) => sender.Send(new UnlockUserCommand(item.Id, item.Version), token), ct);
}
