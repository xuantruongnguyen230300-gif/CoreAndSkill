using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Users;

// docs/contracts/users.md §6, §7. Sửa hồ sơ và tập vai trò trong MỘT lệnh, một transaction (TransactionBehavior bọc) — ADR-0159
// quyết định 12. Thứ tự lỗi theo §7: 400 trùng roleIds → 404 → 400 thiếu vai trò → 409 version → 403 thiếu assign-role →
// 422 ROLE_NOT_FOUND → luật 1 → luật 2.
internal sealed class UpdateUserCommandHandler(
    ICurrentUser currentUser,
    IUserQueryService userQuery,
    IUserLookupService userLookup,
    IRoleQueryService roleQuery,
    IPermissionChecker permissionChecker,
    IUserAdminService userAdmin,
    UserPrivilegeGuard privilegeGuard)
    : IRequestHandler<UpdateUserCommand, Result>
{
    public async Task<Result> Handle(UpdateUserCommand command, CancellationToken ct)
    {
        var callerId = currentUser.UserId
            ?? throw new InvalidOperationException("UpdateUserCommand chạy khi chưa xác thực.");

        // ValidationBehavior đã chặn RoleIds null và quá trần số phần tử.
        var roleIds = command.RoleIds;

        // Trùng lặp phần tử là 400 — chặn TRƯỚC khi chạm dữ liệu (docs/contracts/users.md §7).
        var duplicateCheck = UserRoleAssignmentRules.EnsureNoDuplicateRoleIds(roleIds);
        if (duplicateCheck.IsFailure)
            return duplicateCheck;

        var target = await userQuery.FindByIdAsync(command.Id, ct);
        if (target is null)
            return Result.Failure(UserErrors.NotFound);

        // Tối thiểu một vai trò (luật S34) — trừ đích mang cờ has_permission_bypass (ADR-0159 quyết định 14). Phụ thuộc dữ liệu
        // của đích nên kiểm ở đây, sau phép tra đích, không ở validator.
        if (roleIds.Count == 0 && !await userLookup.HasPermissionBypassAsync(command.Id, ct))
            return Result.Failure(UserRoleAssignmentRules.RoleIdsRequired());

        // Token lệch đi TRƯỚC mọi luật về vai trò bên dưới (docs/contracts/users.md §7, ADR-0082). Các luật đó chạy trên tập vai
        // trò HIỆN TẠI; người gọi cầm token cũ thì tập đó khác tập họ đã nhìn, và "removed" có thể chứa một vai trò người khác vừa
        // gán mà họ chưa từng thấy — trả 403/422 cho vai trò đó làm nhánh 409 "tải lại" của FE không bao giờ chạy. null không bao
        // giờ khớp; so ordinal, cùng phép so IdentityConcurrency.VersionMatches.
        //
        // Đây KHÔNG thay phép so-và-đổi ở seam: lần đọc này và câu UPDATE của seam không nguyên tử, nên một lượt ghi chen giữa
        // chỉ lộ ra ở seam — handler vẫn giao command.Version xuống nguyên vẹn.
        if (command.Version is null || !string.Equals(command.Version, target.Version, StringComparison.Ordinal))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        var currentRoleIds = target.Roles.Select(r => r.Id).ToHashSet();
        var newRoleIds = roleIds.ToHashSet();

        var added = roleIds.Where(id => !currentRoleIds.Contains(id)).ToList();
        var removed = target.Roles.Where(r => !newRoleIds.Contains(r.Id)).ToList();

        // Tập gửi lên BẰNG tập hiện tại thì không đòi core.user.assign-role và không xét luật về vai trò (users.md §6): người gọi
        // thiếu khoá thấy ô vai trò chỉ đọc và FE gửi lại đúng tập hiện tại. Phép so-và-đổi chốt cuối vẫn ở seam.
        if (added.Count > 0 || removed.Count > 0)
        {
            // Điều kiện phụ thuộc dữ liệu — [RequirePermission] tĩnh không biểu diễn được. Tập quyền người gọi đọc MỘT lần, dùng
            // lại cho luật 1.
            var callerPermissions = await permissionChecker.GetEffectivePermissionsAsync(callerId, ct);
            if (!callerPermissions.Contains(CorePermissions.UserAssignRole))
                return Result.Failure(CommonErrors.Forbidden);

            // Mọi vai trò bị chạm tra bằng MỘT câu theo tập (tồn tại; tập quyền) — số truy vấn không tăng theo số vai trò. Kiểm
            // từng vai trò theo đúng thứ tự: thêm trước, gỡ sau.
            //
            // Phép kiểm tồn tại ở đây chạy NGOÀI khoá — nó quyết thứ tự mã lỗi với luật 1, không chốt gì. Vai trò bị xoá sau câu
            // này bị seam bắt lại dưới khoá dòng, cùng mã ROLE_NOT_FOUND (IUserAdminService.UpdateAsync, nợ E17).
            var existing = added.Count == 0 ? new HashSet<Guid>() : await roleQuery.FindExistingIdsAsync(added, ct);
            var escalation = await privilegeGuard.LoadRoleEscalationCheckAsync(
                callerPermissions, [.. added, .. removed.Select(r => r.Id)], ct);

            foreach (var roleId in added)
            {
                if (!existing.Contains(roleId))
                    return Result.Failure(UserErrors.RoleNotFound.WithParams(("RoleId", roleId)));

                // Luật 1 — áp cho CẢ vai trò được thêm và vai trò bị gỡ (docs/contracts/users.md §2).
                var addCheck = escalation.Check(roleId);
                if (addCheck.IsFailure)
                    return addCheck;
            }

            foreach (var role in removed)
            {
                var removeCheck = escalation.Check(role.Id);
                if (removeCheck.IsFailure)
                    return removeCheck;

                // Luật 2 — không tự gỡ vai trò hệ thống của chính mình.
                var selfSystemCheck = UserPrivilegeGuard.EnsureNotRemovingOwnSystemRole(callerId, command.Id, role.IsSystem);
                if (selfSystemCheck.IsFailure)
                    return selfSystemCheck;
            }
        }

        return await userAdmin.UpdateAsync(
            command.Id, new UpdateUserInput(command.Email, command.FullName, command.Version, roleIds), ct);
    }
}
