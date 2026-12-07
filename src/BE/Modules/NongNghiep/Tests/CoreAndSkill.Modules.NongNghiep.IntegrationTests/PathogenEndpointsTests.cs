using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Tác nhân gây hại qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/pathogens.md (khuôn catalog.md, library.md); nghiệp vụ
// spec/nong-nghiep/tac-nhan-gay-hai/business-rules.md (TNH-AC-*). Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class PathogenEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private static readonly string[] ImportKeys = ["code", "name", "scientificName", "pathogenGroup", "citation", "description"];
    private static readonly string[] ImportLabels =
        ["Mã tác nhân gây bệnh", "Tên tác nhân gây bệnh", "Tên khoa học", "Nhóm tác nhân gây bệnh", "Nguồn trích dẫn", "Mô tả"];

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static object Body(
        string code,
        string name = "Nấm Fusarium",
        string pathogenGroup = "FUNGUS",
        string field = "CROP",
        string? scientificName = null,
        string? citation = null,
        string? description = null,
        bool isActive = true,
        string? version = null)
        => new { code, name, scientificName, field, pathogenGroup, citation, description, isActive, version };

    [Fact]
    public async Task Create_Returns201_AndTheRecordReadsBackWithEveryField_TNH_AC_02_1()
    {
        var created = await Api.PostAsync("pathogens", Body(" TN-001 ", "  Nấm   Fusarium ", "Nấm", "Trồng trọt", "Fusarium oxysporum", "Nguồn A", "Mô tả"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/pathogens/{created.CreatedId}");
        var data = (await Api.GetAsync($"pathogens/{created.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("TN-001");
        data.GetProperty("name").GetString().ShouldBe("Nấm Fusarium");
        data.GetProperty("scientificName").GetString().ShouldBe("Fusarium oxysporum");
        data.GetProperty("field").GetString().ShouldBe("CROP", "nhãn → mã");
        data.GetProperty("pathogenGroup").GetString().ShouldBe("FUNGUS", "nhãn → mã");
        data.GetProperty("citation").GetString().ShouldBe("Nguồn A");
        data.GetProperty("source").GetString().ShouldBe("ENTERPRISE");
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue();
    }

    [Theory]
    [InlineData("WEED")]
    [InlineData("INSECT")]
    [InlineData("RODENT_SNAIL")]
    [InlineData("PARASITE")]
    [InlineData("FUNGUS")]
    [InlineData("MITE")]
    [InlineData("BACTERIA")]
    [InlineData("VIRUS_VIROID")]
    public async Task EveryOneOfTheEightGroups_IsAccepted_TNH_AC_02_9(string group)
    {
        var created = await Api.PostAsync("pathogens", Body("G-" + group, pathogenGroup: group));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        (await Api.GetAsync($"pathogens/{created.CreatedId}")).Data.GetProperty("pathogenGroup").GetString().ShouldBe(group);
    }

    [Fact]
    public async Task TheGroupLabelsInVietnamese_AreAccepted_WithoutCaseOrAccents()
    {
        var created = await Api.PostAsync("pathogens", Body("L-1", pathogenGroup: "động vật gặm nhấm/ốc sên"));
        var virus = await Api.PostAsync("pathogens", Body("L-2", pathogenGroup: "Virus và viroid"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        (await Api.GetAsync($"pathogens/{created.CreatedId}")).Data.GetProperty("pathogenGroup").GetString().ShouldBe("RODENT_SNAIL");
        (await Api.GetAsync($"pathogens/{virus.CreatedId}")).Data.GetProperty("pathogenGroup").GetString().ShouldBe("VIRUS_VIROID");
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey()
    {
        await Host.PathogenAsync("TN-001");

        var empty = await Api.PostAsync("pathogens", new { });
        var badChoices = await Api.PostAsync("pathogens", Body("C", pathogenGroup: "KHAC", field: "THUY_SAN"));
        var tooLong = await Api.PostAsync(
            "pathogens", Body("C2", scientificName: new string('s', 201), citation: new string('c', 501), description: new string('d', 1001)));
        var taken = await Api.PostAsync("pathogens", Body(" tn-001 "));

        foreach (var field in new[] { "Code", "Name", "Field", "PathogenGroup" })
            empty.FieldCodes(field).ShouldBe([CommonErrors.Required.Code], field);
        badChoices.FieldCodes("PathogenGroup").ShouldBe([CommonErrors.Format.Code]);
        badChoices.FieldCodes("Field").ShouldBe([CommonErrors.Format.Code]);
        tooLong.FieldCodes("ScientificName").ShouldBe([CommonErrors.MaxLength.Code]);
        tooLong.FieldCodes("Citation").ShouldBe([CommonErrors.MaxLength.Code]);
        tooLong.FieldCodes("Description").ShouldBe([CommonErrors.MaxLength.Code]);
        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"], "TNH-AC-02.3");
        (await Api.ItemsAsync("pathogens")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task List_SearchesWithoutAccents_FiltersByGroupAndActive_AndSorts_TNH_AC_01_2()
    {
        await Host.PathogenAsync("TN-001", "Nấm Fusarium", "FUNGUS");
        await Host.PathogenAsync("TN-002", "Bọ trĩ", "INSECT", isActive: false);

        (await Api.ItemsAsync("pathogens?searchText=nam")).Strings("code").ShouldBe(["TN-001"]);
        (await Api.ItemsAsync("pathogens?pathogenGroup=INSECT")).Strings("code").ShouldBe(["TN-002"]);
        (await Api.ItemsAsync("pathogens?isActive=false")).Strings("code").ShouldBe(["TN-002"]);
        (await Api.ItemsAsync("pathogens?sortBy=pathogenGroup&sortDescending=true")).Strings("code").ShouldBe(["TN-002", "TN-001"], "INSECT đứng sau FUNGUS theo mã");
        (await Api.GetAsync("pathogens?pathogenGroup=Nấm")).FieldCodes("PathogenGroup").ShouldBe([CommonErrors.Format.Code], "bộ lọc so đúng mã");
        (await Api.GetAsync("pathogens?sortBy=class")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);
    }

    [Fact]
    public async Task Update_ChangesTheFields_TheVersionGuardsIt()
    {
        var id = await Host.PathogenAsync("TN-001");
        await Host.PathogenAsync("TN-002");
        var version = (await Api.GetAsync($"pathogens/{id}")).Data.GetProperty("version").GetString();

        var ok = await Api.PutAsync($"pathogens/{id}", Body("TN-001B", "Tên mới", "MITE", scientificName: "Tetranychus", isActive: false, version: version));
        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"pathogens/{id}")).Data;
        data.GetProperty("pathogenGroup").GetString().ShouldBe("MITE");
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();

        (await Api.PutAsync($"pathogens/{id}", Body("TN-001B", version: version))).Status.ShouldBe(HttpStatusCode.Conflict);
        var fresh = data.GetProperty("version").GetString();
        (await Api.PutAsync($"pathogens/{id}", Body("tn-002", version: fresh))).FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        (await Api.PutAsync($"pathogens/{Guid.NewGuid()}", Body("X", version: fresh))).ErrorCode.ShouldBe("NONGNGHIEP.PATHOGEN.NOT_FOUND");
    }

    [Fact]
    public async Task Delete_IsSoft_ReleasesTheCode_AndLeavesAnAuditRow()
    {
        var id = await Host.PathogenAsync("TN-001");

        (await Api.DeleteAsync($"pathogens/{id}")).Status.ShouldBe(HttpStatusCode.OK, "TNH-AC-03.5");

        (await Api.GetAsync($"pathogens/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.PostAsync("pathogens", Body("TN-001"))).Status.ShouldBe(HttpStatusCode.Created, "xoá mềm không giữ mã");
        (await Host.AuditCountAsync("nong-nghiep.pathogen.delete")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.pathogen.create")).ShouldBe(2);
    }

    [Fact]
    public async Task Delete_IsRefusedWhileADiseaseUsesThePathogen_TNH_AC_03_6()
    {
        var id = await Host.PathogenAsync("TN-001", "Nấm Fusarium");
        var disease = await Host.DiseaseAsync("DB-001", pathogenId: id);

        var refused = await Api.DeleteAsync($"pathogens/{id}");

        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.PATHOGEN.IN_USE");
        refused.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("DiseaseCount").GetString().ShouldBe("1");

        (await Api.DeleteAsync($"diseases/{disease}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.DeleteAsync($"pathogens/{id}")).Status.ShouldBe(HttpStatusCode.OK, "hết dịch bệnh dùng thì xoá được");
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("pathogens", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("pathogens"),
        "get" => api.GetAsync($"pathogens/{existing}"),
        "create" => api.PostAsync("pathogens", Body("PERM-1")),
        "update" => api.PutAsync($"pathogens/{existing}", Body("X", version: "1")),
        "delete" => api.DeleteAsync($"pathogens/{Guid.NewGuid()}"),
        "export" => api.GetAsync("pathogens/export"),
        "import-template" => api.PostAsync("pathogens/import/template"),
        "import" => api.PostFileAsync("pathogens/import", ImportFiles.Csv("Mã tác nhân gây bệnh", "A"), presentationJson: NongNghiepApi.Presentation(null)),
        "library" => api.GetAsync("pathogens/library"),
        "copy" => api.PostAsync("pathogens/library/copy", new { keys = new[] { "khong-co" } }),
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
        var existing = await Host.PathogenAsync("PERM-0");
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
        await Host.PathogenAsync("TN-001", "Nấm Fusarium", "FUNGUS");
        await Host.PathogenAsync("TN-002", "Bọ trĩ", "INSECT", isActive: false);

        var lines = CatalogKit.CsvLines(await Api.GetAsync("pathogens/export"));

        lines[0].ShouldBe("Mã tác nhân gây bệnh,Tên tác nhân gây bệnh,Tên khoa học,Lĩnh vực,Nhóm tác nhân gây bệnh,Nguồn dữ liệu,Trạng thái");
        lines[1].ShouldBe("TN-001,Nấm Fusarium,,Trồng trọt,Nấm,Doanh nghiệp,Hoạt động");
        lines[2].ShouldBe("TN-002,Bọ trĩ,,Trồng trọt,Côn trùng,Doanh nghiệp,Ngừng hoạt động");
        CatalogKit.CsvLines(await Api.GetAsync("pathogens/export?pathogenGroup=INSECT")).Length.ShouldBe(2);
        (await Host.AuditCountAsync("nong-nghiep.pathogen.export")).ShouldBe(2);
    }

    private static string Presentation()
        => NongNghiepApi.Presentation(ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second));

    [Fact]
    public async Task Import_AddsTheValidRows_AndReportsTheBadOnes_TNH_US_05()
    {
        await Host.PathogenAsync("CO-SAN");
        var file = ImportFiles.Csv(
            string.Join(",", ImportLabels),
            "TN-1,Nấm Fusarium,Fusarium oxysporum,Nấm,,",
            "TN-2,Bọ trĩ,,INSECT,,",
            "TN-3,Sai nhóm,,Khác,,",
            "co-san,Trùng,,Nấm,,",
            "TN-5,,,Nấm,,");

        var reply = await Api.PostFileAsync("pathogens/import", file, presentationJson: Presentation());
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var outcome = await ImportRunner.RunAsync(Host, Guid.Parse(reply.Data.GetProperty("jobId").GetString()!));

        outcome.Succeeded.ShouldBe(2);
        outcome.FailedCount.ShouldBe(3);
        (await Api.ItemsAsync("pathogens")).Strings("code").ShouldBe(["CO-SAN", "TN-1", "TN-2"]);
        var imported = (await Api.ItemsAsync("pathogens?searchText=TN-1")).Single();
        imported.GetProperty("field").GetString().ShouldBe("CROP", "cột Lĩnh vực không có — máy chủ đặt CROP");
        imported.GetProperty("pathogenGroup").GetString().ShouldBe("FUNGUS");
        var template = await Api.PostAsync("pathogens/import/template", new { presentation = new { labels = ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second) } });
        (await ImportFiles.ReadAsync(Host, template.Bytes)).Headers.ShouldBe(ImportLabels, "TNH-AC-05.1: bỏ Lĩnh vực, ảnh, tài liệu");
    }

    // ---- Thư viện mẫu RỖNG ở bản đầu --------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheLibraryBox_IsEmptyInTheFirstRelease_AndCopyingAnyKeyIsRefused_TNH_AC_08_1()
    {
        var box = await Api.GetAsync("pathogens/library");
        var copy = await Api.PostAsync("pathogens/library/copy", new { keys = new[] { "pathogen.nao-do" } });

        box.Status.ShouldBe(HttpStatusCode.OK, box.Describe());
        box.Data.GetProperty("totalCount").GetInt32().ShouldBe(0, "CH-TB-17");
        copy.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, copy.Describe());
        copy.ErrorCode.ShouldBe("NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND");
    }
}
