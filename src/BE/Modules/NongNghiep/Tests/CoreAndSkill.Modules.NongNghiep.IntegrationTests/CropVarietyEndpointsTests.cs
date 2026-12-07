using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Giống cây trồng qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/crop-varieties.md (khuôn catalog.md, library.md); nghiệp vụ
// spec/nong-nghiep/giong-cay-trong/business-rules.md (GCT-AC-*). Cần Docker daemon. Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class CropVarietyEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private static readonly string[] ImportKeys = ["cropSpeciesCode", "code", "name", "unit", "description"];
    private static readonly string[] ImportLabels = ["Mã loài cây trồng", "Mã giống cây trồng", "Tên giống cây trồng", "Đơn vị tính", "Mô tả"];

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private async Task<(Guid Group, Guid Species)> SpeciesOfGroupAsync(string groupCode = "TT01.02", string speciesCode = "00221")
    {
        var group = await Host.GroupAsync(groupCode, "Cây rau");
        return (group, await Host.SpeciesAsync(group, speciesCode, "Tía tô"));
    }

    private static object Body(Guid species, string code, string name = "Tía tô lá tím", string unit = "kg", string? description = null, bool isActive = true, string? version = null)
        => new { cropSpeciesId = species, code, name, unit, description, isActive, version };

    // ---- Thêm, đọc ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Create_Returns201_AndTheRecordReadsBackWithTheSpeciesAndTheGroupOfTheSpecies()
    {
        var (group, species) = await SpeciesOfGroupAsync();

        var created = await Api.PostAsync("crop-varieties", Body(species, "ZZ-001", description: "Giống thử", unit: "Yến"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/crop-varieties/{created.CreatedId}");
        var data = (await Api.GetAsync($"crop-varieties/{created.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("ZZ-001");
        data.GetProperty("name").GetString().ShouldBe("Tía tô lá tím");
        data.GetProperty("unit").GetString().ShouldBe("yen", "nhãn Yến → mã");
        data.GetProperty("description").GetString().ShouldBe("Giống thử");
        data.GetProperty("cropSpeciesName").GetString().ShouldBe("Tía tô");
        data.GetProperty("cropSpeciesIsActive").GetBoolean().ShouldBeTrue();
        data.GetProperty("cropGroupId").GetString().ShouldBe(group.ToString(), "GCT-BR-01: nhóm là của loài");
        data.GetProperty("cropGroupName").GetString().ShouldBe("Cây rau");
        data.GetProperty("source").GetString().ShouldBe("ENTERPRISE");
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue("GCT-AC-02.1");
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey()
    {
        var (_, species) = await SpeciesOfGroupAsync();
        var inactive = await Host.SpeciesAsync(await Host.GroupAsync("G2"), "OLD", isActive: false);
        await Host.VarietyAsync(species, "GCT-001");

        var empty = await Api.PostAsync("crop-varieties", new { });
        var bad = await Api.PostAsync("crop-varieties", Body(species, "C", unit: "ha", description: new string('d', 1001)));
        var taken = await Api.PostAsync("crop-varieties", Body(species, " gct-001 "));
        var stopped = await Api.PostAsync("crop-varieties", Body(inactive, "NEW"));
        var missing = await Api.PostAsync("crop-varieties", Body(Guid.NewGuid(), "NEW"));

        foreach (var field in new[] { "CropSpeciesId", "Code", "Name", "Unit" })
            empty.FieldCodes(field).ShouldBe([CommonErrors.Required.Code], field);
        bad.FieldCodes("Unit").ShouldBe([CommonErrors.Format.Code], "ha không phải đơn vị tính của giống");
        bad.FieldCodes("Description").ShouldBe([CommonErrors.MaxLength.Code]);
        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"], "GCT-AC-02.3");
        stopped.FieldCodes("CropSpeciesId").ShouldBe(["NONGNGHIEP.CROP_VARIETY.CROP_SPECIES_INACTIVE"]);
        missing.FieldCodes("CropSpeciesId").ShouldBe(["NONGNGHIEP.CROP_VARIETY.CROP_SPECIES_NOT_FOUND"]);
        (await Api.ItemsAsync("crop-varieties")).Count.ShouldBe(1);
    }

    // ---- Danh sách ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task List_FiltersByGroupAndSpecies_SearchesWithoutAccents_AndSorts()
    {
        var (rau, tiato) = await SpeciesOfGroupAsync();
        var cu = await Host.GroupAsync("TT01.04", "Cây củ");
        var khoai = await Host.SpeciesAsync(cu, "00052", "Khoai lang");
        await Host.VarietyAsync(tiato, "GCT-001", "Tía tô lá tím");
        await Host.VarietyAsync(tiato, "GCT-002", "Tía tô lá xanh", isActive: false);
        await Host.VarietyAsync(khoai, "GCT-003", "Khoai lang tím");

        (await Api.ItemsAsync($"crop-varieties?cropGroupId={rau}")).Strings("code").ShouldBe(["GCT-001", "GCT-002"]);
        (await Api.ItemsAsync($"crop-varieties?cropSpeciesId={khoai}")).Strings("code").ShouldBe(["GCT-003"]);
        (await Api.ItemsAsync("crop-varieties?searchText=la%20tim")).Strings("code").ShouldBe(["GCT-001"], "tìm không dấu");
        (await Api.ItemsAsync("crop-varieties?isActive=false")).Strings("code").ShouldBe(["GCT-002"]);
        (await Api.ItemsAsync("crop-varieties?sortBy=cropSpeciesName")).Strings("cropSpeciesName").First().ShouldBe("Khoai lang");
        (await Api.ItemsAsync("crop-varieties?sortBy=name&sortDescending=true")).Strings("name").First().ShouldBe("Tía tô lá xanh");
        (await Api.GetAsync("crop-varieties?sortBy=scientificName")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);
    }

    // ---- Sửa, xoá ------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Update_ChangesTheFields_TheVersionGuardsIt_AndTheSpeciesRulesApply()
    {
        var (_, tiato) = await SpeciesOfGroupAsync();
        var cu = await Host.GroupAsync("TT01.04", "Cây củ");
        var khoai = await Host.SpeciesAsync(cu, "00052", "Khoai lang");
        var stopped = await Host.SpeciesAsync(cu, "OLD", isActive: false);
        var id = await Host.VarietyAsync(tiato, "GCT-001");
        await Host.VarietyAsync(tiato, "GCT-002");
        var version = (await Api.GetAsync($"crop-varieties/{id}")).Data.GetProperty("version").GetString();

        (await Api.PutAsync($"crop-varieties/{id}", Body(stopped, "GCT-001", version: version))).FieldCodes("CropSpeciesId")
            .ShouldBe(["NONGNGHIEP.CROP_VARIETY.CROP_SPECIES_INACTIVE"]);

        var ok = await Api.PutAsync($"crop-varieties/{id}", Body(khoai, "GCT-001B", "Đổi loài", "tan", "Mô tả mới", false, version));
        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"crop-varieties/{id}")).Data;
        data.GetProperty("cropSpeciesName").GetString().ShouldBe("Khoai lang");
        data.GetProperty("cropGroupName").GetString().ShouldBe("Cây củ");
        data.GetProperty("unit").GetString().ShouldBe("tan");
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();

        var stale = await Api.PutAsync($"crop-varieties/{id}", Body(khoai, "GCT-001B", version: version));
        stale.Status.ShouldBe(HttpStatusCode.Conflict, stale.Describe());

        var fresh = data.GetProperty("version").GetString();
        (await Api.PutAsync($"crop-varieties/{id}", Body(khoai, "gct-002", version: fresh))).FieldCodes("Code")
            .ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        (await Api.PutAsync($"crop-varieties/{Guid.NewGuid()}", Body(khoai, "X", version: fresh))).ErrorCode.ShouldBe("NONGNGHIEP.CROP_VARIETY.NOT_FOUND");
    }

    [Fact]
    public async Task Delete_IsSoft_ReleasesTheCode_AndLeavesAnAuditRow()
    {
        var (_, species) = await SpeciesOfGroupAsync();
        var id = await Host.VarietyAsync(species, "GCT-001");

        (await Api.DeleteAsync($"crop-varieties/{id}")).Status.ShouldBe(HttpStatusCode.OK, "GCT-AC-03.x");

        (await Api.GetAsync($"crop-varieties/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.PostAsync("crop-varieties", Body(species, "GCT-001"))).Status.ShouldBe(HttpStatusCode.Created, "xoá mềm không giữ mã");
        (await Host.AuditCountAsync("nong-nghiep.crop-variety.delete")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.crop-variety.create")).ShouldBe(2);
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("crop-varieties", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("crop-varieties"),
        "get" => api.GetAsync($"crop-varieties/{existing}"),
        "create" => api.PostAsync("crop-varieties", Body(existing, "PERM-1")),
        "update" => api.PutAsync($"crop-varieties/{existing}", Body(existing, "X", version: "1")),
        "delete" => api.DeleteAsync($"crop-varieties/{Guid.NewGuid()}"),
        "export" => api.GetAsync("crop-varieties/export"),
        "import-template" => api.PostAsync("crop-varieties/import/template"),
        "import" => api.PostFileAsync("crop-varieties/import", ImportFiles.Csv("Mã giống cây trồng", "A"), presentationJson: NongNghiepApi.Presentation(null)),
        "library" => api.GetAsync("crop-varieties/library"),
        "copy" => api.PostAsync("crop-varieties/library/copy", new { keys = new[] { "khong-co" } }),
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
        var existing = await Host.GroupAsync("PERM-0");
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
        var (rau, tiato) = await SpeciesOfGroupAsync();
        await Host.VarietyAsync(tiato, "GCT-001", "Tía tô lá tím");
        var cu = await Host.GroupAsync("TT01.04", "Cây củ");
        await Host.VarietyAsync(await Host.SpeciesAsync(cu, "00052", "Khoai lang"), "GCT-002", "Khoai lang tím", isActive: false);

        var lines = CatalogKit.CsvLines(await Api.GetAsync("crop-varieties/export"));

        lines[0].ShouldBe("Mã giống cây trồng,Tên giống cây trồng,Loài cây trồng,Nhóm cây trồng,Nguồn dữ liệu,Trạng thái");
        lines[1].ShouldBe("GCT-001,Tía tô lá tím,Tía tô,Cây rau,Doanh nghiệp,Hoạt động");
        lines[2].ShouldBe("GCT-002,Khoai lang tím,Khoai lang,Cây củ,Doanh nghiệp,Ngừng hoạt động");
        CatalogKit.CsvLines(await Api.GetAsync($"crop-varieties/export?cropGroupId={rau}")).Length.ShouldBe(2);
        (await Host.AuditCountAsync("nong-nghiep.crop-variety.export")).ShouldBe(2);
    }

    private static string Presentation()
        => NongNghiepApi.Presentation(ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second));

    [Fact]
    public async Task Import_AddsTheValidRows_AndReportsTheBadOnes_GCT_US_05()
    {
        var (_, species) = await SpeciesOfGroupAsync();
        await Host.VarietyAsync(species, "CO-SAN");
        var file = ImportFiles.Csv(
            string.Join(",", ImportLabels),
            "00221,GCT-1,Tía tô lá tím,kg,Mô tả",
            "00221,GCT-2,Tía tô lá xanh,Tạ,",
            "KHONG-CO,GCT-3,Loài lạ,kg,",
            "00221,co-san,Trùng,kg,",
            "00221,GCT-5,Sai đơn vị,ha,");

        var reply = await Api.PostFileAsync("crop-varieties/import", file, presentationJson: Presentation());
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var outcome = await ImportRunner.RunAsync(Host, Guid.Parse(reply.Data.GetProperty("jobId").GetString()!));

        outcome.Succeeded.ShouldBe(2);
        outcome.FailedCount.ShouldBe(3);
        (await Api.ItemsAsync("crop-varieties")).Strings("code").ShouldBe(["CO-SAN", "GCT-1", "GCT-2"]);
        var template = await Api.PostAsync("crop-varieties/import/template", new { presentation = new { labels = ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second) } });
        (await ImportFiles.ReadAsync(Host, template.Bytes)).Headers.ShouldBe(ImportLabels, "GCT-AC: loài, mã, tên, đơn vị tính, mô tả — không ảnh");
    }

    // ---- Thư viện mẫu RỖNG ở bản đầu --------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheLibraryBox_IsEmptyInTheFirstRelease_AndCopyingAnyKeyIsRefused_GCT_AC_08_1()
    {
        var box = await Api.GetAsync("crop-varieties/library");
        var added = await Api.GetAsync("crop-varieties/library?added=true");
        var copy = await Api.PostAsync("crop-varieties/library/copy", new { keys = new[] { "crop-variety.nao-do" } });

        box.Status.ShouldBe(HttpStatusCode.OK, box.Describe());
        box.Data.GetProperty("totalCount").GetInt32().ShouldBe(0, "CH-TB-17");
        box.Data.GetProperty("items").GetArrayLength().ShouldBe(0);
        added.Data.GetProperty("totalCount").GetInt32().ShouldBe(0);
        copy.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, copy.Describe());
        copy.ErrorCode.ShouldBe("NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND");
    }
}
