using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Core.Application.Users;

// Sáu luật bảo vệ tài khoản quản trị — docs/contracts/users.md §2. Ở ĐÚNG MỘT CHỖ trong
// Core.Application, trước khi chạm tầng ghi — rải ra từng handler là cách chắc chắn để một handler
// mới quên một luật. Composition nội bộ (như SessionDtoFactory), không phải seam: đăng ký Scoped,
// không interface, không hiện thực ở tầng khác.
internal sealed class UserPrivilegeGuard(
    IPermissionChecker permissionChecker,
    IRoleQueryService roleQueryService,
    IUserLookupService userLookup,
    IOperatorWorkSession? workSession = null)
{
    // Tài khoản vận hành đang làm việc trong đơn vị của đích (ADR-0159 quyết định 19; tenants.md §7): mọi lookup đích của handler đã
    // lọc theo đơn vị đang làm việc, nên "đích" luôn là tài khoản của đơn vị đó. *Vị trí mạnh nhất* — các vế "đích mang cờ bypass"
    // của luật 4, 5, 6 không chặn nó. Vế "đích là tài khoản vận hành" giữ nguyên (không đơn vị nghiệp vụ nào có tài khoản như vậy).
    private bool CallerIsWorkingOperator => workSession?.Current is not null;

    // Luật 1 — người gọi chỉ được gán/gỡ một vai trò R nếu có ĐỦ mọi quyền mà R cấp. Áp cho MỌI roleId bị chạm (cả thêm
    // và gỡ). Tập quyền của người gọi tính MỘT lần, tập quyền của mọi vai trò tra bằng MỘT câu theo tập; phép so từng vai
    // trò chạy trên bộ nhớ (RoleEscalationCheck.Check) — số truy vấn không tăng theo số vai trò trong payload.
    public async Task<RoleEscalationCheck> LoadRoleEscalationCheckAsync(
        Guid callerId, IReadOnlyCollection<Guid> roleIds, CancellationToken ct)
        => await LoadRoleEscalationCheckAsync(await permissionChecker.GetEffectivePermissionsAsync(callerId, ct), roleIds, ct);

    // Biến thể cho chỗ gọi đã có tập quyền của người gọi (handler tạo người dùng đọc nó để kiểm core.user.role.assign) —
    // không đọc lại lần hai.
    public async Task<RoleEscalationCheck> LoadRoleEscalationCheckAsync(
        IReadOnlySet<string> callerPermissions, IReadOnlyCollection<Guid> roleIds, CancellationToken ct)
    {
        var rolePermissions = roleIds.Count == 0
            ? new Dictionary<Guid, IReadOnlySet<string>>()
            : await permissionChecker.GetPermissionsForRolesAsync(roleIds, ct);

        return new RoleEscalationCheck(callerPermissions, rolePermissions);
    }

    // Luật 2 — không ai được gỡ khỏi CHÍNH MÌNH một vai trò is_system, kể cả khi luật 1 cho qua.
    public static Result EnsureNotRemovingOwnSystemRole(Guid callerId, Guid targetUserId, bool roleIsSystem)
        => targetUserId == callerId && roleIsSystem
            ? Result.Failure(UserErrors.SelfSystemRoleRemovalForbidden)
            : Result.Success();

    // Luật 3 — không tự khoá tài khoản của chính mình. Áp cho MỌI người dùng.
    public static Result EnsureNotLockingSelf(Guid callerId, Guid targetUserId)
        => targetUserId == callerId
            ? Result.Failure(UserErrors.CannotLockSelf)
            : Result.Success();

    // Luật 4 — chỉ người mang vai trò hệ thống mới khoá được tài khoản mang vai trò hệ thống.
    public async Task<Result> EnsureCanLockAsync(Guid callerId, Guid targetUserId, CancellationToken ct)
    {
        // Đích mang cờ bypass HOẶC là tài khoản vận hành hệ thống: luôn chặn, bất kể người gọi — kể cả người gọi cũng mang
        // cờ. Cả hai loại tài khoản không giữ vai trò is_system nào (quản trị đơn vị mặc định chỉ mang cờ), nên thiếu vế này
        // thì vế vai trò bên dưới cho qua mọi người có core.user.lock.
        if ((!CallerIsWorkingOperator && await userLookup.HasPermissionBypassAsync(targetUserId, ct))
            || await IsSystemOperatorAsync(targetUserId, ct))
            return Result.Failure(UserErrors.SystemRoleLockForbidden);

        var targetHoldsSystemRole = await roleQueryService.UserHoldsAnySystemRoleAsync(targetUserId, ct);
        if (!targetHoldsSystemRole)
            return Result.Success();

        // Người gọi mang cờ bypass được tính như mang vai trò hệ thống — không có vế này, quản trị đơn vị (không giữ vai trò
        // nào) không khoá được tài khoản giữ vai trò is_system.
        var callerCountsAsSystemRoleHolder = CallerIsWorkingOperator
            || await roleQueryService.UserHoldsAnySystemRoleAsync(callerId, ct)
            || await userLookup.HasPermissionBypassAsync(callerId, ct);
        return callerCountsAsSystemRoleHolder
            ? Result.Success()
            : Result.Failure(UserErrors.SystemRoleLockForbidden);
    }

    // Luật 5 — không nhắm vào tài khoản "cao hơn" người gọi, không nhắm vào chính mình. Ba vế về
    // đích dùng CHUNG một mã (§2 "Ba vế dùng chung một mã, có chủ đích").
    public async Task<Result> EnsureCanResetPasswordAsync(Guid callerId, Guid targetUserId, CancellationToken ct)
    {
        if (targetUserId == callerId)
            return Result.Failure(UserErrors.CannotResetOwnPassword);

        // Đích mang cờ bypass HOẶC là tài khoản vận hành hệ thống: chung một mã với vế tập quyền. Tập quyền của
        // tài khoản vận hành RỖNG nên vế tập quyền luôn cho qua; khôi phục nó chỉ đi đường lệnh chạy tay
        // (docs/contracts/tenants.md §4 "Ghi chú").
        if ((!CallerIsWorkingOperator && await userLookup.HasPermissionBypassAsync(targetUserId, ct))
            || await IsSystemOperatorAsync(targetUserId, ct))
            return Result.Failure(UserErrors.ResetPasswordTargetForbidden);

        var callerPermissions = await permissionChecker.GetEffectivePermissionsAsync(callerId, ct);
        var targetPermissions = await permissionChecker.GetEffectivePermissionsAsync(targetUserId, ct);

        return targetPermissions.All(callerPermissions.Contains)
            ? Result.Success()
            : Result.Failure(UserErrors.ResetPasswordTargetForbidden);
    }

    // Luật 6 — xoá tài khoản: không xoá chính mình; không xoá đích mang cờ hay đích có tập quyền vượt người gọi. Xét TRƯỚC
    // phép tra đích, trên trạng thái HIỆN TẠI của đích (DELETE không mang version — §10). Vế tập quyền chính là luật 1 chiều
    // gỡ, gom cho cả tập vai trò đích đang mang: xoá gỡ hết chúng. Ba vế về đích dùng CHUNG một mã, như luật 5.
    public async Task<Result> EnsureCanDeleteAsync(Guid callerId, Guid targetUserId, CancellationToken ct)
    {
        // Vế chính mình xét trước, kể cả khi người gọi mang cờ — id là chính mình thì chắc chắn tồn tại.
        if (targetUserId == callerId)
            return Result.Failure(UserErrors.CannotDeleteSelf);

        // Hai cờ: tài khoản mang cờ chỉ quản lý được từ khu hệ thống (cùng lý do luật 4, 5). Tập quyền của tài khoản vận hành
        // RỖNG nên vế tập quyền bên dưới luôn cho qua — thiếu vế cờ vận hành thì ai có core.user.delete cũng xoá được nó.
        if ((!CallerIsWorkingOperator && await userLookup.HasPermissionBypassAsync(targetUserId, ct))
            || await IsSystemOperatorAsync(targetUserId, ct))
            return Result.Failure(UserErrors.DeleteTargetForbidden);

        var callerPermissions = await permissionChecker.GetEffectivePermissionsAsync(callerId, ct);
        var targetPermissions = await permissionChecker.GetEffectivePermissionsAsync(targetUserId, ct);

        return targetPermissions.All(callerPermissions.Contains)
            ? Result.Success()
            : Result.Failure(UserErrors.DeleteTargetForbidden);
    }

    private async Task<bool> IsSystemOperatorAsync(Guid userId, CancellationToken ct)
        => (await userLookup.FindByIdAsync(userId, ct))?.IsSystemOperator == true;
}

// Luật 1 đã nạp sẵn dữ liệu — xem UserPrivilegeGuard.LoadRoleEscalationCheckAsync. Vai trò không có trong dữ liệu đã nạp
// bị từ chối (đóng, không mở): seam hứa trả mọi id được hỏi, nên thiếu một id là dấu hiệu chỗ gọi quên đưa nó vào.
internal sealed class RoleEscalationCheck(
    IReadOnlySet<string> callerPermissions, IReadOnlyDictionary<Guid, IReadOnlySet<string>> rolePermissions)
{
    public Result Check(Guid roleId)
        => rolePermissions.TryGetValue(roleId, out var granted) && granted.All(callerPermissions.Contains)
            ? Result.Success()
            : Result.Failure(UserErrors.RoleEscalationForbidden);
}
