using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.Infrastructure.Persistence.Interceptors;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Core.IntegrationTests.Support.RolePermissionsHttp;

namespace CoreAndSkill.Core.IntegrationTests.Permissions;

// Luật S17 (docs/RULES.md §6) — PUT /api/v1/core/roles/{id}/permissions qua HTTP tới PostgreSQL thật, rồi đọc thẳng
// core.audit_log. Hình dạng dòng: docs/contracts/permissions.md §6 mục "Nhật ký kiểm toán" — mã hành động GIỮ
// `core.permission.matrix_update` (ADR-0159 quyết định 10).
//
// Thứ test không database (PermissionMatrixAuditShapeTests) KHÔNG chứng minh được và test này chứng minh: nhánh
// AuditLogInterceptor hỏi database lấy mã khoá và tên vai trò (đường PUT thật không để Permission/AppRole nào trong bộ theo dõi),
// dòng thật sự vào bảng trong cùng transaction, actor_user_id là người gọi HTTP, và after_value đọc lại được từ cột jsonb.
// Mỗi PUT chỉ chạm MỘT vai trò, nên mỗi PUT có ô đổi sinh đúng MỘT dòng.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class RolePermissionAuditDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private readonly B4DockerHost _host = new(db.ConnectionString, configure: services =>
    {
        ConfigureTestAuthentication(services);
        services.AddSingleton<ITenantSeedSource, SecondRoleSeedSource>();
    });

    public Task InitializeAsync() => db.ResetAsync();

    public async Task DisposeAsync() => await _host.DisposeAsync();

    [Fact]
    public async Task PermissionSave_WritesOneAuditRow_WithGrantedAndRevokedCodes()
    {
        var tenant = await _host.CreateTenantAsync("DV-AUD");
        using var client = CreateClient(_host, tenant);
        var roleId = await RoleIdAsync(tenant.Id, FakeTenantSeedSource.RoleName);
        var snapshot = await GetAsync(client, roleId);

        var grantCode = CorePermissions.RoleRead;
        var revokeCode = FakeTenantSeedSource.PermissionCode;
        snapshot.ByCode(grantCode).Granted.ShouldBeFalse("chống test rỗng: ô cấp phải đang trống");
        snapshot.ByCode(revokeCode).Granted.ShouldBeTrue("chống test rỗng: ô thu phải đang được cấp");
        var before = await MatrixAuditRowIdsAsync(tenant.Id);

        // Một PUT: cấp một khoá, thu một khoá của CÙNG vai trò.
        var response = await PutAsync(client, roleId,
            Payload(snapshot, a => a.Code == grantCode || (a.Granted && a.Code != revokeCode)));
        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());

        var rows = (await ReadMatrixAuditRowsAsync(tenant.Id)).Where(r => !before.Contains(r.Id)).ToList();
        var row = rows.ShouldHaveSingleItem();
        row.TargetType.ShouldBe("core.role");
        row.TargetId.ShouldBe(roleId.ToString());
        row.TargetDisplay.ShouldBe(FakeTenantSeedSource.RoleName);
        row.ActorUserId.ShouldBe(tenant.AdminUserId);
        row.BeforeValue.ShouldBeNull();
        row.Granted.ShouldBe([grantCode]);
        row.Revoked.ShouldBe([revokeCode]);

        // PUT không đổi ô nào — 200, không dòng nào (ADR-0052 quyết định 5).
        var unchanged = await GetAsync(client, roleId);
        var afterFirst = await MatrixAuditRowIdsAsync(tenant.Id);
        var noOp = await PutAsync(client, roleId, Payload(unchanged, a => a.Granted));
        noOp.StatusCode.ShouldBe(HttpStatusCode.OK, await noOp.Content.ReadAsStringAsync());
        (await MatrixAuditRowIdsAsync(tenant.Id)).ShouldBe(afterFirst, ignoreOrder: true);
    }

    // Lượt ghi quyền của vai trò này không chạm vai trò khác: vai trò thứ hai không có dòng nhật ký nào của lượt đó.
    [Fact]
    public async Task PermissionSave_OfOneRole_WritesNoRowForAnotherRole()
    {
        var tenant = await _host.CreateTenantAsync("DV-AUD");
        using var client = CreateClient(_host, tenant);
        var roleA = await RoleIdAsync(tenant.Id, FakeTenantSeedSource.RoleName);
        var roleB = await RoleIdAsync(tenant.Id, SecondRole);
        var snapshotA = await GetAsync(client, roleA);
        var before = await MatrixAuditRowIdsAsync(tenant.Id);

        (await PutAsync(client, roleA, Payload(snapshotA, a => a.Granted || a.Code == CorePermissions.RoleRead)))
            .StatusCode.ShouldBe(HttpStatusCode.OK);

        var rows = (await ReadMatrixAuditRowsAsync(tenant.Id)).Where(r => !before.Contains(r.Id)).ToList();
        rows.Select(r => r.TargetId).ShouldBe([roleA.ToString()]);
        rows.ShouldNotContain(r => r.TargetId == roleB.ToString());
    }

    // ---- Hạ tầng của test --------------------------------------------------------------------

    private const string SecondRole = "AuditRoleB";

    // Nguồn seed thứ hai, gộp với FakeTenantSeedSource: một vai trò nữa — để chứng minh lượt ghi một vai trò không chạm vai trò khác.
    private sealed class SecondRoleSeedSource : ITenantSeedSource
    {
        public IReadOnlyCollection<SeedRole> GetRoles() => [new SeedRole(SecondRole, IsSystem: false)];

        public IReadOnlyCollection<SeedRolePermission> GetRolePermissions() => [new SeedRolePermission(SecondRole, CorePermissions.UserRead)];

        public IReadOnlyCollection<SeedMenuItem> GetMenuItems() => [];
    }

    private sealed record AuditRow(
        Guid Id, string TargetType, string TargetId, string? TargetDisplay, Guid? ActorUserId, string? BeforeValue,
        string[] Granted, string[] Revoked);

    private async Task<Guid> RoleIdAsync(Guid tenantId, string name)
        => (await db.QueryAsync(
            "SELECT id FROM core.app_role WHERE tenant_id = @t AND name = @n",
            r => r.GetGuid(0),
            new NpgsqlParameter("t", tenantId), new NpgsqlParameter("n", name))).ShouldHaveSingleItem();

    private async Task<IReadOnlyList<Guid>> MatrixAuditRowIdsAsync(Guid tenantId)
        => (await ReadMatrixAuditRowsAsync(tenantId)).Select(r => r.Id).ToList();

    private Task<IReadOnlyList<AuditRow>> ReadMatrixAuditRowsAsync(Guid tenantId)
        => db.QueryAsync(
            """
            SELECT id, target_type, target_id, target_display, actor_user_id, before_value::text, after_value::text
            FROM core.audit_log
            WHERE tenant_id = @tenant AND action_code = @action
            """,
            reader =>
            {
                var after = reader.IsDBNull(6) ? null : reader.GetString(6);
                string[] granted = [], revoked = [];
                if (after is not null)
                {
                    using var json = JsonDocument.Parse(after);
                    granted = json.RootElement.GetProperty("granted").EnumerateArray().Select(e => e.GetString()!).ToArray();
                    revoked = json.RootElement.GetProperty("revoked").EnumerateArray().Select(e => e.GetString()!).ToArray();
                }

                return new AuditRow(
                    reader.GetGuid(0), reader.GetString(1), reader.GetString(2),
                    reader.IsDBNull(3) ? null : reader.GetString(3),
                    reader.IsDBNull(4) ? null : reader.GetGuid(4),
                    reader.IsDBNull(5) ? null : reader.GetString(5),
                    granted, revoked);
            },
            new NpgsqlParameter("tenant", tenantId),
            new NpgsqlParameter("action", AuditActionCodes.PermissionMatrixUpdate));
}
