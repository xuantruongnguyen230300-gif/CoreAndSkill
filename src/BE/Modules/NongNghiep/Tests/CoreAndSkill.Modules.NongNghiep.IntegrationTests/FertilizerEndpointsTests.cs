using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Phân bón kèm bảng thành phần qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/fertilizers.md (khuôn catalog.md, library.md); nghiệp vụ
// spec/nong-nghiep/phan-bon/business-rules.md (PB-AC-*). Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class FertilizerEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private static readonly string[] ImportKeys =
        ["code", "name", "class", "unit", "dosageForm", "color", "distributionForm", "originCountry", "supplierCode", "citation", "description"];
    private static readonly string[] ImportLabels =
    [
        "Mã phân bón", "Tên phân bón", "Phân loại phân bón", "Đơn vị tính", "Dạng phân bón", "Màu sắc", "Hình thức lưu hành", "Xuất xứ", "Mã doanh nghiệp vật tư đầu vào", "Nguồn trích dẫn", "Mô tả",
    ];

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static object Body(
        Guid supplier,
        string code,
        string name = "Phân hữu cơ vi sinh A",
        string @class = "ORGANIC",
        string unit = "kg",
        string? dosageForm = null,
        string? color = null,
        string distributionForm = "PUBLISHED",
        string originCountry = "Việt Nam",
        object[]? ingredients = null,
        bool isActive = true,
        string? version = null)
        => new { code, name, @class, unit, dosageForm, color, distributionForm, originCountry, supplierId = supplier, isActive, ingredients, version };

    private static object Ingredient(Guid id, decimal? content = null, string unit = "%", bool isMain = false)
        => new { activeIngredientId = id, content, unit, isMain };

    [Fact]
    public async Task Create_Returns201_AndTheRecordReadsBackWithRowsSupplierAndEveryField_PB_AC_02_1()
    {
        var supplier = await Host.SupplierAsync("DN-001", "Công ty Hùng Cường");
        var nitrogen = await Host.IngredientAsync("HC-N", "Đạm (N)", "FERTILIZER", "INORGANIC");

        var created = await Api.PostAsync(
            "fertilizers",
            Body(supplier, " ZZ-001 ", "  Phân  NPK ", "Phân bón vô cơ", "Tạ", "Bột", "Xám", "Công bố lưu hành", "Việt Nam", [Ingredient(nitrogen, 16, "%", true)]));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/fertilizers/{created.CreatedId}");
        var data = (await Api.GetAsync($"fertilizers/{created.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("ZZ-001");
        data.GetProperty("name").GetString().ShouldBe("Phân NPK");
        data.GetProperty("class").GetString().ShouldBe("INORGANIC", "nhãn → mã");
        data.GetProperty("unit").GetString().ShouldBe("ta");
        data.GetProperty("color").GetString().ShouldBe("Xám");
        data.GetProperty("supplierName").GetString().ShouldBe("Công ty Hùng Cường");
        data.GetProperty("source").GetString().ShouldBe("ENTERPRISE");
        var row = data.GetProperty("ingredients").EnumerateArray().Single();
        row.GetProperty("activeIngredientName").GetString().ShouldBe("Đạm (N)");
        row.GetProperty("content").GetDecimal().ShouldBe(16);
        row.GetProperty("isMain").GetBoolean().ShouldBeTrue();
    }

    [Theory]
    [InlineData("INORGANIC")]
    [InlineData("ORGANIC")]
    [InlineData("BIOLOGICAL")]
    [InlineData("MICROBIAL")]
    [InlineData("FOLIAR")]
    public async Task EveryOneOfTheFiveClasses_IsAccepted_PB_AC_02_11(string classCode)
    {
        var supplier = await Host.SupplierAsync("DN-001");

        var created = await Api.PostAsync("fertilizers", Body(supplier, "C-" + classCode, @class: classCode));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey_PB_AC_02_2()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var stopped = await Host.SupplierAsync("DN-OLD", isActive: false);
        var good = await Host.IngredientAsync("HC-1");
        var stoppedIngredient = await Host.IngredientAsync("HC-OLD", isActive: false);
        await Host.FertilizerAsync(supplier, "PB-001");

        var empty = await Api.PostAsync("fertilizers", new { });
        var badChoices = await Api.PostAsync("fertilizers", Body(supplier, "C", @class: "INSECTICIDE", unit: "ha", distributionForm: "KHAC"));
        var longTexts = await Api.PostAsync("fertilizers", Body(supplier, "C2", dosageForm: new string('d', 101), color: new string('c', 51), originCountry: new string('o', 101)));
        var taken = await Api.PostAsync("fertilizers", Body(supplier, " pb-001 "));
        var stoppedSupplier = await Api.PostAsync("fertilizers", Body(stopped, "NEW"));
        var missingSupplier = await Api.PostAsync("fertilizers", Body(Guid.NewGuid(), "NEW"));
        var rows = await Api.PostAsync(
            "fertilizers",
            Body(supplier, "ROWS", ingredients: [Ingredient(good), Ingredient(good), Ingredient(Guid.NewGuid()), Ingredient(stoppedIngredient)]));
        var badRow = await Api.PostAsync("fertilizers", Body(supplier, "ROWS2", ingredients: [new { content = 1 }]));

        foreach (var field in new[] { "Code", "Name", "Class", "Unit", "DistributionForm", "OriginCountry", "SupplierId" })
            empty.FieldCodes(field).ShouldBe([CommonErrors.Required.Code], field);
        foreach (var field in new[] { "Class", "Unit", "DistributionForm" })
            badChoices.FieldCodes(field).ShouldBe([CommonErrors.Format.Code], field);
        foreach (var field in new[] { "DosageForm", "Color", "OriginCountry" })
            longTexts.FieldCodes(field).ShouldBe([CommonErrors.MaxLength.Code], field);
        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"], "PB-AC-02.3");
        stoppedSupplier.FieldCodes("SupplierId").ShouldBe(["NONGNGHIEP.FERTILIZER.SUPPLIER_INACTIVE"]);
        missingSupplier.FieldCodes("SupplierId").ShouldBe(["NONGNGHIEP.FERTILIZER.SUPPLIER_NOT_FOUND"]);
        rows.FieldCodes("Ingredients[1].ActiveIngredientId").ShouldBe(["NONGNGHIEP.FERTILIZER.INGREDIENT_REPEATED"]);
        rows.FieldCodes("Ingredients[2].ActiveIngredientId").ShouldBe(["NONGNGHIEP.FERTILIZER.INGREDIENT_NOT_FOUND"]);
        rows.FieldCodes("Ingredients[3].ActiveIngredientId").ShouldBe(["NONGNGHIEP.FERTILIZER.INGREDIENT_INACTIVE"]);
        badRow.FieldCodes("Ingredients[0].ActiveIngredientId").ShouldBe([CommonErrors.Required.Code], "PB-AC-02.10");
        badRow.FieldCodes("Ingredients[0].Unit").ShouldBe([CommonErrors.Required.Code]);
        (await Api.ItemsAsync("fertilizers")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task List_Filters_SearchesCodeOrNameOnly_ShowsIngredientNames_AndSorts_PB_AC_01_2()
    {
        var hung = await Host.SupplierAsync("DN-001", "Hùng Cường");
        var ace = await Host.SupplierAsync("DN-002", "ACE Biochem");
        var nitrogen = await Host.IngredientAsync("HC-N", "Đạm (N)");
        await Host.FertilizerAsync(hung, "PB-001", "Phân hữu cơ vi sinh A", ingredients: [new MaterialIngredientRow(nitrogen, 16, "%")]);
        await Host.FertilizerAsync(ace, "PB-002", "Phân NPK 16-16-8", "INORGANIC", isActive: false);

        (await Api.ItemsAsync($"fertilizers?supplierId={ace}")).Strings("code").ShouldBe(["PB-002"]);
        (await Api.ItemsAsync("fertilizers?class=ORGANIC")).Strings("code").ShouldBe(["PB-001"]);
        (await Api.ItemsAsync("fertilizers?isActive=false")).Strings("code").ShouldBe(["PB-002"]);
        (await Api.ItemsAsync("fertilizers?searchText=npk")).Strings("code").ShouldBe(["PB-002"]);
        (await Api.ItemsAsync("fertilizers?searchText=vi%20sinh")).Strings("code").ShouldBe(["PB-001"]);
        (await Api.ItemsAsync("fertilizers?searchText=dam")).Count.ShouldBe(0, "spec phân bón không đòi khớp tên thành phần");
        (await Api.ItemsAsync("fertilizers?sortBy=supplierName")).Strings("code").First().ShouldBe("PB-002");
        (await Api.ItemsAsync("fertilizers?sortBy=class&sortDescending=true")).Strings("code").First().ShouldBe("PB-001");

        var items = await Api.ItemsAsync("fertilizers");
        items[0].GetProperty("ingredientNames").EnumerateArray().Select(n => n.GetString()).ShouldBe(["Đạm (N)"]);
        (await Api.GetAsync("fertilizers?class=INSECTICIDE")).FieldCodes("Class").ShouldBe([CommonErrors.Format.Code]);
        (await Api.GetAsync("fertilizers?sortBy=packageForm")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);
    }

    [Fact]
    public async Task Update_ReplacesTheIngredientRows_TheVersionGuardsIt_AndDeleteSoftDeletesTheRows()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var a = await Host.IngredientAsync("HC-A", "A");
        var b = await Host.IngredientAsync("HC-B", "B");
        var id = await Host.FertilizerAsync(supplier, "PB-001", ingredients: [new MaterialIngredientRow(a, 1, "%"), new MaterialIngredientRow(b, 2, "%")]);
        await Host.FertilizerAsync(supplier, "PB-002");
        var version = (await Api.GetAsync($"fertilizers/{id}")).Data.GetProperty("version").GetString();

        var ok = await Api.PutAsync($"fertilizers/{id}", Body(supplier, "PB-001B", "Tên mới", "FOLIAR", "lit", "Lỏng", "Xanh", "INTERNAL", "Nhật Bản", [Ingredient(b, 5, "%", true)], false, version));
        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"fertilizers/{id}")).Data;
        data.GetProperty("class").GetString().ShouldBe("FOLIAR");
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();
        data.GetProperty("ingredients").EnumerateArray().Select(i => i.GetProperty("activeIngredientName").GetString()).ShouldBe(["B"]);

        (await Api.PutAsync($"fertilizers/{id}", Body(supplier, "PB-001B", version: version))).Status.ShouldBe(HttpStatusCode.Conflict);
        var fresh = data.GetProperty("version").GetString();
        (await Api.PutAsync($"fertilizers/{id}", Body(supplier, "pb-002", version: fresh))).FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        (await Api.PutAsync($"fertilizers/{id}", Body(Guid.Empty, "PB-001B", version: fresh))).FieldCodes("SupplierId").ShouldBe([CommonErrors.Required.Code]);
        (await Api.PutAsync($"fertilizers/{Guid.NewGuid()}", Body(supplier, "X", version: fresh))).ErrorCode.ShouldBe("NONGNGHIEP.FERTILIZER.NOT_FOUND");

        (await Api.DeleteAsync($"fertilizers/{id}")).Status.ShouldBe(HttpStatusCode.OK, "PB-AC-03.5");
        (await Api.GetAsync($"fertilizers/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.PostAsync("fertilizers", Body(supplier, "PB-001B"))).Status.ShouldBe(HttpStatusCode.Created, "xoá mềm không giữ mã");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.fertilizer_ingredient WHERE is_deleted = true AND fertilizer_id = @id", new Npgsql.NpgsqlParameter("id", id)))
            .ShouldBeGreaterThanOrEqualTo(1);
        (await Host.AuditCountAsync("nong-nghiep.fertilizer.delete")).ShouldBe(1);
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("fertilizers", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("fertilizers"),
        "get" => api.GetAsync($"fertilizers/{existing}"),
        "create" => api.PostAsync("fertilizers", Body(existing, "PERM-1")),
        "update" => api.PutAsync($"fertilizers/{existing}", Body(existing, "X", version: "1")),
        "delete" => api.DeleteAsync($"fertilizers/{Guid.NewGuid()}"),
        "export" => api.GetAsync("fertilizers/export"),
        "import-template" => api.PostAsync("fertilizers/import/template"),
        "import" => api.PostFileAsync("fertilizers/import", ImportFiles.Csv("Mã phân bón", "A"), presentationJson: NongNghiepApi.Presentation(null)),
        "library" => api.GetAsync("fertilizers/library"),
        "copy" => api.PostAsync("fertilizers/library/copy", new { keys = new[] { "khong-co" } }),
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

    // ---- Xuất, nhập -----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Export_WritesTheGridColumnsInVietnamese_ForTheFilteredRows()
    {
        var supplier = await Host.SupplierAsync("DN-001", "Hùng Cường");
        await Host.FertilizerAsync(supplier, "PB-001", "Phân A");
        await Host.FertilizerAsync(supplier, "PB-002", "Phân B", "FOLIAR", isActive: false);

        var lines = CatalogKit.CsvLines(await Api.GetAsync("fertilizers/export"));

        lines[0].ShouldBe("Mã phân bón,Tên phân bón,Phân loại phân bón,Doanh nghiệp vật tư đầu vào,Nguồn dữ liệu,Trạng thái");
        lines[1].ShouldBe("PB-001,Phân A,Phân bón hữu cơ,Hùng Cường,Doanh nghiệp,Hoạt động");
        lines[2].ShouldBe("PB-002,Phân B,Phân bón lá,Hùng Cường,Doanh nghiệp,Ngừng hoạt động");
        CatalogKit.CsvLines(await Api.GetAsync("fertilizers/export?class=FOLIAR")).Length.ShouldBe(2);
        (await Host.AuditCountAsync("nong-nghiep.fertilizer.export")).ShouldBe(2);
    }

    private static string Presentation()
        => NongNghiepApi.Presentation(ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second));

    [Fact]
    public async Task Import_AddsTheValidRows_AndReportsTheBadOnes_PB_US_05()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        await Host.SupplierAsync("DN-OLD", isActive: false);
        await Host.FertilizerAsync(supplier, "CO-SAN");
        var file = ImportFiles.Csv(
            string.Join(",", ImportLabels),
            "F-1,Phân 1,Phân bón vô cơ,Kg,Bột,Xám,Công bố lưu hành,Việt Nam,DN-001,,Mô tả",
            "F-2,Phân 2,FOLIAR,lit,,,INTERNAL,Nhật Bản,dn-001,,",
            "F-3,Mã DN lạ,ORGANIC,kg,,,PUBLISHED,Việt Nam,KHONG-CO,,",
            "F-4,DN ngừng,ORGANIC,kg,,,PUBLISHED,Việt Nam,DN-OLD,,",
            "co-san,Trùng,ORGANIC,kg,,,PUBLISHED,Việt Nam,DN-001,,",
            "F-6,Sai phân loại,INSECTICIDE,kg,,,PUBLISHED,Việt Nam,DN-001,,");

        var reply = await Api.PostFileAsync("fertilizers/import", file, presentationJson: Presentation());
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var outcome = await ImportRunner.RunAsync(Host, Guid.Parse(reply.Data.GetProperty("jobId").GetString()!));

        outcome.Succeeded.ShouldBe(2);
        outcome.FailedCount.ShouldBe(4);
        (await Api.ItemsAsync("fertilizers")).Strings("code").ShouldBe(["CO-SAN", "F-1", "F-2"]);
        var template = await Api.PostAsync("fertilizers/import/template", new { presentation = new { labels = ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second) } });
        (await ImportFiles.ReadAsync(Host, template.Bytes)).Headers.ShouldBe(ImportLabels, "PB-AC-05.1: không cột thành phần, ảnh");
    }

    // ---- Thư viện mẫu RỖNG ở bản đầu --------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheLibraryBox_IsEmptyInTheFirstRelease_AndCopyingAnyKeyIsRefused_PB_AC_08_1()
    {
        var box = await Api.GetAsync("fertilizers/library?class=ORGANIC");
        var copy = await Api.PostAsync("fertilizers/library/copy", new { keys = new[] { "fertilizer.nao-do" } });

        box.Status.ShouldBe(HttpStatusCode.OK, box.Describe());
        box.Data.GetProperty("totalCount").GetInt32().ShouldBe(0, "CH-TB-17");
        copy.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, copy.Describe());
        copy.ErrorCode.ShouldBe("NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND");
    }
}
