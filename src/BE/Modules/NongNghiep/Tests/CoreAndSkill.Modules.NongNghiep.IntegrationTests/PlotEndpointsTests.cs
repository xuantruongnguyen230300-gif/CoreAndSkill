using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Vườn của nông hộ qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/gardens.md (đường dẫn `plots`); nghiệp vụ spec/nong-nghiep/vuon-ao-chuong/business-rules.md (VAC-AC-*).
// Chưa có nhập tệp. Phần phạm vi dữ liệu theo tài khoản liên kết: HouseholdScopeDatabaseTests. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class PlotEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private async Task<(Guid Group, Guid H1, Guid H2)> SetupAsync()
    {
        var (species, product) = await Host.CropAsync();
        var group = await Host.ProductionGroupAsync("NSX-PL06", species, product);
        return (group, await Host.HouseholdAsync(group, "NH-0001", "Nguyễn Thị Xuân"), await Host.HouseholdAsync(group, "NH-0002", "Lê Văn Lý"));
    }

    [Fact]
    public async Task Create_Returns201_TheCodeIsIssuedByTheServer_AndTheRecordReadsBackWithEveryField_VAC_AC_02_1()
    {
        var (group, h1, _) = await SetupAsync();

        var created = await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, "  Vườn  rau Xuân ", 1.9m, 1.5m, 15m, " Thuê lại ", "2030-12-31"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/plots/{created.CreatedId}");
        var data = (await Api.GetAsync($"plots/{created.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("NH-0001.001", "mã hệ thống cấp <mã nông hộ>.nnn (VAC-BR-04)");
        data.GetProperty("name").GetString().ShouldBe("Vườn rau Xuân");
        data.GetProperty("householdId").GetGuid().ShouldBe(h1);
        data.GetProperty("householdCode").GetString().ShouldBe("NH-0001");
        data.GetProperty("householdName").GetString().ShouldBe("Nguyễn Thị Xuân");
        data.GetProperty("householdIsActive").GetBoolean().ShouldBeTrue();
        data.GetProperty("productionGroupId").GetGuid().ShouldBe(group);
        data.GetProperty("areaHa").GetDecimal().ShouldBe(1.9m);
        data.GetProperty("productionAreaHa").GetDecimal().ShouldBe(1.5m);
        data.GetProperty("productionCapacity").GetDecimal().ShouldBe(15m);
        data.GetProperty("landTenure").GetString().ShouldBe("Thuê lại");
        data.GetProperty("leaseExpiresOn").GetString().ShouldBe("2030-12-31");
        data.GetProperty("address").GetProperty("wardName").GetString().ShouldNotBeNullOrWhiteSpace();
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue();
        (await Host.AuditCountAsync("nong-nghiep.plot.create")).ShouldBe(1);
    }

    [Fact]
    public async Task TheCodes_CountUpPerHousehold_AndANumberOfADeletedPlotIsNeverReused_VAC_BR_04()
    {
        var (_, h1, h2) = await SetupAsync();

        var first = await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, "V1"));
        var second = await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, "V1"));
        var other = await Api.PostAsync("plots", OrganizationKit.PlotBody(h2, "V1"));
        (await Api.DeleteAsync($"plots/{second.CreatedId}")).Status.ShouldBe(HttpStatusCode.OK);
        var third = await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, "V1"));

        async Task<string> CodeOf(ApiReply reply) => (await Api.GetAsync($"plots/{reply.CreatedId}")).Data.GetProperty("code").GetString()!;
        (await CodeOf(first)).ShouldBe("NH-0001.001");
        (await CodeOf(third)).ShouldBe("NH-0001.003", "số .002 của vườn đã xoá không dùng lại");
        (await CodeOf(other)).ShouldBe("NH-0002.001", "mỗi nông hộ đếm riêng");
        (await Api.ItemsAsync("plots?searchText=V1")).Count.ShouldBe(3, "tên được trùng (VAC-AC-02.5)");
    }

    [Fact]
    public async Task Create_WithEmptyBody_ReportsEveryRequiredFieldUnderItsKey_VAC_AC_02_2()
    {
        var reply = await Api.PostAsync("plots", new { });

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        foreach (var field in new[] { "Name", "ProvinceCode", "WardCode", "AreaHa" })
            reply.FieldCodes(field).ShouldContain(CommonErrors.Required.Code, field);

        var noHousehold = await Api.PostAsync("plots", OrganizationKit.PlotBody(null, "V"));
        noHousehold.Status.ShouldBe(HttpStatusCode.BadRequest);
        noHousehold.FieldCodes("HouseholdId").ShouldBe([CommonErrors.Required.Code], "nhân viên phải chọn nông hộ");
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey_VAC_AC_02_3()
    {
        var (_, h1, _) = await SetupAsync();

        (await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, "V", 0m))).FieldCodes("AreaHa").ShouldBe([CommonErrors.Format.Code], "VAC-AC-02.3: không lớn hơn 0");
        (await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, "V", -1m))).FieldCodes("AreaHa").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, "V", 0.12345m))).FieldCodes("AreaHa").ShouldBe([CommonErrors.Format.Code], "VAC-AC-02.4: tối đa 4 chữ số thập phân");
        (await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, "V", 1m, 2m))).FieldCodes("ProductionAreaHa").ShouldBe(["NONGNGHIEP.PLOT.PRODUCTION_AREA_EXCEEDS_AREA"]);
        (await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, "V", 1m, 0m))).FieldCodes("ProductionAreaHa").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, "V", 1m, null, -1m))).FieldCodes("ProductionCapacity").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, "V", 1m, null, 1.234m))).FieldCodes("ProductionCapacity").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, new string('n', 201)))).FieldCodes("Name").ShouldBe([CommonErrors.MaxLength.Code]);
        (await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, "V", landTenure: new string('t', 101)))).FieldCodes("LandTenure").ShouldBe([CommonErrors.MaxLength.Code]);
        (await Api.PostAsync("plots", OrganizationKit.PlotBody(h1, "V", province: "999"))).ErrorCode.ShouldBe("NONGNGHIEP.ADDRESS.PROVINCE_NOT_FOUND");
        (await Api.ItemsAsync("plots")).ShouldBeEmpty();
    }

    [Fact]
    public async Task Create_NeedsAnExistingActiveHousehold_VAC_AC_02_7()
    {
        var (group, _, _) = await SetupAsync();
        var stopped = await Host.HouseholdAsync(group, "NH-OFF", isActive: false);

        var unknown = await Api.PostAsync("plots", OrganizationKit.PlotBody(Guid.NewGuid(), "V"));
        var inactive = await Api.PostAsync("plots", OrganizationKit.PlotBody(stopped, "V"));

        unknown.Status.ShouldBe(HttpStatusCode.NotFound, unknown.Describe());
        unknown.ErrorCode.ShouldBe("NONGNGHIEP.HOUSEHOLD.NOT_FOUND");
        inactive.FieldCodes("HouseholdId").ShouldBe(["NONGNGHIEP.PLOT.HOUSEHOLD_INACTIVE"]);
    }

    [Fact]
    public async Task Update_ChangesTheFields_NeverTheCodeOrTheOwner_AndTheVersionGuardsIt_VAC_AC_02_6()
    {
        var (_, h1, h2) = await SetupAsync();
        var id = await Host.PlotAsync(h1, "Tên cũ", 2m, 10m);
        var version = await Api.VersionOfAsync($"plots/{id}");

        var ok = await Api.PutAsync($"plots/{id}", OrganizationKit.PlotBody(h2, "Tên mới", 1.5m, 1m, 12.5m, "Sở hữu", "2031-01-01", false, version, detail: "Ấp Mới"));

        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"plots/{id}")).Data;
        data.GetProperty("code").GetString().ShouldBe("NH-0001.001");
        data.GetProperty("householdId").GetGuid().ShouldBe(h1, "đổi chủ vườn không có ở bản đầu — householdId gửi lên bị bỏ qua");
        data.GetProperty("name").GetString().ShouldBe("Tên mới");
        data.GetProperty("areaHa").GetDecimal().ShouldBe(1.5m);
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();
        data.GetProperty("address").GetProperty("detail").GetString().ShouldBe("Ấp Mới");

        (await Api.PutAsync($"plots/{id}", OrganizationKit.PlotBody(null, "Tên", version: version))).Status.ShouldBe(HttpStatusCode.Conflict);
        var fresh = data.GetProperty("version").GetString();
        (await Api.PutAsync($"plots/{id}", OrganizationKit.PlotBody(null, "Tên", 0m, version: fresh))).FieldCodes("AreaHa").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PutAsync($"plots/{Guid.NewGuid()}", OrganizationKit.PlotBody(null, "Tên", version: fresh))).ErrorCode.ShouldBe("NONGNGHIEP.PLOT.NOT_FOUND");
    }

    [Fact]
    public async Task Plots_FeedTheTotalsOfTheHouseholdAndTheGroup_ActiveOnly_VAC_AC_02_1_03_1()
    {
        var (group, h1, _) = await SetupAsync();
        var plot = await Host.PlotAsync(h1, "V1", 2m, 10m);
        await Host.PlotAsync(h1, "V2", 2m, 20m);

        var household = (await Api.GetAsync($"households/{h1}")).Data;
        household.GetProperty("plotCount").GetInt32().ShouldBe(2);
        household.GetProperty("totalAreaHa").GetDecimal().ShouldBe(4m);
        household.GetProperty("productionCapacity").GetDecimal().ShouldBe(15m);

        var version = await Api.VersionOfAsync($"plots/{plot}");
        (await Api.PutAsync($"plots/{plot}", OrganizationKit.PlotBody(null, "V1", 2m, null, 10m, isActive: false, version: version))).Status.ShouldBe(HttpStatusCode.OK);

        var after = (await Api.GetAsync($"production-groups/{group}")).Data;
        after.GetProperty("totalAreaHa").GetDecimal().ShouldBe(2m, "VAC-AC-03.1: vườn ngừng không tính");
        after.GetProperty("productionCapacity").GetDecimal().ShouldBe(20m);

        (await Api.DeleteAsync($"plots/{plot}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync($"plots/{plot}")).ErrorCode.ShouldBe("NONGNGHIEP.PLOT.NOT_FOUND");
        (await Host.AuditCountAsync("nong-nghiep.plot.delete")).ShouldBe(1);
    }

    [Fact]
    public async Task List_SearchesPlotCodeOrHouseholdNameWithoutAccents_FiltersAndSorts_VAC_AC_01_x()
    {
        var (species, product) = await Host.CropAsync("B");
        var (group, h1, h2) = await SetupAsync();
        var group2 = await Host.ProductionGroupAsync("NSX-PL07", species, product);
        var h3 = await Host.HouseholdAsync(group2, "NH-0003", "Võ Văn Tiền");
        await Host.PlotAsync(h1, "Vườn rau Nguyễn Thị Xuân", 1.9m, 15m);
        await Host.PlotAsync(h2, "Vườn rau Lê Văn Lý", 2m, 15m);
        await Host.PlotAsync(h3, "Vườn rau Võ Văn Tiền", 0.6m, isActive: false);

        (await Api.ItemsAsync("plots?searchText=ly")).Strings("householdCode").ShouldBe(["NH-0002"], "VAC-AC-01.2");
        (await Api.ItemsAsync("plots?searchText=nh-0003.001")).Count.ShouldBe(1, "tìm theo mã vườn");
        (await Api.ItemsAsync($"plots?householdId={h1}")).Strings("householdCode").ShouldBe(["NH-0001"], "VAC-AC-01.3");
        (await Api.ItemsAsync($"plots?productionGroupId={group}")).Count.ShouldBe(2, "tab Vườn của nhóm");
        (await Api.ItemsAsync($"plots?productionGroupId={group2}")).Count.ShouldBe(1);
        (await Api.ItemsAsync("plots?isActive=false")).Strings("householdCode").ShouldBe(["NH-0003"], "VAC-AC-01.3b");
        (await Api.ItemsAsync("plots?sortBy=areaHa&sortDescending=true")).Strings("householdCode").ShouldBe(["NH-0002", "NH-0001", "NH-0003"]);
        (await Api.ItemsAsync("plots?sortBy=householdName")).Count.ShouldBe(3);
        (await Api.ItemsAsync("plots?sortBy=productionCapacity")).Count.ShouldBe(3);
        (await Api.GetAsync("plots?sortBy=source")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);
        (await Api.GetAsync("plots?householdId=khong-phai-uuid")).Status.ShouldBe(HttpStatusCode.BadRequest);
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("plots", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("plots"),
        "get" => api.GetAsync($"plots/{existing}"),
        "create" => api.PostAsync("plots", OrganizationKit.PlotBody(existing, "N")),
        "update" => api.PutAsync($"plots/{existing}", OrganizationKit.PlotBody(null, "N", version: "1")),
        "delete" => api.DeleteAsync($"plots/{Guid.NewGuid()}"),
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

        (await Call(limited, call, Guid.NewGuid())).Status.ShouldBe(HttpStatusCode.Forbidden, call);
    }

    [Fact]
    public async Task AReadOnlyUser_ReadsButCannotWrite_VAC_AC_02_8()
    {
        var (_, h1, _) = await SetupAsync();
        var id = await Host.PlotAsync(h1);
        var reader = await Host.LoginWithPermissionsAsync("chi.doc", Key("read"));

        (await Call(reader, "list", id)).Status.ShouldBe(HttpStatusCode.OK);
        (await Call(reader, "get", id)).Status.ShouldBe(HttpStatusCode.OK);
        foreach (var call in new[] { "create", "update", "delete" })
            (await Call(reader, call, id)).Status.ShouldBe(HttpStatusCode.Forbidden, call);
    }
}
