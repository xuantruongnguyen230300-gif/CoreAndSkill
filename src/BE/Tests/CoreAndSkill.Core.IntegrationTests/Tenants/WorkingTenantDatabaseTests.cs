using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.IntegrationTests.Support;
using CoreAndSkill.Core.Web.Http;
using MediatR;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Core.IntegrationTests.Support.RolePermissionsHttp;

namespace CoreAndSkill.Core.IntegrationTests.Tenants;

// Chế độ làm việc trong một đơn vị của tài khoản vận hành, qua HTTP tới PostgreSQL thật — ADR-0159 quyết định 19, 20;
// docs/contracts/tenants.md §7, auth.md §5; luật M2, M9, M14, M18. Danh tính đặt bằng header thử (X-Test-*), nên phép cấp lại cookie của
// `enter`/`leave` chỉ kiểm được ở phần đầu ra (Set-Cookie); các request sau đó mang header X-Test-WorkingTenant thay cho cookie.
//
// Thứ test KHÔNG chứng minh: cookie phát ra từ `enter` đọc lại được ở request kế (cần phiên cookie thật — đăng nhập đòi mật khẩu thật); phần
// dựng và gỡ claim có test không database ở WorkingTenantSessionTests.
// Cần Docker daemon (PostgresFixture).
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class WorkingTenantDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string Password = "Passw0rd-Test1";
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private readonly B4DockerHost _host = new(db.ConnectionString, configure: ConfigureTestAuthentication);

    private TestTenant _system = null!;
    private TestTenant _a = null!;
    private TestTenant _b = null!;

    public async Task InitializeAsync()
    {
        await db.ResetAsync();
        _system = await CreateSystemTenantAsync();
        _a = await _host.CreateTenantAsync("DV-A");
        _b = await _host.CreateTenantAsync("DV-B");
    }

    public async Task DisposeAsync() => await _host.DisposeAsync();

    // ===== enter, leave =====

    [Fact]
    public async Task Enter_AnActiveBusinessTenant_Returns200_ReissuesTheCookie_AndWritesTwoAuditRows()
    {
        using var client = OperatorClient();

        var response = await client.PostAsync($"/api/v1/core/system/tenants/{_a.Id}/enter", null);

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        response.Headers.TryGetValues("Set-Cookie", out var cookies).ShouldBeTrue("enter cấp lại cookie phiên");
        cookies!.ShouldNotBeEmpty();

        var rows = await AuditRowsAsync("core.tenant.enter");
        rows.Count.ShouldBe(2, "hai dòng theo tenants.md §5");
        rows.ShouldContain(r => r.TenantId == _system.Id && r.ActorTenantId == null && r.ActorUserId == _system.AdminUserId);
        rows.ShouldContain(r => r.TenantId == _a.Id && r.ActorTenantId == _system.Id && r.ActorUserId == _system.AdminUserId);
    }

    [Fact]
    public async Task Enter_TheSystemTenant_Or_AnUnknownTenant_Returns404_NotFound_AndWritesNothing()
    {
        using var client = OperatorClient();

        foreach (var id in new[] { _system.Id, Guid.NewGuid() })
        {
            var response = await client.PostAsync($"/api/v1/core/system/tenants/{id}/enter", null);

            response.StatusCode.ShouldBe(HttpStatusCode.NotFound, await response.Content.ReadAsStringAsync());
            (await ReadEnvelope(response)).Error!.Code.ShouldBe("CORE.TENANT.NOT_FOUND");
            response.Headers.Contains("Set-Cookie").ShouldBeFalse("lỗi thì không cấp lại cookie");
        }

        (await AuditRowsAsync("core.tenant.enter")).ShouldBeEmpty();
    }

    [Fact]
    public async Task Enter_AnInactiveTenant_Returns422_Inactive_AndWritesNothing()
    {
        await db.QueryAsync("UPDATE core.tenant SET is_active = false WHERE id = @t RETURNING id", r => r.GetGuid(0), new NpgsqlParameter("t", _a.Id));
        using var client = OperatorClient();

        var response = await client.PostAsync($"/api/v1/core/system/tenants/{_a.Id}/enter", null);

        response.StatusCode.ShouldBe(HttpStatusCode.UnprocessableEntity, await response.Content.ReadAsStringAsync());
        (await ReadEnvelope(response)).Error!.Code.ShouldBe("CORE.TENANT.INACTIVE");
        (await AuditRowsAsync("core.tenant.enter")).ShouldBeEmpty();
    }

    // Quản trị đơn vị (bypass) KHÔNG có chế độ này (tenants.md §7): mức [RequireSystemOperator], không phải khoá.
    [Fact]
    public async Task Enter_ByATenantAdminWithBypass_Returns403()
    {
        using var client = ClientFor(_a.AdminUserId, _a.AdminUserName, _a.Id);

        var response = await client.PostAsync($"/api/v1/core/system/tenants/{_b.Id}/enter", null);

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
        (await AuditRowsAsync("core.tenant.enter")).ShouldBeEmpty();
    }

    [Fact]
    public async Task Leave_WhileWorking_Returns200_ClearsTheCookie_AndWritesTwoRows_NamingTheTenantLeft()
    {
        using var client = OperatorClient(working: _a.Id);

        var response = await client.PostAsync("/api/v1/core/system/tenants/leave", null);

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        response.Headers.TryGetValues("Set-Cookie", out _).ShouldBeTrue();

        var rows = await AuditRowsAsync("core.tenant.leave");
        rows.Count.ShouldBe(2);
        rows.Select(r => r.TenantId).ShouldBe([_system.Id, _a.Id], ignoreOrder: true);
        rows.Single(r => r.TenantId == _a.Id).ActorTenantId.ShouldBe(_system.Id);
    }

    // Không ở chế độ làm việc thì không có gì để rời: 200, không nhật ký.
    [Fact]
    public async Task Leave_WhenNotWorking_Returns200_AndWritesNothing()
    {
        using var client = OperatorClient();

        var response = await client.PostAsync("/api/v1/core/system/tenants/leave", null);

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        (await AuditRowsAsync("core.tenant.leave")).ShouldBeEmpty();
    }

    // ===== Luật M9 — tài khoản vận hành đọc dữ liệu đơn vị nghiệp vụ CHỈ trong chế độ làm việc =====

    [Fact]
    public async Task SystemOperator_ReadsTenantDataOnlyInWorkingMode_AndOnlyOfTheTenantItWorksIn()
    {
        var userA = await CreateUserAsync(_a, "nguoi.a");
        var userB = await CreateUserAsync(_b, "nguoi.b");

        // Ngoài chế độ làm việc: tập quyền chỉ có khoá đặc quyền ⇒ 403 ở màn người dùng.
        using (var outside = OperatorClient())
            (await outside.GetAsync("/api/v1/core/users")).StatusCode.ShouldBe(HttpStatusCode.Forbidden);

        // Trong đơn vị A: thấy người dùng của A, không thấy của B.
        using (var inA = OperatorClient(working: _a.Id))
        {
            var ids = await UserIdsAsync(inA);
            ids.ShouldContain(userA);
            ids.ShouldNotContain(userB);
        }

        using (var inB = OperatorClient(working: _b.Id))
        {
            var ids = await UserIdsAsync(inB);
            ids.ShouldContain(userB);
            ids.ShouldNotContain(userA);
        }
    }

    // Luật M18: claim lọt sang phiên KHÔNG mang cờ vận hành không đổi đơn vị lọc.
    [Fact]
    public async Task OrdinarySession_CarryingTheWorkingClaim_StillSeesOnlyItsOwnTenant()
    {
        var userA = await CreateUserAsync(_a, "nguoi.a");
        var userB = await CreateUserAsync(_b, "nguoi.b");

        using var client = ClientFor(_a.AdminUserId, _a.AdminUserName, _a.Id, working: _b.Id);

        var ids = await UserIdsAsync(client);
        ids.ShouldContain(userA);
        ids.ShouldNotContain(userB);
    }

    // ===== /auth/me =====

    [Fact]
    public async Task Me_InWorkingMode_ReportsTheWorkingTenant_WorkingTenantTrue_AndTheWholeCatalog()
    {
        using var client = OperatorClient(working: _a.Id);

        var response = await client.GetAsync("/api/v1/core/auth/me");

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        var data = (await ReadEnvelope(response)).Data;
        data.GetProperty("workingTenant").GetBoolean().ShouldBeTrue();
        data.GetProperty("tenantCode").GetString().ShouldBe("DV-A");
        data.GetProperty("userName").GetString().ShouldBe(_system.AdminUserName);
        data.GetProperty("isSystemOperator").GetBoolean().ShouldBeTrue();
        var permissions = data.GetProperty("permissions").EnumerateArray().Select(e => e.GetString()).ToList();
        permissions.ShouldContain(CorePermissions.UserRead);
        permissions.ShouldContain(CorePermissions.TenantManage, "toàn danh mục — để vẫn thấy mục Đơn vị");
    }

    [Fact]
    public async Task Me_OutsideWorkingMode_ReportsTheHomeTenant_WorkingTenantFalse_AndOnlyThePrivilegedKey()
    {
        using var client = OperatorClient();

        var data = (await ReadEnvelope(await client.GetAsync("/api/v1/core/auth/me"))).Data;

        data.GetProperty("workingTenant").GetBoolean().ShouldBeFalse();
        data.GetProperty("tenantCode").GetString().ShouldBe("SYSTEM");
        data.GetProperty("permissions").EnumerateArray().Select(e => e.GetString()).ShouldBe([CorePermissions.TenantManage]);
    }

    [Fact]
    public async Task Me_OfAnOrdinaryAccount_HasWorkingTenantFalse()
    {
        using var client = ClientFor(_a.AdminUserId, _a.AdminUserName, _a.Id);

        var data = (await ReadEnvelope(await client.GetAsync("/api/v1/core/auth/me"))).Data;

        data.GetProperty("workingTenant").GetBoolean().ShouldBeFalse();
        data.GetProperty("tenantCode").GetString().ShouldBe("DV-A");
    }

    // ===== Nhật ký (luật M14) =====

    [Fact]
    public async Task AWriteInWorkingMode_LandsInTheWorkingTenant_WithTheOperatorsHomeTenantAsActorTenant()
    {
        using var client = OperatorClient(working: _a.Id);

        var response = await client.PostAsJsonAsync("/api/v1/core/roles", new { name = "Vai trò do vận hành tạo" });

        response.StatusCode.ShouldBe(HttpStatusCode.Created, await response.Content.ReadAsStringAsync());
        var roleId = (await ReadEnvelope(response)).Data.GetProperty("id").GetGuid();

        var rows = await db.QueryAsync(
            "SELECT tenant_id, actor_tenant_id, actor_user_id FROM core.audit_log WHERE action_code = 'core.role.create' AND target_id = @id",
            r => (TenantId: r.GetGuid(0), ActorTenantId: r.IsDBNull(1) ? (Guid?)null : r.GetGuid(1), ActorUserId: r.IsDBNull(2) ? (Guid?)null : r.GetGuid(2)),
            new NpgsqlParameter("id", roleId.ToString()));

        var row = rows.ShouldHaveSingleItem();
        row.TenantId.ShouldBe(_a.Id);
        row.ActorTenantId.ShouldBe(_system.Id);
        row.ActorUserId.ShouldBe(_system.AdminUserId);
    }

    // ===== Luật S34 trong chế độ làm việc =====

    [Fact]
    public async Task CreatingAUserWithoutRoles_InWorkingMode_Returns400_OnRoleIds()
    {
        using var client = OperatorClient(working: _a.Id);

        var response = await client.PostAsJsonAsync("/api/v1/core/users", new
        {
            userName = "khong.vai.tro",
            email = "khong.vai.tro@vd.vn",
            fullName = "Không vai trò",
            tempPassword = B4DockerHost.Password,
            roleIds = Array.Empty<Guid>(),
        });
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await response.Content.ReadAsStringAsync());
        error.FieldErrors!["RoleIds"].Single().Code.ShouldBe("CORE.VALIDATION.REQUIRED");
    }

    // ===== Vị trí mạnh nhất — các vế "đích mang cờ" của luật 4–6 =====

    [Fact]
    public async Task WorkingOperator_CanLockTheTenantAdmin_ButTheTenantAdminCannotLockAnotherAdmin()
    {
        // Quản trị thứ hai của đơn vị A, cũng mang cờ bypass — tạo bằng đường khu Đơn vị.
        using var operatorClient = OperatorClient();
        var second = await operatorClient.PostAsJsonAsync($"/api/v1/core/system/tenants/{_a.Id}/admins", new
        {
            userName = "admin.hai",
            email = "admin.hai@dv-a.example.com",
            fullName = "Quản trị hai",
            tempPassword = Password,
        });
        second.StatusCode.ShouldBe(HttpStatusCode.OK, await second.Content.ReadAsStringAsync());
        var secondId = (await db.QueryAsync(
            "SELECT id FROM core.app_user WHERE tenant_id = @t AND normalized_user_name = 'ADMIN.HAI' AND has_permission_bypass",
            r => r.GetGuid(0), new NpgsqlParameter("t", _a.Id))).ShouldHaveSingleItem();

        // Đối chứng: quản trị của đơn vị A khoá quản trị kia ⇒ 403 (đích mang cờ, người gọi cũng mang cờ).
        using var adminClient = ClientFor(_a.AdminUserId, _a.AdminUserName, _a.Id);
        var denied = await adminClient.PostAsJsonAsync($"/api/v1/core/users/{secondId}/lock", new { version = await VersionAsync(adminClient, secondId) });
        denied.StatusCode.ShouldBe(HttpStatusCode.Forbidden, await denied.Content.ReadAsStringAsync());
        (await ReadEnvelope(denied)).Error!.Code.ShouldBe("CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN");

        // Tài khoản vận hành đang làm việc trong A khoá được nó.
        using var working = OperatorClient(working: _a.Id);
        var allowed = await working.PostAsJsonAsync($"/api/v1/core/users/{secondId}/lock", new { version = await VersionAsync(working, secondId) });
        allowed.StatusCode.ShouldBe(HttpStatusCode.OK, await allowed.Content.ReadAsStringAsync());
    }

    // Cùng ngoại lệ ở các thao tác còn lại của luật 5, 6 và ở buộc đăng xuất (users.md §2 luật 4–6, §14; ADR-0159 quyết định 19). Mỗi thao tác
    // hai ca: tài khoản vận hành đang làm việc trong A → được (và có hiệu lực thật ở dòng dữ liệu); quản trị của A, cũng mang cờ → 403 đúng mã,
    // không đổi gì. Đích luôn là quản trị thứ hai của A (mang `has_permission_bypass`, không giữ vai trò nào).
    private const string NewPassword = "Passw0rd-Moi2";

    [Fact]
    public async Task WorkingOperator_CanResetThePasswordOfAFlaggedTenantAdmin()
    {
        var secondId = await CreateSecondAdminAsync();
        var stampBefore = await StampOfAsync(secondId);
        using var working = OperatorClient(working: _a.Id);

        var response = await working.PostAsJsonAsync(
            $"/api/v1/core/users/{secondId}/reset-password", new { tempPassword = NewPassword, version = await VersionAsync(working, secondId) });

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        (await StampOfAsync(secondId)).ShouldNotBe(stampBefore, "đặt lại mật khẩu xoay security stamp — mọi phiên của đích bị chấm dứt");
    }

    [Fact]
    public async Task FlaggedTenantAdmin_ResettingThePasswordOfAnotherFlaggedAdmin_Is403_ResetPasswordTargetForbidden_AndChangesNothing()
    {
        var secondId = await CreateSecondAdminAsync();
        var stampBefore = await StampOfAsync(secondId);
        using var adminClient = ClientFor(_a.AdminUserId, _a.AdminUserName, _a.Id);

        var response = await adminClient.PostAsJsonAsync(
            $"/api/v1/core/users/{secondId}/reset-password", new { tempPassword = NewPassword, version = await VersionAsync(adminClient, secondId) });

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden, await response.Content.ReadAsStringAsync());
        (await ReadEnvelope(response)).Error!.Code.ShouldBe("CORE.USER.RESET_PASSWORD_TARGET_FORBIDDEN");
        (await StampOfAsync(secondId)).ShouldBe(stampBefore);
    }

    [Fact]
    public async Task WorkingOperator_CanDeleteAFlaggedTenantAdmin()
    {
        var secondId = await CreateSecondAdminAsync();
        using var working = OperatorClient(working: _a.Id);

        var response = await working.DeleteAsync($"/api/v1/core/users/{secondId}");

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        (await IsDeletedAsync(secondId)).ShouldBeTrue("xoá mềm — dòng còn, cờ is_deleted bật");
    }

    [Fact]
    public async Task FlaggedTenantAdmin_DeletingAnotherFlaggedAdmin_Is403_DeleteTargetForbidden_AndDeletesNothing()
    {
        var secondId = await CreateSecondAdminAsync();
        using var adminClient = ClientFor(_a.AdminUserId, _a.AdminUserName, _a.Id);

        var response = await adminClient.DeleteAsync($"/api/v1/core/users/{secondId}");

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden, await response.Content.ReadAsStringAsync());
        (await ReadEnvelope(response)).Error!.Code.ShouldBe("CORE.USER.DELETE_TARGET_FORBIDDEN");
        (await IsDeletedAsync(secondId)).ShouldBeFalse();
    }

    [Fact]
    public async Task WorkingOperator_CanRevokeTheSessionsOfAFlaggedTenantAdmin()
    {
        var secondId = await CreateSecondAdminAsync();
        var stampBefore = await StampOfAsync(secondId);
        using var working = OperatorClient(working: _a.Id);

        var response = await working.PostAsync($"/api/v1/core/users/{secondId}/revoke-sessions", null);

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        (await StampOfAsync(secondId)).ShouldNotBe(stampBefore);
    }

    [Fact]
    public async Task FlaggedTenantAdmin_RevokingTheSessionsOfAnotherFlaggedAdmin_Is403_SystemRoleLockForbidden_AndRotatesNothing()
    {
        var secondId = await CreateSecondAdminAsync();
        var stampBefore = await StampOfAsync(secondId);
        using var adminClient = ClientFor(_a.AdminUserId, _a.AdminUserName, _a.Id);

        var response = await adminClient.PostAsync($"/api/v1/core/users/{secondId}/revoke-sessions", null);

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden, await response.Content.ReadAsStringAsync());
        (await ReadEnvelope(response)).Error!.Code.ShouldBe("CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN");
        (await StampOfAsync(secondId)).ShouldBe(stampBefore);
    }

    // ===== Luật M9, vế vai trò — tài khoản vận hành không giữ vai trò nghiệp vụ nào =====
    //
    // Hợp đồng KHÔNG khai mã lỗi cho việc "gán vai trò cho tài khoản mang is_system_operator": users.md §5–§7 không có mã đó, và hôm nay không có
    // đường ghi nào chạm tài khoản vận hành (tra đích luôn lọc theo đơn vị đang làm việc/đơn vị gốc, nơi tài khoản vận hành không nằm — luật
    // M7, "trả không tìm thấy"). Các test dưới đây ghim đúng những gì hợp đồng đã quyết — trạng thái dữ liệu và việc không với tới được — chứ
    // KHÔNG ghim một mã lỗi chưa ai chốt.

    [Fact]
    public async Task SystemOperator_CannotHoldBusinessRole_AProvisionedOperatorHoldsNoRole_EvenThoughItsOwnTenantHasOne()
    {
        // Chống test rỗng: đơn vị hệ thống CÓ vai trò seed, nên "không có dòng app_user_role" là do không ai gán, không phải do không có gì để gán.
        (await db.CountAsync("SELECT count(*) FROM core.app_role WHERE tenant_id = @t", new NpgsqlParameter("t", _system.Id)))
            .ShouldBeGreaterThan(0);

        (await db.CountAsync("SELECT count(*) FROM core.app_user_role WHERE user_id = @u", new NpgsqlParameter("u", _system.AdminUserId)))
            .ShouldBe(0);
    }

    [Fact]
    public async Task SystemOperator_CannotHoldBusinessRole_UpdatingTheOperatorFromAWorkedTenant_IsNotFound_AndGrantsNothing()
    {
        var businessRole = await _host.SeedRoleIdAsync(_a);
        using var working = OperatorClient(working: _a.Id);

        var response = await working.PutAsJsonAsync(
            $"/api/v1/core/users/{_system.AdminUserId}",
            new { email = "van.hanh@system.example.com", fullName = "Vận hành hệ thống", roleIds = new[] { businessRole }, version = "bat-ky" });

        response.StatusCode.ShouldBe(HttpStatusCode.NotFound, await response.Content.ReadAsStringAsync());
        (await ReadEnvelope(response)).Error!.Code.ShouldBe("CORE.USER.NOT_FOUND");
        (await db.CountAsync("SELECT count(*) FROM core.app_user_role WHERE user_id = @u", new NpgsqlParameter("u", _system.AdminUserId)))
            .ShouldBe(0);
    }

    // Ngoài chế độ làm việc, tập quyền của tài khoản vận hành chỉ có khoá đặc quyền: mọi đường ghi người dùng đều 403 AUTH.FORBIDDEN, nên
    // không có đường nào gán vai trò từ đó.
    [Fact]
    public async Task SystemOperator_CannotHoldBusinessRole_OutsideWorkingMode_EveryUserWriteIs403Forbidden()
    {
        var businessRole = await _host.SeedRoleIdAsync(_a);
        using var outside = OperatorClient();
        var self = _system.AdminUserId;

        var responses = new Dictionary<string, HttpResponseMessage>
        {
            ["POST /users"] = await outside.PostAsJsonAsync("/api/v1/core/users", new
            {
                userName = "khong.duoc", email = "khong.duoc@vd.vn", fullName = "Không được", tempPassword = B4DockerHost.Password, roleIds = new[] { businessRole },
            }),
            ["PUT /users/{id}"] = await outside.PutAsJsonAsync(
                $"/api/v1/core/users/{self}",
                new { email = "van.hanh@system.example.com", fullName = "Vận hành hệ thống", roleIds = new[] { businessRole }, version = "bat-ky" }),
        };

        foreach (var (name, response) in responses)
        {
            using (response)
            {
                response.StatusCode.ShouldBe(HttpStatusCode.Forbidden, name);
                (await ReadEnvelope(response)).Error!.Code.ShouldBe("CORE.AUTH.FORBIDDEN", name);
            }
        }

        (await db.CountAsync("SELECT count(*) FROM core.app_user_role WHERE user_id = @u", new NpgsqlParameter("u", self))).ShouldBe(0);
    }

    // ---- Hạ tầng của test --------------------------------------------------------------------

    // Quản trị thứ hai của đơn vị A, cũng mang cờ bypass, không giữ vai trò nào — tạo bằng đường khu Đơn vị như ca khoá ở trên.
    private async Task<Guid> CreateSecondAdminAsync()
    {
        using var operatorClient = OperatorClient();
        var created = await operatorClient.PostAsJsonAsync($"/api/v1/core/system/tenants/{_a.Id}/admins", new
        {
            userName = "admin.hai",
            email = "admin.hai@dv-a.example.com",
            fullName = "Quản trị hai",
            tempPassword = Password,
        });
        created.StatusCode.ShouldBe(HttpStatusCode.OK, await created.Content.ReadAsStringAsync());

        return (await db.QueryAsync(
            "SELECT id FROM core.app_user WHERE tenant_id = @t AND normalized_user_name = 'ADMIN.HAI' AND has_permission_bypass",
            r => r.GetGuid(0), new NpgsqlParameter("t", _a.Id))).ShouldHaveSingleItem();
    }

    private async Task<string> StampOfAsync(Guid userId)
        => (await db.QueryAsync("SELECT security_stamp FROM core.app_user WHERE id = @id", r => r.GetString(0), new NpgsqlParameter("id", userId)))
            .ShouldHaveSingleItem();

    private async Task<bool> IsDeletedAsync(Guid userId)
        => (await db.QueryAsync("SELECT is_deleted FROM core.app_user WHERE id = @id", r => r.GetBoolean(0), new NpgsqlParameter("id", userId)))
            .ShouldHaveSingleItem();


    private HttpClient OperatorClient(Guid? working = null) => ClientFor(_system.AdminUserId, _system.AdminUserName, _system.Id, isOperator: true, working);

    private HttpClient ClientFor(Guid userId, string userName, Guid tenantId, bool isOperator = false, Guid? working = null)
    {
        var client = _host.Factory.CreateHttpsClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });
        client.DefaultRequestHeaders.Add("X-Test-User", userId.ToString());
        client.DefaultRequestHeaders.Add("X-Test-UserName", userName);
        client.DefaultRequestHeaders.Add("X-Test-Tenant", tenantId.ToString());
        if (isOperator)
            client.DefaultRequestHeaders.Add("X-Test-Operator", bool.TrueString);
        if (working is { } w)
            client.DefaultRequestHeaders.Add("X-Test-WorkingTenant", w.ToString());

        var token = client.GetFromJsonAsync<JsonElement>("/api/v1/core/antiforgery/token", Json).GetAwaiter().GetResult()
            .GetProperty("data").GetProperty("token").GetString()!;
        client.DefaultRequestHeaders.Add("X-XSRF-TOKEN", token);
        return client;
    }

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

    private async Task<Guid> CreateUserAsync(TestTenant tenant, string userName)
    {
        var seedRole = await _host.SeedRoleIdAsync(tenant);
        var created = await _host.AsAsync(tenant, sp => sp.GetRequiredService<ISender>().Send(
            new CreateUserCommand(userName, $"{userName}@vd.vn", $"Họ {userName}", B4DockerHost.Password, [seedRole])));
        created.IsSuccess.ShouldBeTrue(created.Error?.Code);
        return created.Value.Id;
    }

    private static async Task<IReadOnlyList<Guid>> UserIdsAsync(HttpClient client)
    {
        var response = await client.GetAsync("/api/v1/core/users?pageSize=100");
        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        return (await ReadEnvelope(response)).Data.GetProperty("items").EnumerateArray().Select(i => i.GetProperty("id").GetGuid()).ToList();
    }

    private static async Task<string> VersionAsync(HttpClient client, Guid userId)
    {
        var response = await client.GetAsync($"/api/v1/core/users/{userId}");
        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        return (await ReadEnvelope(response)).Data.GetProperty("version").GetString()!;
    }

    private sealed record AuditRow(Guid TenantId, Guid? ActorTenantId, Guid? ActorUserId);

    private Task<IReadOnlyList<AuditRow>> AuditRowsAsync(string actionCode)
        => db.QueryAsync(
            "SELECT tenant_id, actor_tenant_id, actor_user_id FROM core.audit_log WHERE action_code = @a",
            r => new AuditRow(r.GetGuid(0), r.IsDBNull(1) ? null : r.GetGuid(1), r.IsDBNull(2) ? null : r.GetGuid(2)),
            new NpgsqlParameter("a", actionCode));
}
