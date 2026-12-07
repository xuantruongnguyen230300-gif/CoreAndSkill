using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Pesticides;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Thuốc bảo vệ thực vật kèm bảng hoạt chất và bảng đối tượng phòng trừ qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/pesticides.md (khuôn catalog.md, library.md);
// nghiệp vụ spec/nong-nghiep/thuoc-bvtv/business-rules.md (TBV-AC-*). Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class PesticideEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private static readonly string[] ImportKeys =
        ["code", "name", "class", "unit", "dosageForm", "packageForm", "distributionForm", "originCountry", "supplierCode", "citation", "description"];
    private static readonly string[] ImportLabels =
    [
        "Mã thuốc", "Tên thuốc", "Phân loại thuốc", "Đơn vị tính", "Dạng thuốc", "Dạng đóng gói", "Hình thức lưu hành", "Xuất xứ", "Mã doanh nghiệp vật tư đầu vào", "Nguồn trích dẫn", "Mô tả",
    ];

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    // Dịch bệnh mặc định để dòng đối tượng phòng trừ có khoá ngoài hợp lệ (lượt Danh mục dịch bệnh: disease_id có khoá ngoài thật và kiểm tồn tại).
    private Guid _disease;

    public async Task InitializeAsync()
    {
        await Host.ResetDataAsync();
        _disease = await Host.DiseaseAsync("DB-MD", "Dịch bệnh mặc định");
    }

    public Task DisposeAsync() => Task.CompletedTask;

    private static object Body(
        Guid supplier,
        string code,
        string name = "Thuốc trừ sâu sinh học A",
        string @class = "INSECTICIDE",
        string unit = "lit",
        string? dosageForm = null,
        string? packageForm = null,
        string distributionForm = "PUBLISHED",
        string originCountry = "Việt Nam",
        object[]? ingredients = null,
        object[]? targets = null,
        bool isActive = true,
        string? version = null,
        string? citation = null,
        string? description = null)
        => new { code, name, @class, unit, dosageForm, packageForm, distributionForm, originCountry, supplierId = supplier, citation, description, isActive, ingredients, targets, version };

    private static object Ingredient(Guid id, decimal? content = null, string unit = "g/l", bool isMain = false)
        => new { activeIngredientId = id, content, unit, isMain };

    private object Target(Guid? group = null, Guid? species = null, Guid? disease = null, int? preHarvest = null, int? reentry = null)
        => new { cropGroupId = group, cropSpeciesId = species, diseaseId = disease ?? _disease, preHarvestDays = preHarvest, reentryDays = reentry };

    // ---- Thêm, đọc ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Create_Returns201_AndTheRecordReadsBackWithRowsSupplierAndEveryField_TBV_AC_02_1()
    {
        var supplier = await Host.SupplierAsync("DN-001", "Công ty Hùng Cường");
        var abamectin = await Host.IngredientAsync("HC-001", "Abamectin");
        var group = await Host.GroupAsync("TT01.02", "Cây rau");
        var species = await Host.SpeciesAsync(group, "00221", "Tía tô");
        var disease = await Host.DiseaseAsync("DB-001", "Sâu tơ");

        var created = await Api.PostAsync(
            "pesticides",
            Body(
                supplier,
                " ZZ-001 ",
                "  Bản   mới ",
                "Thuốc trừ sâu",
                "Lít",
                "Dung dịch",
                "Chai",
                "Công bố lưu hành",
                " Việt Nam ",
                [Ingredient(abamectin, 18, "g/l", true)],
                [Target(group, species, disease, 7, 1)],
                citation: "Nguồn A",
                description: "Mô tả"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/pesticides/{created.CreatedId}");
        var data = (await Api.GetAsync($"pesticides/{created.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("ZZ-001");
        data.GetProperty("name").GetString().ShouldBe("Bản mới");
        data.GetProperty("class").GetString().ShouldBe("INSECTICIDE", "nhãn → mã");
        data.GetProperty("unit").GetString().ShouldBe("lit");
        data.GetProperty("packageForm").GetString().ShouldBe("chai");
        data.GetProperty("distributionForm").GetString().ShouldBe("PUBLISHED");
        data.GetProperty("originCountry").GetString().ShouldBe("Việt Nam");
        data.GetProperty("supplierId").GetString().ShouldBe(supplier.ToString());
        data.GetProperty("supplierName").GetString().ShouldBe("Công ty Hùng Cường");
        data.GetProperty("supplierIsActive").GetBoolean().ShouldBeTrue();
        data.GetProperty("source").GetString().ShouldBe("ENTERPRISE");
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue();

        var ingredient = data.GetProperty("ingredients").EnumerateArray().Single();
        ingredient.GetProperty("activeIngredientName").GetString().ShouldBe("Abamectin");
        ingredient.GetProperty("content").GetDecimal().ShouldBe(18);
        ingredient.GetProperty("unit").GetString().ShouldBe("g/l");
        ingredient.GetProperty("isMain").GetBoolean().ShouldBeTrue();
        var target = data.GetProperty("targets").EnumerateArray().Single();
        target.GetProperty("cropGroupName").GetString().ShouldBe("Cây rau");
        target.GetProperty("cropSpeciesName").GetString().ShouldBe("Tía tô");
        target.GetProperty("diseaseId").GetString().ShouldBe(disease.ToString());
        target.GetProperty("diseaseCode").GetString().ShouldBe("DB-001");
        target.GetProperty("diseaseName").GetString().ShouldBe("Sâu tơ");
        target.GetProperty("diseaseIsActive").GetBoolean().ShouldBeTrue();
        target.GetProperty("preHarvestDays").GetInt32().ShouldBe(7);
        target.GetProperty("reentryDays").GetInt32().ShouldBe(1);
    }

    [Fact]
    public async Task Create_WithoutRows_StoresEmptyLists_AndOptionalTargetPartsMayBeNull_TBV_BR_04()
    {
        var supplier = await Host.SupplierAsync("DN-001");

        var plain = await Api.PostAsync("pesticides", Body(supplier, "P-1"));
        var diseaseOnly = await Api.PostAsync("pesticides", Body(supplier, "P-2", targets: [Target()]));

        plain.Status.ShouldBe(HttpStatusCode.Created, plain.Describe());
        var data = (await Api.GetAsync($"pesticides/{plain.CreatedId}")).Data;
        data.GetProperty("ingredients").GetArrayLength().ShouldBe(0);
        data.GetProperty("targets").GetArrayLength().ShouldBe(0);
        diseaseOnly.Status.ShouldBe(HttpStatusCode.Created, diseaseOnly.Describe());
        var target = (await Api.GetAsync($"pesticides/{diseaseOnly.CreatedId}")).Data.GetProperty("targets").EnumerateArray().Single();
        target.GetProperty("cropGroupId").ValueKind.ShouldBe(JsonValueKind.Null);
        target.GetProperty("preHarvestDays").ValueKind.ShouldBe(JsonValueKind.Null);
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey_TBV_AC_02_2()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var stopped = await Host.SupplierAsync("DN-OLD", isActive: false);
        await Host.PesticideAsync(supplier, "THUOC-001");

        var empty = await Api.PostAsync("pesticides", new { });
        var badChoices = await Api.PostAsync("pesticides", Body(supplier, "C", @class: "XXX", unit: "ha", packageForm: "hop", distributionForm: "KHAC"));
        var longTexts = await Api.PostAsync(
            "pesticides", Body(supplier, "C2", dosageForm: new string('d', 101), originCountry: new string('o', 101), citation: new string('c', 501), description: new string('e', 1001)));
        var taken = await Api.PostAsync("pesticides", Body(supplier, " thuoc-001 "));
        var stoppedSupplier = await Api.PostAsync("pesticides", Body(stopped, "NEW"));
        var missingSupplier = await Api.PostAsync("pesticides", Body(Guid.NewGuid(), "NEW"));

        foreach (var field in new[] { "Code", "Name", "Class", "Unit", "DistributionForm", "OriginCountry", "SupplierId" })
            empty.FieldCodes(field).ShouldBe([CommonErrors.Required.Code], field);
        foreach (var field in new[] { "Class", "Unit", "PackageForm", "DistributionForm" })
            badChoices.FieldCodes(field).ShouldBe([CommonErrors.Format.Code], field);
        foreach (var field in new[] { "DosageForm", "OriginCountry", "Citation", "Description" })
            longTexts.FieldCodes(field).ShouldBe([CommonErrors.MaxLength.Code], field);
        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"], "TBV-AC-02.3");
        stoppedSupplier.FieldCodes("SupplierId").ShouldBe(["NONGNGHIEP.PESTICIDE.SUPPLIER_INACTIVE"]);
        missingSupplier.FieldCodes("SupplierId").ShouldBe(["NONGNGHIEP.PESTICIDE.SUPPLIER_NOT_FOUND"]);
        (await Api.ItemsAsync("pesticides")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task Create_WithBadRows_ReportsEachRowFieldUnderItsIndexedKey_TBV_AC_02_11()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var good = await Host.IngredientAsync("HC-001");
        var stoppedIngredient = await Host.IngredientAsync("HC-OLD", isActive: false);
        var group = await Host.GroupAsync("G1");
        var otherGroup = await Host.GroupAsync("G2");
        var species = await Host.SpeciesAsync(group, "S1");

        var missingParts = await Api.PostAsync(
            "pesticides",
            Body(supplier, "R1", ingredients: [new { content = 1 }, new { activeIngredientId = good, unit = new string('u', 21), content = -1 }], targets: [new { cropGroupId = group }, Target(preHarvest: 100001, reentry: -1)]));
        var db = await Api.PostAsync(
            "pesticides",
            Body(
                supplier,
                "R2",
                ingredients: [Ingredient(good), Ingredient(good), Ingredient(Guid.NewGuid()), Ingredient(stoppedIngredient)],
                targets:
                [
                    Target(Guid.NewGuid()),
                    Target(species: Guid.NewGuid()),
                    Target(otherGroup, species),
                    Target(group, species),
                ]));

        missingParts.FieldCodes("Ingredients[0].ActiveIngredientId").ShouldBe([CommonErrors.Required.Code]);
        missingParts.FieldCodes("Ingredients[0].Unit").ShouldBe([CommonErrors.Required.Code]);
        missingParts.FieldCodes("Ingredients[1].Unit").ShouldBe([CommonErrors.MaxLength.Code]);
        missingParts.FieldCodes("Ingredients[1].Content").ShouldBe([CommonErrors.Format.Code]);
        missingParts.FieldCodes("Targets[0].DiseaseId").ShouldBe([CommonErrors.Required.Code]);
        missingParts.FieldCodes("Targets[1].PreHarvestDays").ShouldBe([CommonErrors.Format.Code]);
        missingParts.FieldCodes("Targets[1].ReentryDays").ShouldBe([CommonErrors.Format.Code]);

        db.Status.ShouldBe(HttpStatusCode.BadRequest, db.Describe());
        db.FieldCodes("Ingredients[1].ActiveIngredientId").ShouldBe(["NONGNGHIEP.PESTICIDE.INGREDIENT_REPEATED"], "TBV-BR-03: không lặp hoạt chất");
        db.FieldCodes("Ingredients[2].ActiveIngredientId").ShouldBe(["NONGNGHIEP.PESTICIDE.INGREDIENT_NOT_FOUND"]);
        db.FieldCodes("Ingredients[3].ActiveIngredientId").ShouldBe(["NONGNGHIEP.PESTICIDE.INGREDIENT_INACTIVE"]);
        db.FieldCodes("Targets[0].CropGroupId").ShouldBe(["NONGNGHIEP.PESTICIDE.CROP_GROUP_NOT_FOUND"]);
        db.FieldCodes("Targets[1].CropSpeciesId").ShouldBe(["NONGNGHIEP.PESTICIDE.CROP_SPECIES_NOT_FOUND"]);
        db.FieldCodes("Targets[2].CropSpeciesId").ShouldBe(["NONGNGHIEP.PESTICIDE.TARGET_SPECIES_NOT_IN_GROUP"]);
        (await Api.ItemsAsync("pesticides")).Count.ShouldBe(0);
    }

    // ---- Danh sách ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task List_FiltersSearchesByIngredientNameWithoutAccents_ShowsIngredientNames_AndSorts_TBV_AC_06()
    {
        var hung = await Host.SupplierAsync("DN-001", "Hùng Cường");
        var ace = await Host.SupplierAsync("DN-002", "ACE Biochem");
        var abamectin = await Host.IngredientAsync("HC-001", "Abamectin");
        var dam = await Host.IngredientAsync("HC-002", "Đạm sinh học");
        await Host.PesticideAsync(hung, "THUOC-001", "Thuốc trừ sâu sinh học A", ingredients: [new MaterialIngredientRow(abamectin, 18, "g/l", true), new MaterialIngredientRow(dam, null, "%")]);
        await Host.PesticideAsync(ace, "THUOC-002", "Thuốc trừ bệnh B", "FUNGICIDE", "INTERNAL", isActive: false);

        (await Api.ItemsAsync($"pesticides?supplierId={ace}")).Strings("code").ShouldBe(["THUOC-002"]);
        (await Api.ItemsAsync("pesticides?class=INSECTICIDE")).Strings("code").ShouldBe(["THUOC-001"]);
        (await Api.ItemsAsync("pesticides?distributionForm=INTERNAL")).Strings("code").ShouldBe(["THUOC-002"]);
        (await Api.ItemsAsync("pesticides?isActive=false")).Strings("code").ShouldBe(["THUOC-002"]);
        (await Api.ItemsAsync("pesticides?searchText=abamectin")).Strings("code").ShouldBe(["THUOC-001"], "TBV-AC-06.4: khớp tên hoạt chất");
        (await Api.ItemsAsync("pesticides?searchText=dam%20sinh")).Strings("code").ShouldBe(["THUOC-001"], "không dấu");
        (await Api.ItemsAsync("pesticides?searchText=benh")).Strings("code").ShouldBe(["THUOC-002"], "khớp tên thuốc không dấu");
        (await Api.ItemsAsync("pesticides?searchText=zzzz")).Count.ShouldBe(0);
        (await Api.ItemsAsync("pesticides?sortBy=supplierName")).Strings("code").First().ShouldBe("THUOC-002");
        (await Api.ItemsAsync("pesticides?sortBy=class&sortDescending=true")).Strings("code").First().ShouldBe("THUOC-001");

        var items = await Api.ItemsAsync("pesticides");
        items[0].GetProperty("ingredientNames").EnumerateArray().Select(n => n.GetString()).ShouldBe(["Abamectin", "Đạm sinh học"]);
        items[1].GetProperty("ingredientNames").GetArrayLength().ShouldBe(0, "TBV §1: thuốc chưa có hoạt chất");
        items[0].TryGetProperty("ingredients", out _).ShouldBeFalse("danh sách không mang dòng đầy đủ");

        (await Api.GetAsync("pesticides?class=Thuốc trừ sâu")).FieldCodes("Class").ShouldBe([CommonErrors.Format.Code], "bộ lọc chỉ nhận mã");
        (await Api.GetAsync("pesticides?distributionForm=KHAC")).FieldCodes("DistributionForm").ShouldBe([CommonErrors.Format.Code]);
        (await Api.GetAsync("pesticides?supplierId=abc")).Status.ShouldBe(HttpStatusCode.BadRequest);
        (await Api.GetAsync("pesticides?sortBy=color")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);
    }

    // ---- Sửa, xoá ------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Update_ReplacesBothRowLists_TheVersionGuardsIt_AndTheSupplierRuleAppliesOnlyWhenItChanges()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var stopped = await Host.SupplierAsync("DN-OLD");
        var a = await Host.IngredientAsync("HC-A", "A");
        var b = await Host.IngredientAsync("HC-B", "B");
        var c = await Host.IngredientAsync("HC-C", "C");
        var group = await Host.GroupAsync("G1");
        var id = await Host.PesticideAsync(
            supplier,
            "THUOC-001",
            ingredients: [new MaterialIngredientRow(a, 1, "%"), new MaterialIngredientRow(b, 2, "%")],
            targets: [new PesticideTargetRow(group, null, _disease, 3, 2), new PesticideTargetRow(null, null, _disease, null, null)]);
        await Host.PesticideAsync(supplier, "THUOC-002");
        var version = (await Api.GetAsync($"pesticides/{id}")).Data.GetProperty("version").GetString();

        var ok = await Api.PutAsync(
            $"pesticides/{id}",
            Body(supplier, "THUOC-001B", "Tên mới", "FUNGICIDE", "kg", "Bột", "bao", "INTERNAL", "Nhật Bản", [Ingredient(c, 5, "%", true)], [], false, version, "NA", "MT"));
        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"pesticides/{id}")).Data;
        data.GetProperty("class").GetString().ShouldBe("FUNGICIDE");
        data.GetProperty("unit").GetString().ShouldBe("kg");
        data.GetProperty("distributionForm").GetString().ShouldBe("INTERNAL");
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();
        data.GetProperty("ingredients").EnumerateArray().Select(i => i.GetProperty("activeIngredientName").GetString()).ShouldBe(["C"], "danh sách bị thay, không cộng dồn");
        data.GetProperty("targets").GetArrayLength().ShouldBe(0);

        // Thêm lại hai dòng thứ tự khác để chắc dòng cũ (đã xoá mềm) được tái dùng đúng thứ tự.
        var fresh = data.GetProperty("version").GetString();
        (await Api.PutAsync($"pesticides/{id}", Body(supplier, "THUOC-001B", ingredients: [Ingredient(b), Ingredient(a), Ingredient(c)], version: fresh))).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync($"pesticides/{id}")).Data.GetProperty("ingredients").EnumerateArray()
            .Select(i => i.GetProperty("activeIngredientName").GetString()).ShouldBe(["B", "A", "C"]);

        var stale = await Api.PutAsync($"pesticides/{id}", Body(supplier, "THUOC-001B", version: version));
        stale.Status.ShouldBe(HttpStatusCode.Conflict, stale.Describe());

        fresh = (await Api.GetAsync($"pesticides/{id}")).Data.GetProperty("version").GetString();
        (await Api.PutAsync($"pesticides/{id}", Body(supplier, "thuoc-002", version: fresh))).FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        (await Api.PutAsync($"pesticides/{id}", Body(Guid.Empty, "THUOC-001B", version: fresh))).FieldCodes("SupplierId").ShouldBe([CommonErrors.Required.Code]);
        (await Api.PutAsync($"pesticides/{Guid.NewGuid()}", Body(supplier, "X", version: fresh))).ErrorCode.ShouldBe("NONGNGHIEP.PESTICIDE.NOT_FOUND");

        // Doanh nghiệp ngừng hoạt động SAU khi gắn: giữ nguyên thì sửa được; đổi sang doanh nghiệp ngừng thì bị từ chối.
        async Task StopSupplierAsync(Guid supplierId, string code)
            => (await Api.PutAsync(
                $"input-suppliers/{supplierId}",
                new { code, name = "Ngừng", isActive = false, version = (await Api.GetAsync($"input-suppliers/{supplierId}")).Data.GetProperty("version").GetString() }))
                .Status.ShouldBe(HttpStatusCode.OK);

        await StopSupplierAsync(stopped, "DN-OLD");
        await StopSupplierAsync(supplier, "DN-001");
        fresh = (await Api.GetAsync($"pesticides/{id}")).Data.GetProperty("version").GetString();
        (await Api.PutAsync($"pesticides/{id}", Body(supplier, "THUOC-001B", version: fresh))).Status.ShouldBe(HttpStatusCode.OK, "giữ nguyên doanh nghiệp đã ngừng thì sửa được");
        fresh = (await Api.GetAsync($"pesticides/{id}")).Data.GetProperty("version").GetString();
        (await Api.PutAsync($"pesticides/{id}", Body(stopped, "THUOC-001B", version: fresh))).FieldCodes("SupplierId")
            .ShouldBe(["NONGNGHIEP.PESTICIDE.SUPPLIER_INACTIVE"]);
    }

    [Fact]
    public async Task Update_KeepsAnIngredientThatWasStoppedAfterItWasAdded_ButRefusesToAddAStoppedOne()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var kept = await Host.IngredientAsync("HC-A", "A");
        var added = await Host.IngredientAsync("HC-B", "B");
        var id = await Host.PesticideAsync(supplier, "THUOC-001", ingredients: [new MaterialIngredientRow(kept, 1, "%")]);
        await Api.PutAsync($"active-ingredients/{kept}", new { code = "HC-A", name = "A", isActive = false, version = (await Api.GetAsync($"active-ingredients/{kept}")).Data.GetProperty("version").GetString() });
        await Api.PutAsync($"active-ingredients/{added}", new { code = "HC-B", name = "B", isActive = false, version = (await Api.GetAsync($"active-ingredients/{added}")).Data.GetProperty("version").GetString() });
        var version = (await Api.GetAsync($"pesticides/{id}")).Data.GetProperty("version").GetString();

        (await Api.PutAsync($"pesticides/{id}", Body(supplier, "THUOC-001", ingredients: [Ingredient(kept)], version: version))).Status.ShouldBe(HttpStatusCode.OK, "dòng đã có giữ được");
        var fresh = (await Api.GetAsync($"pesticides/{id}")).Data.GetProperty("version").GetString();
        (await Api.PutAsync($"pesticides/{id}", Body(supplier, "THUOC-001", ingredients: [Ingredient(kept), Ingredient(added)], version: fresh)))
            .FieldCodes("Ingredients[1].ActiveIngredientId").ShouldBe(["NONGNGHIEP.PESTICIDE.INGREDIENT_INACTIVE"]);
        (await Api.GetAsync($"pesticides/{id}")).Data.GetProperty("ingredients").GetArrayLength().ShouldBe(1, "lượt hỏng không ghi gì");
    }

    [Fact]
    public async Task Delete_IsSoft_SoftDeletesTheRows_ReleasesTheCode_AndLeavesAnAuditRow()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var ingredient = await Host.IngredientAsync("HC-001");
        var id = await Host.PesticideAsync(
            supplier, "THUOC-001", ingredients: [new MaterialIngredientRow(ingredient, 1, "%")], targets: [new PesticideTargetRow(null, null, _disease, null, null)]);

        (await Api.DeleteAsync($"pesticides/{id}")).Status.ShouldBe(HttpStatusCode.OK, "TBV-AC-03.5");

        (await Api.GetAsync($"pesticides/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.PostAsync("pesticides", Body(supplier, "THUOC-001"))).Status.ShouldBe(HttpStatusCode.Created, "xoá mềm không giữ mã");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.pesticide_ingredient WHERE is_deleted = true")).ShouldBe(1);
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.pesticide_target WHERE is_deleted = true")).ShouldBe(1);
        (await Api.DeleteAsync($"active-ingredients/{ingredient}")).Status.ShouldBe(HttpStatusCode.OK, "dòng của thuốc đã xoá không chặn xoá hoạt chất");
        (await Host.AuditCountAsync("nong-nghiep.pesticide.delete")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.pesticide.create")).ShouldBe(2);
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("pesticides", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("pesticides"),
        "get" => api.GetAsync($"pesticides/{existing}"),
        "create" => api.PostAsync("pesticides", Body(existing, "PERM-1")),
        "update" => api.PutAsync($"pesticides/{existing}", Body(existing, "X", version: "1")),
        "delete" => api.DeleteAsync($"pesticides/{Guid.NewGuid()}"),
        "export" => api.GetAsync("pesticides/export"),
        "import-template" => api.PostAsync("pesticides/import/template"),
        "import" => api.PostFileAsync("pesticides/import", ImportFiles.Csv("Mã thuốc", "A"), presentationJson: NongNghiepApi.Presentation(null)),
        "library" => api.GetAsync("pesticides/library"),
        "copy" => api.PostAsync("pesticides/library/copy", new { keys = new[] { "khong-co" } }),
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
    public async Task Export_WritesTheGridColumnsInVietnamese_ForTheFilteredRows_IncludingIngredientNames()
    {
        var supplier = await Host.SupplierAsync("DN-001", "Hùng Cường");
        var a = await Host.IngredientAsync("HC-A", "Abamectin");
        var b = await Host.IngredientAsync("HC-B", "Beta");
        await Host.PesticideAsync(supplier, "THUOC-001", "Thuốc A", ingredients: [new MaterialIngredientRow(a, 1, "%"), new MaterialIngredientRow(b, 2, "%")]);
        await Host.PesticideAsync(supplier, "THUOC-002", "Thuốc B", "FUNGICIDE", "INTERNAL", isActive: false);

        var lines = CatalogKit.CsvLines(await Api.GetAsync("pesticides/export"));

        lines[0].ShouldBe("Mã thuốc,Tên thuốc,Phân loại thuốc,Hoạt chất,Doanh nghiệp vật tư đầu vào,Hình thức lưu hành,Nguồn dữ liệu,Trạng thái");
        lines[1].ShouldBe("THUOC-001,Thuốc A,Thuốc trừ sâu,\"Abamectin, Beta\",Hùng Cường,Công bố lưu hành,Doanh nghiệp,Hoạt động");
        lines[2].ShouldBe("THUOC-002,Thuốc B,Thuốc trừ bệnh,,Hùng Cường,Tự sản xuất dùng nội bộ,Doanh nghiệp,Ngừng hoạt động");
        CatalogKit.CsvLines(await Api.GetAsync("pesticides/export?searchText=beta")).Length.ShouldBe(2, "tìm tên hoạt chất cũng áp cho xuất");
        (await Host.AuditCountAsync("nong-nghiep.pesticide.export")).ShouldBe(2);
    }

    private static string Presentation()
        => NongNghiepApi.Presentation(ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second));

    [Fact]
    public async Task Import_AddsTheValidRows_AndReportsTheBadOnes_TBV_US_05()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        await Host.SupplierAsync("DN-OLD", isActive: false);
        await Host.PesticideAsync(supplier, "CO-SAN");
        var file = ImportFiles.Csv(
            string.Join(",", ImportLabels),
            "T-1,Thuốc 1,Thuốc trừ sâu,Lít,Dung dịch,Chai,Công bố lưu hành,Việt Nam,DN-001,,Mô tả",
            "T-2,Thuốc 2,FUNGICIDE,kg,,,INTERNAL,Nhật Bản,dn-001,,",
            "T-3,Mã DN lạ,INSECTICIDE,kg,,,PUBLISHED,Việt Nam,KHONG-CO,,",
            "T-4,DN ngừng,INSECTICIDE,kg,,,PUBLISHED,Việt Nam,DN-OLD,,",
            "co-san,Trùng,INSECTICIDE,kg,,,PUBLISHED,Việt Nam,DN-001,,",
            "T-6,Sai đơn vị,INSECTICIDE,ha,,,PUBLISHED,Việt Nam,DN-001,,");

        var reply = await Api.PostFileAsync("pesticides/import", file, presentationJson: Presentation());
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var outcome = await ImportRunner.RunAsync(Host, Guid.Parse(reply.Data.GetProperty("jobId").GetString()!));

        outcome.Succeeded.ShouldBe(2);
        outcome.FailedCount.ShouldBe(4);
        (await Api.ItemsAsync("pesticides")).Strings("code").ShouldBe(["CO-SAN", "T-1", "T-2"]);
        var template = await Api.PostAsync("pesticides/import/template", new { presentation = new { labels = ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second) } });
        (await ImportFiles.ReadAsync(Host, template.Bytes)).Headers.ShouldBe(ImportLabels, "TBV-AC-05.1: không hoạt chất, đối tượng, ảnh");
    }

    // ---- Thư viện mẫu RỖNG ở bản đầu --------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheLibraryBox_IsEmptyInTheFirstRelease_AndCopyingAnyKeyIsRefused_TBV_AC_08_1()
    {
        var box = await Api.GetAsync("pesticides/library?class=INSECTICIDE");
        var copy = await Api.PostAsync("pesticides/library/copy", new { keys = new[] { "pesticide.nao-do" } });

        box.Status.ShouldBe(HttpStatusCode.OK, box.Describe());
        box.Data.GetProperty("totalCount").GetInt32().ShouldBe(0, "CH-TB-17");
        copy.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, copy.Describe());
        copy.ErrorCode.ShouldBe("NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND");
    }
}
