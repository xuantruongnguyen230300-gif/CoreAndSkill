using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.Domain.Common;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.Users;

// docs/contracts/users.md §14; docs/adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md
// quyết định 3. Chung luật với Khoá: luật 3 rồi luật 4, qua ĐÚNG hai phép kiểm của UserPrivilegeGuard, TRƯỚC phép tra đích.
public class RevokeUserSessionsCommandHandlerTests
{
    private readonly ICurrentUser _currentUser = Substitute.For<ICurrentUser>();
    private readonly IIdentityService _identityService = Substitute.For<IIdentityService>();
    private readonly IUserLookupService _userLookup = Substitute.For<IUserLookupService>();
    private readonly IRoleQueryService _roleQuery = Substitute.For<IRoleQueryService>();
    private readonly IPermissionChecker _permissionChecker = Substitute.For<IPermissionChecker>();
    private readonly IAuditTrail _auditTrail = Substitute.For<IAuditTrail>();
    private readonly Guid _callerId = Guid.NewGuid();
    private readonly Guid _targetId = Guid.NewGuid();

    public RevokeUserSessionsCommandHandlerTests()
    {
        _currentUser.UserId.Returns(_callerId);
        _userLookup.FindByIdAsync(_targetId, Arg.Any<CancellationToken>())
            .Returns(new UserSummaryDto(_targetId, "binh.tt", "Trần Thị Bình", "binh@vd.vn", false, false, false, "vi"));
        _identityService.RevokeSessionsAsync(_targetId, Arg.Any<CancellationToken>()).Returns(Result.Success());
    }

    private RevokeUserSessionsCommandHandler CreateHandler()
        => new(_currentUser, _identityService, _userLookup, new UserPrivilegeGuard(_permissionChecker, _roleQuery, _userLookup), _auditTrail);

    // Người gọi là tài khoản vận hành ĐANG LÀM VIỆC trong đơn vị của đích — dùng lại phép kiểm Khoá nên cùng ngoại lệ (users.md §14 bảng lỗi,
    // §2 luật 4; ADR-0159 quyết định 19).
    private RevokeUserSessionsCommandHandler CreateHandlerForWorkingOperator()
    {
        var workSession = Substitute.For<IOperatorWorkSession>();
        workSession.Current.Returns(new OperatorWorkSession(Guid.NewGuid(), Guid.NewGuid()));
        return new(_currentUser, _identityService, _userLookup, new UserPrivilegeGuard(_permissionChecker, _roleQuery, _userLookup, workSession), _auditTrail);
    }

