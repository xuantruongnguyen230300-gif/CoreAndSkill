using System.Net;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.IntegrationTests.Support;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Core.IntegrationTests.Support.RolePermissionsHttp;

namespace CoreAndSkill.Core.IntegrationTests.Permissions;

// GET, PUT /api/v1/core/roles/{id}/permissions qua HTTP tới PostgreSQL thật — docs/contracts/permissions.md §4, §6, §8.
//
// Đồng thời: docs/wiki-core/be/06-concurrency-control.md §6.3 luật 3. Hai lượt lưu cùng giữ một `version` — đúng MỘT lượt thắng, lượt
// kia nhận 409 CORE.CONCURRENCY.CONFLICT và không ghi gì (câu UPDATE có điều kiện trên core.app_role giữ khoá dòng vai trò).
// Hai request chạy song song thật, nhưng không có gì ép chúng CHỒNG nhau về thời gian: nếu chúng tình cờ nối đuôi, test vẫn xanh
// (lượt sau vẫn lệch version) — nó không đứng một mình, và không gì khác bắt được nếu câu so-và-đổi bị thay bằng đọc-rồi-so.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class RolePermissionsDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private readonly B4DockerHost _host = new(db.ConnectionString, configure: ConfigureTestAuthentication);

    public Task InitializeAsync() => db.ResetAsync();

    public async Task DisposeAsync() => await _host.DisposeAsync();

    [Fact]
    public async Task Get_ReturnsEveryGrantableScreen_StandardActionsFirst_AndNoPrivilegedKey()
    {
        var tenant = await _host.CreateTenantAsync("DV-RP");
        using var client = CreateClient(_host, tenant);
        var roleId = await RoleIdAsync(tenant.Id);

        var snapshot = await GetAsync(client, roleId);

        var keys = snapshot.Screens.Select(s => s.ResourceKey).ToList();
        keys.ShouldContain(CoreResourceKeys.User);
        keys.ShouldContain(CoreResourceKeys.Role);
        keys.ShouldContain(CoreResourceKeys.Audit);
        keys.ShouldNotContain(CoreResourceKeys.Tenant, "Tài nguyên của khoá đặc quyền không có hàng trong bảng quyền của vai trò (S33).");
        snapshot.Actions.ShouldNotContain(a => a.Code == CorePermissions.TenantManage);

        // Tài nguyên và khoá đã bỏ không còn hàng nào (xoá mềm bởi migration dữ liệu).
        keys.ShouldNotContain("core.permission");
        keys.ShouldNotContain("core.menu");
        keys.ShouldNotContain("core.user.role");

        // Thao tác chuẩn trước, theo đúng thứ tự chuẩn; thao tác riêng sau.
        var user = snapshot.Screens.Single(s => s.ResourceKey == CoreResourceKeys.User);
        var standard = user.Actions.TakeWhile(a => a.IsStandard).Select(a => a.Action).ToList();
        standard.ShouldBe(StandardPermissionActions.Ordered.Where(standard.Contains).ToList());
        user.Actions.SkipWhile(a => a.IsStandard).ShouldAllBe(a => !a.IsStandard, "thao tác chuẩn không được đứng sau thao tác riêng");
        user.Actions.Single(a => a.Code == CorePermissions.UserRead).IsStandard.ShouldBeTrue();
        user.Actions.Single(a => a.Code == CorePermissions.UserLock).IsStandard.ShouldBeFalse();

        // Mỗi màn có đúng một khoá read (luật B38).
        snapshot.Screens.ShouldAllBe(s => s.Actions.Count(a => a.Action == StandardPermissionActions.Read) == 1);
    }

    [Theory]
    [InlineData(false)] // hai người sửa hai ô KHÁC nhau — không khoá thì thay đổi trộn vào nhau
    [InlineData(true)]  // hai người cấp CÙNG một ô — không khoá thì lượt sau vỡ unique index thành 500
    public async Task TwoSavesHoldingTheSameVersion_ExactlyOneWins_TheOtherGets409(bool sameCell)
    {
        var tenant = await _host.CreateTenantAsync("DV-RP");
        using var client = CreateClient(_host, tenant);
        var roleId = await RoleIdAsync(tenant.Id);
        var snapshot = await GetAsync(client, roleId);

        var ungranted = snapshot.Actions.Where(a => !a.Granted).Take(2).ToList();
        ungranted.Count.ShouldBe(2, "chống test rỗng: cần hai quyền chưa cấp cho vai trò thử");
        var cellA = ungranted[0];
        var cellB = sameCell ? ungranted[0] : ungranted[1];

        var responses = await Task.WhenAll(
            PutAsync(client, roleId, Payload(snapshot, a => a.Granted || a.PermissionId == cellA.PermissionId)),
            PutAsync(client, roleId, Payload(snapshot, a => a.Granted || a.PermissionId == cellB.PermissionId)));

        responses.Select(r => r.StatusCode).ShouldBe([HttpStatusCode.OK, HttpStatusCode.Conflict], ignoreOrder: true,
            string.Join(" | ", await Task.WhenAll(responses.Select(r => r.Content.ReadAsStringAsync()))));

        (await ReadEnvelope(responses.Single(r => r.StatusCode == HttpStatusCode.Conflict))).Error!.Code
            .ShouldBe("CORE.CONCURRENCY.CONFLICT");

        // Trạng thái cuối = đúng thay đổi của bên thắng, không phải hợp của hai bên.
        var winner = responses[0].StatusCode == HttpStatusCode.OK ? cellA : cellB;
        var after = await GetAsync(client, roleId);
        after.Actions.Where(a => a.Granted).Select(a => a.Code).ShouldBe(
            snapshot.Actions.Where(a => a.Granted).Select(a => a.Code).Append(winner.Code), ignoreOrder: true);
    }

    [Fact]
    public async Task Put_ThenPutAgainWithTheNewVersion_Succeeds_AndTheOldVersionIsStale()
    {
        var tenant = await _host.CreateTenantAsync("DV-RP");
        using var client = CreateClient(_host, tenant);
        var roleId = await RoleIdAsync(tenant.Id);
        var snapshot = await GetAsync(client, roleId);

        var first = await PutAsync(client, roleId, Payload(snapshot, a => a.Granted || a.Code == CorePermissions.UserCreate));
        first.StatusCode.ShouldBe(HttpStatusCode.OK, await first.Content.ReadAsStringAsync());
        var newVersion = (await ReadEnvelope(first)).Data.GetProperty("version").GetString()!;
        newVersion.ShouldNotBe(snapshot.Version);

        var second = await PutAsync(client, roleId, Payload(snapshot, a => a.Granted, version: newVersion));
        second.StatusCode.ShouldBe(HttpStatusCode.OK, await second.Content.ReadAsStringAsync());

        var stale = await PutAsync(client, roleId, Payload(snapshot, a => a.Granted));
        stale.StatusCode.ShouldBe(HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task EntriesIncomplete_Returns400_WithFieldErrorOnEntries_AndChangesNothing()
    {
        var tenant = await _host.CreateTenantAsync("DV-RP");
        using var client = CreateClient(_host, tenant);
        var roleId = await RoleIdAsync(tenant.Id);
        var snapshot = await GetAsync(client, roleId);
        var rowsBefore = await db.CountAsync("SELECT count(*) FROM core.role_permission");

        var partial = snapshot.Actions.Take(1).Select(a => new { permissionId = a.PermissionId, granted = false }).ToArray();
        var response = await PutAsync(client, roleId, new { version = snapshot.Version, entries = partial });
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        error.Code.ShouldBe(PermissionErrors.EntriesIncomplete.Code);
        error.FieldErrors!.Keys.ShouldBe(["Entries"]);
        (await db.CountAsync("SELECT count(*) FROM core.role_permission")).ShouldBe(rowsBefore);
        (await db.CountAsync("SELECT count(*) FROM core.role_permission WHERE is_deleted")).ShouldBe(0);
        (await GetAsync(client, roleId)).Version.ShouldBe(snapshot.Version, "400 thì không đổi token của vai trò");
    }

    // permissions.md §8 phép thử 6 (luật S33): khoá đặc quyền không cấp được qua vai trò.
    [Fact]
    public async Task Put_WithThePrivilegedKey_Returns422PermissionNotFound_AndChangesNothing()
    {
        var tenant = await _host.CreateTenantAsync("DV-RP");
        using var client = CreateClient(_host, tenant);
        var roleId = await RoleIdAsync(tenant.Id);
        var snapshot = await GetAsync(client, roleId);
        var tenantManageId = (await db.QueryAsync(
            "SELECT id FROM core.permission WHERE code = @c AND is_deleted = false",
            r => r.GetGuid(0), new NpgsqlParameter("c", CorePermissions.TenantManage))).ShouldHaveSingleItem();
        var rowsBefore = await db.CountAsync("SELECT count(*) FROM core.role_permission");

        var entries = snapshot.Actions.Select(a => new { permissionId = a.PermissionId, granted = a.Granted })
            .Append(new { permissionId = tenantManageId, granted = true }).ToArray();
        var response = await PutAsync(client, roleId, new { version = snapshot.Version, entries });
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe(HttpStatusCode.UnprocessableEntity, await response.Content.ReadAsStringAsync());
        error.Code.ShouldBe(PermissionErrors.NotFound.Code);
        error.MessageParams!["PermissionId"].ShouldBe(tenantManageId.ToString());
        (await db.CountAsync("SELECT count(*) FROM core.role_permission")).ShouldBe(rowsBefore);
    }

    [Fact]
    public async Task Revoking_SoftDeletes_AndRegrantingTheSameCell_DoesNotBreakTheUniqueIndex()
    {
        var tenant = await _host.CreateTenantAsync("DV-RP");
        using var client = CreateClient(_host, tenant);
        var roleId = await RoleIdAsync(tenant.Id);
        var snapshot = await GetAsync(client, roleId);
        var granted = snapshot.Actions.Single(a => a.Granted);

        var revoke = await PutAsync(client, roleId, Payload(snapshot, a => a.Granted && a.PermissionId != granted.PermissionId));
        revoke.StatusCode.ShouldBe(HttpStatusCode.OK, await revoke.Content.ReadAsStringAsync());
        (await db.CountAsync(
            "SELECT count(*) FROM core.role_permission WHERE role_id = @r AND permission_id = @p AND is_deleted",
            new NpgsqlParameter("r", roleId), new NpgsqlParameter("p", granted.PermissionId))).ShouldBe(1);

        var afterRevoke = await GetAsync(client, roleId);
        var regrant = await PutAsync(client, roleId, Payload(afterRevoke, a => a.Granted || a.PermissionId == granted.PermissionId));
        regrant.StatusCode.ShouldBe(HttpStatusCode.OK, await regrant.Content.ReadAsStringAsync());
        (await GetAsync(client, roleId)).ByCode(granted.Code).Granted.ShouldBeTrue();
    }

    private async Task<Guid> RoleIdAsync(Guid tenantId)
        => (await db.QueryAsync(
            "SELECT id FROM core.app_role WHERE tenant_id = @t AND name = @n",
            r => r.GetGuid(0),
            new NpgsqlParameter("t", tenantId), new NpgsqlParameter("n", FakeTenantSeedSource.RoleName))).ShouldHaveSingleItem();
}
