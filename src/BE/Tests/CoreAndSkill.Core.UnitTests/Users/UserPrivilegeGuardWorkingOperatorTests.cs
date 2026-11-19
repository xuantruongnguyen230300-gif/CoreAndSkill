using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Application.Users;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.Users;

// Luật 4, 5, 6 ở docs/contracts/users.md §2 khi người gọi là TÀI KHOẢN VẬN HÀNH ĐANG LÀM VIỆC trong đơn vị của đích — ADR-0159 quyết định
// 19, tenants.md §7: các vế "đích mang cờ bypass" không chặn nó (vị trí mạnh nhất). Mọi người gọi khác — kể cả quản trị đơn vị mang cờ —
// vẫn bị chặn (ca đối chứng ở UserPrivilegeGuardTests).
public class UserPrivilegeGuardWorkingOperatorTests
{
    private readonly IPermissionChecker _permissionChecker = Substitute.For<IPermissionChecker>();
    private readonly IRoleQueryService _roleQuery = Substitute.For<IRoleQueryService>();
    private readonly IUserLookupService _userLookup = Substitute.For<IUserLookupService>();
    private readonly IOperatorWorkSession _workSession = Substitute.For<IOperatorWorkSession>();
    private readonly Guid _operatorId = Guid.NewGuid();
    private readonly Guid _targetId = Guid.NewGuid();

    private UserPrivilegeGuard Guard(bool working)
    {
        _workSession.Current.Returns(working ? new OperatorWorkSession(Guid.NewGuid(), Guid.NewGuid()) : null);
        return new UserPrivilegeGuard(_permissionChecker, _roleQuery, _userLookup, _workSession);
    }

    private void TargetHoldsBypass()
        => _userLookup.HasPermissionBypassAsync(_targetId, Arg.Any<CancellationToken>()).Returns(true);

    private void TargetIsSystemOperator()
        => _userLookup.FindByIdAsync(_targetId, Arg.Any<CancellationToken>())
            .Returns(new UserSummaryDto(_targetId, "van.hanh", "Vận hành", null, false, true, false, null));

    // Toàn danh mục — đúng thứ PermissionChecker trả cho tài khoản vận hành đang làm việc; đích mang cờ có toàn danh mục TRỪ khoá đặc quyền.
    private void OperatorHasEverything_TargetHasEverythingButPrivileged()
    {
        _permissionChecker.GetEffectivePermissionsAsync(_operatorId, Arg.Any<CancellationToken>())
            .Returns(new HashSet<string> { CorePermissions.UserRead, CorePermissions.RoleGrant, CorePermissions.TenantManage });
        _permissionChecker.GetEffectivePermissionsAsync(_targetId, Arg.Any<CancellationToken>())
            .Returns(new HashSet<string> { CorePermissions.UserRead, CorePermissions.RoleGrant });
    }

    // ===== Luật 4 =====

    [Fact]
    public async Task Lock_TargetHasBypass_WorkingOperator_Succeeds()
    {
        TargetHoldsBypass();
        _roleQuery.UserHoldsAnySystemRoleAsync(_targetId, Arg.Any<CancellationToken>()).Returns(false);

        var result = await Guard(working: true).EnsureCanLockAsync(_operatorId, _targetId, CancellationToken.None);

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
    }

    [Fact]
    public async Task Lock_TargetHasBypass_CallerNotWorkingOperator_IsStillForbidden()
    {
        TargetHoldsBypass();

        var result = await Guard(working: false).EnsureCanLockAsync(_operatorId, _targetId, CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.SystemRoleLockForbidden.Code);
    }

    // Đích giữ vai trò hệ thống: tài khoản vận hành đang làm việc được tính như người giữ vai trò hệ thống (không vai trò nào, không cờ).
    [Fact]
    public async Task Lock_TargetHoldsSystemRole_WorkingOperatorCountsAsASystemRoleHolder()
    {
        _roleQuery.UserHoldsAnySystemRoleAsync(_targetId, Arg.Any<CancellationToken>()).Returns(true);
        _roleQuery.UserHoldsAnySystemRoleAsync(_operatorId, Arg.Any<CancellationToken>()).Returns(false);

        (await Guard(working: true).EnsureCanLockAsync(_operatorId, _targetId, CancellationToken.None))
            .IsSuccess.ShouldBeTrue();
        (await Guard(working: false).EnsureCanLockAsync(_operatorId, _targetId, CancellationToken.None))
            .Error!.Code.ShouldBe(UserErrors.SystemRoleLockForbidden.Code);
    }

    // Vế "đích là tài khoản vận hành" KHÔNG đổi: không đơn vị nghiệp vụ nào có tài khoản như vậy, và nếu có thì vẫn bị chặn.
    [Fact]
    public async Task Lock_TargetIsSystemOperator_WorkingOperator_IsStillForbidden()
    {
        _userLookup.FindByIdAsync(_targetId, Arg.Any<CancellationToken>())
            .Returns(new UserSummaryDto(_targetId, "van.hanh", "Vận hành", null, false, true, false, null));

        var result = await Guard(working: true).EnsureCanLockAsync(_operatorId, _targetId, CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.SystemRoleLockForbidden.Code);
    }

