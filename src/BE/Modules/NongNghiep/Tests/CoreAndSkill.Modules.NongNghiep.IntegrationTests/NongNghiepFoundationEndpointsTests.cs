using System.Net;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Lượt nền pha 1 qua HOST THẬT + PostgreSQL thật: ba endpoint nền (card docs/contracts/du-an/administrative-units.md, me-household.md), module đã đăng ký đủ
// trong DI, khoá quyền và menu của pha 1 vào database. Cần Docker daemon. Máy không có: `--filter "Category!=RequiresDocker"`.
public sealed class NongNghiepFoundationFixture : IAsyncLifetime
{
    public NongNghiepFoundationFixture(PostgresFixture db) => Host = new NongNghiepTestHost(db);

    internal NongNghiepTestHost Host { get; }

    public Task InitializeAsync() => Host.InitializeAsync();

    public async Task DisposeAsync() => await Host.DisposeAsync();
}

[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class NongNghiepFoundationEndpointsTests(NongNghiepFoundationFixture fixture) : IClassFixture<NongNghiepFoundationFixture>
{
    private NongNghiepTestHost Host => fixture.Host;

    // ---- administrative-units ----------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Provinces_ReturnsThirtyFour_InTheDeclaredShape_ForAnyAuthenticatedUser()
    {
        var reply = await Host.Admin.GetAsync("administrative-units/provinces");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Envelope.GetProperty("success").GetBoolean().ShouldBeTrue();
        var provinces = reply.Data.EnumerateArray().ToList();
        provinces.Count.ShouldBe(34, "DCH-AC-01.1");
        provinces.ShouldAllBe(p => p.GetProperty("code").GetString()!.Length == 2 && !string.IsNullOrWhiteSpace(p.GetProperty("name").GetString()));
        provinces.Select(p => p.EnumerateObject().Select(x => x.Name).Order().ToList()).ShouldAllBe(names => names.SequenceEqual(new[] { "code", "name" }));
    }

    [Fact]
    public async Task Wards_OfTayNinh_ContainPhuocLy_AndTheCodeKeepsItsLeadingZeros()
    {
        var provinces = (await Host.Admin.GetAsync("administrative-units/provinces")).Data.EnumerateArray().ToList();
        var tayNinh = provinces.Single(p => p.GetProperty("name").GetString() == "Tỉnh Tây Ninh").GetProperty("code").GetString();

        var reply = await Host.Admin.GetAsync($"administrative-units/provinces/{tayNinh}/wards");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.EnumerateArray().Select(w => w.GetProperty("name").GetString()).ShouldContain("Xã Phước Lý");

        var hanoi = provinces.Single(p => p.GetProperty("name").GetString() == "Thành phố Hà Nội").GetProperty("code").GetString();
        hanoi.ShouldBe("01");
        var hanoiWards = (await Host.Admin.GetAsync($"administrative-units/provinces/{hanoi}/wards")).Data.EnumerateArray().ToList();
        hanoiWards.ShouldNotBeEmpty();
        hanoiWards.ShouldAllBe(w => w.GetProperty("code").GetString()!.Length == 5);
    }

    [Fact]
    public async Task Wards_OfAnUnknownProvince_Is404_WithTheProvinceCodeParam()
    {
        var reply = await Host.Admin.GetAsync("administrative-units/provinces/99/wards");

        reply.Status.ShouldBe(HttpStatusCode.NotFound, reply.Describe());
        reply.ErrorCode.ShouldBe("NONGNGHIEP.ADMINISTRATIVE_UNIT.PROVINCE_NOT_FOUND");
        reply.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("ProvinceCode").GetString().ShouldBe("99");
    }

    [Fact]
    public async Task Provinces_WithoutLogin_Is401()
    {
        var reply = await Host.Anonymous().GetAsync("administrative-units/provinces");

        reply.Status.ShouldBe(HttpStatusCode.Unauthorized, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.AUTH.NOT_AUTHENTICATED");
    }

    // ---- me/household ------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task MeHousehold_IsNullData_WhenNoHouseholdTableExistsYet_NotAnError()
    {
        var reply = await Host.Admin.GetAsync("me/household");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Envelope.GetProperty("success").GetBoolean().ShouldBeTrue();
        reply.Data.ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null);
    }

    [Fact]
    public async Task MeHousehold_WithoutLogin_Is401()
    {
        var reply = await Host.Anonymous().GetAsync("me/household");

        reply.Status.ShouldBe(HttpStatusCode.Unauthorized, reply.Describe());
    }

    // ---- DI -----------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public void TheModule_RegistersTheSingletons_AndTheScopedHouseholdScope()
    {
        // Hai bản dữ liệu nhúng là singleton: một thể hiện cho cả tiến trình, nạp một lần.
        var catalogA = Host.Services.GetRequiredService<IAdministrativeUnitCatalog>();
        var catalogB = Host.Services.GetRequiredService<IAdministrativeUnitCatalog>();
        catalogA.ShouldBeSameAs(catalogB);

        using var scopeA = Host.Services.CreateScope();
        using var scopeB = Host.Services.CreateScope();
        var a1 = scopeA.ServiceProvider.GetRequiredService<IHouseholdScope>();
        var a2 = scopeA.ServiceProvider.GetRequiredService<IHouseholdScope>();
        var b = scopeB.ServiceProvider.GetRequiredService<IHouseholdScope>();

        a1.ShouldBeSameAs(a2, "một trạng thái mỗi request");
        a1.ShouldNotBeSameAs(b);
        a1.IsLoaded.ShouldBeFalse("chưa ai nạp — đóng mặc định");
    }

    // ---- Khoá quyền và menu vào database -----------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheScripts_WroteTwentyFiveResourcesAndTheKeysOfTheCatalog_UnderTheModuleKey()
    {
        var resources = await Host.Db.CountAsync("SELECT count(*) FROM core.permission_resource WHERE module_key = 'nong-nghiep'");
        var keys = await Host.Db.QueryAsync(
            "SELECT code FROM core.permission WHERE resource_key LIKE 'nong-nghiep.%' AND is_deleted = false ORDER BY code", r => r.GetString(0));

        // Chỉ chặn dưới: các luồng pha 3–6 cùng thêm tài nguyên (pha 3 thêm 8); số tuyệt đối do phiên chính chốt lúc hợp nhất.
        resources.ShouldBeGreaterThanOrEqualTo(33, "17 tài nguyên pha 1 + 8 tài nguyên pha 2 + 8 tài nguyên pha 3");
        // Thứ tự so theo ordinal ở phía test — ORDER BY code của PostgreSQL theo collation bỏ qua dấu gạch ngang nên lệch thứ tự ordinal khi các mã có gạch ngang cùng tiền tố (pha 3: material-warehouse-config / material-warehouses).
        keys.Order(StringComparer.Ordinal).ToList().ShouldBe(new CoreAndSkill.Modules.NongNghiep.Infrastructure.Permissions.NongNghiepPermissionCatalogSource()
            .GetPermissions().Select(p => p.Code).Order(StringComparer.Ordinal).ToList());
    }

    [Fact]
    public async Task ANewTenant_GetsTheMenuOfPhase1And2_SevenGroupsAndTwentyFourLeaves_EachLeafGatedByItsReadKey()
    {
        var rows = await Host.Db.QueryAsync(
            "SELECT m.code, coalesce(m.route, ''), coalesce(p.code, ''), coalesce(parent.code, '') "
            + "FROM core.menu_item m "
            + "LEFT JOIN core.permission p ON p.id = m.required_permission_id "
            + "LEFT JOIN core.menu_item parent ON parent.id = m.parent_id "
            + "WHERE m.module_key = 'nong-nghiep' AND m.tenant_id = @t AND m.is_deleted = false ORDER BY m.code",
            r => (Code: r.GetString(0), Route: r.GetString(1), Permission: r.GetString(2), Parent: r.GetString(3)),
            new Npgsql.NpgsqlParameter("t", Host.Tenant.Id));

        // Chỉ chặn dưới: pha 3 thêm một nhóm và tám mục lá (Kho vật tư); các luồng khác thêm tiếp.
        rows.Count.ShouldBeGreaterThanOrEqualTo(40);
        rows.Count(r => r.Parent == string.Empty).ShouldBeGreaterThanOrEqualTo(8);

        var leaves = rows.Where(r => r.Parent != string.Empty).ToList();
        leaves.Count.ShouldBeGreaterThanOrEqualTo(32);
        foreach (var leaf in leaves)
        {
            var resource = leaf.Code["nong-nghiep-".Length..];
            leaf.Permission.ShouldBe($"nong-nghiep.{resource}.read");
            leaf.Route.ShouldBe($"/nong-nghiep/{resource}");
        }
    }

    [Fact]
    public async Task TheTenantAdmin_HoldsNoRoleOfTheModule_RolesAreDataNotSeed()
    {
        var roles = await Host.Db.CountAsync(
            "SELECT count(*) FROM core.app_role WHERE tenant_id = @t AND name ILIKE '%nong%'", new Npgsql.NpgsqlParameter("t", Host.Tenant.Id));

        roles.ShouldBe(0, "LTK-AC-01.5: không seed vai trò nào của module");
    }
}
