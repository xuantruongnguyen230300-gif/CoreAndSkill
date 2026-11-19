using System.Net;
using System.Net.Http.Json;
using CoreAndSkill.Core.IntegrationTests.Support;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Core.IntegrationTests.Support.RolePermissionsHttp;

namespace CoreAndSkill.Core.IntegrationTests.Permissions;

// Nợ E17 áp cho việc ghi quyền của một vai trò (docs/DEBT.md), trên PostgreSQL thật. role_permission.role_id là ON DELETE CASCADE;
// PUT /roles/{id}/permissions khoá dòng vai trò (FOR KEY SHARE — RoleRowLocks.LockForAssignAsync) trước mọi câu đọc, nên lượt xoá
// vai trò commit trong lúc lượt ghi chờ khoá thì lượt ghi thấy trạng thái SAU lần xoá và trả 404 CORE.ROLE.NOT_FOUND — không có khoá
// thì câu INSERT gặp khoá ngoại (23503) ⇒ 500, hoặc câu so-và-đổi token chạm 0 dòng ⇒ 409 mã chung.
//
// Bên "người xoá" là một kết nối Npgsql riêng giữ một câu DELETE chưa commit (Support/LockContention.cs); request PUT thật phải
// chờ khoá của nó — test đợi tới khi thấy chờ (chống test rỗng) rồi mới commit.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class RolePermissionRoleDeleteRaceDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private readonly B4DockerHost _host = new(db.ConnectionString, configure: ConfigureTestAuthentication);

    public Task InitializeAsync() => db.ResetAsync();

    public async Task DisposeAsync() => await _host.DisposeAsync();

    [Fact]
    public async Task RoleDeleteCommitsWhileThePermissionSaveWaits_Gets404RoleNotFound_AndChangesNothing()
    {
        var tenant = await _host.CreateTenantAsync("DV-E17P");
        using var client = CreateClient(_host, tenant);
        var created = await client.PostAsJsonAsync("/api/v1/core/roles", new { name = "Vai trò sắp xoá" });
        created.StatusCode.ShouldBe(HttpStatusCode.Created, await created.Content.ReadAsStringAsync());
        var roleId = (await ReadEnvelope(created)).Data.GetProperty("id").GetGuid();

        var snapshot = await GetAsync(client, roleId);
        var cell = snapshot.Actions.First();
        var rowsBefore = await RolePermissionRowsAsync(tenant.Id);

        await using var deleter = await HeldTransaction.OpenAsync(db.ConnectionString);
        await deleter.ExecuteOneRowAsync("DELETE FROM core.app_role WHERE id = @role AND tenant_id = @tenant",
            new NpgsqlParameter("role", roleId), new NpgsqlParameter("tenant", tenant.Id));

        var request = PutAsync(client, roleId, Payload(snapshot, a => a.PermissionId == cell.PermissionId));

        await LockContention.WaitUntilSomeSessionWaitsOnALockAsync(db, request);
        await deleter.CommitAsync();

        var response = await request;
        response.StatusCode.ShouldBe(HttpStatusCode.NotFound, await response.Content.ReadAsStringAsync());
        (await ReadEnvelope(response)).Error!.Code.ShouldBe("CORE.ROLE.NOT_FOUND");
        (await RolePermissionRowsAsync(tenant.Id)).ShouldBe(rowsBefore, "404 thì không ghi dòng nào");
    }

    // Đọc THẲNG qua Npgsql, kể cả dòng đã xoá mềm — độc lập với bộ lọc của chính code đang test.
    private Task<long> RolePermissionRowsAsync(Guid tenantId)
        => db.CountAsync("SELECT count(*) FROM core.role_permission WHERE tenant_id = @tenant", new NpgsqlParameter("tenant", tenantId));
}
