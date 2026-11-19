using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.Infrastructure.Tenants;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Tenants;

// ADR-0159 quyết định 8 (sửa ADR-0122) trên PostgreSQL THẬT:
//   - luật M17: MỌI đơn vị — hệ thống lẫn nghiệp vụ — nhận đúng một mục /he-thong/don-vi, gác bằng khoá đặc quyền
//     core.tenant.manage (required_permission_id trỏ dòng core.permission của khoá đó); danh sách riêng của đơn vị hệ thống đã gỡ;
//   - database Core cài MỚI cho ra menu mang tên icon ổn định hiện hành (docs/contracts/meta-menu.md §1.3), không cần bù dữ liệu;
//   - mục `quan-tri-phan-quyen` không còn trong seed.
// Cần Docker daemon (PostgresFixture). Máy không có Docker: loại nhóm này bằng `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class SystemTenantMenuDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string Password = "Passw0rd-Test1";

    // Tên icon ổn định của Core (docs/contracts/meta-menu.md §1.3) mà một database cài mới phải mang — ghim cứng, không đọc từ seed.
    private static readonly IReadOnlyDictionary<string, string> ExpectedIconByCode = new Dictionary<string, string>
    {
        ["trang-chu"] = "home",
        ["quan-tri"] = "settings",
        ["quan-tri-nguoi-dung"] = "group",
        ["quan-tri-vai-tro"] = "role",
        ["quan-tri-nhat-ky-hoat-dong"] = "history",
        ["he-thong-don-vi"] = "building",
    };

    private readonly CoreWebApplicationFactory _factory = new(
        new Dictionary<string, string?> { ["ConnectionStrings:Core"] = db.ConnectionString },
        services => services.AddSingleton<ITenantSeedSource, FakeTenantSeedSource>());

    public Task InitializeAsync() => db.ResetAsync();

    public async Task DisposeAsync() => await _factory.DisposeAsync();

    [Fact]
    public async Task EveryTenant_HasExactlyOneTenantAreaItem_GatedByTheTenantManageKey()
    {
        var system = await CreateAsync(SystemInput());
        var business = await CreateAsync(BusinessInput());

        var tenantManageId = await TenantManagePermissionIdAsync();

        foreach (var tenantId in new[] { system, business })
        {
            (await CountSystemAreaItemsAsync(tenantId)).ShouldBe(1);

            var item = (await ReadItemsAsync(tenantId)).ShouldHaveSingleItem();
            item.Code.ShouldBe("he-thong-don-vi");
            item.LabelKey.ShouldBe("menu.he-thong-don-vi");
            item.Icon.ShouldBe("building");
            item.Route.ShouldBe("/he-thong/don-vi");
            item.ParentId.ShouldBeNull();
            item.DisplayOrder.ShouldBe(100);
            item.RequiredPermissionId.ShouldBe(tenantManageId);
            item.ModuleKey.ShouldBeNull();
            item.IsDeleted.ShouldBeFalse();
        }
    }

    [Fact]
    public async Task FreshTenant_CarriesCurrentStableIconNames_WithoutAnyBackfill_AndNoPermissionMatrixItem()
    {
        var system = await CreateAsync(SystemInput());

        var icons = await db.QueryAsync(
            "SELECT code, icon FROM core.menu_item WHERE tenant_id = @t AND is_deleted = false",
            r => (Code: r.GetString(0), Icon: r.IsDBNull(1) ? null : r.GetString(1)),
            new NpgsqlParameter("t", system));

        foreach (var (code, expected) in ExpectedIconByCode)
            icons.ShouldContain(i => i.Code == code && i.Icon == expected, $"mục {code} phải mang icon '{expected}'");

        icons.ShouldNotContain(i => i.Code == "quan-tri-phan-quyen", "Màn Phân quyền chung đã bỏ (ADR-0159 quyết định 8).");
    }

    // ---- Hạ tầng của test --------------------------------------------------------------------

    private async Task<Guid> TenantManagePermissionIdAsync()
    {
        var ids = await db.QueryAsync(
            "SELECT id FROM core.permission WHERE code = @c AND is_deleted = false",
            r => r.GetGuid(0),
            new NpgsqlParameter("c", CorePermissions.TenantManage));
        return ids.ShouldHaveSingleItem();
    }

    private async Task<Guid> CreateAsync(CreateTenantInput input)
    {
        using var scope = _factory.Services.CreateScope();
        var result = await ProvisioningInTransaction.RunAsync(
            scope.ServiceProvider, (s, ct) => s.CreateTenantAsync(input, ct));
        result.IsSuccess.ShouldBeTrue();
        return result.Value.TenantId;
    }

    private Task<long> CountSystemAreaItemsAsync(Guid tenantId)
        => db.CountAsync(
            "SELECT count(*) FROM core.menu_item WHERE tenant_id = @t AND route LIKE '/he-thong%' AND is_deleted = false",
            new NpgsqlParameter("t", tenantId));

    private sealed record MenuRow(
        Guid Id, string Code, string LabelKey, string? Icon, string? Route, Guid? ParentId, int DisplayOrder,
        Guid? RequiredPermissionId, string? ModuleKey, bool IsDeleted);

    private Task<IReadOnlyList<MenuRow>> ReadItemsAsync(Guid tenantId)
        => db.QueryAsync(
            """
            SELECT id, code, label_key, icon, route, parent_id, display_order, required_permission_id, module_key, is_deleted
            FROM core.menu_item
            WHERE tenant_id = @t AND code = 'he-thong-don-vi' AND is_deleted = false
            """,
            r => new MenuRow(
                r.GetGuid(0), r.GetString(1), r.GetString(2),
                r.IsDBNull(3) ? null : r.GetString(3), r.IsDBNull(4) ? null : r.GetString(4),
                r.IsDBNull(5) ? null : r.GetGuid(5), r.GetInt32(6),
                r.IsDBNull(7) ? null : r.GetGuid(7), r.IsDBNull(8) ? null : r.GetString(8), r.GetBoolean(9)),
            new NpgsqlParameter("t", tenantId));

    private static CreateTenantInput BusinessInput()
        => new(
            Code: "DV-MENU", Name: "Đơn vị DV-MENU", IsSystem: false, AdminUserName: "admin", AdminPassword: Password,
            AdminHasPermissionBypass: true, AdminIsSystemOperator: false,
            AdminEmail: "admin@dv-menu.example.com", AdminFullName: "Quản trị đơn vị");

    private static CreateTenantInput SystemInput()
        => new(
            Code: "SYSTEM", Name: "Hệ thống", IsSystem: true, AdminUserName: "superadmin", AdminPassword: Password,
            AdminHasPermissionBypass: false, AdminIsSystemOperator: true,
            AdminEmail: "superadmin@system.example.com", AdminFullName: "Vận hành hệ thống");
}
