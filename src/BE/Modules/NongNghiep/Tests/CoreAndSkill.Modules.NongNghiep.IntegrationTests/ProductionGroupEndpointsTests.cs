using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Nhóm sản xuất qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/production-groups.md; nghiệp vụ spec/nong-nghiep/nhom-san-xuat/business-rules.md (NSX-AC-*).
// Chỉ bốn endpoint CRUD: không xuất, nhập, thư viện. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class ProductionGroupEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    [Fact]
    public async Task Create_Returns201_AndTheRecordReadsBackWithEveryField_NSX_AC_02_1()
    {
        var (species, product) = await Host.CropAsync();

        var created = await Api.PostAsync("production-groups", OrganizationKit.GroupBody(" NSX-PL20 ", "  Nhóm SX  Rau mầm ", species, product, "vietgap", "VUNG-01", false));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/production-groups/{created.CreatedId}");
        var data = (await Api.GetAsync($"production-groups/{created.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("NSX-PL20");
        data.GetProperty("name").GetString().ShouldBe("Nhóm SX Rau mầm");
        data.GetProperty("field").GetString().ShouldBe("CROP");
        data.GetProperty("standard").GetString().ShouldBe("VIETGAP");
        data.GetProperty("cropSpeciesId").GetGuid().ShouldBe(species);
        data.GetProperty("cropSpeciesName").GetString().ShouldBe("Loài 1");
        data.GetProperty("mainProductId").GetGuid().ShouldBe(product);
        data.GetProperty("mainProductName").GetString().ShouldBe("Sản phẩm 1");
        data.GetProperty("plantingAreaCode").GetString().ShouldBe("VUNG-01");
        data.GetProperty("isPublic").GetBoolean().ShouldBeFalse();
        data.GetProperty("longitude").GetDecimal().ShouldBe(106.1m);
        data.GetProperty("latitude").GetDecimal().ShouldBe(11.3m);
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue();
        var address = data.GetProperty("address");
        address.GetProperty("provinceName").GetString().ShouldNotBeNullOrWhiteSpace("máy chủ điền tên từ mã");
        address.GetProperty("wardName").GetString().ShouldNotBeNullOrWhiteSpace();
        address.GetProperty("detail").GetString().ShouldBe("Ấp Trong");
        address.GetProperty("inCatalog").GetBoolean().ShouldBeTrue();
        data.GetProperty("householdCount").GetInt32().ShouldBe(0, "NSX-AC-02.1");
        data.GetProperty("totalAreaHa").GetDecimal().ShouldBe(0m);
        data.IsNull("productionCapacity").ShouldBeTrue("Đang cập nhật");
        data.GetProperty("version").GetString().ShouldNotBeNullOrEmpty();
    }

    [Fact]
    public async Task Create_WithEmptyBody_ReportsEveryRequiredFieldUnderItsKey_NSX_AC_02_2()
    {
        var reply = await Api.PostAsync("production-groups", new { });

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        foreach (var field in new[] { "Code", "Name", "Field", "Standard", "CropSpeciesId", "MainProductId", "Longitude", "Latitude", "ProvinceCode", "WardCode", "AddressDetail" })
            reply.FieldCodes(field).ShouldContain(CommonErrors.Required.Code, field);
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey()
    {
        var (species, product) = await Host.CropAsync();

        (await Api.PostAsync("production-groups", OrganizationKit.GroupBody("G1", "N", species, product, standard: "ISO_9001"))).FieldCodes("Standard").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PostAsync("production-groups", OrganizationKit.GroupBody("G2", "N", species, product, longitude: 200m))).FieldCodes("Longitude").ShouldBe([CommonErrors.Format.Code], "NSX-AC-02.7d");
        (await Api.PostAsync("production-groups", OrganizationKit.GroupBody("G3", "N", species, product, latitude: -91m))).FieldCodes("Latitude").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PostAsync("production-groups", OrganizationKit.GroupBody("G4", "N", species, product, plantingAreaCode: new string('v', 51)))).FieldCodes("PlantingAreaCode").ShouldBe([CommonErrors.MaxLength.Code]);
        (await Api.PostAsync("production-groups", OrganizationKit.GroupBody("G5", "N", species, product, detail: "  "))).FieldCodes("AddressDetail").ShouldBe([CommonErrors.Required.Code], "NSX-BR-11");
        (await Api.PostAsync("production-groups", OrganizationKit.GroupBody(new string('c', 51), new string('n', 201), species, product))).FieldCodes("Code").ShouldBe([CommonErrors.MaxLength.Code]);
        (await Api.ItemsAsync("production-groups")).ShouldBeEmpty("không lưu gì khi có lỗi");
    }

    [Fact]
    public async Task Create_WithABadAddress_Returns422OnTheRightField()
    {
        var (species, product) = await Host.CropAsync();

        var badProvince = await Api.PostAsync("production-groups", OrganizationKit.GroupBody("G1", "N", species, product, province: "999"));
        var badWard = await Api.PostAsync("production-groups", OrganizationKit.GroupBody("G2", "N", species, product, ward: "00000"));

        badProvince.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, badProvince.Describe());
        badProvince.ErrorCode.ShouldBe("NONGNGHIEP.ADDRESS.PROVINCE_NOT_FOUND");
        badWard.ErrorCode.ShouldBe("NONGNGHIEP.ADDRESS.WARD_NOT_IN_PROVINCE");
    }

    [Fact]
    public async Task Create_ChecksTheSpeciesAndTheMainProduct_NSX_BR_01()
    {
        var (species, product) = await Host.CropAsync("A");
        var (otherSpecies, otherProduct) = await Host.CropAsync("B");
        var cropGroup = await Host.GroupAsync("NNT-C");
        var inactiveSpecies = await Host.SpeciesAsync(cropGroup, "LCT-C", isActive: false);
        var inactiveProduct = await Host.ProductAsync(species, "SP-OFF", isActive: false);

        var unknownSpecies = await Api.PostAsync("production-groups", OrganizationKit.GroupBody("G1", "N", Guid.NewGuid(), product));
        var stoppedSpecies = await Api.PostAsync("production-groups", OrganizationKit.GroupBody("G2", "N", inactiveSpecies, product));
        var unknownProduct = await Api.PostAsync("production-groups", OrganizationKit.GroupBody("G3", "N", species, Guid.NewGuid()));
        var foreignProduct = await Api.PostAsync("production-groups", OrganizationKit.GroupBody("G4", "N", species, otherProduct));
        var stoppedProduct = await Api.PostAsync("production-groups", OrganizationKit.GroupBody("G5", "N", species, inactiveProduct));

        unknownSpecies.FieldCodes("CropSpeciesId").ShouldBe(["NONGNGHIEP.PRODUCTION_GROUP.CROP_SPECIES_NOT_FOUND"]);
        stoppedSpecies.FieldCodes("CropSpeciesId").ShouldContain("NONGNGHIEP.PRODUCTION_GROUP.CROP_SPECIES_INACTIVE");
        unknownProduct.FieldCodes("MainProductId").ShouldBe(["NONGNGHIEP.PRODUCTION_GROUP.MAIN_PRODUCT_NOT_FOUND"]);
        foreignProduct.FieldCodes("MainProductId").ShouldBe(["NONGNGHIEP.PRODUCTION_GROUP.MAIN_PRODUCT_NOT_OF_SPECIES"], "NSX-AC-02.7: sản phẩm của loài khác");
        stoppedProduct.FieldCodes("MainProductId").ShouldBe(["NONGNGHIEP.PRODUCTION_GROUP.MAIN_PRODUCT_INACTIVE"]);
        otherSpecies.ShouldNotBe(species);
    }

    [Fact]
    public async Task TheCode_IsUniqueWithoutCase_AndOtherTenantsMayReuseIt_NSX_AC_02_3()
    {
        var (species, product) = await Host.CropAsync();
        await Host.ProductionGroupAsync("NSX-PL06", species, product);

        var taken = await Api.PostAsync("production-groups", OrganizationKit.GroupBody(" nsx-pl06 ", "Trùng mã", species, product));

        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        taken.FieldParam("Code", "Code").ShouldBe("nsx-pl06");
        (await Api.PostAsync("production-groups", OrganizationKit.GroupBody("NSX-PL07", "Tên giống nhau", species, product))).Status.ShouldBe(HttpStatusCode.Created);
        (await Api.PostAsync("production-groups", OrganizationKit.GroupBody("NSX-PL08", "Tên giống nhau", species, product))).Status.ShouldBe(HttpStatusCode.Created, "tên được trùng");
    }

    [Fact]
    public async Task Update_ChangesEveryField_ButNeverTheCode_AndTheVersionGuardsIt_NSX_AC_02_7e()
    {
        var (species, product) = await Host.CropAsync("A");
        var (species2, product2) = await Host.CropAsync("B");
        var id = await Host.ProductionGroupAsync("NSX-PL06", species, product, "Tên cũ");
        var version = await Api.VersionOfAsync($"production-groups/{id}");

        var ok = await Api.PutAsync($"production-groups/{id}", OrganizationKit.GroupBody("NSX-KHAC", "Tên mới", species2, product2, "HACCP", "V-2", false, 107.5m, 12.5m, detail: "Ấp Mới", isActive: false, version: version));

        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"production-groups/{id}")).Data;
        data.GetProperty("code").GetString().ShouldBe("NSX-PL06", "mã khoá sau khi tạo — code gửi lên bị bỏ qua");
        data.GetProperty("name").GetString().ShouldBe("Tên mới");
        data.GetProperty("standard").GetString().ShouldBe("HACCP");
        data.GetProperty("cropSpeciesId").GetGuid().ShouldBe(species2, "NSX-AC-02.8: đổi loài được");
        data.GetProperty("mainProductId").GetGuid().ShouldBe(product2);
        data.GetProperty("isPublic").GetBoolean().ShouldBeFalse();
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();
        data.GetProperty("address").GetProperty("detail").GetString().ShouldBe("Ấp Mới");

        (await Api.PutAsync($"production-groups/{id}", OrganizationKit.GroupBody(null, "Tên", species2, product2, version: version))).Status.ShouldBe(HttpStatusCode.Conflict);
        (await Api.PutAsync($"production-groups/{id}", OrganizationKit.GroupBody(null, "Tên", species2, product2))).Status.ShouldBe(HttpStatusCode.Conflict, "thiếu version");
        (await Api.PutAsync($"production-groups/{Guid.NewGuid()}", OrganizationKit.GroupBody(null, "Tên", species2, product2, version: "1"))).ErrorCode
            .ShouldBe("NONGNGHIEP.PRODUCTION_GROUP.NOT_FOUND");
    }

    [Fact]
    public async Task Update_KeepsAStoppedSpeciesAndProduct_ButRefusesSwitchingToOne()
    {
        var (species, product) = await Host.CropAsync("A");
        var id = await Host.ProductionGroupAsync("G1", species, product);
        var stoppedProduct = await Host.ProductAsync(species, "SP-OFF", isActive: false);

        // Ngừng loài và sản phẩm đang dùng rồi sửa ô khác: lưu được.
        await Host.Db.QueryAsync("UPDATE nong_nghiep.crop_species SET is_active = false WHERE id = @id RETURNING 1", r => r.GetInt32(0), new Npgsql.NpgsqlParameter("id", species));
        await Host.Db.QueryAsync("UPDATE nong_nghiep.agri_product SET is_active = false WHERE id = @id RETURNING 1", r => r.GetInt32(0), new Npgsql.NpgsqlParameter("id", product));
        var version = await Api.VersionOfAsync($"production-groups/{id}");
        (await Api.PutAsync($"production-groups/{id}", OrganizationKit.GroupBody(null, "Tên mới", species, product, version: version))).Status.ShouldBe(HttpStatusCode.OK);

        version = await Api.VersionOfAsync($"production-groups/{id}");
        (await Api.PutAsync($"production-groups/{id}", OrganizationKit.GroupBody(null, "Tên", species, stoppedProduct, version: version))).FieldCodes("MainProductId")
            .ShouldBe(["NONGNGHIEP.PRODUCTION_GROUP.MAIN_PRODUCT_INACTIVE"]);
    }

    [Fact]
    public async Task List_SearchesCodeNameAndAddressWithoutAccents_FiltersAndSorts_NSX_AC_01_x()
    {
        var (species, product) = await Host.CropAsync("A");
        var (species2, product2) = await Host.CropAsync("B");
        await Host.ProductionGroupAsync("NSX-PL14", species, product, "Nhóm SX Rau ngót", standard: "VIETGAP");
        var second = await Host.ProductionGroupAsync("NSX-PL15", species2, product2, "Nhóm SX Thuốc dòi", isActive: false, standard: "HACCP");
        await Host.Db.QueryAsync("UPDATE nong_nghiep.production_group SET is_public = false WHERE id = @id RETURNING 1", r => r.GetInt32(0), new Npgsql.NpgsqlParameter("id", second));

        (await Api.ItemsAsync("production-groups?searchText=ngot")).Strings("code").ShouldBe(["NSX-PL14"]);
        (await Api.ItemsAsync("production-groups?searchText=doi")).Strings("code").ShouldBe(["NSX-PL15"]);
        (await Api.ItemsAsync("production-groups?searchText=ap%20trong")).Count.ShouldBe(2, "tìm trong địa chỉ chi tiết");
        (await Api.ItemsAsync("production-groups?searchText=phuoc%20ly")).Count.ShouldBe(2, "tìm theo tên xã");
        (await Api.ItemsAsync("production-groups?searchText=zzz")).ShouldBeEmpty();
        (await Api.ItemsAsync("production-groups?standard=haccp")).Strings("code").ShouldBe(["NSX-PL15"]);
        (await Api.ItemsAsync($"production-groups?cropSpeciesId={species}")).Strings("code").ShouldBe(["NSX-PL14"]);
        (await Api.ItemsAsync("production-groups?isPublic=false")).Strings("code").ShouldBe(["NSX-PL15"]);
        (await Api.ItemsAsync($"production-groups?provinceCode={OrganizationKit.Province}")).Count.ShouldBe(2);
        (await Api.ItemsAsync("production-groups?provinceCode=01")).ShouldBeEmpty();
        (await Api.ItemsAsync("production-groups?isActive=true")).Strings("code").ShouldBe(["NSX-PL14"]);
        (await Api.ItemsAsync("production-groups?sortBy=name&sortDescending=true")).Strings("code").ShouldBe(["NSX-PL15", "NSX-PL14"]);
        (await Api.ItemsAsync("production-groups?sortBy=cropSpeciesName")).Count.ShouldBe(2);
        (await Api.GetAsync("production-groups?sortBy=source")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code], "không có cột nguồn");
        (await Api.GetAsync("production-groups?standard=KHONG-CO")).FieldCodes("Standard").ShouldBe([CommonErrors.Format.Code]);
    }

    [Fact]
    public async Task List_Paginates_NSX_AC_01_6()
    {
        var (species, product) = await Host.CropAsync();
        for (var i = 1; i <= 15; i++)
            await Host.ProductionGroupAsync($"NSX-{i:00}", species, product);

        var first = await Api.GetAsync("production-groups?pageSize=10");
        var second = await Api.GetAsync("production-groups?pageSize=10&page=2");

        first.Data.GetProperty("items").GetArrayLength().ShouldBe(10);
        first.Data.GetProperty("totalCount").GetInt32().ShouldBe(15);
        second.Data.GetProperty("items").GetArrayLength().ShouldBe(5);
    }

    [Fact]
    public async Task TheComputedNumbers_CountOnlyActiveHouseholdsAndActivePlots_AndWeightTheCapacityByArea_NSX_AC_03_x()
    {
        var (species, product) = await Host.CropAsync();
        var group = await Host.ProductionGroupAsync("NSX-PL06", species, product);
        var empty = await Host.ProductionGroupAsync("NSX-PL14", species, product);

        var h1 = await Host.HouseholdAsync(group, "NH-1");
        var h2 = await Host.HouseholdAsync(group, "NH-2");
        var stopped = await Host.HouseholdAsync(group, "NH-3");
        await Host.PlotAsync(h1, "V1", 1m, 10m);
        await Host.PlotAsync(h1, "V2", 3m, 20m);
        await Host.PlotAsync(h2, "V3", 0.7m);
        await Host.PlotAsync(h2, "V-OFF", 9m, 99m, isActive: false);
        await Host.PlotAsync(stopped, "V-HO-NGUNG", 5m, 50m);
        (await Api.PutAsync($"households/{stopped}", OrganizationKit.HouseholdBody("NH-3", "Nông hộ mẫu", group, isActive: false, version: await Api.VersionOfAsync($"households/{stopped}"))))
            .Status.ShouldBe(HttpStatusCode.OK);

        var data = (await Api.GetAsync($"production-groups/{group}")).Data;
        data.GetProperty("householdCount").GetInt32().ShouldBe(2, "NSX-AC-03.2: hộ ngừng không tính");
        data.GetProperty("totalAreaHa").GetDecimal().ShouldBe(4.7m, "1 + 3 + 0,7 — vườn ngừng và vườn của hộ ngừng không tính");
        data.GetProperty("productionCapacity").GetDecimal().ShouldBe(17.5m, "trọng số diện tích; vườn không năng lực không vào mẫu số (P1-Q20)");

        var emptyData = (await Api.GetAsync($"production-groups/{empty}")).Data;
        emptyData.GetProperty("householdCount").GetInt32().ShouldBe(0, "NSX-AC-03.5");
        emptyData.GetProperty("totalAreaHa").GetDecimal().ShouldBe(0m);
        emptyData.IsNull("productionCapacity").ShouldBeTrue();

        var listed = (await Api.ItemsAsync("production-groups?sortBy=code")).ToList();
        listed.Single(g => g.GetProperty("code").GetString() == "NSX-PL06").GetProperty("householdCount").GetInt32().ShouldBe(2, "danh sách mang cùng số tính");
    }

    [Fact]
    public async Task Delete_IsSoft_ReleasesTheCode_AndLeavesAnAuditRow_ButIsRefusedWhileAHouseholdBelongsToIt_NSX_AC_04_x()
    {
        var (species, product) = await Host.CropAsync();
        var free = await Host.ProductionGroupAsync("NSX-FREE", species, product);
        var used = await Host.ProductionGroupAsync("NSX-USED", species, product, "Đang dùng");
        await Host.HouseholdAsync(used, "NH-1");
        var stopped = await Host.HouseholdAsync(used, "NH-2", isActive: false);

        (await Api.DeleteAsync($"production-groups/{free}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync($"production-groups/{free}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.PostAsync("production-groups", OrganizationKit.GroupBody("NSX-FREE", "Dùng lại mã", species, product))).Status.ShouldBe(HttpStatusCode.Created);

        var refused = await Api.DeleteAsync($"production-groups/{used}");
        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_GROUP.IN_USE");
        var parameters = refused.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("Name").GetString().ShouldBe("Đang dùng");
        parameters.GetProperty("HouseholdCount").GetString().ShouldBe("2", "kể cả nông hộ ngừng hoạt động");

        (await Api.DeleteAsync($"households/{stopped}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.DeleteAsync($"production-groups/{used}")).Envelope.GetProperty("error").GetProperty("messageParams")
            .GetProperty("HouseholdCount").GetString().ShouldBe("1", "hộ đã xoá không còn bị đếm");
        (await Host.AuditCountAsync("nong-nghiep.production-group.delete")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.production-group.create")).ShouldBeGreaterThanOrEqualTo(1);
    }

    [Fact]
    public async Task ASpeciesOrAProductUsedByAGroup_CannotBeDeleted_AndTheOtherCatalogsCountIt()
    {
        var (species, product) = await Host.CropAsync();
        await Host.ProductionGroupAsync("NSX-1", species, product);

        var speciesRefused = await Api.DeleteAsync($"crop-species/{species}");
        var productRefused = await Api.DeleteAsync($"agri-products/{product}");

        speciesRefused.ErrorCode.ShouldBe("NONGNGHIEP.CROP_SPECIES.IN_USE");
        speciesRefused.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("ProductionGroupCount").GetString().ShouldBe("1");
        speciesRefused.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("DiseaseCount").GetString().ShouldBe("0");
        productRefused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, productRefused.Describe());
        productRefused.ErrorCode.ShouldBe("NONGNGHIEP.AGRI_PRODUCT.IN_USE");
        productRefused.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("ProductionGroupCount").GetString().ShouldBe("1");
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("production-groups", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("production-groups"),
        "get" => api.GetAsync($"production-groups/{existing}"),
        "create" => api.PostAsync("production-groups", OrganizationKit.GroupBody("PERM-1", "N", existing, existing)),
        "update" => api.PutAsync($"production-groups/{existing}", OrganizationKit.GroupBody(null, "N", existing, existing, version: "1")),
        "delete" => api.DeleteAsync($"production-groups/{Guid.NewGuid()}"),
        _ => throw new ArgumentOutOfRangeException(nameof(call)),
    };

    private static readonly string[] CallNames = ["list", "get", "create", "update", "delete"];

    public static IEnumerable<object[]> Calls => CallNames.Select(call => new object[] { call });

    [Theory]
    [MemberData(nameof(Calls))]
    public async Task AnAnonymousCaller_Gets401_OnEveryEndpoint(string call)
        => (await Call(Host.Anonymous(), call, Guid.NewGuid())).Status.ShouldBe(HttpStatusCode.Unauthorized, call);

    [Theory]
    [MemberData(nameof(Calls))]
    public async Task AUserWithoutAnyModuleKey_Gets403_OnEveryEndpoint(string call)
    {
        var limited = await Host.LoginWithPermissionsAsync("khong.quyen", "core.user.read");

        var reply = await Call(limited, call, Guid.NewGuid());

        reply.Status.ShouldBe(HttpStatusCode.Forbidden, $"{call}: {reply.Describe()}");
    }

    [Fact]
    public async Task AReadOnlyUser_ReadsButCannotWrite_NSX_AC_02_9()
    {
        var (species, product) = await Host.CropAsync();
        var id = await Host.ProductionGroupAsync("NSX-1", species, product);
        var reader = await Host.LoginWithPermissionsAsync("chi.doc", Key("read"));

        (await reader.GetAsync("production-groups")).Status.ShouldBe(HttpStatusCode.OK);
        (await reader.GetAsync($"production-groups/{id}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Call(reader, "create", species)).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await Call(reader, "update", id)).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await Call(reader, "delete", id)).Status.ShouldBe(HttpStatusCode.Forbidden);
    }
}
