using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.IntegrationTests.Support;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Permissions;

// Luật S33 (ADR-0159 quyết định 4) — khoá đặc quyền `core.tenant.manage` KHÔNG cấp được qua vai trò — trên PostgreSQL THẬT, ở bộ
// kiểm quyền thật (PermissionChecker): ba đường tới khoá và một đường bị chặn.
//   • tài khoản mang has_permission_bypass: toàn danh mục TRỪ khoá đặc quyền;
//   • tài khoản vận hành: đúng khoá đặc quyền, không gì khác;
//   • tài khoản chỉ giữ vai trò: không bao giờ có khoá đó — kể cả khi một dòng role_permission cấp nó được chèn bằng SQL tay.
// Cần Docker daemon (PostgresFixture).
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class PrivilegedPermissionDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string Password = "Passw0rd-Test1";

    private readonly B4DockerHost _host = new(db.ConnectionString);

    public Task InitializeAsync() => db.ResetAsync();

    public async Task DisposeAsync() => await _host.DisposeAsync();

    [Fact]
    public async Task Bypass_HasEveryCatalogKey_ExceptThePrivilegedOne()
    {
        var tenant = await _host.CreateTenantAsync("DV-S33");

        var effective = await EffectiveAsync(tenant, tenant.AdminUserId);

        effective.ShouldContain(CorePermissions.UserRead);
        effective.ShouldContain(CorePermissions.RoleGrant);
        effective.ShouldContain(CorePermissions.AuditRead);
        effective.ShouldNotContain(CorePermissions.TenantManage, "chỉ tài khoản vận hành có khoá đặc quyền");
        (await db.CountAsync("SELECT count(*) FROM core.permission WHERE code = @c AND is_deleted = false",
            new NpgsqlParameter("c", CorePermissions.TenantManage))).ShouldBe(1, "chống test rỗng: khoá phải có trong danh mục");
    }

    [Fact]
    public async Task SystemOperator_HasExactlyThePrivilegedKey()
    {
        var system = await CreateSystemTenantAsync();

        var effective = await EffectiveAsync(system, system.AdminUserId);

        effective.ShouldBe([CorePermissions.TenantManage]);
    }

    [Fact]
    public async Task RoleHolder_NeverHasThePrivilegedKey_EvenWhenARawGrantRowExists()
    {
        var tenant = await _host.CreateTenantAsync("DV-S33");
        var seedRole = await _host.SeedRoleIdAsync(tenant);

        var created = await _host.AsAsync(tenant, sp => sp.GetRequiredService<ISender>().Send(
            new CreateUserCommand("binh.tv", "binh@vd.vn", "Trần Văn Bình", B4DockerHost.Password, [seedRole])));
        created.IsSuccess.ShouldBeTrue(created.Error?.Code);

        var tenantManageId = (await db.QueryAsync(
            "SELECT id FROM core.permission WHERE code = @c AND is_deleted = false",
            r => r.GetGuid(0), new NpgsqlParameter("c", CorePermissions.TenantManage))).ShouldHaveSingleItem();
        await db.QueryAsync(
            """
            INSERT INTO core.role_permission (id, tenant_id, role_id, permission_id, is_deleted, created_at, created_by, updated_at, updated_by)
            VALUES (gen_random_uuid(), @t, @r, @p, false, now(), 'test', now(), 'test')
            RETURNING id
            """,
            r => r.GetGuid(0),
            new NpgsqlParameter("t", tenant.Id), new NpgsqlParameter("r", seedRole), new NpgsqlParameter("p", tenantManageId));

        var effective = await EffectiveAsync(tenant, created.Value.Id);
        var byRole = await _host.AsAsync(tenant, sp => sp.GetRequiredService<IPermissionChecker>()
            .GetPermissionsForRolesAsync([seedRole], CancellationToken.None));

        effective.ShouldNotContain(CorePermissions.TenantManage, "nhánh vai trò bỏ qua khoá đặc quyền dù có dòng cấp");
        effective.ShouldContain(CorePermissions.UserRead, "đối chứng: khoá thường của vai trò vẫn có hiệu lực");
        byRole[seedRole].ShouldNotContain(CorePermissions.TenantManage);
    }

    private Task<IReadOnlySet<string>> EffectiveAsync(TestTenant tenant, Guid userId)
        => _host.AsAsync(tenant, sp => sp.GetRequiredService<IPermissionChecker>()
            .GetEffectivePermissionsAsync(userId, CancellationToken.None));

    private async Task<TestTenant> CreateSystemTenantAsync()
    {
        using var scope = _host.Services.CreateScope();
        var result = await ProvisioningInTransaction.RunAsync(
            scope.ServiceProvider,
            (s, ct) => s.CreateTenantAsync(
                new CreateTenantInput(
                    Code: "SYSTEM", Name: "Hệ thống", IsSystem: true, AdminUserName: "superadmin", AdminPassword: Password,
                    AdminHasPermissionBypass: false, AdminIsSystemOperator: true,
                    AdminEmail: "superadmin@system.example.com", AdminFullName: "Vận hành hệ thống"),
                ct));
        result.IsSuccess.ShouldBeTrue(result.Error?.Code);

        return new TestTenant(result.Value.TenantId, result.Value.AdminUserId, "superadmin");
    }
}
