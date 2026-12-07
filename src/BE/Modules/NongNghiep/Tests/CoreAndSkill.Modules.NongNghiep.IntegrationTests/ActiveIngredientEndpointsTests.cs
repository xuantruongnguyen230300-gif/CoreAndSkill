using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Hoạt chất / thành phần qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/active-ingredients.md (khuôn catalog.md, library.md); nghiệp vụ
// spec/nong-nghiep/hoat-chat/business-rules.md (HC-AC-*). Cần Docker daemon. Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class ActiveIngredientEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private static readonly string[] ImportKeys = ["code", "name", "materialGroup", "materialClass", "citation", "controlStatus", "description"];
    private static readonly string[] ImportLabels =
        ["Mã hoạt chất / thành phần", "Tên hoạt chất / thành phần", "Nhóm vật tư", "Phân loại vật tư", "Nguồn trích dẫn", "Tình trạng kiểm soát", "Mô tả"];

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static object Body(
        string code, string name = "Abamectin", string? group = "PESTICIDE", string? materialClass = "INSECTICIDE", string? controlStatus = "RESTRICTED",
        string? citation = null, string? description = null, bool isActive = true, string? version = null)
        => new { code, name, materialGroup = group, materialClass, citation, controlStatus, description, isActive, version };

    // ---- Thêm, đọc ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Create_Returns201_AndTheRecordReadsBackWithEveryField_HC_AC_02_1()
    {
        var created = await Api.PostAsync("active-ingredients", Body(" HC-001 ", "  Abamectin  ", "Thuốc bảo vệ thực vật", "Thuốc trừ sâu", "Hạn chế", "Nguồn A", "Mô tả"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/active-ingredients/{created.CreatedId}");
        var data = (await Api.GetAsync($"active-ingredients/{created.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("HC-001");
        data.GetProperty("name").GetString().ShouldBe("Abamectin");
        data.GetProperty("materialGroup").GetString().ShouldBe("PESTICIDE", "nhãn → mã");
        data.GetProperty("materialClass").GetString().ShouldBe("INSECTICIDE");
        data.GetProperty("controlStatus").GetString().ShouldBe("RESTRICTED");
        data.GetProperty("citation").GetString().ShouldBe("Nguồn A");
        data.GetProperty("source").GetString().ShouldBe("ENTERPRISE");
        data.GetProperty("libraryKey").ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null);
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue();
        data.GetProperty("version").GetString().ShouldNotBeNullOrEmpty();
    }

    [Fact]
    public async Task Create_WithOnlyCodeAndName_StoresNullChoices_AndCodesRepeatAcrossTenantsOnly()
    {
        var minimal = await Api.PostAsync("active-ingredients", new { code = "HC-MIN", name = "Tối thiểu" });
        minimal.Status.ShouldBe(HttpStatusCode.Created, minimal.Describe());
        var data = (await Api.GetAsync($"active-ingredients/{minimal.CreatedId}")).Data;
        data.GetProperty("materialGroup").ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null);
        data.GetProperty("materialClass").ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null);
        data.GetProperty("controlStatus").ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null);

        var other = await Host.CreateOtherTenantAsync();
        var otherResult = await Host.InScopeAsync(
            other, sp => sp.GetRequiredService<ISender>().Send(new CreateActiveIngredientCommand("HC-MIN", "Đơn vị khác", null, null, null, null, null)));
        otherResult.IsSuccess.ShouldBeTrue("HC-AC-02.4: hai đơn vị độc lập");
        (await Api.ItemsAsync("active-ingredients")).Count.ShouldBe(1, "CH-BR-01: không thấy bản của đơn vị khác");
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey()
    {
        await Host.IngredientAsync("HC-001");

        var empty = await Api.PostAsync("active-ingredients", new { });
        var badChoices = await Api.PostAsync("active-ingredients", Body("C", "N", group: "KHAC", materialClass: "XXX", controlStatus: "YYY"));
        var classWithoutGroup = await Api.PostAsync("active-ingredients", Body("C2", "N", group: null, materialClass: "INSECTICIDE"));
        var classOfOtherGroup = await Api.PostAsync("active-ingredients", Body("C3", "N", group: "FERTILIZER", materialClass: "INSECTICIDE"));
        var tooLong = await Api.PostAsync("active-ingredients", Body("C4", "N", citation: new string('c', 501), description: new string('d', 1001)));
        var taken = await Api.PostAsync("active-ingredients", Body(" hc-001 "));

        foreach (var field in new[] { "Code", "Name" })
            empty.FieldCodes(field).ShouldBe([CommonErrors.Required.Code], field);
        badChoices.FieldCodes("MaterialGroup").ShouldBe([CommonErrors.Format.Code]);
        badChoices.FieldCodes("MaterialClass").ShouldBe([CommonErrors.Format.Code]);
        badChoices.FieldCodes("ControlStatus").ShouldBe([CommonErrors.Format.Code]);
        classWithoutGroup.FieldCodes("MaterialClass").ShouldBe([CommonErrors.Format.Code], "HC-BR-02: chưa chọn nhóm thì không có phân loại");
        classOfOtherGroup.FieldCodes("MaterialClass").ShouldBe([CommonErrors.Format.Code], "phân loại thuốc không thuộc nhóm phân bón");
        tooLong.FieldCodes("Citation").ShouldBe([CommonErrors.MaxLength.Code]);
        tooLong.FieldCodes("Description").ShouldBe([CommonErrors.MaxLength.Code]);
        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"], "HC-AC-02.3");
        (await Api.ItemsAsync("active-ingredients")).Count.ShouldBe(1);
    }

    // ---- Danh sách ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task List_FiltersByGroupAndClass_SearchesWithoutAccents_AndSorts()
    {
        await Host.IngredientAsync("HC-001", "Abamectin", "PESTICIDE", "INSECTICIDE", "BANNED");
        await Host.IngredientAsync("HC-002", "Chlorpyrifos Ethyl", "PESTICIDE", "FUNGICIDE", isActive: false);
        await Host.IngredientAsync("HC-003", "Đạm (N)", "FERTILIZER", "INORGANIC");

        (await Api.ItemsAsync("active-ingredients?materialGroup=PESTICIDE")).Strings("code").ShouldBe(["HC-001", "HC-002"]);
        (await Api.ItemsAsync("active-ingredients?materialGroup=PESTICIDE&materialClass=FUNGICIDE")).Strings("code").ShouldBe(["HC-002"]);
        (await Api.ItemsAsync("active-ingredients?searchText=dam")).Strings("code").ShouldBe(["HC-003"], "tìm không dấu");
        (await Api.ItemsAsync("active-ingredients?searchText=aba")).Strings("code").ShouldBe(["HC-001"], "HC-AC-01.2");
        (await Api.ItemsAsync("active-ingredients?isActive=false")).Strings("code").ShouldBe(["HC-002"]);
        (await Api.ItemsAsync("active-ingredients?sortBy=materialClass&sortDescending=true")).Strings("code").First().ShouldBe("HC-001", "INSECTICIDE đứng trước INORGANIC, FUNGICIDE khi giảm dần");
        (await Api.ItemsAsync("active-ingredients?sortBy=controlStatus")).Strings("code").First().ShouldBe("HC-001");
        (await Api.GetAsync("active-ingredients?materialGroup=Phân bón")).FieldCodes("MaterialGroup").ShouldBe([CommonErrors.Format.Code], "bộ lọc chỉ nhận mã");
        (await Api.GetAsync("active-ingredients?materialClass=XXX")).FieldCodes("MaterialClass").ShouldBe([CommonErrors.Format.Code]);
        (await Api.GetAsync("active-ingredients?sortBy=class")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);
    }

    // ---- Sửa, xoá ------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Update_ChangesTheFields_TheVersionGuardsIt_AndTheClassFollowsTheGroup()
    {
        var id = await Host.IngredientAsync("HC-001", "Abamectin", "PESTICIDE", "INSECTICIDE");
        await Host.IngredientAsync("HC-002");
        var version = (await Api.GetAsync($"active-ingredients/{id}")).Data.GetProperty("version").GetString();

        (await Api.PutAsync($"active-ingredients/{id}", Body("HC-001", group: "FERTILIZER", materialClass: "INSECTICIDE", version: version)))
            .FieldCodes("MaterialClass").ShouldBe([CommonErrors.Format.Code], "HC-AC-02.12: đổi nhóm mà giữ phân loại cũ");

        var ok = await Api.PutAsync($"active-ingredients/{id}", Body("HC-001B", "Tên mới", "FERTILIZER", "FOLIAR", null, version: version, isActive: false));
        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"active-ingredients/{id}")).Data;
        data.GetProperty("materialGroup").GetString().ShouldBe("FERTILIZER");
        data.GetProperty("materialClass").GetString().ShouldBe("FOLIAR");
        data.GetProperty("controlStatus").ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null);
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();

        var stale = await Api.PutAsync($"active-ingredients/{id}", Body("HC-001B", version: version));
        stale.Status.ShouldBe(HttpStatusCode.Conflict, stale.Describe());

        var fresh = data.GetProperty("version").GetString();
        (await Api.PutAsync($"active-ingredients/{id}", Body("hc-002", version: fresh))).FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        (await Api.PutAsync($"active-ingredients/{Guid.NewGuid()}", Body("X", version: fresh))).ErrorCode.ShouldBe("NONGNGHIEP.ACTIVE_INGREDIENT.NOT_FOUND");
    }

    [Fact]
    public async Task Delete_IsSoft_ReleasesTheCode_AndLeavesAnAuditRow()
    {
        var id = await Host.IngredientAsync("HC-001");

        (await Api.DeleteAsync($"active-ingredients/{id}")).Status.ShouldBe(HttpStatusCode.OK, "HC-AC-03.5");

        (await Api.GetAsync($"active-ingredients/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.PostAsync("active-ingredients", Body("HC-001"))).Status.ShouldBe(HttpStatusCode.Created, "xoá mềm không giữ mã");
        (await Host.AuditCountAsync("nong-nghiep.active-ingredient.delete")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.active-ingredient.create")).ShouldBe(2);
    }

    [Fact]
    public async Task Delete_IsRefused_WhileAPesticideOrAFertilizerUsesTheIngredient_HC_AC_03_6()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var shared = await Host.IngredientAsync("HC-001", "Dùng chung");
        var free = await Host.IngredientAsync("HC-002", "Chưa dùng");
        var twoRows = new[] { new MaterialIngredientRow(shared, 18, "g/l", true), new MaterialIngredientRow(await Host.IngredientAsync("HC-003"), null, "%") };
        var pesticide = await Host.PesticideAsync(supplier, "THUOC-001", ingredients: twoRows);
        await Host.PesticideAsync(supplier, "THUOC-002", ingredients: [new MaterialIngredientRow(shared, 1, "%")]);
        await Host.FertilizerAsync(supplier, "PB-001", ingredients: [new MaterialIngredientRow(shared, 16, "%")]);

        var refused = await Api.DeleteAsync($"active-ingredients/{shared}");

        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.ACTIVE_INGREDIENT.IN_USE");
        var parameters = refused.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("Name").GetString().ShouldBe("Dùng chung");
        parameters.GetProperty("PesticideCount").GetString().ShouldBe("2", "mỗi thuốc đếm một lần");
        parameters.GetProperty("FertilizerCount").GetString().ShouldBe("1");
        (await Api.DeleteAsync($"active-ingredients/{free}")).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.DeleteAsync($"pesticides/{pesticide}")).Status.ShouldBe(HttpStatusCode.OK);
        var stillUsed = await Api.DeleteAsync($"active-ingredients/{shared}");
        stillUsed.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("PesticideCount").GetString().ShouldBe("1", "thuốc đã xoá không còn bị đếm");
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("active-ingredients", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("active-ingredients"),
        "get" => api.GetAsync($"active-ingredients/{existing}"),
        "create" => api.PostAsync("active-ingredients", Body("PERM-1")),
        "update" => api.PutAsync($"active-ingredients/{existing}", Body("X", version: "1")),
        "delete" => api.DeleteAsync($"active-ingredients/{Guid.NewGuid()}"),
        "export" => api.GetAsync("active-ingredients/export"),
        "import-template" => api.PostAsync("active-ingredients/import/template"),
        "import" => api.PostFileAsync("active-ingredients/import", ImportFiles.Csv("Mã hoạt chất / thành phần", "A"), presentationJson: NongNghiepApi.Presentation(null)),
        "library" => api.GetAsync("active-ingredients/library"),
        "copy" => api.PostAsync("active-ingredients/library/copy", new { keys = new[] { "khong-co" } }),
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
        var existing = await Host.IngredientAsync("PERM-0");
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
        await Host.IngredientAsync("HC-001", "Abamectin", "PESTICIDE", "INSECTICIDE", "BANNED");
        await Host.IngredientAsync("HC-002", "Đạm (N)", "FERTILIZER", "INORGANIC", isActive: false);
        await Host.IngredientAsync("HC-003", "Trống");

        var lines = CatalogKit.CsvLines(await Api.GetAsync("active-ingredients/export"));

        lines[0].ShouldBe("Mã hoạt chất / thành phần,Tên hoạt chất / thành phần,Nhóm vật tư,Phân loại vật tư,Tình trạng kiểm soát,Nguồn dữ liệu,Trạng thái");
        lines[1].ShouldBe("HC-001,Abamectin,Thuốc bảo vệ thực vật,Thuốc trừ sâu,Cấm,Doanh nghiệp,Hoạt động");
        lines[2].ShouldBe("HC-002,Đạm (N),Phân bón,Phân bón vô cơ,,Doanh nghiệp,Ngừng hoạt động");
        lines[3].ShouldBe("HC-003,Trống,,,,Doanh nghiệp,Hoạt động");
        CatalogKit.CsvLines(await Api.GetAsync("active-ingredients/export?materialGroup=FERTILIZER")).Length.ShouldBe(2);
        (await Host.AuditCountAsync("nong-nghiep.active-ingredient.export")).ShouldBe(2);
    }

    private static string Presentation()
        => NongNghiepApi.Presentation(ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second));

    [Fact]
    public async Task Import_AddsTheValidRows_AndReportsTheBadOnes_HC_US_05()
    {
        await Host.IngredientAsync("CO-SAN");
        var file = ImportFiles.Csv(
            string.Join(",", ImportLabels),
            "HC-1,Abamectin,Thuốc bảo vệ thực vật,Thuốc trừ sâu,,Cấm,",
            "HC-2,Đạm,Phân bón,Phân bón vô cơ,,,Mô tả",
            "HC-3,Chỉ tên,,,,,",
            "co-san,Trùng,,,,,",
            "HC-5,Sai loại,Phân bón,Thuốc trừ sâu,,,",
            "HC-6,Sai tình trạng,,,,Khác,");

        var reply = await Api.PostFileAsync("active-ingredients/import", file, presentationJson: Presentation());
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var outcome = await ImportRunner.RunAsync(Host, Guid.Parse(reply.Data.GetProperty("jobId").GetString()!));

        outcome.Succeeded.ShouldBe(3);
        outcome.FailedCount.ShouldBe(3);
        (await Api.ItemsAsync("active-ingredients")).Strings("code").ShouldBe(["CO-SAN", "HC-1", "HC-2", "HC-3"]);
        var template = await Api.PostAsync("active-ingredients/import/template", new { presentation = new { labels = ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second) } });
        (await ImportFiles.ReadAsync(Host, template.Bytes)).Headers.ShouldBe(ImportLabels, "HC-AC-05.1: không cột Lĩnh vực");
    }

    // ---- Thư viện mẫu RỖNG ở bản đầu --------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheLibraryBox_IsEmptyInTheFirstRelease_AndCopyingAnyKeyIsRefused()
    {
        var box = await Api.GetAsync("active-ingredients/library?materialGroup=PESTICIDE");
        var copy = await Api.PostAsync("active-ingredients/library/copy", new { keys = new[] { "active-ingredient.nao-do" } });

        box.Status.ShouldBe(HttpStatusCode.OK, box.Describe());
        box.Data.GetProperty("totalCount").GetInt32().ShouldBe(0, "CH-TB-17");
        copy.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, copy.Describe());
        copy.ErrorCode.ShouldBe("NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND");
    }
}
