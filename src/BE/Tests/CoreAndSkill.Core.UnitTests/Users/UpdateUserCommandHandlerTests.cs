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

// PUT /users/{id} mang vai trò — ADR-0159 quyết định 12, docs/contracts/users.md §6, §7. Gộp ca của endpoint gán vai trò riêng đã gỡ.
public class UpdateUserCommandHandlerTests
{
    private readonly ICurrentUser _currentUser = Substitute.For<ICurrentUser>();
    private readonly IUserQueryService _userQuery = Substitute.For<IUserQueryService>();
    private readonly IUserLookupService _userLookup = Substitute.For<IUserLookupService>();
    private readonly IRoleQueryService _roleQuery = Substitute.For<IRoleQueryService>();
    private readonly IUserAdminService _userAdmin = Substitute.For<IUserAdminService>();
    private readonly IPermissionChecker _permissionChecker = Substitute.For<IPermissionChecker>();
    private readonly Guid _callerId = Guid.NewGuid();

    public UpdateUserCommandHandlerTests() => _currentUser.UserId.Returns(_callerId);

    private UpdateUserCommandHandler CreateHandler()
        => new(_currentUser, _userQuery, _userLookup, _roleQuery, _permissionChecker, _userAdmin,
            new UserPrivilegeGuard(_permissionChecker, _roleQuery, _userLookup));

    private static UserListItemDto Target(Guid id, IReadOnlyList<UserRoleSummaryDto> roles, string version = "v1")
        => new(id, "an.nv", "an@vd.vn", "An", roles, false, null, false, false, null, version);

    private void CallerHas(params string[] codes)
        => _permissionChecker.GetEffectivePermissionsAsync(_callerId, Arg.Any<CancellationToken>())
            .Returns(new HashSet<string>(codes));

