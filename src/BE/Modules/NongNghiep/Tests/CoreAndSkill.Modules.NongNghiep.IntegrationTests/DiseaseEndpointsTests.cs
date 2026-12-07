using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Dịch bệnh, dịch hại qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/diseases.md (khuôn catalog.md, library.md); nghiệp vụ
// spec/nong-nghiep/dich-benh-dich-hai/business-rules.md (DBH-AC-*). Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class DiseaseEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private static readonly string[] ImportKeys =
        ["code", "name", "scientificName", "pathogenCode", "diseaseLocationCode", "legalCategory", "citation", "description"];
    private static readonly string[] ImportLabels =
    [
        "Mã dịch bệnh, dịch hại", "Tên dịch bệnh, dịch hại", "Tên khoa học", "Mã tác nhân gây bệnh", "Mã vị trí gây bệnh", "Thuộc danh mục pháp lý", "Nguồn trích dẫn", "Mô tả",
    ];

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static object Body(
        string code,
        string name = "Sâu tơ",
        string field = "CROP",
        Guid? pathogen = null,
        Guid? location = null,
        string? legalCategory = null,
        Guid[]? species = null,
        string? scientificName = null,
        string? citation = null,
        string? description = null,
        bool isActive = true,
        string? version = null)
        => new
        {
            code,
            name,
            scientificName,
            field,
            pathogenId = pathogen,
            diseaseLocationId = location,
            legalCategory,
            citation,
            description,
            isActive,
            speciesIds = species,
            version,
        };

    [Fact]
    public async Task Create_Returns201_AndTheRecordReadsBackWithParentsAndSpecies_DBH_AC_02_1()
    {
        var pathogen = await Host.PathogenAsync("TN-001", "Bọ trĩ", "INSECT");
        var location = await Host.DiseaseLocationAsync("VT-001", "Lá");
        var group = await Host.GroupAsync("TT01.02", "Cây rau");
        var tiaTo = await Host.SpeciesAsync(group, "00221", "Tía tô");
        var rauMa = await Host.SpeciesAsync(group, "00222", "Rau má");

        var created = await Api.PostAsync(
            "diseases",
            Body(" DB-001 ", "  Sâu   tơ ", "Trồng trọt", pathogen, location, "Đối tượng kiểm dịch TV Nhóm I", [rauMa, tiaTo], "Plutella xylostella", "Nguồn A", "Mô tả"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/diseases/{created.CreatedId}");
        var data = (await Api.GetAsync($"diseases/{created.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("DB-001");
        data.GetProperty("name").GetString().ShouldBe("Sâu tơ");
        data.GetProperty("field").GetString().ShouldBe("CROP");
        data.GetProperty("scientificName").GetString().ShouldBe("Plutella xylostella");
        data.GetProperty("pathogenId").GetString().ShouldBe(pathogen.ToString());
        data.GetProperty("pathogenName").GetString().ShouldBe("Bọ trĩ");
        data.GetProperty("pathogenGroup").GetString().ShouldBe("INSECT");
        data.GetProperty("pathogenIsActive").GetBoolean().ShouldBeTrue();
        data.GetProperty("diseaseLocationName").GetString().ShouldBe("Lá");
        data.GetProperty("legalCategory").GetString().ShouldBe("QUARANTINE_PLANT_GROUP_1", "nhãn → mã");
        data.GetProperty("source").GetString().ShouldBe("ENTERPRISE");
        var species = data.GetProperty("species").EnumerateArray().ToList();
        species.Strings("cropSpeciesName").ShouldBe(["Rau má", "Tía tô"], "thứ tự dòng như gửi");
        species[0].GetProperty("cropGroupName").GetString().ShouldBe("Cây rau");
        data.TryGetProperty("speciesIds", out _).ShouldBeFalse("chi tiết mang `species`, không mang `speciesIds`");
    }

    [Fact]
    public async Task Create_WithoutParents_StoresNulls_AndAnEmptySpeciesList()
    {
        var created = await Api.PostAsync("diseases", Body("DB-001"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        var data = (await Api.GetAsync($"diseases/{created.CreatedId}")).Data;
        data.GetProperty("pathogenId").ValueKind.ShouldBe(JsonValueKind.Null);
        data.GetProperty("diseaseLocationId").ValueKind.ShouldBe(JsonValueKind.Null);
        data.GetProperty("legalCategory").ValueKind.ShouldBe(JsonValueKind.Null);
        data.GetProperty("species").GetArrayLength().ShouldBe(0);
    }

    [Theory]
    [InlineData("BANNED_SLAUGHTER_TREATMENT")]
    [InlineData("AQUA_SUPPORTED_DAMAGE")]
    [InlineData("MUST_DECLARE_EPIDEMIC")]
    [InlineData("PERIODIC_MONITORING")]
    [InlineData("MANDATORY_VACCINATION")]
    [InlineData("AQUA_EMERGING_WATCH")]
    [InlineData("AQUA_MUST_DECLARE_EPIDEMIC")]
    [InlineData("AQUA_ACTIVE_MONITORING")]
    [InlineData("ZOONOSIS")]
    [InlineData("QUARANTINE_PLANT_GROUP_1")]
    [InlineData("QUARANTINE_PLANT_GROUP_2")]
    [InlineData("RISK_ANALYSIS_IMPORT")]
    public async Task EveryOneOfTheTwelveLegalCategories_IsAccepted_DBH_AC_02_9(string category)
    {
        var created = await Api.PostAsync("diseases", Body("L-" + category, legalCategory: category));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        (await Api.GetAsync($"diseases/{created.CreatedId}")).Data.GetProperty("legalCategory").GetString().ShouldBe(category);
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey_AndEachSpeciesRowUnderItsIndexedKey()
    {
        await Host.DiseaseAsync("DB-001");
        var stoppedPathogen = await Host.PathogenAsync("TN-OLD", isActive: false);
        var stoppedLocation = await Host.DiseaseLocationAsync("VT-OLD", isActive: false);
        var group = await Host.GroupAsync("G1");
        var good = await Host.SpeciesAsync(group, "S1");
        var stoppedSpecies = await Host.SpeciesAsync(group, "S-OLD", isActive: false);

        var empty = await Api.PostAsync("diseases", new { });
        var badChoices = await Api.PostAsync("diseases", Body("C", field: "THUY_SAN", legalCategory: "KHAC", pathogen: Guid.Empty, location: Guid.Empty, species: [Guid.Empty]));
        var tooLong = await Api.PostAsync("diseases", Body("C2", scientificName: new string('s', 201), citation: new string('c', 501), description: new string('d', 1001)));
        var parents = await Api.PostAsync(
            "diseases", Body("C3", pathogen: Guid.NewGuid(), location: Guid.NewGuid(), species: [good, good, Guid.NewGuid(), stoppedSpecies]));
        var stopped = await Api.PostAsync("diseases", Body("C4", pathogen: stoppedPathogen, location: stoppedLocation));
        var taken = await Api.PostAsync("diseases", Body(" db-001 "));
        var tooMany = await Api.PostAsync("diseases", Body("C5", species: Enumerable.Range(0, 101).Select(_ => Guid.NewGuid()).ToArray()));

        foreach (var field in new[] { "Code", "Name", "Field" })
            empty.FieldCodes(field).ShouldBe([CommonErrors.Required.Code], field);
        badChoices.FieldCodes("Field").ShouldBe([CommonErrors.Format.Code]);
        badChoices.FieldCodes("LegalCategory").ShouldBe([CommonErrors.Format.Code]);
        badChoices.FieldCodes("PathogenId").ShouldBe([CommonErrors.Format.Code]);
        badChoices.FieldCodes("DiseaseLocationId").ShouldBe([CommonErrors.Format.Code]);
        badChoices.FieldCodes("SpeciesIds[0]").ShouldBe([CommonErrors.Required.Code]);
        tooLong.FieldCodes("ScientificName").ShouldBe([CommonErrors.MaxLength.Code]);
        tooLong.FieldCodes("Citation").ShouldBe([CommonErrors.MaxLength.Code]);
        tooLong.FieldCodes("Description").ShouldBe([CommonErrors.MaxLength.Code]);
        parents.Status.ShouldBe(HttpStatusCode.BadRequest, parents.Describe());
        parents.FieldCodes("PathogenId").ShouldBe(["NONGNGHIEP.DISEASE.PATHOGEN_NOT_FOUND"]);
        parents.FieldCodes("DiseaseLocationId").ShouldBe(["NONGNGHIEP.DISEASE.LOCATION_NOT_FOUND"]);
        parents.FieldCodes("SpeciesIds[1]").ShouldBe(["NONGNGHIEP.DISEASE.SPECIES_REPEATED"]);
        parents.FieldCodes("SpeciesIds[2]").ShouldBe(["NONGNGHIEP.DISEASE.SPECIES_NOT_FOUND"]);
        parents.FieldCodes("SpeciesIds[3]").ShouldBe(["NONGNGHIEP.DISEASE.SPECIES_INACTIVE"]);
        stopped.FieldCodes("PathogenId").ShouldBe(["NONGNGHIEP.DISEASE.PATHOGEN_INACTIVE"]);
        stopped.FieldCodes("DiseaseLocationId").ShouldBe(["NONGNGHIEP.DISEASE.LOCATION_INACTIVE"]);
        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"], "DBH-AC-02.3");
        tooMany.FieldCodes("SpeciesIds").ShouldBe([CommonErrors.MaxItems.Code]);
        (await Api.ItemsAsync("diseases")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task List_SearchesFiltersAndSorts_AndCarriesSpeciesNames_DBH_AC_01()
    {
        var fungus = await Host.PathogenAsync("TN-001", "Nấm Fusarium", "FUNGUS");
        var insect = await Host.PathogenAsync("TN-002", "Bọ trĩ", "INSECT");
        var leaf = await Host.DiseaseLocationAsync("VT-001", "Lá");
        var veg = await Host.GroupAsync("G-RAU", "Cây rau");
        var fruit = await Host.GroupAsync("G-QUA", "Cây ăn quả");
        var tiaTo = await Host.SpeciesAsync(veg, "S1", "Tía tô");
        var cam = await Host.SpeciesAsync(fruit, "S2", "Cam");
        await Host.DiseaseAsync("DB-001", "Sâu tơ", insect, leaf, [tiaTo, cam], legalCategory: "ZOONOSIS");
        await Host.DiseaseAsync("DB-002", "Bệnh thối nhũn", fungus, speciesIds: [cam], isActive: false);

        var all = await Api.ItemsAsync("diseases");
        all.Strings("code").ShouldBe(["DB-001", "DB-002"]);
        all[0].GetProperty("speciesNames").EnumerateArray().Select(n => n.GetString()).ShouldBe(["Tía tô", "Cam"]);
        all[0].GetProperty("pathogenName").GetString().ShouldBe("Bọ trĩ");
        all[0].TryGetProperty("species", out _).ShouldBeFalse("danh sách không mang dòng loài");

        (await Api.ItemsAsync("diseases?searchText=sau")).Strings("code").ShouldBe(["DB-001"]);
        (await Api.ItemsAsync("diseases?searchText=zzzz")).ShouldBeEmpty();
        (await Api.ItemsAsync("diseases?isActive=false")).Strings("code").ShouldBe(["DB-002"]);
        (await Api.ItemsAsync("diseases?pathogenGroup=FUNGUS")).Strings("code").ShouldBe(["DB-002"], "nhóm của tác nhân đang chọn");
        (await Api.ItemsAsync($"diseases?pathogenId={insect}")).Strings("code").ShouldBe(["DB-001"]);
        (await Api.ItemsAsync($"diseases?diseaseLocationId={leaf}")).Strings("code").ShouldBe(["DB-001"]);
        (await Api.ItemsAsync("diseases?legalCategory=ZOONOSIS")).Strings("code").ShouldBe(["DB-001"]);
        (await Api.ItemsAsync($"diseases?cropGroupId={veg}")).Strings("code").ShouldBe(["DB-001"], "có ít nhất một loài thuộc nhóm");
        (await Api.ItemsAsync($"diseases?cropGroupId={fruit}")).Strings("code").ShouldBe(["DB-001", "DB-002"]);
        (await Api.ItemsAsync($"diseases?cropGroupId={fruit}&pathogenGroup=INSECT")).Strings("code").ShouldBe(["DB-001"], "các bộ lọc giao nhau");
        (await Api.ItemsAsync("diseases?sortBy=pathogenName&sortDescending=true")).Strings("code").ShouldBe(["DB-002", "DB-001"], "Nấm Fusarium đứng sau Bọ trĩ");
        (await Api.GetAsync("diseases?pathogenGroup=KHAC")).FieldCodes("PathogenGroup").ShouldBe([CommonErrors.Format.Code]);
        (await Api.GetAsync("diseases?legalCategory=KHAC")).FieldCodes("LegalCategory").ShouldBe([CommonErrors.Format.Code]);
        (await Api.GetAsync("diseases?sortBy=class")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);
    }

    [Fact]
    public async Task Update_ReplacesTheSpecies_TheVersionGuardsIt_AndTheParentRuleAppliesOnlyWhenItChanges()
    {
        var pathogen = await Host.PathogenAsync("TN-001");
        var location = await Host.DiseaseLocationAsync("VT-001");
        var group = await Host.GroupAsync("G1");
        var a = await Host.SpeciesAsync(group, "SA", "A");
        var b = await Host.SpeciesAsync(group, "SB", "B");
        var c = await Host.SpeciesAsync(group, "SC", "C");
        var id = await Host.DiseaseAsync("DB-001", pathogenId: pathogen, locationId: location, speciesIds: [a, b]);
        await Host.DiseaseAsync("DB-002");
        var version = (await Api.GetAsync($"diseases/{id}")).Data.GetProperty("version").GetString();

        var ok = await Api.PutAsync($"diseases/{id}", Body("DB-001B", "Tên mới", pathogen: pathogen, location: location, species: [c, a], isActive: false, version: version));
        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"diseases/{id}")).Data;
        data.GetProperty("species").EnumerateArray().Strings("cropSpeciesName").ShouldBe(["C", "A"], "thay toàn bộ danh sách, giữ thứ tự gửi");
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();

        // Tác nhân, vị trí, loài đang gắn rồi ngừng hoạt động: giữ nguyên thì vẫn sửa được; đổi sang bản ngừng thì không.
        var fresh = data.GetProperty("version").GetString();
        await Api.PutAsync($"pathogens/{pathogen}", new { code = "TN-001", name = "Tác nhân mẫu", field = "CROP", pathogenGroup = "FUNGUS", isActive = false, version = (await Api.GetAsync($"pathogens/{pathogen}")).Data.GetProperty("version").GetString() });
        await Api.PutAsync($"disease-locations/{location}", new { code = "VT-001", name = "Vị trí mẫu", isActive = false, version = (await Api.GetAsync($"disease-locations/{location}")).Data.GetProperty("version").GetString() });
        await Api.PutAsync($"crop-species/{a}", new { code = "SA", name = "A", cropGroupId = group, yieldUnit = "tan", baseUnit = "ha", isActive = false, version = (await Api.GetAsync($"crop-species/{a}")).Data.GetProperty("version").GetString() });

        var keep = await Api.PutAsync($"diseases/{id}", Body("DB-001B", pathogen: pathogen, location: location, species: [c, a], version: fresh));
        keep.Status.ShouldBe(HttpStatusCode.OK, "giữ nguyên cha và loài đã ngừng thì sửa được: " + keep.Describe());
        var stoppedPathogen = await Host.PathogenAsync("TN-OLD", isActive: false);
        var stoppedSpecies = await Host.SpeciesAsync(group, "SD", "D", isActive: false);
        var fresh2 = (await Api.GetAsync($"diseases/{id}")).Data.GetProperty("version").GetString();
        var change = await Api.PutAsync($"diseases/{id}", Body("DB-001B", pathogen: stoppedPathogen, location: location, species: [c, a, stoppedSpecies], version: fresh2));
        change.FieldCodes("PathogenId").ShouldBe(["NONGNGHIEP.DISEASE.PATHOGEN_INACTIVE"]);
        change.FieldCodes("SpeciesIds[2]").ShouldBe(["NONGNGHIEP.DISEASE.SPECIES_INACTIVE"]);

        (await Api.PutAsync($"diseases/{id}", Body("DB-001B", version: version))).Status.ShouldBe(HttpStatusCode.Conflict);
        (await Api.PutAsync($"diseases/{id}", Body("db-002", version: fresh2))).FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        (await Api.PutAsync($"diseases/{Guid.NewGuid()}", Body("X", version: fresh2))).ErrorCode.ShouldBe("NONGNGHIEP.DISEASE.NOT_FOUND");
    }

    [Fact]
    public async Task Delete_IsSoft_SoftDeletesTheSpeciesRows_ReleasesTheCode_AndLeavesAnAuditRow()
    {
        var group = await Host.GroupAsync("G1");
        var species = await Host.SpeciesAsync(group, "S1");
        var id = await Host.DiseaseAsync("DB-001", speciesIds: [species]);

        (await Api.DeleteAsync($"diseases/{id}")).Status.ShouldBe(HttpStatusCode.OK, "DBH-AC-03.5");

        (await Api.GetAsync($"diseases/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.PostAsync("diseases", Body("DB-001"))).Status.ShouldBe(HttpStatusCode.Created, "xoá mềm không giữ mã");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.disease_species WHERE is_deleted = true")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.disease.delete")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.disease.create")).ShouldBe(2);
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("diseases", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("diseases"),
        "get" => api.GetAsync($"diseases/{existing}"),
        "create" => api.PostAsync("diseases", Body("PERM-1")),
        "update" => api.PutAsync($"diseases/{existing}", Body("X", version: "1")),
        "delete" => api.DeleteAsync($"diseases/{Guid.NewGuid()}"),
        "export" => api.GetAsync("diseases/export"),
        "import-template" => api.PostAsync("diseases/import/template"),
        "import" => api.PostFileAsync("diseases/import", ImportFiles.Csv("\"Mã dịch bệnh, dịch hại\"", "A"), presentationJson: NongNghiepApi.Presentation(null)),
        "library" => api.GetAsync("diseases/library"),
        "copy" => api.PostAsync("diseases/library/copy", new { keys = new[] { "khong-co" } }),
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
        var existing = await Host.DiseaseAsync("PERM-0");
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
        var pathogen = await Host.PathogenAsync("TN-001", "Bọ trĩ", "INSECT");
        var group = await Host.GroupAsync("G1");
        var tiaTo = await Host.SpeciesAsync(group, "S1", "Tía tô");
        var cam = await Host.SpeciesAsync(group, "S2", "Cam");
        await Host.DiseaseAsync("DB-001", "Sâu tơ", pathogen, speciesIds: [tiaTo, cam]);
        await Host.DiseaseAsync("DB-002", "Thối nhũn", isActive: false);

        var lines = CatalogKit.CsvLines(await Api.GetAsync("diseases/export"));

        lines[0].ShouldBe("\"Mã dịch bệnh, dịch hại\",\"Tên dịch bệnh, dịch hại\",Tên khoa học,Tác nhân gây bệnh,Loài nuôi trồng mắc bệnh,Nguồn dữ liệu,Trạng thái");
        lines[1].ShouldBe("DB-001,Sâu tơ,,Bọ trĩ,\"Tía tô, Cam\",Doanh nghiệp,Hoạt động");
        lines[2].ShouldBe("DB-002,Thối nhũn,,,,Doanh nghiệp,Ngừng hoạt động");
        CatalogKit.CsvLines(await Api.GetAsync("diseases/export?pathogenGroup=INSECT")).Length.ShouldBe(2);
        (await Host.AuditCountAsync("nong-nghiep.disease.export")).ShouldBe(2);
    }

    private static string Presentation()
        => NongNghiepApi.Presentation(ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second));

    [Fact]
    public async Task Import_AddsTheValidRows_ResolvesPathogenAndLocationByCode_AndReportsTheBadOnes_DBH_US_05()
    {
        await Host.DiseaseAsync("CO-SAN");
        await Host.PathogenAsync("TN-001", "Bọ trĩ", "INSECT");
        await Host.PathogenAsync("TN-OLD", isActive: false);
        await Host.DiseaseLocationAsync("VT-001", "Lá");
        var file = ImportFiles.Csv(
            string.Join(",", ImportLabels.Select(label => label.Contains(',') ? $"\"{label}\"" : label)),
            "DB-1,Sâu tơ,Plutella,tn-001,VT-001,Bệnh Zoonosis,,",
            "DB-2,Không cha,,,,,,",
            "DB-3,Sai tác nhân,,TN-XX,,,,",
            "DB-4,Tác nhân ngừng,,TN-OLD,,,,",
            "DB-5,Sai pháp lý,,,,Khác,,",
            "co-san,Trùng,,,,,,",
            "DB-7,,,,,,,");

        var reply = await Api.PostFileAsync("diseases/import", file, presentationJson: Presentation());
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var outcome = await ImportRunner.RunAsync(Host, Guid.Parse(reply.Data.GetProperty("jobId").GetString()!));

        outcome.Succeeded.ShouldBe(2);
        outcome.FailedCount.ShouldBe(5);
        (await Api.ItemsAsync("diseases")).Strings("code").ShouldBe(["CO-SAN", "DB-1", "DB-2"]);
        var imported = (await Api.ItemsAsync("diseases?searchText=DB-1")).Single();
        imported.GetProperty("pathogenCode").GetString().ShouldBe("TN-001", "tra mã không phân biệt hoa thường");
        imported.GetProperty("diseaseLocationCode").GetString().ShouldBe("VT-001");
        imported.GetProperty("legalCategory").GetString().ShouldBe("ZOONOSIS");
        imported.GetProperty("field").GetString().ShouldBe("CROP", "không cột Lĩnh vực — máy chủ đặt CROP");
        var template = await Api.PostAsync("diseases/import/template", new { presentation = new { labels = ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second) } });
        (await ImportFiles.ReadAsync(Host, template.Bytes)).Headers.ShouldBe(ImportLabels, "DBH-AC-05.1: bỏ Lĩnh vực, loài, ảnh, tài liệu");
    }

    // ---- Thư viện mẫu RỖNG ở bản đầu --------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheLibraryBox_IsEmptyInTheFirstRelease_AndCopyingAnyKeyIsRefused_DBH_AC_08_1()
    {
        var box = await Api.GetAsync("diseases/library");
        var copy = await Api.PostAsync("diseases/library/copy", new { keys = new[] { "disease.nao-do" } });

        box.Status.ShouldBe(HttpStatusCode.OK, box.Describe());
        box.Data.GetProperty("totalCount").GetInt32().ShouldBe(0, "CH-TB-17");
        copy.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, copy.Describe());
        copy.ErrorCode.ShouldBe("NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND");
    }
}
