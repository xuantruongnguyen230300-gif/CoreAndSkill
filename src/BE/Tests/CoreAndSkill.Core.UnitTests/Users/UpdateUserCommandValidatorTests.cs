using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Users;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.Users;

public class UpdateUserCommandValidatorTests
{
    private readonly UpdateUserCommandValidator _validator = new();

    private static readonly IReadOnlyList<Guid> OneRole = [Guid.NewGuid()];

    [Fact]
    public void Validate_ValidCommand_IsValid()
    {
        var result = _validator.Validate(new UpdateUserCommand(Guid.NewGuid(), "an@vd.vn", "An", OneRole, "v1"));

        result.IsValid.ShouldBeTrue();
    }

    [Theory]
    [InlineData("", "An")]
    [InlineData("not-an-email", "An")]
    [InlineData("an@vd.vn", "")]
    public void Validate_InvalidFields_IsInvalid(string email, string fullName)
    {
        var result = _validator.Validate(new UpdateUserCommand(Guid.NewGuid(), email, fullName, OneRole, "v1"));

        result.IsValid.ShouldBeFalse();
    }

    [Fact]
    public void Validate_NullVersion_IsStillValid()
    {
        var result = _validator.Validate(new UpdateUserCommand(Guid.NewGuid(), "an@vd.vn", "An", OneRole, null));

        result.IsValid.ShouldBeTrue();
    }

    // roleIds bắt buộc (users.md §6): form quên gửi vai trò là 400, không thành lệnh gỡ hết vai trò.
    [Fact]
    public void Validate_NullRoleIds_IsRequired_OnRoleIds()
    {
        var result = _validator.Validate(new UpdateUserCommand(Guid.NewGuid(), "an@vd.vn", "An", null!, "v1"));

        var failure = result.Errors.ShouldHaveSingleItem();
        failure.PropertyName.ShouldBe(nameof(UpdateUserCommand.RoleIds));
        failure.ErrorCode.ShouldBe(CommonErrors.Required.Code);
    }

    // Rỗng hợp lệ về HÌNH DẠNG: chỉ đích mang cờ được không vai trò, và đó là điều kiện phụ thuộc dữ liệu nên kiểm ở handler.
    [Fact]
    public void Validate_EmptyRoleIds_IsValid_BecauseTheTargetFlagDecidesAtTheHandler()
    {
        var result = _validator.Validate(new UpdateUserCommand(Guid.NewGuid(), "an@vd.vn", "An", [], "v1"));

        result.IsValid.ShouldBeTrue();
    }
}
