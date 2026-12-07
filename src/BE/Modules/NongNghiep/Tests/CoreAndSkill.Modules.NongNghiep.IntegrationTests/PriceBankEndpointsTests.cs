using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Ngân hàng giá qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/price-bank.md; nghiệp vụ spec/nong-nghiep/ngan-hang-gia/business-rules.md (NHG-AC-*).
// Dòng giá KHÔNG theo khuôn danh mục: không mã, tên, nguồn; vật tư là năm danh mục khác bảng. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class PriceBankEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private static readonly string[] ImportKeys = ["materialGroup", "materialCode", "unitPrice", "note"];
    private static readonly string[] ImportLabels = ["Nhóm nguyên vật liệu", "Mã nguyên vật liệu", "Đơn giá", "Ghi chú"];

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static object Body(string materialGroup, Guid materialId, decimal? unitPrice = 12000, string? note = null, bool isActive = true)
        => new { materialGroup, materialId, unitPrice, note, isActive };

    private static object UpdateBody(decimal? unitPrice, string? note = null, bool isActive = true, string? version = null)
        => new { unitPrice, note, isActive, version };

    // Một vật tư mỗi nhóm — giống, thuốc, phân bón, hoạt chất, thiết bị.
    private async Task<(Guid Variety, Guid Pesticide, Guid Fertilizer, Guid Ingredient, Guid Equipment, Guid Supplier)> FiveMaterialsAsync()
    {
        var supplier = await Host.SupplierAsync("DN-001", "Công ty X");
        var group = await Host.GroupAsync("G1");
        var species = await Host.SpeciesAsync(group, "S1");
        return (
            await Host.VarietyAsync(species, "GIONG-1", "Giống A", "tan"),
            await Host.PesticideAsync(supplier, "THUOC-1", "Thuốc A", "FUNGICIDE"),
            await Host.FertilizerAsync(supplier, "PB-001", "Phân hữu cơ vi sinh A", "MICROBIAL"),
            await Host.IngredientAsync("HC-1", "Abamectin", "PESTICIDE", "INSECTICIDE"),
            await Host.EquipmentAsync("TB-1", "Bình xịt", "lit"),
            supplier);
    }

    [Fact]
    public async Task Create_ForEachOfTheFiveGroups_ReadsBackWithTheMaterialsOwnCodeNameClassUnitAndSupplier_NHG_AC_01_1()
    {
        var m = await FiveMaterialsAsync();

        var fertilizer = await Api.PostAsync("price-bank", Body("FERTILIZER", m.Fertilizer, 12000, "Giá tham khảo"));
        fertilizer.Status.ShouldBe(HttpStatusCode.Created, fertilizer.Describe());
        fertilizer.Response!.Headers.Location!.ToString().ShouldEndWith($"/price-bank/{fertilizer.CreatedId}");
        var data = (await Api.GetAsync($"price-bank/{fertilizer.CreatedId}")).Data;
        data.GetProperty("materialGroup").GetString().ShouldBe("FERTILIZER");
        data.GetProperty("materialId").GetString().ShouldBe(m.Fertilizer.ToString());
        data.GetProperty("materialCode").GetString().ShouldBe("PB-001");
        data.GetProperty("materialName").GetString().ShouldBe("Phân hữu cơ vi sinh A");
        data.GetProperty("materialClass").GetString().ShouldBe("MICROBIAL");
        data.GetProperty("materialIsActive").GetBoolean().ShouldBeTrue();
        data.GetProperty("unit").GetString().ShouldBe("kg");
        data.GetProperty("supplierId").GetString().ShouldBe(m.Supplier.ToString());
        data.GetProperty("supplierName").GetString().ShouldBe("Công ty X");
        data.GetProperty("unitPrice").GetDecimal().ShouldBe(12000);
        data.GetProperty("note").GetString().ShouldBe("Giá tham khảo");
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue();
        data.TryGetProperty("code", out _).ShouldBeFalse("dòng giá không có mã riêng");
        data.TryGetProperty("source", out _).ShouldBeFalse("dòng giá không có nguồn dữ liệu");

        var variety = await Api.PostAsync("price-bank", Body("Giống cây trồng", m.Variety, 500));
        var pesticide = await Api.PostAsync("price-bank", Body("PESTICIDE", m.Pesticide, 300));
        var ingredient = await Api.PostAsync("price-bank", Body("hoạt chất / thành phần", m.Ingredient, 100));
        var equipment = await Api.PostAsync("price-bank", Body("Thiết bị - dụng cụ", m.Equipment, 0));
        foreach (var reply in new[] { variety, pesticide, ingredient, equipment })
            reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());

        var varietyData = (await Api.GetAsync($"price-bank/{variety.CreatedId}")).Data;
        varietyData.GetProperty("materialGroup").GetString().ShouldBe("CROP_VARIETY", "nhãn → mã");
        varietyData.GetProperty("materialClass").ValueKind.ShouldBe(JsonValueKind.Null, "giống không có phân loại");
        varietyData.GetProperty("unit").GetString().ShouldBe("tan");
        varietyData.GetProperty("supplierId").ValueKind.ShouldBe(JsonValueKind.Null, "NHG-BR-07");

        var ingredientData = (await Api.GetAsync($"price-bank/{ingredient.CreatedId}")).Data;
        ingredientData.GetProperty("materialClass").GetString().ShouldBe("INSECTICIDE");
        ingredientData.GetProperty("unit").ValueKind.ShouldBe(JsonValueKind.Null, "hoạt chất không có đơn vị tính");

        var equipmentData = (await Api.GetAsync($"price-bank/{equipment.CreatedId}")).Data;
        equipmentData.GetProperty("materialClass").GetString().ShouldBe("EQUIPMENT_TOOL");
        equipmentData.GetProperty("unitPrice").GetDecimal().ShouldBe(0, "NHG-AC-02.7: đơn giá 0 hợp lệ");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.price_bank_item")).ShouldBe(5);
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey_NHG_AC_02_5()
    {
        var m = await FiveMaterialsAsync();

        var empty = await Api.PostAsync("price-bank", new { });
        var noPrice = await Api.PostAsync("price-bank", new { materialGroup = "PESTICIDE", materialId = m.Pesticide });
        var badGroup = await Api.PostAsync("price-bank", Body("GIONG_VAT_NUOI", m.Pesticide));
        var negative = await Api.PostAsync("price-bank", Body("PESTICIDE", m.Pesticide, -5));
        var fraction = await Api.PostAsync("price-bank", Body("PESTICIDE", m.Pesticide, 1500.5m));
        var huge = await Api.PostAsync("price-bank", Body("PESTICIDE", m.Pesticide, 2_000_000_000_000m));
        var longNote = await Api.PostAsync("price-bank", Body("PESTICIDE", m.Pesticide, 1, new string('n', 501)));

        empty.FieldCodes("MaterialGroup").ShouldBe([CommonErrors.Required.Code]);
        empty.FieldCodes("MaterialId").ShouldBe([CommonErrors.Required.Code]);
        empty.FieldCodes("UnitPrice").ShouldBe([CommonErrors.Required.Code]);
        noPrice.FieldCodes("UnitPrice").ShouldBe([CommonErrors.Required.Code], "NHG-AC-02.5: để trống đơn giá");
        badGroup.FieldCodes("MaterialGroup").ShouldBe([CommonErrors.Format.Code], "NHG-AC-02.9: nhóm vật nuôi chưa chọn được");
        foreach (var reply in new[] { negative, fraction, huge })
            reply.FieldCodes("UnitPrice").ShouldBe([CommonErrors.Format.Code], reply.Describe());
        longNote.FieldCodes("Note").ShouldBe([CommonErrors.MaxLength.Code]);
        (await Api.ItemsAsync("price-bank")).Count.ShouldBe(0);
    }

    [Fact]
    public async Task Create_RefusesAMissingMaterial_AMaterialOfAnotherGroup_AStoppedOne_AndAMaterialThatAlreadyHasAPrice()
    {
        var m = await FiveMaterialsAsync();
        var stopped = await Host.EquipmentAsync("TB-OLD", isActive: false);

        var missing = await Api.PostAsync("price-bank", Body("PESTICIDE", Guid.NewGuid()));
        var wrongGroup = await Api.PostAsync("price-bank", Body("FERTILIZER", m.Pesticide));
        var inactive = await Api.PostAsync("price-bank", Body("EQUIPMENT", stopped));
        (await Api.PostAsync("price-bank", Body("PESTICIDE", m.Pesticide))).Status.ShouldBe(HttpStatusCode.Created);
        var twice = await Api.PostAsync("price-bank", Body("PESTICIDE", m.Pesticide, 99));

        missing.FieldCodes("MaterialId").ShouldBe(["NONGNGHIEP.PRICE_BANK.MATERIAL_NOT_FOUND"]);
        wrongGroup.FieldCodes("MaterialId").ShouldBe(["NONGNGHIEP.PRICE_BANK.MATERIAL_NOT_FOUND"], "vật tư thuộc nhóm khác coi như không có");
        inactive.FieldCodes("MaterialId").ShouldBe(["NONGNGHIEP.PRICE_BANK.MATERIAL_INACTIVE"], "NHG-AC-03.5");
        twice.FieldCodes("MaterialId").ShouldBe(["NONGNGHIEP.PRICE_BANK.MATERIAL_PRICED"], "NHG-AC-02.8");
        (await Api.ItemsAsync("price-bank")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task List_SearchesFiltersAndSorts_ByTheMaterialsFields_NHG_AC_01()
    {
        var m = await FiveMaterialsAsync();
        await Host.PriceAsync("FERTILIZER", m.Fertilizer, 12000);
        await Host.PriceAsync("PESTICIDE", m.Pesticide, 300);
        await Host.PriceAsync("EQUIPMENT", m.Equipment, 5000, isActive: false);
        await Host.PriceAsync("CROP_VARIETY", m.Variety, 700);

        (await Api.ItemsAsync("price-bank")).Strings("materialCode").ShouldBe(["GIONG-1", "PB-001", "TB-1", "THUOC-1"], "mặc định theo mã vật tư");
        (await Api.ItemsAsync("price-bank?searchText=huu co")).Strings("materialCode").ShouldBe(["PB-001"], "NHG-AC-01.4: tìm theo tên, không phân biệt dấu");
        (await Api.ItemsAsync("price-bank?searchText=thuoc-1")).Strings("materialCode").ShouldBe(["THUOC-1"], "tìm theo mã");
        (await Api.ItemsAsync("price-bank?searchText=zzzz")).ShouldBeEmpty();
        (await Api.ItemsAsync("price-bank?materialGroup=FERTILIZER")).Strings("materialCode").ShouldBe(["PB-001"], "NHG-AC-01.2");
        (await Api.ItemsAsync("price-bank?materialGroup=PESTICIDE&materialClass=FUNGICIDE")).Strings("materialCode").ShouldBe(["THUOC-1"]);
        (await Api.ItemsAsync("price-bank?materialGroup=PESTICIDE&materialClass=MICROBIAL")).ShouldBeEmpty("các bộ lọc giao nhau");
        (await Api.ItemsAsync("price-bank?materialClass=EQUIPMENT_TOOL")).Strings("materialCode").ShouldBe(["TB-1"]);
        (await Api.ItemsAsync("price-bank?isActive=false")).Strings("materialCode").ShouldBe(["TB-1"]);
        (await Api.ItemsAsync("price-bank?sortBy=unitPrice&sortDescending=true")).Strings("materialCode").ShouldBe(["PB-001", "TB-1", "GIONG-1", "THUOC-1"]);
        (await Api.ItemsAsync("price-bank?sortBy=name")).Strings("materialCode").ShouldBe(["TB-1", "GIONG-1", "PB-001", "THUOC-1"], "sắp theo TÊN vật tư: Bình xịt, Giống A, Phân…, Thuốc A");
        (await Api.ItemsAsync("price-bank?sortBy=materialGroup")).Strings("materialGroup").First().ShouldBe("CROP_VARIETY");
        (await Api.GetAsync("price-bank?sortBy=source")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code], "dòng giá không có nguồn dữ liệu");
        (await Api.GetAsync("price-bank?materialGroup=Phân bón")).FieldCodes("MaterialGroup").ShouldBe([CommonErrors.Format.Code], "bộ lọc so đúng mã");
        (await Api.GetAsync("price-bank?materialClass=KHAC")).FieldCodes("MaterialClass").ShouldBe([CommonErrors.Format.Code]);

        var page = await Api.GetAsync("price-bank?page=2&pageSize=3");
        page.Data.GetProperty("totalCount").GetInt32().ShouldBe(4);
        page.Data.GetProperty("items").GetArrayLength().ShouldBe(1);
    }

    [Fact]
    public async Task TheListFollowsTheMaterialsCurrentFields_NHG_BR_04()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var id = await Host.FertilizerAsync(supplier, "PB-001", "Tên cũ");
        await Host.PriceAsync("FERTILIZER", id);

        var fertilizer = (await Api.GetAsync($"fertilizers/{id}")).Data;
        var renamed = await Api.PutAsync(
            $"fertilizers/{id}",
            new
            {
                code = "PB-001", name = "Tên mới", @class = "ORGANIC", unit = "tan", distributionForm = "PUBLISHED", originCountry = "Việt Nam", supplierId = supplier,
                isActive = false, version = fertilizer.GetProperty("version").GetString(),
            });
        renamed.Status.ShouldBe(HttpStatusCode.OK, renamed.Describe());

        var row = (await Api.ItemsAsync("price-bank")).Single();
        row.GetProperty("materialName").GetString().ShouldBe("Tên mới");
        row.GetProperty("unit").GetString().ShouldBe("tan");
        row.GetProperty("materialIsActive").GetBoolean().ShouldBeFalse("vật tư ngừng thì dòng giá vẫn hiện, đánh dấu vật tư ngừng (NHG-AC-03.5)");
    }

    [Fact]
    public async Task Update_ChangesOnlyThePriceNoteAndActive_IgnoresTheMaterial_AndTheVersionGuardsIt_NHG_AC_03_1()
    {
        var m = await FiveMaterialsAsync();
        var id = await Host.PriceAsync("PESTICIDE", m.Pesticide, 12000);
        var version = (await Api.GetAsync($"price-bank/{id}")).Data.GetProperty("version").GetString();

        var ok = await Api.PutAsync($"price-bank/{id}", new { materialGroup = "FERTILIZER", materialId = m.Fertilizer, unitPrice = 13000, note = "Đổi giá", isActive = false, version });
        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"price-bank/{id}")).Data;
        data.GetProperty("unitPrice").GetDecimal().ShouldBe(13000, "sửa đè, không lưu giá cũ");
        data.GetProperty("note").GetString().ShouldBe("Đổi giá");
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();
        data.GetProperty("materialGroup").GetString().ShouldBe("PESTICIDE", "nhóm không đổi");
        data.GetProperty("materialId").GetString().ShouldBe(m.Pesticide.ToString(), "vật tư không đổi");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.price_bank_item")).ShouldBe(1);

        (await Api.PutAsync($"price-bank/{id}", UpdateBody(1, version: version))).Status.ShouldBe(HttpStatusCode.Conflict);
        var fresh = data.GetProperty("version").GetString();
        (await Api.PutAsync($"price-bank/{id}", UpdateBody(-1, version: fresh))).FieldCodes("UnitPrice").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PutAsync($"price-bank/{id}", UpdateBody(null, version: fresh))).FieldCodes("UnitPrice").ShouldBe([CommonErrors.Required.Code]);
        (await Api.PutAsync($"price-bank/{Guid.NewGuid()}", UpdateBody(1, version: fresh))).ErrorCode.ShouldBe("NONGNGHIEP.PRICE_BANK.NOT_FOUND");
        (await Host.AuditCountAsync("nong-nghiep.price-bank.update")).ShouldBe(1);
    }

    [Fact]
    public async Task Update_StillWorksForAPriceWhoseMaterialWasStopped_NHG_AC_03_5()
    {
        var m = await FiveMaterialsAsync();
        var id = await Host.PriceAsync("EQUIPMENT", m.Equipment, 100);
        var equipment = (await Api.GetAsync($"equipment/{m.Equipment}")).Data;
        (await Api.PutAsync($"equipment/{m.Equipment}", new { code = "TB-1", name = "Bình xịt", equipmentClass = "EQUIPMENT_TOOL", unit = "lit", isActive = false, version = equipment.GetProperty("version").GetString() }))
            .Status.ShouldBe(HttpStatusCode.OK);
        var version = (await Api.GetAsync($"price-bank/{id}")).Data.GetProperty("version").GetString();

        var ok = await Api.PutAsync($"price-bank/{id}", UpdateBody(200, version: version));

        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
    }

    [Fact]
    public async Task Delete_IsSoft_ReleasesTheMaterialForANewPrice_LeavesTheMaterial_AndLeavesAnAuditRow_NHG_AC_03_4()
    {
        var m = await FiveMaterialsAsync();
        var id = await Host.PriceAsync("PESTICIDE", m.Pesticide);

        (await Api.DeleteAsync($"price-bank/{id}")).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.GetAsync($"price-bank/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.GetAsync($"pesticides/{m.Pesticide}")).Status.ShouldBe(HttpStatusCode.OK, "vật tư vẫn còn ở danh mục");
        (await Api.PostAsync("price-bank", Body("PESTICIDE", m.Pesticide))).Status.ShouldBe(HttpStatusCode.Created, "xoá mềm không giữ vật tư");
        (await Host.AuditCountAsync("nong-nghiep.price-bank.delete")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.price-bank.create")).ShouldBe(2);
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("price-bank", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("price-bank"),
        "get" => api.GetAsync($"price-bank/{existing}"),
        "create" => api.PostAsync("price-bank", Body("PESTICIDE", Guid.NewGuid())),
        "update" => api.PutAsync($"price-bank/{existing}", UpdateBody(1, version: "1")),
        "delete" => api.DeleteAsync($"price-bank/{Guid.NewGuid()}"),
        "export" => api.GetAsync("price-bank/export"),
        "import-template" => api.PostAsync("price-bank/import/template"),
        "import" => api.PostFileAsync("price-bank/import", ImportFiles.Csv("Nhóm nguyên vật liệu", "A"), presentationJson: NongNghiepApi.Presentation(null)),
        _ => throw new ArgumentOutOfRangeException(nameof(call)),
    };

    private static readonly string[] CallNames = ["list", "get", "create", "update", "delete", "export", "import-template", "import"];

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
    public async Task AUserWithExactlyOneKey_PassesTheEndpointsOfThatKey_AndIsRefusedTheOthers(string action, string[] allowedCalls)
    {
        var m = await FiveMaterialsAsync();
        var existing = await Host.PriceAsync("PESTICIDE", m.Pesticide);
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

    [Fact]
    public async Task ThereIsNoLibraryEndpoint_BecauseThePriceBankHasNoAddFromSystem()
    {
        (await Api.GetAsync("price-bank/library")).Status.ShouldNotBe(HttpStatusCode.OK);
        (await Api.PostAsync("price-bank/library/copy", new { keys = new[] { "x" } })).Status.ShouldNotBe(HttpStatusCode.OK);
    }

    // ---- Xuất, nhập -----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Export_WritesTheGridColumnsInVietnamese_ForTheFilteredRows_NHG_AC_04_6()
    {
        var m = await FiveMaterialsAsync();
        await Host.PriceAsync("FERTILIZER", m.Fertilizer, 12000);
        await Host.PriceAsync("EQUIPMENT", m.Equipment, 5000, isActive: false);

        var lines = CatalogKit.CsvLines(await Api.GetAsync("price-bank/export"));

        lines[0].ShouldBe("Mã nguyên vật liệu,Tên nguyên vật liệu,Nhóm nguyên vật liệu,Phân loại nguyên vật liệu,Đơn vị tính,Đơn giá (VND),Trạng thái");
        lines[1].ShouldBe("PB-001,Phân hữu cơ vi sinh A,Phân bón,Phân bón vi sinh,kg,12000,Hoạt động");
        lines[2].ShouldBe("TB-1,Bình xịt,Thiết bị – dụng cụ,\"Thiết bị, công cụ\",lít,5000,Ngừng hoạt động");
        CatalogKit.CsvLines(await Api.GetAsync("price-bank/export?materialGroup=FERTILIZER")).Length.ShouldBe(2);
        (await Api.GetAsync("price-bank/export?sortBy=source")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);
        (await Host.AuditCountAsync("nong-nghiep.price-bank.export")).ShouldBe(2);
    }

    private static string Presentation()
        => NongNghiepApi.Presentation(ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second));

    [Fact]
    public async Task Import_AddsTheValidRows_ResolvesTheMaterialByCodeInsideItsGroup_AndReportsTheBadOnes_NHG_US_04()
    {
        var m = await FiveMaterialsAsync();
        await Host.PriceAsync("EQUIPMENT", m.Equipment, 111);
        var file = ImportFiles.Csv(
            string.Join(",", ImportLabels),
            "Phân bón,pb-001,12000,Từ tệp",
            "Thuốc bảo vệ thực vật,THUOC-1,300,",
            "Phân bón,THUOC-1,300,",
            "Phân bón,KHONG-CO,300,",
            "Thiết bị - dụng cụ,TB-1,999,",
            "Giống cây trồng,GIONG-1,abc,",
            "Giống cây trồng,GIONG-1,1500.5,",
            "KHAC,GIONG-1,100,",
            "Hoạt chất / thành phần,HC-1,-1,",
            "Hoạt chất / thành phần,HC-1,0,Giá 0");

        var reply = await Api.PostFileAsync("price-bank/import", file, presentationJson: Presentation());
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var outcome = await ImportRunner.RunAsync(Host, Guid.Parse(reply.Data.GetProperty("jobId").GetString()!));

        outcome.Succeeded.ShouldBe(3);
        outcome.FailedCount.ShouldBe(7);
        (await Api.ItemsAsync("price-bank")).Strings("materialCode").ShouldBe(["HC-1", "PB-001", "TB-1", "THUOC-1"]);
        var equipment = (await Api.ItemsAsync("price-bank?materialGroup=EQUIPMENT")).Single();
        equipment.GetProperty("unitPrice").GetDecimal().ShouldBe(111, "NHG-AC-04.4: vật tư đã có giá — giá cũ không đổi");
        var fertilizer = (await Api.ItemsAsync("price-bank?materialGroup=FERTILIZER")).Single();
        fertilizer.GetProperty("note").GetString().ShouldBe("Từ tệp");
        fertilizer.GetProperty("isActive").GetBoolean().ShouldBeTrue("bản nhập vào luôn Hoạt động");
        outcome.ErrorOf(0).ShouldContain("Mã nguyên vật liệu", Case.Insensitive, "NHG-AC-04.3: mã không thuộc nhóm đã ghi");
        var template = await Api.PostAsync("price-bank/import/template", new { presentation = new { labels = ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second) } });
        (await ImportFiles.ReadAsync(Host, template.Bytes)).Headers.ShouldBe(ImportLabels, "NHG-AC-04.1: không tên, phân loại, đơn vị tính, doanh nghiệp");
    }

    [Fact]
    public async Task Import_RefusesATwiceRepeatedMaterialInTheSameFile_AndAStoppedMaterial()
    {
        var m = await FiveMaterialsAsync();
        await Host.EquipmentAsync("TB-OLD", isActive: false);
        var file = ImportFiles.Csv(
            string.Join(",", ImportLabels),
            "Thuốc bảo vệ thực vật,THUOC-1,300,",
            "Thuốc bảo vệ thực vật,thuoc-1,400,",
            "Thiết bị - dụng cụ,TB-OLD,100,");

        var reply = await Api.PostFileAsync("price-bank/import", file, presentationJson: Presentation());
        var outcome = await ImportRunner.RunAsync(Host, Guid.Parse(reply.Data.GetProperty("jobId").GetString()!));

        outcome.Succeeded.ShouldBe(1);
        outcome.FailedCount.ShouldBe(2);
        (await Api.ItemsAsync("price-bank")).Single().GetProperty("unitPrice").GetDecimal().ShouldBe(300, "dòng đúng trước chiếm khoá, dòng sau là dòng lỗi");
        m.Pesticide.ShouldNotBe(Guid.Empty);
    }
}
