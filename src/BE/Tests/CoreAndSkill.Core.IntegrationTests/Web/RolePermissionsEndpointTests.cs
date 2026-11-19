using System.Net;
using System.Net.Http.Json;
using System.Text;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.IntegrationTests.Support;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Web;

// GET, PUT /api/v1/core/roles/{id}/permissions — docs/contracts/permissions.md §4, §6, bảng "Lỗi". Chỉ các ca bị chặn TRƯỚC khi
// chạm database (bộ kiểm quyền, validator, đầu handler): host không có PostgreSQL, nên ca nào lọt xuống IRolePermissionService sẽ ra
// 500 vì không nối được — đúng thứ các test dưới đây phải chứng minh là KHÔNG xảy ra.
//
// ENTRIES_INCOMPLETE, khoá đặc quyền, token của vai trò cần danh mục quyền trong DB — RolePermissionsDatabaseTests (RequiresDocker).
public sealed class RolePermissionsEndpointTests(InMemoryHostFixture fixture)
    : B4EndpointTestBase(fixture), IClassFixture<InMemoryHostFixture>
{
    private static string Url(Guid roleId) => $"/api/v1/core/roles/{roleId}/permissions";

    private HttpClient Client(params string[] permissions)
    {
        var user = Guid.NewGuid();
        foreach (var permission in permissions)
            _host.Permissions.Grant(user, permission);

        return _host.CreateClient(user);
    }

    private static StringContent JsonBody(string json) => new(json, Encoding.UTF8, "application/json");

    // PUT cần khoá gốc core.role.grant (ADR-0051): core.role.update — sửa tên, mô tả — không đủ.
    [Fact]
    public async Task Put_WithoutRoleGrant_Returns403_EvenWithRoleUpdate()
    {
        using var client = Client(CorePermissions.RoleRead, CorePermissions.RoleUpdate);

        var response = await client.PutAsJsonAsync(Url(Guid.NewGuid()), new { version = "v", entries = Array.Empty<object>() });

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
    }

    // GET cần core.role.read — core.role.grant một mình không đủ: xem quyền của vai trò là xem vai trò.
    [Fact]
    public async Task Get_WithoutRoleRead_Returns403_EvenWithRoleGrant()
    {
        using var client = Client(CorePermissions.RoleGrant);

        var response = await client.GetAsync(Url(Guid.NewGuid()));

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
    }

    [Fact]
    public async Task DuplicatePermissionId_Returns400_WithFieldErrorOnEntries_AndNamesTheDuplicatedId()
    {
        using var client = Client(CorePermissions.RoleGrant);
        var duplicated = Guid.NewGuid();

        var response = await client.PutAsJsonAsync(Url(Guid.NewGuid()), new
        {
            version = "v",
            entries = new object[]
            {
                new { permissionId = Guid.NewGuid(), granted = false },
                new { permissionId = duplicated, granted = true },
                new { permissionId = duplicated, granted = false },
            },
        });
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        error.Code.ShouldBe(PermissionErrors.DuplicateEntry.Code);
        error.MessageParams.ShouldNotBeNull();
        error.MessageParams["PermissionId"].ShouldBe(duplicated.ToString());

        // Khoá "Entries" KHÔNG chỉ số — lỗi thuộc quan hệ giữa các phần tử (card §6 "Ghi chú").
        error.FieldErrors.ShouldNotBeNull();
        error.FieldErrors.Keys.ShouldBe(["Entries"]);
        error.FieldErrors["Entries"].Single().Code.ShouldBe(PermissionErrors.DuplicateEntry.Code);
    }

    [Fact]
    public async Task NullEntries_Returns400_ValidationFailed_OnEntries()
    {
        using var client = Client(CorePermissions.RoleGrant);

        var response = await client.PutAsync(Url(Guid.NewGuid()), JsonBody("""{"version":"x","entries":null}"""));
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        error.Code.ShouldBe("CORE.VALIDATION.FAILED");
        error.FieldErrors!["Entries"].Single().Code.ShouldBe("CORE.VALIDATION.REQUIRED");
    }

    // Phần tử null trong entries không được đi tới handler (NullReferenceException ⇒ 500).
    [Fact]
    public async Task NullEntry_Returns400_ValidationFailed_NotA500()
    {
        using var client = Client(CorePermissions.RoleGrant);

        var response = await client.PutAsync(Url(Guid.NewGuid()), JsonBody("""{"version":"x","entries":[null]}"""));
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        error.Code.ShouldBe("CORE.VALIDATION.FAILED");
        error.FieldErrors!["Entries[0]"].Single().Code.ShouldBe("CORE.VALIDATION.REQUIRED");
    }

    // entries[].granted là field bắt buộc (card §6, bảng field): vắng mặt không được hiểu là "không cấp" — sự vắng mặt mang ý nghĩa
    // phá huỷ là ngữ nghĩa không an toàn (permissions.md §3).
    [Fact]
    public async Task MissingGranted_Returns400_ValidationFailed_NotA500()
    {
        using var client = Client(CorePermissions.RoleGrant);

        var response = await client.PutAsync(Url(Guid.NewGuid()),
            JsonBody($$"""{"version":"x","entries":[{"permissionId":"{{Guid.NewGuid()}}"}]}"""));
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        error.Code.ShouldBe("CORE.VALIDATION.FAILED");
        error.FieldErrors!["Entries[0].Granted"].Single().Code.ShouldBe("CORE.VALIDATION.REQUIRED");
    }
}
