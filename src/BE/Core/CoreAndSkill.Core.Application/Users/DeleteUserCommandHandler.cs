using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Users;

internal sealed class DeleteUserCommandHandler(
    ICurrentUser currentUser, IUserAdminService userAdmin, UserPrivilegeGuard privilegeGuard)
    : IRequestHandler<DeleteUserCommand, Result>
{
    public async Task<Result> Handle(DeleteUserCommand command, CancellationToken ct)
    {
        var callerId = currentUser.UserId
            ?? throw new InvalidOperationException("DeleteUserCommand chạy khi chưa xác thực.");

        // Luật 6 — xét TRƯỚC phép tra đích, như luật 3, 4 ở lock (docs/contracts/users.md §10 "Thứ tự kiểm").
        var privilegeCheck = await privilegeGuard.EnsureCanDeleteAsync(callerId, command.UserId, ct);
        if (privilegeCheck.IsFailure)
            return privilegeCheck;

        return await userAdmin.DeleteAsync(command.UserId, ct);
    }
}
