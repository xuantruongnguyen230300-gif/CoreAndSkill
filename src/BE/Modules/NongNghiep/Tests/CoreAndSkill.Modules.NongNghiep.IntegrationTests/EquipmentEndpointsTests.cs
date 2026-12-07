using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Thiết bị – dụng cụ qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/equipment.md (khuôn catalog.md, library.md); nghiệp vụ
// spec/nong-nghiep/thiet-bi-dung-cu/business-rules.md (TDC-AC-*). Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class EquipmentEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private static readonly string[] ImportKeys = ["code", "name", "equipmentClass", "unit", "description"];
    private static readonly string[] ImportLabels =
        ["Mã thiết bị - dụng cụ", "Tên thiết bị - dụng cụ", "Phân loại thiết bị - dụng cụ", "Đơn vị tính", "Mô tả"];

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static object Body(
        string code, string name = "Bình xịt điện 16 lít", string equipmentClass = "EQUIPMENT_TOOL", string unit = "bao", string? description = null, bool isActive = true, string? version = null)
        => new { code, name, equipmentClass, unit, description, isActive, version };

    [Fact]
    public async Task Create_Returns201_AndTheRecordReadsBackWithEveryField_TDC_AC_02_1()
    {
        var created = await Api.PostAsync("equipment", Body(" ZZ-003 ", "Cuốc", "Thiết bị, công cụ", "Thùng", "Dụng cụ cầm tay"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/equipment/{created.CreatedId}");
        var data = (await Api.GetAsync($"equipment/{created.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("ZZ-003");
        data.GetProperty("equipmentClass").GetString().ShouldBe("EQUIPMENT_TOOL", "nhãn → mã");
        data.GetProperty("unit").GetString().ShouldBe("thung", "nhãn Thùng → mã");
        data.GetProperty("description").GetString().ShouldBe("Dụng cụ cầm tay");
        data.GetProperty("source").GetString().ShouldBe("ENTERPRISE");
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue();
    }

    [Theory]
    [InlineData("yen")]
    [InlineData("ta")]
    [InlineData("kg")]
    [InlineData("tan")]
    [InlineData("ml")]
    [InlineData("lit")]
    [InlineData("m3")]
    [InlineData("bao")]
    [InlineData("thung")]
    [InlineData("chai")]
    [InlineData("lo")]
    [InlineData("ong")]
    public async Task EveryOneOfTheTwelveUnits_IsAccepted_TDC_AC_02_9(string unit)
    {
        var created = await Api.PostAsync("equipment", Body("U-" + unit, unit: unit));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        (await Api.GetAsync($"equipment/{created.CreatedId}")).Data.GetProperty("unit").GetString().ShouldBe(unit);
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey()
    {
        await Host.EquipmentAsync("TB-001");

        var empty = await Api.PostAsync("equipment", new { });
        var badChoices = await Api.PostAsync("equipment", Body("C", equipmentClass: "KHAC", unit: "ha"));
        var longDescription = await Api.PostAsync("equipment", Body("C2", description: new string('d', 1001)));
        var taken = await Api.PostAsync("equipment", Body(" tb-001 "));

        foreach (var field in new[] { "Code", "Name", "EquipmentClass", "Unit" })
            empty.FieldCodes(field).ShouldBe([CommonErrors.Required.Code], field);
        badChoices.FieldCodes("EquipmentClass").ShouldBe([CommonErrors.Format.Code]);
        badChoices.FieldCodes("Unit").ShouldBe([CommonErrors.Format.Code], "ha không phải đơn vị tính của thiết bị");
        longDescription.FieldCodes("Description").ShouldBe([CommonErrors.MaxLength.Code]);
        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"], "TDC-AC-02.3");
        (await Api.ItemsAsync("equipment")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task List_SearchesWithoutAccents_FiltersByActive_AndSorts_TDC_AC_01_2()
    {
        await Host.EquipmentAsync("TB-001", "Bình xịt điện 16 lít", "lit");
        await Host.EquipmentAsync("TB-002", "Kéo cắt tỉa", "bao", isActive: false);

        (await Api.ItemsAsync("equipment?searchText=binh")).Strings("code").ShouldBe(["TB-001"]);
        (await Api.ItemsAsync("equipment?isActive=false")).Strings("code").ShouldBe(["TB-002"]);
        (await Api.ItemsAsync("equipment?sortBy=unit&sortDescending=true")).Strings("code").First().ShouldBe("TB-001");
        (await Api.ItemsAsync("equipment?sortBy=name&sortDescending=true")).Strings("code").First().ShouldBe("TB-002");
        (await Api.GetAsync("equipment?sortBy=class")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);
    }

    [Fact]
    public async Task Update_ChangesTheFields_TheVersionGuardsIt()
    {
        var id = await Host.EquipmentAsync("TB-001");
        await Host.EquipmentAsync("TB-002");
        var version = (await Api.GetAsync($"equipment/{id}")).Data.GetProperty("version").GetString();

        var ok = await Api.PutAsync($"equipment/{id}", Body("TB-001B", "Tên mới", unit: "chai", description: "Mô tả", isActive: false, version: version));
        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"equipment/{id}")).Data;
        data.GetProperty("unit").GetString().ShouldBe("chai");
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();

        (await Api.PutAsync($"equipment/{id}", Body("TB-001B", version: version))).Status.ShouldBe(HttpStatusCode.Conflict);
        var fresh = data.GetProperty("version").GetString();
        (await Api.PutAsync($"equipment/{id}", Body("tb-002", version: fresh))).FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        (await Api.PutAsync($"equipment/{Guid.NewGuid()}", Body("X", version: fresh))).ErrorCode.ShouldBe("NONGNGHIEP.EQUIPMENT.NOT_FOUND");
    }

    [Fact]
    public async Task Delete_IsSoft_ReleasesTheCode_AndLeavesAnAuditRow()
    {
        var id = await Host.EquipmentAsync("TB-001");

        (await Api.DeleteAsync($"equipment/{id}")).Status.ShouldBe(HttpStatusCode.OK, "TDC-AC-03.5");

        (await Api.GetAsync($"equipment/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.PostAsync("equipment", Body("TB-001"))).Status.ShouldBe(HttpStatusCode.Created, "xoá mềm không giữ mã");
        (await Host.AuditCountAsync("nong-nghiep.equipment.delete")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.equipment.create")).ShouldBe(2);
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("equipment", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("equipment"),
        "get" => api.GetAsync($"equipment/{existing}"),
        "create" => api.PostAsync("equipment", Body("PERM-1")),
        "update" => api.PutAsync($"equipment/{existing}", Body("X", version: "1")),
        "delete" => api.DeleteAsync($"equipment/{Guid.NewGuid()}"),
        "export" => api.GetAsync("equipment/export"),
        "import-template" => api.PostAsync("equipment/import/template"),
        "import" => api.PostFileAsync("equipment/import", ImportFiles.Csv("Mã thiết bị - dụng cụ", "A"), presentationJson: NongNghiepApi.Presentation(null)),
        "library" => api.GetAsync("equipment/library"),
        "copy" => api.PostAsync("equipment/library/copy", new { keys = new[] { "khong-co" } }),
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
        var existing = await Host.EquipmentAsync("PERM-0");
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
        await Host.EquipmentAsync("TB-001", "Bình xịt", "lit");
        await Host.EquipmentAsync("TB-002", "Kéo cắt tỉa", "thung", isActive: false);

        var lines = CatalogKit.CsvLines(await Api.GetAsync("equipment/export"));

        lines[0].ShouldBe("Mã thiết bị - dụng cụ,Tên thiết bị - dụng cụ,Đơn vị tính,Nguồn dữ liệu,Trạng thái");
        lines[1].ShouldBe("TB-001,Bình xịt,lít,Doanh nghiệp,Hoạt động");
        lines[2].ShouldBe("TB-002,Kéo cắt tỉa,thùng,Doanh nghiệp,Ngừng hoạt động");
        CatalogKit.CsvLines(await Api.GetAsync("equipment/export?isActive=false")).Length.ShouldBe(2);
        (await Host.AuditCountAsync("nong-nghiep.equipment.export")).ShouldBe(2);
    }

    private static string Presentation()
        => NongNghiepApi.Presentation(ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second));

    [Fact]
    public async Task Import_AddsTheValidRows_AndReportsTheBadOnes_TDC_US_05()
    {
        await Host.EquipmentAsync("CO-SAN");
        var file = ImportFiles.Csv(
            string.Join(",", ImportLabels),
            "TB-1,Cuốc,\"Thiết bị, công cụ\",Bao,Mô tả",
            "TB-2,Xẻng,EQUIPMENT_TOOL,lít,",
            "TB-3,Sai đơn vị,EQUIPMENT_TOOL,ha,",
            "co-san,Trùng,EQUIPMENT_TOOL,bao,",
            "TB-5,,EQUIPMENT_TOOL,bao,");

        var reply = await Api.PostFileAsync("equipment/import", file, presentationJson: Presentation());
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var outcome = await ImportRunner.RunAsync(Host, Guid.Parse(reply.Data.GetProperty("jobId").GetString()!));

        outcome.Succeeded.ShouldBe(2);
        outcome.FailedCount.ShouldBe(3);
        (await Api.ItemsAsync("equipment")).Strings("code").ShouldBe(["CO-SAN", "TB-1", "TB-2"]);
        var template = await Api.PostAsync("equipment/import/template", new { presentation = new { labels = ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second) } });
        (await ImportFiles.ReadAsync(Host, template.Bytes)).Headers.ShouldBe(ImportLabels, "TDC-AC-05.1: không cột ảnh");
    }

    // ---- Thư viện mẫu RỖNG ở bản đầu --------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheLibraryBox_IsEmptyInTheFirstRelease_AndCopyingAnyKeyIsRefused_TDC_AC_04_4()
    {
        var box = await Api.GetAsync("equipment/library");
        var copy = await Api.PostAsync("equipment/library/copy", new { keys = new[] { "equipment.nao-do" } });

        box.Status.ShouldBe(HttpStatusCode.OK, box.Describe());
        box.Data.GetProperty("totalCount").GetInt32().ShouldBe(0, "CH-TB-17");
        copy.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, copy.Describe());
        copy.ErrorCode.ShouldBe("NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND");
    }
}
