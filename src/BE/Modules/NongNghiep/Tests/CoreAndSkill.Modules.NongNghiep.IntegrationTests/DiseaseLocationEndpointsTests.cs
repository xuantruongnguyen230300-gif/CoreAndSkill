using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Vị trí gây bệnh qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/disease-locations.md (khuôn catalog.md, library.md); nghiệp vụ
// spec/nong-nghiep/vi-tri-gay-benh/business-rules.md (VTG-AC-*). Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class DiseaseLocationEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private static readonly string[] ImportKeys = ["code", "name", "description"];
    private static readonly string[] ImportLabels = ["Mã vị trí gây bệnh", "Tên vị trí gây bệnh", "Mô tả"];

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static object Body(string code, string name = "Lá", string? description = null, bool isActive = true, string? version = null)
        => new { code, name, description, isActive, version };

    [Fact]
    public async Task Create_Returns201_AndTheRecordReadsBackWithEveryField_VTG_AC_02_1()
    {
        var created = await Api.PostAsync("disease-locations", Body(" VT-001 ", "  Lá   non ", "Phiến lá"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/disease-locations/{created.CreatedId}");
        var data = (await Api.GetAsync($"disease-locations/{created.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("VT-001");
        data.GetProperty("name").GetString().ShouldBe("Lá non");
        data.GetProperty("field").GetString().ShouldBe("CROP", "VTG-BR-01: lĩnh vực mặc định, không nhập");
        data.GetProperty("description").GetString().ShouldBe("Phiến lá");
        data.GetProperty("source").GetString().ShouldBe("ENTERPRISE");
        data.GetProperty("libraryKey").ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null);
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue();
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey()
    {
        await Host.DiseaseLocationAsync("VT-001");

        var empty = await Api.PostAsync("disease-locations", new { });
        var longDescription = await Api.PostAsync("disease-locations", Body("C2", description: new string('d', 1001)));
        var taken = await Api.PostAsync("disease-locations", Body(" vt-001 "));

        foreach (var field in new[] { "Code", "Name" })
            empty.FieldCodes(field).ShouldBe([CommonErrors.Required.Code], field);
        longDescription.FieldCodes("Description").ShouldBe([CommonErrors.MaxLength.Code]);
        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"], "VTG-AC-02.3");
        (await Api.ItemsAsync("disease-locations")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task List_SearchesWithoutAccents_FiltersByActive_AndSorts_VTG_AC_01_2()
    {
        await Host.DiseaseLocationAsync("VT-001", "Lá");
        await Host.DiseaseLocationAsync("VT-002", "Rễ", isActive: false);

        (await Api.ItemsAsync("disease-locations?searchText=la")).Strings("code").ShouldBe(["VT-001"]);
        (await Api.ItemsAsync("disease-locations?isActive=false")).Strings("code").ShouldBe(["VT-002"]);
        (await Api.ItemsAsync("disease-locations?sortBy=name&sortDescending=true")).Strings("code").First().ShouldBe("VT-002");
        (await Api.GetAsync("disease-locations?sortBy=class")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);
    }

    [Fact]
    public async Task Update_ChangesTheFields_TheVersionGuardsIt()
    {
        var id = await Host.DiseaseLocationAsync("VT-001");
        await Host.DiseaseLocationAsync("VT-002");
        var version = (await Api.GetAsync($"disease-locations/{id}")).Data.GetProperty("version").GetString();

        var ok = await Api.PutAsync($"disease-locations/{id}", Body("VT-001B", "Tên mới", "Mô tả", false, version));
        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"disease-locations/{id}")).Data;
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();
        data.GetProperty("description").GetString().ShouldBe("Mô tả");

        (await Api.PutAsync($"disease-locations/{id}", Body("VT-001B", version: version))).Status.ShouldBe(HttpStatusCode.Conflict);
        var fresh = data.GetProperty("version").GetString();
        (await Api.PutAsync($"disease-locations/{id}", Body("vt-002", version: fresh))).FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        (await Api.PutAsync($"disease-locations/{Guid.NewGuid()}", Body("X", version: fresh))).ErrorCode.ShouldBe("NONGNGHIEP.DISEASE_LOCATION.NOT_FOUND");
    }

    [Fact]
    public async Task Delete_IsSoft_ReleasesTheCode_AndLeavesAnAuditRow()
    {
        var id = await Host.DiseaseLocationAsync("VT-001");

        (await Api.DeleteAsync($"disease-locations/{id}")).Status.ShouldBe(HttpStatusCode.OK, "VTG-AC-03.5");

        (await Api.GetAsync($"disease-locations/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.PostAsync("disease-locations", Body("VT-001"))).Status.ShouldBe(HttpStatusCode.Created, "xoá mềm không giữ mã");
        (await Host.AuditCountAsync("nong-nghiep.disease-location.delete")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.disease-location.create")).ShouldBe(2);
    }

    [Fact]
    public async Task Delete_IsRefusedWhileADiseaseUsesTheLocation_VTG_AC_03_6()
    {
        var id = await Host.DiseaseLocationAsync("VT-001", "Lá");
        var disease = await Host.DiseaseAsync("DB-001", locationId: id);

        var refused = await Api.DeleteAsync($"disease-locations/{id}");

        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.DISEASE_LOCATION.IN_USE");
        var parameters = refused.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("Name").GetString().ShouldBe("Lá");
        parameters.GetProperty("DiseaseCount").GetString().ShouldBe("1");

        (await Api.DeleteAsync($"diseases/{disease}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.DeleteAsync($"disease-locations/{id}")).Status.ShouldBe(HttpStatusCode.OK, "hết dịch bệnh dùng thì xoá được");
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("disease-locations", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("disease-locations"),
        "get" => api.GetAsync($"disease-locations/{existing}"),
        "create" => api.PostAsync("disease-locations", Body("PERM-1")),
        "update" => api.PutAsync($"disease-locations/{existing}", Body("X", version: "1")),
        "delete" => api.DeleteAsync($"disease-locations/{Guid.NewGuid()}"),
        "export" => api.GetAsync("disease-locations/export"),
        "import-template" => api.PostAsync("disease-locations/import/template"),
        "import" => api.PostFileAsync("disease-locations/import", ImportFiles.Csv("Mã vị trí gây bệnh", "A"), presentationJson: NongNghiepApi.Presentation(null)),
        "library" => api.GetAsync("disease-locations/library"),
        "copy" => api.PostAsync("disease-locations/library/copy", new { keys = new[] { "khong-co" } }),
        _ => throw new ArgumentOutOfRangeException(nameof(call)),
    };

    private static readonly string[] CallNames = ["list", "get", "create", "update", "delete", "export", "import-template", "import", "library", "copy"];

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
    [InlineData("export", new[] { "export" })]
    [InlineData("import", new string[0])]
    [InlineData("add-from-system", new[] { "library" })]
    public async Task AUserWithExactlyOneKey_PassesTheEndpointsOfThatKey_AndIsRefusedTheOthers(string action, string[] allowedCalls)
    {
        var existing = await Host.DiseaseLocationAsync("PERM-0");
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

    // ---- Xuất, nhập -----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Export_WritesTheGridColumnsInVietnamese_ForTheFilteredRows()
    {
        await Host.DiseaseLocationAsync("VT-001", "Lá");
        await Host.DiseaseLocationAsync("VT-002", "Rễ", isActive: false);

        var lines = CatalogKit.CsvLines(await Api.GetAsync("disease-locations/export"));

        lines[0].ShouldBe("Mã vị trí gây bệnh,Tên vị trí gây bệnh,Lĩnh vực,Nguồn dữ liệu,Trạng thái");
        lines[1].ShouldBe("VT-001,Lá,Trồng trọt,Doanh nghiệp,Hoạt động");
        lines[2].ShouldBe("VT-002,Rễ,Trồng trọt,Doanh nghiệp,Ngừng hoạt động");
        CatalogKit.CsvLines(await Api.GetAsync("disease-locations/export?isActive=false")).Length.ShouldBe(2);
        (await Host.AuditCountAsync("nong-nghiep.disease-location.export")).ShouldBe(2);
    }

    private static string Presentation()
        => NongNghiepApi.Presentation(ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second));

    [Fact]
    public async Task Import_AddsTheValidRows_AndReportsTheBadOnes_VTG_US_05()
    {
        await Host.DiseaseLocationAsync("CO-SAN");
        var file = ImportFiles.Csv(
            string.Join(",", ImportLabels),
            "VT-1,Lá,Phiến",
            "VT-2,Rễ,",
            "co-san,Trùng,",
            "VT-4,,");

        var reply = await Api.PostFileAsync("disease-locations/import", file, presentationJson: Presentation());
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var outcome = await ImportRunner.RunAsync(Host, Guid.Parse(reply.Data.GetProperty("jobId").GetString()!));

        outcome.Succeeded.ShouldBe(2);
        outcome.FailedCount.ShouldBe(2);
        (await Api.ItemsAsync("disease-locations")).Strings("code").ShouldBe(["CO-SAN", "VT-1", "VT-2"]);
        var template = await Api.PostAsync("disease-locations/import/template", new { presentation = new { labels = ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second) } });
        (await ImportFiles.ReadAsync(Host, template.Bytes)).Headers.ShouldBe(ImportLabels, "VTG-AC-05.1: không cột ảnh, không lĩnh vực");
    }

    // ---- Thư viện mẫu RỖNG ở bản đầu --------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheLibraryBox_IsEmptyInTheFirstRelease_AndCopyingAnyKeyIsRefused_VTG_AC_08_1()
    {
        var box = await Api.GetAsync("disease-locations/library");
        var copy = await Api.PostAsync("disease-locations/library/copy", new { keys = new[] { "disease-location.nao-do" } });

        box.Status.ShouldBe(HttpStatusCode.OK, box.Describe());
        box.Data.GetProperty("totalCount").GetInt32().ShouldBe(0, "CH-TB-17");
        copy.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, copy.Describe());
        copy.ErrorCode.ShouldBe("NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND");
    }
}
