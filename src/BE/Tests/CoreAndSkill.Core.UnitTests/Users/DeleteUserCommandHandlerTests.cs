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

// DELETE /api/v1/core/users/{id} — docs/contracts/users.md §10 "Thứ tự kiểm": luật 6 TRƯỚC phép tra đích. Seam ghi chỉ được gọi
// khi luật 6 cho qua; lỗi của nó (NOT_FOUND, DELETE_FAILED, CONFLICT) đi thẳng ra, không bị viết lại.
public class DeleteUserCommandHandlerTests
{
    private readonly ICurrentUser _currentUser = Substitute.For<ICurrentUser>();
    private readonly IUserAdminService _userAdmin = Substitute.For<IUserAdminService>();
    private readonly IPermissionChecker _permissionChecker = Substitute.For<IPermissionChecker>();
    private readonly IUserLookupService _userLookup = Substitute.For<IUserLookupService>();
    private readonly Guid _callerId = Guid.NewGuid();

    public DeleteUserCommandHandlerTests()
    {
        _currentUser.UserId.Returns(_callerId);
        _permissionChecker.GetEffectivePermissionsAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>())
            .Returns(new HashSet<string> { "core.user.read", "core.user.delete" });
    }

    private DeleteUserCommandHandler CreateHandler()
        => new(_currentUser, _userAdmin, new UserPrivilegeGuard(_permissionChecker, Substitute.For<IRoleQueryService>(), _userLookup));

    [Fact]
    public async Task Handle_DeletingSelf_IsCannotDeleteSelf_AndWritesNothing()
    {
        var result = await CreateHandler().Handle(new DeleteUserCommand(_callerId), CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.CannotDeleteSelf.Code);
        await _userAdmin.DidNotReceiveWithAnyArgs().DeleteAsync(default, default);
    }

    [Fact]
    public async Task Handle_TargetMarkedForbiddenByRule6_IsDeleteTargetForbidden_AndWritesNothing()
    {
        var targetId = Guid.NewGuid();
        _userLookup.HasPermissionBypassAsync(targetId, Arg.Any<CancellationToken>()).Returns(true);

        var result = await CreateHandler().Handle(new DeleteUserCommand(targetId), CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.DeleteTargetForbidden.Code);
        await _userAdmin.DidNotReceiveWithAnyArgs().DeleteAsync(default, default);
    }

    [Fact]
    public async Task Handle_Rule6Passes_DelegatesToTheSeam_AndReturnsItsResultUnchanged()
    {
        var targetId = Guid.NewGuid();
        _userAdmin.DeleteAsync(targetId, Arg.Any<CancellationToken>()).Returns(Result.Failure(UserErrors.NotFound));

        var result = await CreateHandler().Handle(new DeleteUserCommand(targetId), CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.NotFound.Code, "tài khoản không có hay đã xoá: 404 từ seam, không bị đổi mã");
        await _userAdmin.Received(1).DeleteAsync(targetId, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_WithoutAnAuthenticatedCaller_Throws()
    {
        _currentUser.UserId.Returns((Guid?)null);

        await Should.ThrowAsync<InvalidOperationException>(() => CreateHandler().Handle(new DeleteUserCommand(Guid.NewGuid()), CancellationToken.None));
    }
}
