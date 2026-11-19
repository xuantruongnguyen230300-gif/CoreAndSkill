using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Users;

// Buộc một người đăng xuất — docs/contracts/users.md §14, docs/adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md
// quyết định 3. Chung quyền (core.user.lock) và chung luật với Khoá: luật 3 rồi luật 4, qua ĐÚNG hai phép kiểm Khoá gọi ở
// UserPrivilegeGuard — một luật riêng cho thao tác này là một luật nữa phải giữ khớp. Hai phép đó chạy TRƯỚC phép tra đích.
internal sealed class RevokeUserSessionsCommandHandler(
    ICurrentUser currentUser,
    IIdentityService identityService,
    IUserLookupService userLookup,
    UserPrivilegeGuard privilegeGuard,
    IAuditTrail auditTrail)
    : IRequestHandler<RevokeUserSessionsCommand, Result>
{
    public async Task<Result> Handle(RevokeUserSessionsCommand command, CancellationToken ct)
    {
        var callerId = currentUser.UserId
            ?? throw new InvalidOperationException("RevokeUserSessionsCommand chạy khi chưa xác thực.");

        // Luật 3 — không tự buộc đăng xuất chính mình (dùng Đăng xuất). Kiểm TRƯỚC NotFound, như Khoá.
        var selfCheck = UserPrivilegeGuard.EnsureNotLockingSelf(callerId, command.UserId);
        if (selfCheck.IsFailure)
            return selfCheck;

        // Luật 4 — đích mang cờ hay giữ vai trò hệ thống mà người gọi không ngang hàng: 403 như Khoá.
        var privilegeCheck = await privilegeGuard.EnsureCanLockAsync(callerId, command.UserId, ct);
        if (privilegeCheck.IsFailure)
            return privilegeCheck;

        // Họ tên đích đọc trước phép xoay; không có tài khoản thì RevokeSessionsAsync trả NOT_FOUND.
        var target = await userLookup.FindByIdAsync(command.UserId, ct);

        var revoked = await identityService.RevokeSessionsAsync(command.UserId, ct);
        if (revoked.IsFailure)
            return revoked;

        // Ghi tường minh: AuditLogInterceptor không phân biệt được stamp xoay vì thao tác này với stamp xoay vì khoá hay đặt lại
        // mật khẩu. Cùng transaction với phép xoay — TransactionBehavior commit cả hai hoặc không gì.
        auditTrail.Record(new AuditEntry(AuditActions.UserSessionRevoke, "core.user", command.UserId.ToString(), target?.FullName));
        return Result.Success();
    }
}
