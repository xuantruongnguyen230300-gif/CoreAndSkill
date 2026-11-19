using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Infrastructure.Persistence.Interceptors;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Tenants;

// `core seed-tenant-defaults` trên PostgreSQL THẬT — ADR-0157 quyết định 11–16, luật E22 (docs/RULES-BE.md §4). Hình ảnh "lắp
// module vào bản cài đã có đơn vị": hai host trên CÙNG database — host CŨ (chỉ nguồn seed `OldSeed`) tạo đơn vị; host MỚI (thêm
// nguồn `ModuleSeed`, thế chỗ module thật) chạy phần seed còn thiếu. Core chưa có module nào, nên lệnh chỉ thử được bằng nguồn
// seed giả cho tới module thật đầu tiên (ADR-0157 mục Tiêu cực).
//
// Gọi service trong transaction của người gọi, đúng cách CoreCommandRunner làm — runner không dùng ở đây vì nó ghi Console, mà
// Console là trạng thái toàn cục khoá trong collection riêng (SeedTenantDefaultsCommandTests chứng minh phần vòng của runner).
// Cần Docker daemon — Testcontainers (PostgresFixture); máy không có Docker loại nhóm này bằng `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class SeedTenantDefaultsDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string Password = "Passw0rd-Test1";

    private readonly CoreWebApplicationFactory _oldHost = new(
        new Dictionary<string, string?> { ["ConnectionStrings:Core"] = db.ConnectionString },
        services => services.AddSingleton<ITenantSeedSource, OldSeed>());

    private readonly CoreWebApplicationFactory _newHost = new(
        new Dictionary<string, string?> { ["ConnectionStrings:Core"] = db.ConnectionString },
        services =>
        {
            services.AddSingleton<ITenantSeedSource, OldSeed>();
            services.AddSingleton<ITenantSeedSource, ModuleSeed>();
        });

    public Task InitializeAsync() => db.ResetAsync();

    public async Task DisposeAsync()
    {
        await _oldHost.DisposeAsync();
        await _newHost.DisposeAsync();
    }

    // ---- Phần còn thiếu tới đủ loại đơn vị ---------------------------------------------------------------------

    [Fact]
    public async Task SeedTenantDefaults_AddsTheModulesRoleMappingsAndMenu_ToBusinessSystemAndInactiveTenants_AndWritesOneAuditRowEach()
    {
        var system = (await CreateTenantAsync(SystemInput())).Value;
        var active = (await CreateTenantAsync(BusinessInput("DV-HOAT-DONG"))).Value;
        var inactive = (await CreateTenantAsync(BusinessInput("DV-NGUNG"))).Value;
        (await RunAsync(_oldHost, (s, ct) => s.SetTenantActiveAsync(inactive.TenantId, false, ct))).IsSuccess.ShouldBeTrue();

        var prepared = (await PrepareAsync()).Value;
        prepared.Select(t => t.Code).ShouldBe(["DV-HOAT-DONG", "DV-NGUNG", "SYSTEM"], "mọi đơn vị, theo thứ tự mã");

        var results = new List<TenantSeedDefaultsResult>();
        foreach (var target in prepared)
        {
            var result = await SeedAsync(target.TenantId);
            result.IsSuccess.ShouldBeTrue(result.Error?.Code);
            results.Add(result.Value);
        }

        // ModuleSeed: một vai trò, hai ánh xạ quyền, bốn mục menu (cha, con của cha, một mục gốc có quyền, một con của mục gốc
        // ĐÃ CÓ từ OldSeed).
        foreach (var result in results)
        {
            result.Roles.ShouldBe(1, result.TenantCode);
            result.RolePermissions.ShouldBe(2, result.TenantCode);
            result.MenuItems.ShouldBe(4, result.TenantCode);

            var module = result.Sources.Single(s => s.SourceName == nameof(ModuleSeed));
            (module.Roles, module.RolePermissions, module.MenuItems).ShouldBe((1, 2, 4));
            result.Sources.Where(s => s.SourceName != nameof(ModuleSeed)).ShouldAllBe(s => s.Roles + s.RolePermissions + s.MenuItems == 0);
        }

        foreach (var tenantId in new[] { system.TenantId, active.TenantId, inactive.TenantId })
        {
            (await db.CountAsync(
                "SELECT count(*) FROM core.app_role WHERE tenant_id = @t AND name = @n",
                new NpgsqlParameter("t", tenantId), new NpgsqlParameter("n", ModuleSeed.RoleName))).ShouldBe(1);

            (await db.CountAsync(
                """
                SELECT count(*) FROM core.role_permission rp JOIN core.app_role r ON r.id = rp.role_id
                WHERE rp.tenant_id = @t AND r.name = @n AND rp.is_deleted = false
                """,
                new NpgsqlParameter("t", tenantId), new NpgsqlParameter("n", ModuleSeed.RoleName))).ShouldBe(2);

            (await db.CountAsync(
                "SELECT count(*) FROM core.menu_item WHERE tenant_id = @t AND code = ANY(@codes) AND is_deleted = false",
                new NpgsqlParameter("t", tenantId), new NpgsqlParameter("codes", ModuleSeed.MenuCodes))).ShouldBe(4);
        }

        // Một dòng nhật ký cho mỗi đơn vị có dòng thêm, mã core.tenant.seed_defaults, ba con số ở after_value.
        var audit = await ReadSeedAuditAsync();
        audit.Select(a => a.TenantId).Order().ShouldBe(new[] { system.TenantId, active.TenantId, inactive.TenantId }.Order().ToList());
        audit.ShouldAllBe(a => a.TargetType == "core.tenant" && a.TargetId == a.TenantId.ToString());
        audit.ShouldAllBe(a => a.Roles == 1 && a.RolePermissions == 2 && a.MenuItems == 4);
    }

    [Fact]
    public async Task SeedTenantDefaults_ChildOfARootThatAlreadyExists_FindsItsParentAmongTheTenantsRows()
    {
        var tenant = (await CreateTenantAsync(BusinessInput("DV-CHA-CU"))).Value;
        (await SeedAsync(tenant.TenantId)).IsSuccess.ShouldBeTrue();

        var parents = await db.QueryAsync(
            """
            SELECT child.parent_id, root.id
            FROM core.menu_item child JOIN core.menu_item root ON root.code = @root AND root.tenant_id = child.tenant_id
            WHERE child.tenant_id = @t AND child.code = @child
            """,
            r => (ParentId: r.GetGuid(0), RootId: r.GetGuid(1)),
            new NpgsqlParameter("t", tenant.TenantId),
            new NpgsqlParameter("root", OldSeed.RootMenuCode),
            new NpgsqlParameter("child", ModuleSeed.ChildOfExistingRootCode));

        var row = parents.ShouldHaveSingleItem();
        row.ParentId.ShouldBe(row.RootId);
    }

    // ---- E22: chạy lại thì không đổi dòng nào ------------------------------------------------------------------

    [Fact]
    public async Task SeedTenantDefaults_SecondRun_ChangesNoRow()
    {
        await CreateTenantAsync(SystemInput());
        await CreateTenantAsync(BusinessInput("DV-MOT"));
        await CreateTenantAsync(BusinessInput("DV-HAI"));
        await SeedAllAsync();
        var before = await CountAllAsync();

        // Chống test rỗng: lần đầu đã thêm thật.
        before.Roles.ShouldBe(3);
        before.SeedAuditRows.ShouldBe(3);

        var second = await SeedAllAsync();

        second.ShouldAllBe(r => r.Roles + r.RolePermissions + r.MenuItems == 0);
        (await CountAllAsync()).ShouldBe(before, "kể cả dòng nhật ký — đơn vị không có dòng thêm thì không ghi nhật ký");
    }

    // ---- E22: vai trò đã có giữ nguyên ánh xạ ------------------------------------------------------------------

    [Fact]
    public async Task SeedTenantDefaults_ExistingRole_KeepsItsMappings_NothingIsGrantedBack()
    {
        var tenant = (await CreateTenantAsync(BusinessInput("DV-BO-QUYEN"))).Value;
        (await SeedAsync(tenant.TenantId)).IsSuccess.ShouldBeTrue();

        // Quản trị đơn vị bỏ một quyền khỏi vai trò của module.
        await ExecuteAsync(
            """
            DELETE FROM core.role_permission
            WHERE tenant_id = @t AND permission_id = (SELECT id FROM core.permission WHERE code = @p)
              AND role_id = (SELECT id FROM core.app_role WHERE tenant_id = @t AND name = @n)
            """,
            new NpgsqlParameter("t", tenant.TenantId), new NpgsqlParameter("p", ModuleSeed.RevokedPermissionCode),
            new NpgsqlParameter("n", ModuleSeed.RoleName));
        var mappingsBefore = await CountMappingsOfModuleRoleAsync(tenant.TenantId);
        mappingsBefore.ShouldBe(1);

        var again = await SeedAsync(tenant.TenantId);

        again.IsSuccess.ShouldBeTrue();
        again.Value.RolePermissions.ShouldBe(0);
        again.Value.Roles.ShouldBe(0);
        (await CountMappingsOfModuleRoleAsync(tenant.TenantId)).ShouldBe(mappingsBefore, "quyền đã bỏ không quay lại");
    }

    // ---- Mục menu đã xoá mềm không dựng lại --------------------------------------------------------------------

    [Fact]
    public async Task SeedTenantDefaults_SoftDeletedMenuItem_CountsAsExisting_IsNotRecreated()
    {
        var tenant = (await CreateTenantAsync(BusinessInput("DV-XOA-MEM"))).Value;
        (await SeedAsync(tenant.TenantId)).IsSuccess.ShouldBeTrue();

        // Mục gốc của module (không có con) bị xoá mềm.
        await ExecuteAsync(
            "UPDATE core.menu_item SET is_deleted = true WHERE tenant_id = @t AND code = @c",
            new NpgsqlParameter("t", tenant.TenantId), new NpgsqlParameter("c", ModuleSeed.LeafRootCode));
        var rowsBefore = await db.CountAsync("SELECT count(*) FROM core.menu_item WHERE tenant_id = @t", new NpgsqlParameter("t", tenant.TenantId));

        var again = await SeedAsync(tenant.TenantId);

        again.IsSuccess.ShouldBeTrue(again.Error?.Code);
        again.Value.MenuItems.ShouldBe(0);
        (await db.CountAsync("SELECT count(*) FROM core.menu_item WHERE tenant_id = @t", new NpgsqlParameter("t", tenant.TenantId)))
            .ShouldBe(rowsBefore);
        (await db.CountAsync(
            "SELECT count(*) FROM core.menu_item WHERE tenant_id = @t AND code = @c AND is_deleted = false",
            new NpgsqlParameter("t", tenant.TenantId), new NpgsqlParameter("c", ModuleSeed.LeafRootCode))).ShouldBe(0);
    }

    // ---- Mục khu hệ thống: danh sách CHUNG, mọi đơn vị nhận, khoá đặc quyền gác ------------------------------------------

    // ADR-0159 quyết định 8, luật M17: danh sách riêng của đơn vị hệ thống (ADR-0122 điểm 2) đã gỡ — mục `he-thong-don-vi` nằm ở nguồn
    // seed CHUNG của Core, nên đơn vị nghiệp vụ cũng nhận nó; chỉ khoá `core.tenant.manage` (đặc quyền, tài khoản vận hành mới có) gác.
    [Fact]
    public async Task SeedTenantDefaults_TheSystemAreaMenuItem_IsInTheSharedList_EveryTenantReceivesIt_GatedByThePrivilegedKey()
    {
        var system = (await CreateTenantAsync(SystemInput())).Value;
        var business = (await CreateTenantAsync(BusinessInput("DV-NGHIEP-VU"))).Value;
        const string systemMenuCode = "he-thong-don-vi";
        foreach (var tenantId in new[] { system.TenantId, business.TenantId })
            await ExecuteAsync(
                "DELETE FROM core.menu_item WHERE tenant_id = @t AND code = @c",
                new NpgsqlParameter("t", tenantId), new NpgsqlParameter("c", systemMenuCode));

        var results = new[] { (await SeedAsync(system.TenantId)).Value, (await SeedAsync(business.TenantId)).Value };

        foreach (var result in results)
        {
            // Tên kiểu của nguồn seed chung của Core (kiểu nội bộ — không nameof được).
            result.Sources.Single(s => s.SourceName == "CoreTenantSeedSource").MenuItems.ShouldBe(1, result.TenantCode);
            result.Sources.ShouldNotContain(s => s.SourceName.EndsWith("SystemTenantMenuItems", StringComparison.Ordinal));
            (await CountMenuAsync(result.TenantId, systemMenuCode)).ShouldBe(1, result.TenantCode);
            (await db.CountAsync(
                """
                SELECT count(*) FROM core.menu_item m JOIN core.permission p ON p.id = m.required_permission_id
                WHERE m.tenant_id = @t AND m.code = @c AND m.is_deleted = false AND p.code = 'core.tenant.manage'
                """,
                new NpgsqlParameter("t", result.TenantId), new NpgsqlParameter("c", systemMenuCode))).ShouldBe(1, result.TenantCode);
        }
    }

    // ---- E22: một đơn vị hỏng không kéo đơn vị khác -------------------------------------------------------------

    [Fact]
    public async Task SeedTenantDefaults_OneTenantFails_OtherTenantsStayCommitted_AndTheFailedOneIsRolledBackWhole()
    {
        var failing = (await CreateTenantAsync(BusinessInput("DV-A-HONG"))).Value;
        var healthy = (await CreateTenantAsync(BusinessInput("DV-B-LANH"))).Value;

        // Đơn vị này có sẵn mục cha của module, đã xoá mềm: mã cha tính là "đã có" nên không dựng lại, mà cũng không làm cha được —
        // mục con mới không nối được, đơn vị hỏng SAU KHI vai trò của module đã được tạo ở đầu hàm ghi. Rollback phải thu hồi cả vai trò.
        await ExecuteAsync(
            """
            INSERT INTO core.menu_item (id, tenant_id, code, label_key, display_order, is_deleted)
            VALUES (gen_random_uuid(), @t, @c, 'menu.mod-cha-cu', 1, true)
            """,
            new NpgsqlParameter("t", failing.TenantId), new NpgsqlParameter("c", ModuleSeed.ParentCode));
        var failingBefore = await CountTenantRowsAsync(failing.TenantId);

        var outcomes = new Dictionary<string, Result<TenantSeedDefaultsResult>>();
        foreach (var target in (await PrepareAsync()).Value)
            outcomes[target.Code] = await SeedAsync(target.TenantId);

        outcomes["DV-A-HONG"].IsFailure.ShouldBeTrue();
        outcomes["DV-A-HONG"].Error!.Code.ShouldBe(TenantProvisioningErrors.SeedFailed.Code);
        outcomes["DV-B-LANH"].IsSuccess.ShouldBeTrue(outcomes["DV-B-LANH"].Error?.Code);

        (await CountTenantRowsAsync(failing.TenantId)).ShouldBe(failingBefore, "đơn vị hỏng rollback nguyên, không để lại vai trò nửa chừng");
        (await CountModuleRolesAsync(failing.TenantId)).ShouldBe(0);
        (await CountModuleRolesAsync(healthy.TenantId)).ShouldBe(1, "đơn vị lành đã commit");
        (await ReadSeedAuditAsync()).Select(a => a.TenantId).ShouldBe([healthy.TenantId]);
    }

    // ---- Cơ chế của --dry-run -----------------------------------------------------------------------------------

    // --dry-run chạy y hệt rồi rollback: service lưu vai trò ngay giữa hàm (RoleManager tự lưu), nên "không ghi gì" cần cả rollback
    // của transaction chứ không chỉ việc không gọi SaveChanges của người gọi.
    [Fact]
    public async Task SeedTenantDefaults_RunInsideARolledBackTransaction_ReportsTheCountsButLeavesNoRow()
    {
        var tenant = (await CreateTenantAsync(BusinessInput("DV-DRY"))).Value;
        var before = await CountAllAsync();

        using var scope = _newHost.Services.CreateScope();
        var provisioning = scope.ServiceProvider.GetRequiredService<ITenantProvisioningService>();
        var uow = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();
        var result = await uow.ExecuteInTransactionAsync(async ct =>
            new TransactionOutcome<Result<TenantSeedDefaultsResult>>(
                await provisioning.SeedMissingDefaultsAsync(tenant.TenantId, ct), ShouldCommit: false));

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
        result.Value.Roles.ShouldBe(1);
        result.Value.MenuItems.ShouldBe(4);
        (await CountAllAsync()).ShouldBe(before);
    }

    // ---- Hạ tầng của test --------------------------------------------------------------------------------------

    private Task<Result<TenantProvisioningResult>> CreateTenantAsync(CreateTenantInput input)
        => RunAsync(_oldHost, (s, ct) => s.CreateTenantAsync(input, ct));

    private Task<Result<TenantSeedDefaultsResult>> SeedAsync(Guid tenantId)
        => RunAsync(_newHost, (s, ct) => s.SeedMissingDefaultsAsync(tenantId, ct));

    // Như runner: kiểm đầu một lần, rồi mỗi đơn vị một transaction.
    private async Task<IReadOnlyList<TenantSeedDefaultsResult>> SeedAllAsync()
    {
        var results = new List<TenantSeedDefaultsResult>();
        foreach (var target in (await PrepareAsync()).Value)
            results.Add((await SeedAsync(target.TenantId)).Value);

        return results;
    }

    private async Task<Result<IReadOnlyList<TenantSeedTarget>>> PrepareAsync()
    {
        using var scope = _newHost.Services.CreateScope();
        var result = await scope.ServiceProvider.GetRequiredService<ITenantProvisioningService>()
            .PrepareSeedDefaultsAsync(CancellationToken.None);
        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
        return result;
    }

    // Mỗi lời gọi một scope DI mới và một transaction của người gọi — như CoreCommandRunner mở cho service.
    private static async Task<T> RunAsync<T>(
        CoreWebApplicationFactory host, Func<ITenantProvisioningService, CancellationToken, Task<T>> action)
        where T : IResult
    {
        using var scope = host.Services.CreateScope();
        return await ProvisioningInTransaction.RunAsync(scope.ServiceProvider, action);
    }

    private async Task ExecuteAsync(string sql, params NpgsqlParameter[] parameters)
    {
        await using var connection = new NpgsqlConnection(db.ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddRange(parameters);
        await command.ExecuteNonQueryAsync();
    }

    private sealed record SeedAuditRow(Guid TenantId, string TargetType, string TargetId, int Roles, int RolePermissions, int MenuItems);

    private Task<IReadOnlyList<SeedAuditRow>> ReadSeedAuditAsync()
        => db.QueryAsync(
            """
            SELECT tenant_id, target_type, target_id,
                   (after_value->>'roles')::int, (after_value->>'rolePermissions')::int, (after_value->>'menuItems')::int
            FROM core.audit_log WHERE action_code = @a ORDER BY tenant_id
            """,
            r => new SeedAuditRow(r.GetGuid(0), r.GetString(1), r.GetString(2), r.GetInt32(3), r.GetInt32(4), r.GetInt32(5)),
            new NpgsqlParameter("a", AuditActionCodes.TenantSeedDefaults));

    private sealed record TableCounts(
        long Tenants, long Users, long Roles, long RolePermissions, long MenuItems, long AuditRows, long SeedAuditRows);

    private async Task<TableCounts> CountAllAsync()
        => new(
            await db.CountAsync("SELECT count(*) FROM core.tenant"),
            await db.CountAsync("SELECT count(*) FROM core.app_user"),
            await db.CountAsync("SELECT count(*) FROM core.app_role"),
            await db.CountAsync("SELECT count(*) FROM core.role_permission"),
            await db.CountAsync("SELECT count(*) FROM core.menu_item"),
            await db.CountAsync("SELECT count(*) FROM core.audit_log"),
            await db.CountAsync(
                "SELECT count(*) FROM core.audit_log WHERE action_code = @a", new NpgsqlParameter("a", AuditActionCodes.TenantSeedDefaults)));

    // Mọi dòng của đơn vị ở ba bảng mà seed ghi — kèm cả dòng đã xoá mềm.
    private async Task<long> CountTenantRowsAsync(Guid tenantId)
    {
        var t = new NpgsqlParameter("t", tenantId);
        return await db.CountAsync("SELECT count(*) FROM core.app_role WHERE tenant_id = @t", t)
            + await db.CountAsync("SELECT count(*) FROM core.role_permission WHERE tenant_id = @t", new NpgsqlParameter("t", tenantId))
            + await db.CountAsync("SELECT count(*) FROM core.menu_item WHERE tenant_id = @t", new NpgsqlParameter("t", tenantId));
    }

    private Task<long> CountModuleRolesAsync(Guid tenantId)
        => db.CountAsync(
            "SELECT count(*) FROM core.app_role WHERE tenant_id = @t AND name = @n",
            new NpgsqlParameter("t", tenantId), new NpgsqlParameter("n", ModuleSeed.RoleName));

    private Task<long> CountMappingsOfModuleRoleAsync(Guid tenantId)
        => db.CountAsync(
            """
            SELECT count(*) FROM core.role_permission rp JOIN core.app_role r ON r.id = rp.role_id
            WHERE rp.tenant_id = @t AND r.name = @n AND rp.is_deleted = false
            """,
            new NpgsqlParameter("t", tenantId), new NpgsqlParameter("n", ModuleSeed.RoleName));

    private Task<long> CountMenuAsync(Guid tenantId, string code)
        => db.CountAsync(
            "SELECT count(*) FROM core.menu_item WHERE tenant_id = @t AND code = @c AND is_deleted = false",
            new NpgsqlParameter("t", tenantId), new NpgsqlParameter("c", code));

    private static CreateTenantInput BusinessInput(string code)
        => new(
            Code: code,
            Name: $"Đơn vị {code}",
            IsSystem: false,
            AdminUserName: "admin",
            AdminPassword: Password,
            AdminHasPermissionBypass: true,
            AdminIsSystemOperator: false,
            AdminEmail: $"admin@{code.ToLowerInvariant()}.example.com",
            AdminFullName: "Quản trị đơn vị");

    private static CreateTenantInput SystemInput()
        => new(
            Code: "SYSTEM",
            Name: "Hệ thống",
            IsSystem: true,
            AdminUserName: "superadmin",
            AdminPassword: Password,
            AdminHasPermissionBypass: false,
            AdminIsSystemOperator: true,
            AdminEmail: "superadmin@system.example.com",
            AdminFullName: "Vận hành hệ thống");

    // Nguồn có từ lúc đơn vị được tạo: một mục gốc, không vai trò. Khoá quyền phải có sẵn trong core.permission.
    private sealed class OldSeed : ITenantSeedSource
    {
        public const string RootMenuCode = "cu-goc";

        public IReadOnlyCollection<SeedRole> GetRoles() => [];
        public IReadOnlyCollection<SeedRolePermission> GetRolePermissions() => [];

        public IReadOnlyCollection<SeedMenuItem> GetMenuItems()
            => [new SeedMenuItem(RootMenuCode, "menu.cu-goc", null, null, null, 200, null, null)];
    }

    // Thế chỗ một module lắp SAU: vai trò + hai ánh xạ quyền + bốn mục menu mới, trong đó một mục con của mục gốc đã có từ OldSeed.
    private sealed class ModuleSeed : ITenantSeedSource
    {
        public const string RoleName = "ModuleRole";
        public const string RevokedPermissionCode = "core.role.read";
        public const string ParentCode = "mod-cha";
        public const string LeafRootCode = "mod-goc";
        public const string ChildOfExistingRootCode = "mod-con-cua-goc-cu";

        public static readonly string[] MenuCodes = [ParentCode, "mod-con", LeafRootCode, ChildOfExistingRootCode];

        public IReadOnlyCollection<SeedRole> GetRoles() => [new SeedRole(RoleName, IsSystem: false)];

        public IReadOnlyCollection<SeedRolePermission> GetRolePermissions()
            =>
            [
                new SeedRolePermission(RoleName, "core.user.read"),
                new SeedRolePermission(RoleName, RevokedPermissionCode),
            ];

        // Mục cha không route; mục con có route; một mục gốc có quyền; một mục con của mục gốc mà OldSeed đã khai.
        public IReadOnlyCollection<SeedMenuItem> GetMenuItems()
            =>
            [
                new SeedMenuItem(ParentCode, "menu.mod-cha", null, null, null, 300, null, "mod"),
                new SeedMenuItem("mod-con", "menu.mod-con", null, "/mod/con", ParentCode, 10, "core.user.read", "mod"),
                new SeedMenuItem(LeafRootCode, "menu.mod-goc", null, "/mod/goc", null, 310, "core.role.read", "mod"),
                new SeedMenuItem(
                    ChildOfExistingRootCode, "menu.mod-con-cua-goc-cu", null, "/cu-goc/mod", OldSeed.RootMenuCode, 10, null, "mod"),
            ];
    }
}