    [Fact]
    public async Task Handle_DuplicateRoleIds_ReturnsValidationError_BeforeTouchingData()
    {
        var roleId = Guid.NewGuid();
        var command = new UpdateUserCommand(Guid.NewGuid(), "an@vd.vn", "An", [roleId, roleId], "v1");

        var result = await CreateHandler().Handle(command, CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(UserErrors.DuplicateRoleEntry.Code);
        await _userQuery.DidNotReceiveWithAnyArgs().FindByIdAsync(default, default);
    }

    [Fact]
    public async Task Handle_TargetNotFound_ReturnsNotFound()
    {
        var targetId = Guid.NewGuid();
        _userQuery.FindByIdAsync(targetId, Arg.Any<CancellationToken>()).Returns((UserListItemDto?)null);

        var result = await CreateHandler().Handle(
            new UpdateUserCommand(targetId, "an@vd.vn", "An", [Guid.NewGuid()], "v1"), CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(UserErrors.NotFound.Code);
    }

    // Luật S34: tài khoản không mang cờ cần ít nhất một vai trò. Lỗi mang đúng hình dạng của validator lệnh tạo.
    [Fact]
    public async Task Handle_EmptyRoleIds_ForTargetWithoutBypass_ReturnsRoleIdsRequired()
    {
        var targetId = Guid.NewGuid();
        _userQuery.FindByIdAsync(targetId, Arg.Any<CancellationToken>()).Returns(Target(targetId, []));
        _userLookup.HasPermissionBypassAsync(targetId, Arg.Any<CancellationToken>()).Returns(false);

        var result = await CreateHandler().Handle(
            new UpdateUserCommand(targetId, "an@vd.vn", "An", [], "v1"), CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(CommonErrors.ValidationFailed.Code);
        result.Error.FieldErrors["RoleIds"].Single().Code.ShouldBe(CommonErrors.Required.Code);
        await _userAdmin.DidNotReceiveWithAnyArgs().UpdateAsync(default, default!, default);
    }

    // Đích mang cờ bypass được không vai trò nào (ADR-0159 quyết định 14).
    [Fact]
    public async Task Handle_EmptyRoleIds_ForTargetWithBypass_IsAllowed()
    {
        var targetId = Guid.NewGuid();
        _userQuery.FindByIdAsync(targetId, Arg.Any<CancellationToken>()).Returns(Target(targetId, []));
        _userLookup.HasPermissionBypassAsync(targetId, Arg.Any<CancellationToken>()).Returns(true);
        _userAdmin.UpdateAsync(targetId, Arg.Any<UpdateUserInput>(), Arg.Any<CancellationToken>()).Returns(Result.Success());

        var result = await CreateHandler().Handle(
            new UpdateUserCommand(targetId, "an@vd.vn", "An", [], "v1"), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
    }

    // Tập gửi lên BẰNG tập hiện tại: không đòi core.user.assign-role, vẫn giao version và vai trò xuống seam.
    [Fact]
    public async Task Handle_SameRoleSet_DoesNotRequireAssignRole_AndHandsEverythingToTheSeam()
    {
        var targetId = Guid.NewGuid();
        var roleId = Guid.NewGuid();
        _userQuery.FindByIdAsync(targetId, Arg.Any<CancellationToken>())
            .Returns(Target(targetId, [new UserRoleSummaryDto(roleId, "Kế toán", false)]));
        CallerHas(CorePermissions.UserUpdate); // KHÔNG có assign-role
        _userAdmin.UpdateAsync(targetId, Arg.Any<UpdateUserInput>(), Arg.Any<CancellationToken>()).Returns(Result.Success());

        var result = await CreateHandler().Handle(
            new UpdateUserCommand(targetId, "an@vd.vn", "An", [roleId], "v1"), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
        await _userAdmin.Received(1).UpdateAsync(
            targetId,
            Arg.Is<UpdateUserInput>(i => i.Email == "an@vd.vn" && i.FullName == "An" && i.Version == "v1"
                && i.RoleIds.SequenceEqual(new[] { roleId })),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_DifferentRoleSet_WithoutAssignRole_ReturnsForbidden()
    {
        var targetId = Guid.NewGuid();
        _userQuery.FindByIdAsync(targetId, Arg.Any<CancellationToken>()).Returns(Target(targetId, []));
        CallerHas(CorePermissions.UserUpdate);

        var result = await CreateHandler().Handle(
            new UpdateUserCommand(targetId, "an@vd.vn", "An", [Guid.NewGuid()], "v1"), CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(CommonErrors.Forbidden.Code);
        await _userAdmin.DidNotReceiveWithAnyArgs().UpdateAsync(default, default!, default);
    }

    [Fact]
    public async Task Handle_AddingRoleThatDoesNotExist_ReturnsRoleNotFound()
    {
        var targetId = Guid.NewGuid();
        var roleId = Guid.NewGuid();
        _userQuery.FindByIdAsync(targetId, Arg.Any<CancellationToken>()).Returns(Target(targetId, []));
        _roleQuery.StubRolesExist(_ => false);
        CallerHas(CorePermissions.UserUpdate, CorePermissions.UserAssignRole);
        _permissionChecker.StubRolePermissions(new Dictionary<Guid, string[]> { [roleId] = [] });

        var result = await CreateHandler().Handle(
            new UpdateUserCommand(targetId, "an@vd.vn", "An", [roleId], "v1"), CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(UserErrors.RoleNotFound.Code);
    }

    [Fact]
    public async Task Handle_AddingRoleCallerCannotGrant_ReturnsRoleEscalationForbidden()
    {
        var targetId = Guid.NewGuid();
        var roleId = Guid.NewGuid();
        _userQuery.FindByIdAsync(targetId, Arg.Any<CancellationToken>()).Returns(Target(targetId, []));
        _roleQuery.StubRolesExist(id => id == roleId);
        CallerHas(CorePermissions.UserUpdate, CorePermissions.UserAssignRole);
        _permissionChecker.StubRolePermissions(new Dictionary<Guid, string[]> { [roleId] = [CorePermissions.RoleGrant] });

        var result = await CreateHandler().Handle(
            new UpdateUserCommand(targetId, "an@vd.vn", "An", [roleId], "v1"), CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(UserErrors.RoleEscalationForbidden.Code);
    }

    [Fact]
    public async Task Handle_RemovingOwnSystemRole_ReturnsSelfSystemRoleRemovalForbidden()
    {
        var systemRoleId = Guid.NewGuid();
        var otherRoleId = Guid.NewGuid();
        _userQuery.FindByIdAsync(_callerId, Arg.Any<CancellationToken>())
            .Returns(Target(_callerId, [new UserRoleSummaryDto(systemRoleId, "Quản trị hệ thống", true)]));
        _roleQuery.StubRolesExist(_ => true);
        CallerHas(CorePermissions.UserUpdate, CorePermissions.UserAssignRole, CorePermissions.RoleGrant, CorePermissions.UserRead);
        _permissionChecker.StubRolePermissions(new Dictionary<Guid, string[]>
        {
            [systemRoleId] = [CorePermissions.RoleGrant],
            [otherRoleId] = [CorePermissions.UserRead],
        });

        // Thay vai trò hệ thống của CHÍNH MÌNH bằng vai trò khác — luật 1 cho qua (người gọi đủ mọi quyền), luật 2 chặn.
        var result = await CreateHandler().Handle(
            new UpdateUserCommand(_callerId, "an@vd.vn", "An", [otherRoleId], "v1"), CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(UserErrors.SelfSystemRoleRemovalForbidden.Code);
    }

    [Fact]
    public async Task Handle_Success_HandsTheTargetVersionAndRolesToTheSeam()
    {
        var targetId = Guid.NewGuid();
        var roleId = Guid.NewGuid();
        _userQuery.FindByIdAsync(targetId, Arg.Any<CancellationToken>()).Returns(Target(targetId, []));
        _roleQuery.StubRolesExist(id => id == roleId);
        CallerHas(CorePermissions.UserUpdate, CorePermissions.UserAssignRole, CorePermissions.UserRead);
        _permissionChecker.StubRolePermissions(new Dictionary<Guid, string[]> { [roleId] = [CorePermissions.UserRead] });
        _userAdmin.UpdateAsync(targetId, Arg.Any<UpdateUserInput>(), Arg.Any<CancellationToken>()).Returns(Result.Success());

        var result = await CreateHandler().Handle(
            new UpdateUserCommand(targetId, "an@vd.vn", "An", [roleId], "v1"), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
        // Token của TÀI KHOẢN đích đi nguyên xuống seam — phép so-và-đổi nằm ở đó (docs/adr/0082-gan-vai-tro-dung-token-cua-tai-khoan.md).
        await _userAdmin.Received(1).UpdateAsync(
            targetId, Arg.Is<UpdateUserInput>(i => i.Version == "v1" && i.RoleIds.SequenceEqual(new[] { roleId })),
            Arg.Any<CancellationToken>());
    }

    // Thay 3 vai trò đang có bằng 4 vai trò mới: 7 vai trò bị chạm (luật 1 áp cho cả thêm lẫn gỡ). Số lần hỏi seam không được tăng
    // theo con số đó — tập quyền người gọi MỘT lần, tập quyền các vai trò MỘT câu, sự tồn tại các vai trò MỘT câu.
    [Fact]
    public async Task Handle_ManyRolesTouched_AsksEachSeamAConstantNumberOfTimes()
    {
        var targetId = Guid.NewGuid();
        var current = Enumerable.Range(0, 3).Select(i => new UserRoleSummaryDto(Guid.NewGuid(), $"Cũ {i}", false)).ToList();
        var added = Enumerable.Range(0, 4).Select(_ => Guid.NewGuid()).ToList();
        _userQuery.FindByIdAsync(targetId, Arg.Any<CancellationToken>()).Returns(Target(targetId, current));
        _roleQuery.StubRolesExist(_ => true);
        CallerHas(CorePermissions.UserAssignRole, CorePermissions.UserRead);
        _permissionChecker.StubRolePermissions(
            current.Select(r => r.Id).Concat(added).ToDictionary(id => id, _ => new[] { CorePermissions.UserRead }));
        _userAdmin.UpdateAsync(targetId, Arg.Any<UpdateUserInput>(), Arg.Any<CancellationToken>()).Returns(Result.Success());

        var result = await CreateHandler().Handle(
            new UpdateUserCommand(targetId, "an@vd.vn", "An", added, "v1"), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
        SeamCallCounter.CallerPermissionLookups(_permissionChecker).ShouldBe(1);
        _permissionChecker.ReceivedCalls().Count().ShouldBeLessThanOrEqualTo(2);
        _roleQuery.ReceivedCalls().Count().ShouldBe(1);
    }

    // users.md §7 ràng buộc 3: PUT không đổi vai trò nào VẪN so version. Handler không tự trả 200 ở nhánh "không có gì đổi" — token
    // khớp lúc đọc thì nó vẫn giao version xuống seam, vì phép so-và-đổi ở đó là chốt cuối.
    [Fact]
    public async Task Handle_NoRoleChange_StillHandsTheVersionToTheSeam_AndPropagatesItsConflict()
    {
        var targetId = Guid.NewGuid();
        var roleId = Guid.NewGuid();
        _userQuery.FindByIdAsync(targetId, Arg.Any<CancellationToken>())
            .Returns(Target(targetId, [new UserRoleSummaryDto(roleId, "Kế toán", false)]));
        _userAdmin.UpdateAsync(targetId, Arg.Any<UpdateUserInput>(), Arg.Any<CancellationToken>())
            .Returns(Result.Failure(CommonErrors.ConcurrencyConflict));

        var result = await CreateHandler().Handle(
            new UpdateUserCommand(targetId, "an@vd.vn", "An", [roleId], "v1"), CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        await _userAdmin.Received(1).UpdateAsync(targetId, Arg.Is<UpdateUserInput>(i => i.Version == "v1"), Arg.Any<CancellationToken>());
    }

    // users.md §7 mục "Ghi chú — đồng thời", ADR-0082. B vừa gán Rhigh cho X (token v1 → v2); A vẫn cầm v1 và PUT {R1, R3}. Luật 1
    // chạy trên trạng thái HIỆN TẠI thì thấy A "gỡ" Rhigh — một vai trò A chưa từng thấy — và trả 403; nhánh 409 "tải lại" của FE
    // không bao giờ chạy. Token lệch phải thắng trước mọi luật §2, và không gì xuống tới seam.
    //
    // Hàng "v2" là cặp đỏ: cùng dữ liệu, token khớp ⇒ luật 1 THẬT SỰ bắn — nên 409 ở các hàng còn lại không phải vì luật im. "V2" khác
    // "v2" đúng một chữ hoa: phép so là ordinal. null không bao giờ khớp.
    [Theory]
    [InlineData("v2", "CORE.USER.ROLE_ESCALATION_FORBIDDEN")]
    [InlineData("v1", "CORE.CONCURRENCY.CONFLICT")]
    [InlineData("V2", "CORE.CONCURRENCY.CONFLICT")]
    [InlineData(null, "CORE.CONCURRENCY.CONFLICT")]
    public async Task Handle_StaleVersion_RemovingARoleCallerCannotGrant_ReturnsConflict_NotEscalation(
        string? clientVersion, string expectedCode)
    {
        UserErrors.RoleEscalationForbidden.Code.ShouldBe("CORE.USER.ROLE_ESCALATION_FORBIDDEN");
        CommonErrors.ConcurrencyConflict.Code.ShouldBe("CORE.CONCURRENCY.CONFLICT");

        var targetId = Guid.NewGuid();
        var r1 = new UserRoleSummaryDto(Guid.NewGuid(), "Kế toán", false);
        var r3 = new UserRoleSummaryDto(Guid.NewGuid(), "Thủ quỹ", false);
        var rHigh = new UserRoleSummaryDto(Guid.NewGuid(), "Quản lý quyền", false);
        _userQuery.FindByIdAsync(targetId, Arg.Any<CancellationToken>()).Returns(Target(targetId, [r1, r3, rHigh], "v2"));
        _roleQuery.StubRolesExist(_ => true);
        CallerHas(CorePermissions.UserAssignRole, CorePermissions.UserRead);
        _permissionChecker.StubRolePermissions(new Dictionary<Guid, string[]>
        {
            [r1.Id] = [CorePermissions.UserRead],
            [r3.Id] = [CorePermissions.UserRead],
            [rHigh.Id] = [CorePermissions.RoleGrant],
        });

        var result = await CreateHandler().Handle(
            new UpdateUserCommand(targetId, "an@vd.vn", "An", [r1.Id, r3.Id], clientVersion), CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(expectedCode);
        await _userAdmin.DidNotReceiveWithAnyArgs().UpdateAsync(default, default!, default);
    }

    // Cùng khuôn với ca trên cho luật 2: X tự gỡ vai trò hệ thống của chính mình bằng một token cũ. Hàng "v2" là cặp đỏ: token khớp ⇒
    // luật 2 thật sự bắn.
    [Theory]
    [InlineData("v2", "CORE.USER.SELF_SYSTEM_ROLE_REMOVAL_FORBIDDEN")]
    [InlineData("v1", "CORE.CONCURRENCY.CONFLICT")]
    [InlineData(null, "CORE.CONCURRENCY.CONFLICT")]
    public async Task Handle_StaleVersion_RemovingOwnSystemRole_ReturnsConflict_NotSelfSystemRoleRemoval(
        string? clientVersion, string expectedCode)
    {
        UserErrors.SelfSystemRoleRemovalForbidden.Code.ShouldBe("CORE.USER.SELF_SYSTEM_ROLE_REMOVAL_FORBIDDEN");
        CommonErrors.ConcurrencyConflict.Code.ShouldBe("CORE.CONCURRENCY.CONFLICT");

        var systemRole = new UserRoleSummaryDto(Guid.NewGuid(), "Quản trị hệ thống", true);
        var otherRoleId = Guid.NewGuid();
        _userQuery.FindByIdAsync(_callerId, Arg.Any<CancellationToken>()).Returns(Target(_callerId, [systemRole], "v2"));
        _roleQuery.StubRolesExist(_ => true);
        CallerHas(CorePermissions.UserAssignRole, CorePermissions.RoleGrant, CorePermissions.UserRead);
        _permissionChecker.StubRolePermissions(new Dictionary<Guid, string[]>
        {
            [systemRole.Id] = [CorePermissions.RoleGrant],
            [otherRoleId] = [CorePermissions.UserRead],
        });

        var result = await CreateHandler().Handle(
            new UpdateUserCommand(_callerId, "an@vd.vn", "An", [otherRoleId], clientVersion), CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(expectedCode);
        await _userAdmin.DidNotReceiveWithAnyArgs().UpdateAsync(default, default!, default);
    }
}
