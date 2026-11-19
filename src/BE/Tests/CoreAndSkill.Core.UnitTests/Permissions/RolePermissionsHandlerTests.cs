using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Domain.Common;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.Permissions;

// GET, PUT /roles/{id}/permissions ở tầng Application — docs/contracts/permissions.md §4, §6; ADR-0159 quyết định 2, 4, 10.
public class RolePermissionsHandlerTests
{
    private readonly IRolePermissionService _service = Substitute.For<IRolePermissionService>();

    // ===== Hằng của Core.Application =====

    [Fact]
    public void StandardActions_AreExactlyTheSixTheUserChose_InThatOrder()
        => StandardPermissionActions.Ordered.ShouldBe(["read", "create", "update", "delete", "export", "import"]);

    [Theory]
    [InlineData("read", true)]
    [InlineData("import", true)]
    [InlineData("lock", false)]
    [InlineData("assign-role", false)]
    [InlineData("Read", false)] // so ordinal — khuôn mã là chữ thường
    public void IsStandard_IsOrdinal(string action, bool expected)
        => StandardPermissionActions.IsStandard(action).ShouldBe(expected);

    [Fact]
    public void OrderOf_PutsStandardActionsInOrder_AndEveryCustomActionAfterThemAll()
    {
        StandardPermissionActions.OrderOf("read").ShouldBeLessThan(StandardPermissionActions.OrderOf("create"));
        StandardPermissionActions.OrderOf("export").ShouldBeLessThan(StandardPermissionActions.OrderOf("import"));
        StandardPermissionActions.OrderOf("import").ShouldBeLessThan(StandardPermissionActions.OrderOf("lock"));
        StandardPermissionActions.OrderOf("lock").ShouldBe(StandardPermissionActions.OrderOf("grant"));
    }

    [Fact]
    public void PrivilegedKeys_AreExactlyTheTenantManageKey_Today()
    {
        PrivilegedPermissions.Codes.ShouldBe([CorePermissions.TenantManage]);
        PrivilegedPermissions.IsPrivileged(CorePermissions.TenantManage).ShouldBeTrue();
        PrivilegedPermissions.IsPrivileged(CorePermissions.RoleGrant).ShouldBeFalse();
    }

    // ===== GET =====

    [Fact]
    public async Task Get_UnknownRole_ReturnsRoleNotFound()
    {
        var id = Guid.NewGuid();
        _service.GetAsync(id, Arg.Any<CancellationToken>()).Returns((RolePermissionsDto?)null);

        var result = await new GetRolePermissionsQueryHandler(_service).Handle(new GetRolePermissionsQuery(id), CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(RoleErrors.NotFound.Code);
    }

    [Fact]
    public async Task Get_KnownRole_ReturnsTheDtoUnchanged()
    {
        var id = Guid.NewGuid();
        var dto = new RolePermissionsDto(id, "v1", []);
        _service.GetAsync(id, Arg.Any<CancellationToken>()).Returns(dto);

        var result = await new GetRolePermissionsQueryHandler(_service).Handle(new GetRolePermissionsQuery(id), CancellationToken.None);

        result.Value.ShouldBe(dto);
    }

    // ===== PUT — validator =====

    [Fact]
    public void Validator_NullEntries_IsRequired()
    {
        var result = new UpdateRolePermissionsCommandValidator().Validate(new UpdateRolePermissionsCommand(Guid.NewGuid(), "v", null));

        result.Errors.ShouldHaveSingleItem().ErrorCode.ShouldBe(CommonErrors.Required.Code);
    }

    [Fact]
    public void Validator_MissingGranted_IsRequired_OnTheEntry()
    {
        var result = new UpdateRolePermissionsCommandValidator().Validate(
            new UpdateRolePermissionsCommand(Guid.NewGuid(), "v", [new UpdateRolePermissionsEntry(Guid.NewGuid(), null)]));

        var failure = result.Errors.ShouldHaveSingleItem();
        failure.ErrorCode.ShouldBe(CommonErrors.Required.Code);
        failure.PropertyName.ShouldContain("Granted");
    }

    // Thiếu version KHÔNG phải lỗi validation — thiếu ⇒ 409 ở tầng ghi (06-concurrency-control.md §6.3 luật 3).
    [Fact]
    public void Validator_MissingVersion_IsStillValid()
    {
        var result = new UpdateRolePermissionsCommandValidator().Validate(
            new UpdateRolePermissionsCommand(Guid.NewGuid(), null, [new UpdateRolePermissionsEntry(Guid.NewGuid(), false)]));

        result.IsValid.ShouldBeTrue();
    }

    // ===== PUT — handler =====

    [Fact]
    public async Task Put_DuplicatePermissionId_ReturnsDuplicateEntry_NamingTheFirstRepeat_AndNeverCallsTheService()
    {
        var repeated = Guid.NewGuid();
        var command = new UpdateRolePermissionsCommand(
            Guid.NewGuid(), "v",
            [
                new UpdateRolePermissionsEntry(Guid.NewGuid(), true),
                new UpdateRolePermissionsEntry(repeated, true),
                new UpdateRolePermissionsEntry(repeated, false),
            ]);

        var result = await new UpdateRolePermissionsCommandHandler(_service).Handle(command, CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(PermissionErrors.DuplicateEntry.Code);
        result.Error.Params["PermissionId"].ShouldBe(repeated.ToString());
        result.Error.FieldErrors.Keys.ShouldBe(["Entries"]);
        await _service.DidNotReceiveWithAnyArgs().ReplaceAsync(default, default, default!, default);
    }

    [Fact]
    public async Task Put_Success_HandsTheRoleVersionAndGrantedFlagsToTheService_AndReturnsTheNewVersion()
    {
        var roleId = Guid.NewGuid();
        var granted = Guid.NewGuid();
        var revoked = Guid.NewGuid();
        _service.ReplaceAsync(roleId, "v-cu", Arg.Any<IReadOnlyDictionary<Guid, bool>>(), Arg.Any<CancellationToken>())
            .Returns(Result.Success("v-moi"));
        var command = new UpdateRolePermissionsCommand(
            roleId, "v-cu", [new UpdateRolePermissionsEntry(granted, true), new UpdateRolePermissionsEntry(revoked, false)]);

        var result = await new UpdateRolePermissionsCommandHandler(_service).Handle(command, CancellationToken.None);

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
        result.Value.Version.ShouldBe("v-moi");
        await _service.Received(1).ReplaceAsync(
            roleId, "v-cu",
            Arg.Is<IReadOnlyDictionary<Guid, bool>>(d => d.Count == 2 && d[granted] && !d[revoked]),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Put_ServiceFailure_PropagatesItsError()
    {
        _service.ReplaceAsync(Arg.Any<Guid>(), Arg.Any<string?>(), Arg.Any<IReadOnlyDictionary<Guid, bool>>(), Arg.Any<CancellationToken>())
            .Returns(Result.Failure<string>(CommonErrors.ConcurrencyConflict));
        var command = new UpdateRolePermissionsCommand(Guid.NewGuid(), "v", [new UpdateRolePermissionsEntry(Guid.NewGuid(), true)]);

        var result = await new UpdateRolePermissionsCommandHandler(_service).Handle(command, CancellationToken.None);

        result.Error!.Code.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
    }
}