    [Fact]
    public async Task Handle_TargetHasPermissionBypass_WorkingOperator_RevokesIt_AndRecordsTheSessionRevokeRow()
    {
        _userLookup.HasPermissionBypassAsync(_targetId, Arg.Any<CancellationToken>()).Returns(true);

        var result = await CreateHandlerForWorkingOperator().Handle(new RevokeUserSessionsCommand(_targetId), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
        await _identityService.Received(1).RevokeSessionsAsync(_targetId, Arg.Any<CancellationToken>());
        _auditTrail.Received(1).Record(Arg.Is<AuditEntry>(e => e.ActionCode == AuditActions.UserSessionRevoke && e.TargetId == _targetId.ToString()));
    }

    // Đối chứng của ca trên: cùng đích mang cờ, người gọi KHÔNG ở chế độ làm việc ⇒ vẫn 403 (đã có ca trước; ca này chốt bằng chính bộ dựng
    // tay của lớp này để hai ca khác nhau đúng một chỗ — IOperatorWorkSession).
    [Fact]
    public async Task Handle_TargetHasPermissionBypass_WorkSessionPresentButNotWorking_IsStillForbidden()
    {
        _userLookup.HasPermissionBypassAsync(_targetId, Arg.Any<CancellationToken>()).Returns(true);
        var idle = Substitute.For<IOperatorWorkSession>();
        idle.Current.Returns((OperatorWorkSession?)null);
        var handler = new RevokeUserSessionsCommandHandler(
            _currentUser, _identityService, _userLookup, new UserPrivilegeGuard(_permissionChecker, _roleQuery, _userLookup, idle), _auditTrail);

        var result = await handler.Handle(new RevokeUserSessionsCommand(_targetId), CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.SystemRoleLockForbidden.Code);
        await _identityService.DidNotReceiveWithAnyArgs().RevokeSessionsAsync(default, default);
    }

    // Vế "đích là tài khoản vận hành" không đổi trong chế độ làm việc.
    [Fact]
    public async Task Handle_TargetIsSystemOperator_WorkingOperator_IsStillForbidden_AndRevokesNothing()
    {
        _userLookup.FindByIdAsync(_targetId, Arg.Any<CancellationToken>())
            .Returns(new UserSummaryDto(_targetId, "van.hanh", "Vận hành", null, false, true, false, null));

        var result = await CreateHandlerForWorkingOperator().Handle(new RevokeUserSessionsCommand(_targetId), CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.SystemRoleLockForbidden.Code);
        await _identityService.DidNotReceiveWithAnyArgs().RevokeSessionsAsync(default, default);
        _auditTrail.DidNotReceiveWithAnyArgs().Record(default!);
    }

    // Luật 3 xét trước luật 4: tài khoản vận hành đang làm việc buộc chính mình đăng xuất ⇒ 422 CANNOT_LOCK_SELF, không chạm seam nào.
    [Fact]
    public async Task Handle_TargetIsTheCaller_WorkingOperator_IsStillCannotLockSelf()
    {
        var result = await CreateHandlerForWorkingOperator().Handle(new RevokeUserSessionsCommand(_callerId), CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.CannotLockSelf.Code);
        await _identityService.DidNotReceiveWithAnyArgs().RevokeSessionsAsync(default, default);
    }

    [Fact]
    public async Task Handle_OrdinaryTarget_RevokesIt_AndRecordsOneSessionRevokeRow_OnTheTarget()
    {
        var result = await CreateHandler().Handle(new RevokeUserSessionsCommand(_targetId), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue();
        await _identityService.Received(1).RevokeSessionsAsync(_targetId, Arg.Any<CancellationToken>());
        _auditTrail.Received(1).Record(Arg.Is<AuditEntry>(e =>
            e.ActionCode == AuditActions.UserSessionRevoke
            && e.TargetType == "core.user"
            && e.TargetId == _targetId.ToString()
            && e.TargetDisplay == "Trần Thị Bình"));
    }

    // Luật 3 — đích là chính người gọi: 422 CANNOT_LOCK_SELF, kiểm TRƯỚC phép tra đích (không chạm seam nào).
    [Fact]
    public async Task Handle_TargetIsTheCaller_ReturnsCannotLockSelf_AndTouchesNothing()
    {
        var result = await CreateHandler().Handle(new RevokeUserSessionsCommand(_callerId), CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.CannotLockSelf.Code);
        result.Error.Type.ShouldBe(ErrorType.BusinessRule);
        await _identityService.DidNotReceiveWithAnyArgs().RevokeSessionsAsync(default, default);
        _auditTrail.DidNotReceiveWithAnyArgs().Record(default!);
    }

    // Luật 4, vế đích mang cờ bypass — 403 như Khoá, kể cả khi người gọi cũng mang cờ.
    [Fact]
    public async Task Handle_TargetHasPermissionBypass_ReturnsForbidden_AndRevokesNothing()
    {
        _userLookup.HasPermissionBypassAsync(_targetId, Arg.Any<CancellationToken>()).Returns(true);
        _userLookup.HasPermissionBypassAsync(_callerId, Arg.Any<CancellationToken>()).Returns(true);

        var result = await CreateHandler().Handle(new RevokeUserSessionsCommand(_targetId), CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.SystemRoleLockForbidden.Code);
        result.Error.Type.ShouldBe(ErrorType.Forbidden);
        await _identityService.DidNotReceiveWithAnyArgs().RevokeSessionsAsync(default, default);
        _auditTrail.DidNotReceiveWithAnyArgs().Record(default!);
    }

    // Luật 4, vế vai trò hệ thống mà người gọi không ngang hàng.
    [Fact]
    public async Task Handle_TargetHoldsSystemRole_CallerDoesNot_ReturnsForbidden_AndRevokesNothing()
    {
        _roleQuery.UserHoldsAnySystemRoleAsync(_targetId, Arg.Any<CancellationToken>()).Returns(true);
        _roleQuery.UserHoldsAnySystemRoleAsync(_callerId, Arg.Any<CancellationToken>()).Returns(false);

        var result = await CreateHandler().Handle(new RevokeUserSessionsCommand(_targetId), CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.SystemRoleLockForbidden.Code);
        await _identityService.DidNotReceiveWithAnyArgs().RevokeSessionsAsync(default, default);
    }

    // Đối chứng của vế trên: người gọi ngang hàng (cũng giữ vai trò hệ thống) thì qua.
    [Fact]
    public async Task Handle_TargetHoldsSystemRole_CallerAlsoDoes_Succeeds()
    {
        _roleQuery.UserHoldsAnySystemRoleAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>()).Returns(true);

        var result = await CreateHandler().Handle(new RevokeUserSessionsCommand(_targetId), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue();
    }

    [Fact]
    public async Task Handle_TargetNotFound_ReturnsNotFound_AndRecordsNothing()
    {
        _identityService.RevokeSessionsAsync(_targetId, Arg.Any<CancellationToken>()).Returns(Result.Failure(UserErrors.NotFound));

        var result = await CreateHandler().Handle(new RevokeUserSessionsCommand(_targetId), CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.NotFound.Code);
        _auditTrail.DidNotReceiveWithAnyArgs().Record(default!);
    }

    [Fact]
    public async Task Handle_ConflictAfterTheOneRetry_ReturnsConflict_AndRecordsNothing()
    {
        _identityService.RevokeSessionsAsync(_targetId, Arg.Any<CancellationToken>())
            .Returns(Result.Failure(CommonErrors.ConcurrencyConflict));

        var result = await CreateHandler().Handle(new RevokeUserSessionsCommand(_targetId), CancellationToken.None);

        result.Error!.Code.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        _auditTrail.DidNotReceiveWithAnyArgs().Record(default!);
    }
}
