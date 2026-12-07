using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Doanh nghiệp vật tư đầu vào qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/input-suppliers.md; nghiệp vụ spec/nong-nghiep/doanh-nghiep-vat-tu/business-rules.md
// (DNV-AC-*). Chỉ năm endpoint CRUD: không xuất, nhập, thư viện. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class InputSupplierEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static object Body(
        string code, string name = "Công ty TNHH Nông nghiệp Hùng Cường", string? address = null, string? phone = null, string? taxCode = null, bool isActive = true, string? version = null)
        => new { code, name, address, phone, taxCode, isActive, version };

    [Fact]
    public async Task Create_Returns201_AndTheRecordReadsBackWithEveryField_DNV_AC_02_1()
    {
        var created = await Api.PostAsync("input-suppliers", Body(" DN-001 ", "  Công ty  A ", "Cần Thơ", "+84 292 123456", "0312345678"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/input-suppliers/{created.CreatedId}");
        var data = (await Api.GetAsync($"input-suppliers/{created.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("DN-001");
        data.GetProperty("name").GetString().ShouldBe("Công ty A");
        data.GetProperty("address").GetString().ShouldBe("Cần Thơ");
        data.GetProperty("phone").GetString().ShouldBe("+84 292 123456");
        data.GetProperty("taxCode").GetString().ShouldBe("0312345678");
        data.GetProperty("source").GetString().ShouldBe("ENTERPRISE");
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue();
    }

    [Fact]
    public async Task Create_WithOptionalFieldsEmpty_Succeeds_DNV_AC_02_7_AndTwoSuppliersMayShareAName_DNV_AC_02_4()
    {
        (await Api.PostAsync("input-suppliers", Body("DN-1"))).Status.ShouldBe(HttpStatusCode.Created);
        (await Api.PostAsync("input-suppliers", Body("DN-2"))).Status.ShouldBe(HttpStatusCode.Created, "tên được trùng (CH-BR-06)");
        (await Api.ItemsAsync("input-suppliers")).Count.ShouldBe(2);
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey()
    {
        await Host.SupplierAsync("DN-001");

        var empty = await Api.PostAsync("input-suppliers", new { });
        var badPhone = await Api.PostAsync("input-suppliers", Body("C", phone: "abc"));
        var longPhone = await Api.PostAsync("input-suppliers", Body("C2", phone: new string('1', 21)));
        var longText = await Api.PostAsync("input-suppliers", Body("C3", address: new string('a', 301), taxCode: new string('t', 21)));
        var taken = await Api.PostAsync("input-suppliers", Body(" dn-001 "));

        foreach (var field in new[] { "Code", "Name" })
            empty.FieldCodes(field).ShouldBe([CommonErrors.Required.Code], field);
        badPhone.FieldCodes("Phone").ShouldBe([CommonErrors.Format.Code], "DNV-AC-02.8");
        longPhone.FieldCodes("Phone").ShouldBe([CommonErrors.MaxLength.Code]);
        longText.FieldCodes("Address").ShouldBe([CommonErrors.MaxLength.Code]);
        longText.FieldCodes("TaxCode").ShouldBe([CommonErrors.MaxLength.Code]);
        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"], "DNV-AC-02.3");
        (await Api.ItemsAsync("input-suppliers")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task List_SearchesCodeOrNameWithoutAccents_FiltersByActive_AndSorts_DNV_AC_01_2()
    {
        await Host.SupplierAsync("DN-001", "Công ty TNHH Nông nghiệp Hùng Cường");
        await Host.SupplierAsync("DN-002", "Công ty CP ACE Biochem Việt Nam", isActive: false);

        (await Api.ItemsAsync("input-suppliers?searchText=ace")).Strings("code").ShouldBe(["DN-002"]);
        (await Api.ItemsAsync("input-suppliers?searchText=hung%20cuong")).Strings("code").ShouldBe(["DN-001"]);
        (await Api.ItemsAsync("input-suppliers?isActive=true")).Strings("code").ShouldBe(["DN-001"]);
        (await Api.ItemsAsync("input-suppliers?sortBy=name&sortDescending=true")).Strings("code").First().ShouldBe("DN-001");
        (await Api.ItemsAsync("input-suppliers?sortBy=phone")).Count.ShouldBe(2);
        (await Api.GetAsync("input-suppliers?sortBy=class")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);
    }

    [Fact]
    public async Task Update_ChangesTheFields_TheVersionGuardsIt()
    {
        var id = await Host.SupplierAsync("DN-001");
        await Host.SupplierAsync("DN-002");
        var version = (await Api.GetAsync($"input-suppliers/{id}")).Data.GetProperty("version").GetString();

        var ok = await Api.PutAsync($"input-suppliers/{id}", Body("DN-001B", "Tên mới", "Địa chỉ mới", "0292 123", "123", false, version));
        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"input-suppliers/{id}")).Data;
        data.GetProperty("address").GetString().ShouldBe("Địa chỉ mới");
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();

        (await Api.PutAsync($"input-suppliers/{id}", Body("DN-001B", version: version))).Status.ShouldBe(HttpStatusCode.Conflict);
        var fresh = data.GetProperty("version").GetString();
        (await Api.PutAsync($"input-suppliers/{id}", Body("dn-002", version: fresh))).FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        (await Api.PutAsync($"input-suppliers/{id}", Body("DN-001B", phone: "x", version: fresh))).FieldCodes("Phone").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PutAsync($"input-suppliers/{Guid.NewGuid()}", Body("X", version: fresh))).ErrorCode.ShouldBe("NONGNGHIEP.INPUT_SUPPLIER.NOT_FOUND");
    }

    [Fact]
    public async Task Delete_IsSoft_AndLeavesAnAuditRow_ButIsRefusedWhileAPesticideOrFertilizerUsesIt_DNV_AC_02_5()
    {
        var free = await Host.SupplierAsync("DN-FREE");
        var used = await Host.SupplierAsync("DN-USED", "Đang dùng");
        var pesticide = await Host.PesticideAsync(used, "THUOC-001");
        await Host.PesticideAsync(used, "THUOC-002");
        await Host.FertilizerAsync(used, "PB-001");

        (await Api.DeleteAsync($"input-suppliers/{free}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync($"input-suppliers/{free}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.PostAsync("input-suppliers", Body("DN-FREE"))).Status.ShouldBe(HttpStatusCode.Created, "xoá mềm không giữ mã");

        var refused = await Api.DeleteAsync($"input-suppliers/{used}");
        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.INPUT_SUPPLIER.IN_USE");
        var parameters = refused.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("Name").GetString().ShouldBe("Đang dùng");
        parameters.GetProperty("PesticideCount").GetString().ShouldBe("2");
        parameters.GetProperty("FertilizerCount").GetString().ShouldBe("1");

        (await Api.DeleteAsync($"pesticides/{pesticide}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.DeleteAsync($"input-suppliers/{used}")).Envelope.GetProperty("error").GetProperty("messageParams")
            .GetProperty("PesticideCount").GetString().ShouldBe("1", "thuốc đã xoá không còn bị đếm");
        (await Host.AuditCountAsync("nong-nghiep.input-supplier.delete")).ShouldBe(1);
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("input-suppliers", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("input-suppliers"),
        "get" => api.GetAsync($"input-suppliers/{existing}"),
        "create" => api.PostAsync("input-suppliers", Body("PERM-1")),
        "update" => api.PutAsync($"input-suppliers/{existing}", Body("X", version: "1")),
        "delete" => api.DeleteAsync($"input-suppliers/{Guid.NewGuid()}"),
        _ => throw new ArgumentOutOfRangeException(nameof(call)),
    };

    private static readonly string[] CallNames = ["list", "get", "create", "update", "delete"];

    public static IEnumerable<object[]> Calls => CallNames.Select(call => new object[] { call });

    [Theory]
    [MemberData(nameof(Calls))]
    public async Task AnAnonymousCaller_Gets401_OnEveryEndpoint(string call)
    {
        var reply = await Call(Host.Anonymous(), call, Guid.NewGuid());

        reply.Status.ShouldBe(HttpStatusCode.Unauthorized, $"{call}: {reply.Describe()}");
    }

    [Theory]
    [MemberData(nameof(Calls))]
    public async Task AUserWithoutAnyModuleKey_Gets403_OnEveryEndpoint(string call)
    {
        var limited = await Host.LoginWithPermissionsAsync("khong.quyen", "core.user.read");

        var reply = await Call(limited, call, Guid.NewGuid());

        reply.Status.ShouldBe(HttpStatusCode.Forbidden, $"{call}: {reply.Describe()}");
    }

    [Theory]
    [InlineData("read", new[] { "list", "get" })]
    [InlineData("create", new[] { "create" })]
    [InlineData("update", new[] { "update" })]
    [InlineData("delete", new[] { "delete" })]
    public async Task AUserWithExactlyOneKey_PassesTheEndpointsOfThatKey_AndIsRefusedTheOthers(string action, string[] allowedCalls)
    {
        var existing = await Host.SupplierAsync("PERM-0");
        var user = await Host.LoginWithPermissionsAsync($"mot.khoa.{action}", Key(action));

        foreach (var call in CallNames)
        {
            var reply = await Call(user, call, existing);
            if (allowedCalls.Contains(call))
                reply.Status.ShouldNotBe(HttpStatusCode.Forbidden, $"{action} → {call}: {reply.Describe()}");
            else
                reply.Status.ShouldBe(HttpStatusCode.Forbidden, $"{action} → {call}: {reply.Describe()}");
        }
    }

    [Theory]
    [InlineData("input-suppliers/export")]
    [InlineData("input-suppliers/library")]
    public async Task ThereIsNoExportNorLibraryEndpoint_ForSuppliers(string path)
    {
        var reply = await Api.GetAsync(path);

        reply.Status.ShouldNotBe(HttpStatusCode.OK, "doanh nghiệp vật tư không có xuất, thư viện (card input-suppliers.md)");
    }
}