    // ===== Luật 5 =====

    [Fact]
    public async Task ResetPassword_TargetHasBypass_WorkingOperator_Succeeds()
    {
        TargetHoldsBypass();
        OperatorHasEverything_TargetHasEverythingButPrivileged();

        var result = await Guard(working: true).EnsureCanResetPasswordAsync(_operatorId, _targetId, CancellationToken.None);

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
    }

    [Fact]
    public async Task ResetPassword_TargetHasBypass_CallerNotWorkingOperator_IsStillForbidden()
    {
        TargetHoldsBypass();
        OperatorHasEverything_TargetHasEverythingButPrivileged();

        var result = await Guard(working: false).EnsureCanResetPasswordAsync(_operatorId, _targetId, CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.ResetPasswordTargetForbidden.Code);
    }

    // Vế "đích là tài khoản vận hành" của luật 5 không đổi trong chế độ làm việc — tập quyền của nó RỖNG nên vế tập quyền luôn cho qua; chỉ vế
    // cờ vận hành chặn được. Gỡ nhầm vế này khi sửa ngoại lệ ở vế cờ bypass sẽ mở đường đặt lại mật khẩu của tài khoản vận hành.
    [Fact]
    public async Task ResetPassword_TargetIsSystemOperator_WorkingOperator_IsStillForbidden()
    {
        TargetIsSystemOperator();
        _permissionChecker.GetEffectivePermissionsAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>()).Returns(new HashSet<string>());

        var result = await Guard(working: true).EnsureCanResetPasswordAsync(_operatorId, _targetId, CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.ResetPasswordTargetForbidden.Code);
    }

    // Vế "chính mình" của luật 5 xét TRƯỚC mọi lookup, kể cả khi người gọi đang làm việc.
    [Fact]
    public async Task ResetPassword_Self_WorkingOperator_IsStillCannotResetOwnPassword()
    {
        var result = await Guard(working: true).EnsureCanResetPasswordAsync(_operatorId, _operatorId, CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.CannotResetOwnPassword.Code);
    }

    // ===== Luật 6 =====

    [Fact]
    public async Task Delete_TargetHasBypass_WorkingOperator_Succeeds()
    {
        TargetHoldsBypass();
        OperatorHasEverything_TargetHasEverythingButPrivileged();

        var result = await Guard(working: true).EnsureCanDeleteAsync(_operatorId, _targetId, CancellationToken.None);

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
    }

    [Fact]
    public async Task Delete_TargetHasBypass_CallerNotWorkingOperator_IsStillForbidden()
    {
        TargetHoldsBypass();
        OperatorHasEverything_TargetHasEverythingButPrivileged();

        var result = await Guard(working: false).EnsureCanDeleteAsync(_operatorId, _targetId, CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.DeleteTargetForbidden.Code);
    }

    // Vế "chính mình" không đổi: luật 6 xét trước mọi lookup, kể cả khi người gọi đang làm việc.
    [Fact]
    public async Task Delete_Self_WorkingOperator_IsStillCannotDeleteSelf()
    {
        var result = await Guard(working: true).EnsureCanDeleteAsync(_operatorId, _operatorId, CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.CannotDeleteSelf.Code);
    }

    // Đối xứng với luật 5: vế "đích là tài khoản vận hành" của luật 6 giữ nguyên trong chế độ làm việc.
    [Fact]
    public async Task Delete_TargetIsSystemOperator_WorkingOperator_IsStillForbidden()
    {
        TargetIsSystemOperator();
        _permissionChecker.GetEffectivePermissionsAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>()).Returns(new HashSet<string>());

        var result = await Guard(working: true).EnsureCanDeleteAsync(_operatorId, _targetId, CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.DeleteTargetForbidden.Code);
    }

    // Vế còn lại của luật 6 — đích có tập quyền VƯỢT người gọi — không nằm trong ngoại lệ: ngoại lệ chỉ gỡ vế cờ bypass.
    [Fact]
    public async Task Delete_TargetPermissionsExceedTheCaller_WorkingOperator_IsStillForbidden()
    {
        _permissionChecker.GetEffectivePermissionsAsync(_operatorId, Arg.Any<CancellationToken>())
            .Returns(new HashSet<string> { CorePermissions.UserRead });
        _permissionChecker.GetEffectivePermissionsAsync(_targetId, Arg.Any<CancellationToken>())
            .Returns(new HashSet<string> { CorePermissions.UserRead, CorePermissions.RoleGrant });

        var result = await Guard(working: true).EnsureCanDeleteAsync(_operatorId, _targetId, CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.DeleteTargetForbidden.Code);
    }
}
