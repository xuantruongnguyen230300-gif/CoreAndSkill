using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Species;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Loài cây trồng (kèm giai đoạn sinh trưởng) qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/crop-species.md (khuôn catalog.md, library.md); nghiệp vụ
// spec/nong-nghiep/loai-cay-trong/business-rules.md (LCT-AC-*). Cần Docker daemon. Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class CropSpeciesEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private static readonly string[] ImportKeys =
        ["cropGroupCode", "code", "name", "scientificName", "yieldUnit", "baseUnit", "growthDays", "harvestDays", "restDays", "citation", "description"];

    private static readonly string[] ImportLabels =
    [
        "Nhóm cây trồng", "Mã loài cây trồng", "Tên loài cây trồng", "Tên khoa học", "Đơn vị sản lượng", "Đơn vị cơ sở",
        "Thời gian sinh trưởng (ngày)", "Thời gian thu hoạch (ngày)", "Thời gian nghỉ (ngày)", "Nguồn trích dẫn", "Mô tả",
    ];

    private const string ErrorColumn = "Lỗi";

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static object Body(
        Guid groupId, string code, string name = "Thuốc dòi", object[]? stages = null, int? growthDays = null, string yieldUnit = "tan", bool isActive = true, string? version = null)
        => new
        {
            cropGroupId = groupId,
            code,
            name,
            scientificName = "Pouzolzia zeylanica",
            yieldUnit,
            baseUnit = "ha",
            growthDays,
            harvestDays = (int?)null,
            restDays = (int?)null,
            citation = (string?)null,
            description = (string?)null,
            isActive,
            stages,
            version,
        };

    // ---- Thêm, đọc, giai đoạn -----------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Create_WithStages_ReadsBackTheStagesNumberedFromOne_AndTheListShowsOnlyTheirCount()
    {
        var group = await Host.GroupAsync("TT01.02", "Cây rau");

        var created = await Api.PostAsync("crop-species", Body(
            group, "00556", stages: [new { name = "Nảy mầm", description = "Gieo đến nảy mầm" }, new { name = "Ra lá", description = (string?)null }], growthDays: 90));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/crop-species/{created.CreatedId}");

        var data = (await Api.GetAsync($"crop-species/{created.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("00556");
        data.GetProperty("cropGroupId").GetString().ShouldBe(group.ToString());
        data.GetProperty("cropGroupCode").GetString().ShouldBe("TT01.02");
        data.GetProperty("cropGroupName").GetString().ShouldBe("Cây rau");
        data.GetProperty("cropGroupIsActive").GetBoolean().ShouldBeTrue();
        data.GetProperty("growthDays").GetInt32().ShouldBe(90);
        data.GetProperty("harvestDays").ValueKind.ShouldBe(JsonValueKind.Null, "LCT-AC-07.6: chưa nhập");
        var stages = data.GetProperty("stages").EnumerateArray().ToList();
        stages.Select(s => s.GetProperty("sortOrder").GetInt32()).ShouldBe([1, 2], "LCT-AC-07.1, 07.3");
        stages.Strings("name").ShouldBe(["Nảy mầm", "Ra lá"]);
        stages[0].GetProperty("description").GetString().ShouldBe("Gieo đến nảy mầm");
        data.TryGetProperty("stageCount", out _).ShouldBeFalse("chi tiết mang stages, không mang stageCount");

        var row = (await Api.ItemsAsync("crop-species")).Single();
        row.GetProperty("stageCount").GetInt32().ShouldBe(2);
        row.TryGetProperty("stages", out _).ShouldBeFalse("danh sách chỉ mang số lượng");
    }

    [Fact]
    public async Task ASpeciesWithoutStages_HasAnEmptyStageList_LCT_AC_07_2()
    {
        var group = await Host.GroupAsync("TT01.02");
        var id = (await Api.PostAsync("crop-species", Body(group, "00556"))).CreatedId;

        var data = (await Api.GetAsync($"crop-species/{id}")).Data;

        data.GetProperty("stages").GetArrayLength().ShouldBe(0);
        (await Api.ItemsAsync("crop-species")).Single().GetProperty("stageCount").GetInt32().ShouldBe(0);
    }

    [Fact]
    public async Task Create_NormalisesLabels_AndRejectsTheDuplicateCode_IgnoringCase()
    {
        var group = await Host.GroupAsync("TT01.02");
        var ok = await Api.PostAsync("crop-species", Body(group, "ZZ-001", yieldUnit: "Tấn"));
        ok.Status.ShouldBe(HttpStatusCode.Created, ok.Describe());
        (await Api.GetAsync($"crop-species/{ok.CreatedId}")).Data.GetProperty("yieldUnit").GetString().ShouldBe("tan");

        var duplicate = await Api.PostAsync("crop-species", Body(group, " zz-001 "));

        duplicate.Status.ShouldBe(HttpStatusCode.BadRequest, duplicate.Describe());
        duplicate.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"], "LCT-AC-02.3");
    }

    [Fact]
    public async Task Create_WithAGroupThatDoesNotExistOrIsInactive_ReportsTheGroupField_AndTheCodeFieldTogether()
    {
        var inactive = await Host.GroupAsync("OLD", isActive: false);
        await Host.SpeciesAsync(await Host.GroupAsync("TT01.02"), "TAKEN");

        var missing = await Api.PostAsync("crop-species", Body(Guid.NewGuid(), "ZZ-001"));
        var inactiveReply = await Api.PostAsync("crop-species", Body(inactive, "ZZ-001"));
        var both = await Api.PostAsync("crop-species", Body(inactive, "taken"));
        var none = await Api.PostAsync("crop-species", Body(Guid.Empty, "ZZ-001"));

        missing.FieldCodes("CropGroupId").ShouldBe(["NONGNGHIEP.CROP_SPECIES.CROP_GROUP_NOT_FOUND"]);
        inactiveReply.FieldCodes("CropGroupId").ShouldBe(["NONGNGHIEP.CROP_SPECIES.CROP_GROUP_INACTIVE"], "LCT-AC-02.10");
        both.FieldCodes("CropGroupId").ShouldBe(["NONGNGHIEP.CROP_SPECIES.CROP_GROUP_INACTIVE"]);
        both.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"], "hai lỗi nhập liệu cùng một lượt");
        none.FieldCodes("CropGroupId").ShouldBe([CommonErrors.Required.Code], "CH-TB-04");
        (await Api.ItemsAsync("crop-species")).Count.ShouldBe(1, "chỉ bản gieo sẵn");
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachUnderItsOwnKey_IncludingTheStageRows()
    {
        var group = await Host.GroupAsync("TT01.02");

        var reply = await Api.PostAsync("crop-species", Body(
            group, "C", growthDays: -5, yieldUnit: "lạng",
            stages: [new { name = "Hợp lệ", description = (string?)null }, new { name = " ", description = (string?)null }, new { name = new string('x', 201), description = (string?)null }]));

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.FieldCodes("GrowthDays").ShouldBe([CommonErrors.Format.Code], "LCT-AC-07.7");
        reply.FieldCodes("YieldUnit").ShouldBe([CommonErrors.Format.Code]);
        reply.FieldCodes("Stages[1].Name").ShouldBe([CommonErrors.Required.Code], "LCT-AC-07.5: chỉ đúng dòng");
        reply.FieldCodes("Stages[2].Name").ShouldBe([CommonErrors.MaxLength.Code]);
        reply.FieldParam("Stages[2].Name", "MaxLength").ShouldBe("200");
        reply.FieldCodes("Stages[0].Name").ShouldBeEmpty();
        (await Api.ItemsAsync("crop-species")).ShouldBeEmpty();
    }

    [Fact]
    public async Task TheNumberOfDays_MustBeAnIntegerFromZero_AText_IsAMalformedBody()
    {
        var group = await Host.GroupAsync("TT01.02");

        var zero = await Api.PostAsync("crop-species", Body(group, "A", growthDays: 0));
        var text = await Api.PostAsync("crop-species", new { cropGroupId = group, code = "B", name = "B", yieldUnit = "tan", baseUnit = "ha", growthDays = "abc" });

        zero.Status.ShouldBe(HttpStatusCode.Created, "0 hợp lệ");
        text.Status.ShouldBe(HttpStatusCode.BadRequest, text.Describe());
        text.ErrorCode.ShouldBe(CommonErrors.ValidationFailed.Code);
    }

    // ---- Danh sách ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task List_FiltersByGroup_SearchesTheNameCodeAndIsIntersectedWithTheSearch_AndSortsByGroupName()
    {
        var rau = await Host.GroupAsync("TT01.02", "Cây rau");
        var cu = await Host.GroupAsync("TT01.04", "Cây củ");
        await Host.SpeciesAsync(rau, "00221", "Tía tô", scientificName: "Perilla frutescens");
        await Host.SpeciesAsync(rau, "00072", "Rau muống");
        await Host.SpeciesAsync(cu, "00052", "Khoai lang");

        (await Api.ItemsAsync($"crop-species?cropGroupId={rau}")).Strings("code").ShouldBe(["00072", "00221"], "LCT-AC-06.1");
        (await Api.ItemsAsync($"crop-species?cropGroupId={rau}&searchText=khoai")).ShouldBeEmpty("LCT-AC-06.2: giao của hai điều kiện");
        (await Api.ItemsAsync($"crop-species?cropGroupId={cu}&searchText=khoai")).Strings("code").ShouldBe(["00052"]);
        (await Api.ItemsAsync($"crop-species?cropGroupId={Guid.NewGuid()}")).ShouldBeEmpty("uuid không có nhóm nào: danh sách rỗng, không 404");
        (await Api.ItemsAsync("crop-species?searchText=TIA")).Strings("code").ShouldBe(["00221"], "LCT-AC-01.2");
        (await Api.ItemsAsync("crop-species?sortBy=cropGroupName&sortDescending=true")).Strings("cropGroupName").ShouldBe(["Cây rau", "Cây rau", "Cây củ"]);
        (await Api.ItemsAsync("crop-species?sortBy=scientificName")).Strings("code").First().ShouldBe("00221", "PostgreSQL xếp null cuối khi tăng dần");

        var bad = await Api.GetAsync("crop-species?sortBy=unit");
        bad.Status.ShouldBe(HttpStatusCode.BadRequest, bad.Describe());
        bad.FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code], "unit không phải cột sắp xếp của loài");
        (await Api.GetAsync("crop-species?cropGroupId=abc")).Status.ShouldBe(HttpStatusCode.BadRequest, "uuid sai dạng");
    }

    [Fact]
    public async Task TheGroupColumns_FollowTheCurrentNameAndStatusOfTheGroup()
    {
        var group = await Host.GroupAsync("TT01.02", "Cây rau");
        var species = await Host.SpeciesAsync(group, "00221");
        var version = (await Api.GetAsync($"crop-groups/{group}")).Data.GetProperty("version").GetString();
        await Api.PutAsync($"crop-groups/{group}", new { code = "TT01.02", name = "Rau các loại", field = "CROP", yieldUnit = "tan", baseUnit = "ha", isActive = false, version });

        var data = (await Api.GetAsync($"crop-species/{species}")).Data;

        data.GetProperty("cropGroupName").GetString().ShouldBe("Rau các loại", "tên hiện hành, đọc ghép lúc truy vấn");
        data.GetProperty("cropGroupIsActive").GetBoolean().ShouldBeFalse("form Sửa hiện tag Ngừng hoạt động");
    }

    // ---- Sửa ------------------------------------------------------------------------------------------------------------------------

    private async Task<(Guid Group, Guid Id, string Version)> SeedAsync(params string[] stageNames)
    {
        var group = await Host.GroupAsync("TT01.02");
        var id = await Host.SpeciesAsync(group, "00556", stages: stageNames.Select(n => new CropSpeciesStageRow(n, null)).ToList());
        return (group, id, (await Api.GetAsync($"crop-species/{id}")).Data.GetProperty("version").GetString()!);
    }

    [Fact]
    public async Task Update_ReplacesTheWholeStageList_ShrinkingGrowingAndRenumbering()
    {
        var (group, id, version) = await SeedAsync("A", "B", "C");

        var shrink = await Api.PutAsync($"crop-species/{id}", Body(group, "00556", stages: [new { name = "Z", description = "mô tả" }], version: version));
        shrink.Status.ShouldBe(HttpStatusCode.OK, shrink.Describe());
        var afterShrink = (await Api.GetAsync($"crop-species/{id}")).Data;
        afterShrink.GetProperty("stages").EnumerateArray().Strings("name").ShouldBe(["Z"], "LCT-AC-07.4");

        var fresh = afterShrink.GetProperty("version").GetString();
        await Api.PutAsync($"crop-species/{id}", Body(group, "00556", stages: [new { name = "1", description = (string?)null }, new { name = "2", description = (string?)null }, new { name = "3", description = (string?)null }, new { name = "4", description = (string?)null }], version: fresh));
        var afterGrow = (await Api.GetAsync($"crop-species/{id}")).Data.GetProperty("stages").EnumerateArray().ToList();
        afterGrow.Select(s => s.GetProperty("sortOrder").GetInt32()).ShouldBe([1, 2, 3, 4]);
        afterGrow.Strings("name").ShouldBe(["1", "2", "3", "4"]);

        var fresh2 = (await Api.GetAsync($"crop-species/{id}")).Data.GetProperty("version").GetString();
        await Api.PutAsync($"crop-species/{id}", Body(group, "00556", stages: null, version: fresh2));
        (await Api.GetAsync($"crop-species/{id}")).Data.GetProperty("stages").GetArrayLength().ShouldBe(0, "vắng stages là xoá hết");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.crop_species_stage WHERE crop_species_id = @id AND NOT is_deleted", new NpgsqlParameter("id", id)))
            .ShouldBe(0);
    }

    [Fact]
    public async Task Update_ChangingTheGroupToAnInactiveOne_IsRefused_ButKeepingAnInactiveGroupIsFine()
    {
        var (group, id, version) = await SeedAsync();
        var inactive = await Host.GroupAsync("OLD", isActive: false);

        var refused = await Api.PutAsync($"crop-species/{id}", Body(inactive, "00556", version: version));
        refused.Status.ShouldBe(HttpStatusCode.BadRequest, refused.Describe());
        refused.FieldCodes("CropGroupId").ShouldBe(["NONGNGHIEP.CROP_SPECIES.CROP_GROUP_INACTIVE"]);

        // Ngừng hoạt động chính nhóm đang gắn rồi sửa tên loài: nhóm giữ nguyên nên được.
        var groupVersion = (await Api.GetAsync($"crop-groups/{group}")).Data.GetProperty("version").GetString();
        await Api.PutAsync($"crop-groups/{group}", new { code = "TT01.02", name = "Nhóm mẫu", field = "CROP", yieldUnit = "tan", baseUnit = "ha", isActive = false, version = groupVersion });
        var kept = await Api.PutAsync($"crop-species/{id}", Body(group, "00556", "Tên mới", version: version));
        kept.Status.ShouldBe(HttpStatusCode.OK, "LCT-AC-03.2 / K7: bản trỏ tới nhóm đã ngừng vẫn sửa được");
        (await Api.GetAsync($"crop-species/{id}")).Data.GetProperty("name").GetString().ShouldBe("Tên mới");
    }

    [Fact]
    public async Task Update_MovesTheSpeciesToAnotherActiveGroup()
    {
        var (_, id, version) = await SeedAsync();
        var other = await Host.GroupAsync("TT01.04", "Cây củ");

        (await Api.PutAsync($"crop-species/{id}", Body(other, "00556", version: version))).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.GetAsync($"crop-species/{id}")).Data.GetProperty("cropGroupName").GetString().ShouldBe("Cây củ");
    }

    [Fact]
    public async Task Update_StaleVersion_Is409_AndATakenCodeIs400_AndAMissingOneIs404()
    {
        var (group, id, version) = await SeedAsync();
        await Host.SpeciesAsync(group, "00221");
        (await Api.PutAsync($"crop-species/{id}", Body(group, "00556", "Lần một", version: version))).Status.ShouldBe(HttpStatusCode.OK);

        var stale = await Api.PutAsync($"crop-species/{id}", Body(group, "00556", "Lần hai", version: version));
        stale.Status.ShouldBe(HttpStatusCode.Conflict, stale.Describe());
        stale.ErrorCode.ShouldBe(CommonErrors.ConcurrencyConflict.Code);

        var fresh = (await Api.GetAsync($"crop-species/{id}")).Data.GetProperty("version").GetString();
        var taken = await Api.PutAsync($"crop-species/{id}", Body(group, "00221", version: fresh));
        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);

        var missing = await Api.PutAsync($"crop-species/{Guid.NewGuid()}", Body(group, "X", version: fresh));
        missing.Status.ShouldBe(HttpStatusCode.NotFound);
        missing.ErrorCode.ShouldBe("NONGNGHIEP.CROP_SPECIES.NOT_FOUND");
    }

    // ---- Xoá ------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Delete_IsSoft_AndTakesTheStagesWithIt()
    {
        var (_, id, _) = await SeedAsync("A", "B");

        (await Api.DeleteAsync($"crop-species/{id}")).Status.ShouldBe(HttpStatusCode.OK, "LCT-AC-03.5");

        (await Api.GetAsync($"crop-species/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.crop_species_stage WHERE crop_species_id = @id AND NOT is_deleted", new NpgsqlParameter("id", id)))
            .ShouldBe(0, "giai đoạn là con của loài — xoá mềm theo");
    }

    [Fact]
    public async Task Delete_OfASpeciesWithVarietiesOrProducts_IsRefused_WithTheCounts()
    {
        var (group, id, _) = await SeedAsync();
        await Host.VarietyAsync(id, "GCT-001");
        await Host.VarietyAsync(id, "GCT-002", isActive: false);
        await Host.ProductAsync(id, "TT00556-01");

        var reply = await Api.DeleteAsync($"crop-species/{id}");

        reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
        reply.ErrorCode.ShouldBe("NONGNGHIEP.CROP_SPECIES.IN_USE");
        var parameters = reply.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("Name").GetString().ShouldBe("Loài mẫu");
        parameters.GetProperty("VarietyCount").GetString().ShouldBe("2", "LCT-AC-03.6: kể cả giống Ngừng hoạt động");
        parameters.GetProperty("ProductCount").GetString().ShouldBe("1");
        (await Api.GetAsync($"crop-species/{id}")).Status.ShouldBe(HttpStatusCode.OK);
        group.ShouldNotBe(Guid.Empty);
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("crop-species", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("crop-species"),
        "get" => api.GetAsync($"crop-species/{existing}"),
        "create" => api.PostAsync("crop-species", Body(existing, "PERM-1")),
        "update" => api.PutAsync($"crop-species/{existing}", Body(existing, "X", version: "1")),
        "delete" => api.DeleteAsync($"crop-species/{Guid.NewGuid()}"),
        "export" => api.GetAsync("crop-species/export"),
        "import-template" => api.PostAsync("crop-species/import/template"),
        "import" => api.PostFileAsync("crop-species/import", ImportFiles.Csv("Mã loài cây trồng", "A"), presentationJson: NongNghiepApi.Presentation(null)),
        "library" => api.GetAsync("crop-species/library"),
        "copy" => api.PostAsync("crop-species/library/copy", new { keys = new[] { "crop-species.00556" } }),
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
        reply.ErrorCode.ShouldBe("CORE.AUTH.NOT_AUTHENTICATED");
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

    [Fact]
    public async Task TheImportAndCopyEndpoints_NeedTheirKeyTogetherWithCreate_NeitherAloneIsEnough()
    {
        var importOnly = await Host.LoginWithPermissionsAsync("chi.nhap", Key("import"));
        var importAndCreate = await Host.LoginWithPermissionsAsync("nhap.va.them", Key("import"), Key("create"));
        var addOnly = await Host.LoginWithPermissionsAsync("chi.them.tu.he.thong", Key("add-from-system"));
        var addAndCreate = await Host.LoginWithPermissionsAsync("them.va.tao", Key("add-from-system"), Key("create"));

        (await Call(importOnly, "import-template", Guid.Empty)).Status.ShouldBe(HttpStatusCode.Forbidden, "CH-BR-08: nhập cần kèm create");
        (await Call(importOnly, "import", Guid.Empty)).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await Call(importAndCreate, "import-template", Guid.Empty)).Status.ShouldBe(HttpStatusCode.OK);
        (await Call(addOnly, "copy", Guid.Empty)).Status.ShouldBe(HttpStatusCode.Forbidden, "LCT-AC-04.9");
        (await Call(addAndCreate, "copy", Guid.Empty)).Status.ShouldBe(HttpStatusCode.OK);
    }

    // ---- Xuất -----------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Export_WritesTheGridColumnsInVietnamese_ForExactlyTheFilteredRows()
    {
        var rau = await Host.GroupAsync("TT01.02", "Cây rau");
        var cu = await Host.GroupAsync("TT01.04", "Cây củ");
        await Host.SpeciesAsync(rau, "00221", "Tía tô", scientificName: "Perilla frutescens");
        await Host.SpeciesAsync(cu, "00052", "Khoai lang", isActive: false);

        var all = CatalogKit.CsvLines(await Api.GetAsync("crop-species/export"));
        all[0].ShouldBe("Mã loài cây trồng,Tên loài cây trồng,Tên khoa học,Nhóm cây trồng,Nguồn dữ liệu,Trạng thái");
        all[1].ShouldBe("00052,Khoai lang,,Cây củ,Doanh nghiệp,Ngừng hoạt động");
        all[2].ShouldBe("00221,Tía tô,Perilla frutescens,Cây rau,Doanh nghiệp,Hoạt động");

        CatalogKit.CsvLines(await Api.GetAsync($"crop-species/export?cropGroupId={rau}")).Length.ShouldBe(2, "LCT-AC-05.7: chỉ các dòng đang lọc");
        CatalogKit.CsvLines(await Api.GetAsync("crop-species/export?columns=cropGroup&columns=code"))[0].ShouldBe("Nhóm cây trồng,Mã loài cây trồng");
        (await Api.GetAsync("crop-species/export?columns=stages")).FieldCodes("Columns").ShouldBe([CommonErrors.Format.Code]);
        (await Host.AuditCountAsync("nong-nghiep.crop-species.export")).ShouldBe(3);
    }

    // ---- Nhập -----------------------------------------------------------------------------------------------------------------------

    private static string Presentation()
        => NongNghiepApi.Presentation(ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second));

    private async Task<ImportOutcome> ImportAsync(params string[] lines)
    {
        var file = ImportFiles.Csv([string.Join(",", ImportLabels), .. lines]);
        var reply = await Api.PostFileAsync("crop-species/import", file, presentationJson: Presentation());
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var jobId = Guid.Parse(reply.Data.GetProperty("jobId").GetString()!);
        var outcome = await ImportRunner.RunAsync(Host, jobId);
        outcome.Status.ShouldBe("succeeded", "dòng lỗi không làm việc hỏng");
        return outcome;
    }

    [Fact]
    public async Task TheImportTemplate_HasOneHeaderRow_OfTheFormFields_WithoutStagesStatusOrSource()
    {
        var reply = await Api.PostAsync("crop-species/import/template", new { presentation = new { labels = ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second) } });

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Response!.Content.Headers.ContentDisposition!.FileName!.ShouldContain("loai-cay-trong-mau-nhap");
        var (headers, rows) = await ImportFiles.ReadAsync(Host, reply.Bytes);
        headers.ShouldBe(ImportLabels, "LCT-AC-05.1: nhóm, mã, tên, tên khoa học, hai đơn vị, ba số ngày, trích dẫn, mô tả — không giai đoạn");
        rows.ShouldBeEmpty("không dòng ví dụ");
    }

    [Fact]
    public async Task Import_AddsValidRows_AsEnterpriseActive_ResolvingTheGroupByCode_AndReportsTheBadOnes()
    {
        var rau = await Host.GroupAsync("TT01.02", "Cây rau");
        await Host.SpeciesAsync(rau, "00556", "Có sẵn");

        var outcome = await ImportAsync(
            "tt01.02,N-001,Rau mới,Brassica,Tấn,ha,60,20,10,Sách,Mô tả",        // hợp lệ, mã nhóm khác hoa thường, nhãn đơn vị tiếng Việt
            "TT01.02,N-002,Rau hai,,tan,m²,,,,,",                                  // hợp lệ, ô tuỳ chọn trống
            "KHONG-CO,N-003,Nhóm lạ,,tan,ha,,,,,",                                 // mã nhóm không có
            "TT01.02,00556,Trùng mã có sẵn,,tan,ha,,,,,",                          // trùng bản có sẵn
            "TT01.02,N-001,Lặp trong tệp,,tan,ha,,,,,",                            // lặp một dòng đúng trước đó trong tệp
            "TT01.02,,Thiếu mã,,tan,ha,,,,,",                                      // thiếu mã
            "TT01.02,N-006,Sai đơn vị,,lạng,ha,,,,,",                              // đơn vị ngoài miền
            "TT01.02,N-007,Số ngày âm,,tan,ha,-3,,,,");                            // số ngày âm

        outcome.TotalRows.ShouldBe(8);
        outcome.Succeeded.ShouldBe(2, "LCT-AC-05.2");
        outcome.FailedCount.ShouldBe(6);
        outcome.FailureRows.Count.ShouldBe(6, "LCT-AC-05.3: mỗi dòng lỗi một dòng trong tệp lỗi");
        outcome.FailureHeaders.Last().ShouldBe(ErrorColumn);
        outcome.FailureRows.Select((_, i) => outcome.ErrorOf(i)).ShouldAllBe(error => error.Length > 0);

        var items = await Api.ItemsAsync("crop-species");
        items.Strings("code").ShouldBe(["00556", "N-001", "N-002"], "dòng đúng được ghi, dòng lỗi không; bản có sẵn không đổi (LCT-AC-05.4)");
        var created = items.Single(i => i.GetProperty("code").GetString() == "N-001");
        created.GetProperty("source").GetString().ShouldBe("ENTERPRISE");
        created.GetProperty("isActive").GetBoolean().ShouldBeTrue();
        created.GetProperty("cropGroupName").GetString().ShouldBe("Cây rau");
        var detail = (await Api.GetAsync($"crop-species/{created.GetProperty("id").GetString()}")).Data;
        detail.GetProperty("yieldUnit").GetString().ShouldBe("tan", "nhãn Tấn → mã");
        detail.GetProperty("growthDays").GetInt32().ShouldBe(60);
        detail.GetProperty("stages").GetArrayLength().ShouldBe(0, "nhập tệp không có giai đoạn");
        items.Single(i => i.GetProperty("code").GetString() == "00556").GetProperty("name").GetString().ShouldBe("Có sẵn");
    }

    [Fact]
    public async Task Import_WithAnInactiveGroup_FailsThatRowOnly()
    {
        var rau = await Host.GroupAsync("TT01.02", "Cây rau");
        await Host.GroupAsync("OLD", isActive: false);

        var outcome = await ImportAsync("OLD,N-001,Nhóm ngừng,,tan,ha,,,,,", "TT01.02,N-002,Nhóm tốt,,tan,ha,,,,,");

        outcome.Succeeded.ShouldBe(1);
        outcome.FailedCount.ShouldBe(1);
        (await Api.ItemsAsync("crop-species")).Strings("code").ShouldBe(["N-002"]);
        rau.ShouldNotBe(Guid.Empty);
    }

    [Fact]
    public async Task Import_OfAFileMissingTheCodeColumn_IsRefusedWholesale_AndAddsNothing()
    {
        await Host.GroupAsync("TT01.02");
        var labels = ImportLabels.Where(l => l != "Mã loài cây trồng").ToArray();
        var file = ImportFiles.Csv(string.Join(",", labels), "TT01.02,Tên,,tan,ha,,,,,");

        var reply = await Api.PostFileAsync("crop-species/import", file, presentationJson: Presentation());

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.IMPORT.COLUMNS_MISMATCH", "CH-TB-16: lỗi cả tệp");
        (await Api.ItemsAsync("crop-species")).ShouldBeEmpty("LCT-AC-05.5");
    }

    // ---- Thư viện mẫu ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheLibraryBox_Lists15Species_WithTheScientificNameAndTheGroup_AndFiltersByGroup()
    {
        var reply = await Api.GetAsync("crop-species/library?pageSize=50");

        reply.Data.GetProperty("totalCount").GetInt32().ShouldBe(15);
        var tiato = reply.Data.GetProperty("items").EnumerateArray().Single(i => i.GetProperty("code").GetString() == "00221");
        tiato.GetProperty("key").GetString().ShouldBe("crop-species.00221");
        tiato.GetProperty("name").GetString().ShouldBe("Tía tô");
        var fields = tiato.GetProperty("fields");
        fields.GetProperty("scientificName").GetString().ShouldBe("Perilla frutescens (L.) Britton");
        fields.GetProperty("cropGroupKey").GetString().ShouldBe("crop-group.tt01.02");
        fields.GetProperty("cropGroupName").GetString().ShouldBe("Cây rau");
        tiato.GetProperty("added").GetBoolean().ShouldBeFalse();

        (await Api.ItemsAsync("crop-species/library?cropGroupKey=crop-group.tt01.04")).Strings("code").ShouldBe(["00052"], "LCT-AC-04.6: lọc theo nhóm");
        (await Api.ItemsAsync("crop-species/library?pageSize=50&search=tia%20to")).Strings("code").ShouldBe(["00221"], "tìm không dấu");
        (await Api.ItemsAsync("crop-species/library?pageSize=5&page=3")).Count.ShouldBe(5);
    }

    [Fact]
    public async Task Copying_ASpeciesWhoseGroupIsMissing_CopiesTheGroupToo_InOneTransaction()
    {
        var reply = await Api.PostAsync("crop-species/library/copy", new { keys = new[] { "crop-species.00221" } });

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("addedCount").GetInt32().ShouldBe(2, "LCT-AC-08.1: loài và nhóm");
        reply.Data.GetProperty("items").EnumerateArray().Strings("key").ShouldBe(["crop-group.tt01.02", "crop-species.00221"], "cha trước con");

        var groups = await Api.ItemsAsync("crop-groups");
        groups.Strings("code").ShouldBe(["TT01.02"]);
        groups.Single().GetProperty("source").GetString().ShouldBe("INHERITED");
        var species = (await Api.ItemsAsync("crop-species")).Single();
        species.GetProperty("source").GetString().ShouldBe("INHERITED");
        species.GetProperty("libraryKey").GetString().ShouldBe("crop-species.00221");
        species.GetProperty("cropGroupId").GetString().ShouldBe(groups.Single().GetProperty("id").GetString(), "loài trỏ tới nhóm vừa sao");
        species.GetProperty("scientificName").GetString().ShouldBe("Perilla frutescens (L.) Britton");
        species.GetProperty("yieldUnit").GetString().ShouldBe("tan");
        (await Api.ItemsAsync("crop-groups/library?added=true")).Strings("code").ShouldBe(["TT01.02"], "nhóm cha cũng thành đã thêm");
    }

    [Fact]
    public async Task Copying_TwoSpeciesOfTheSameGroup_CopiesTheGroupOnce_LCT_AC_08_2()
    {
        // Nhóm đã được kế thừa từ thư viện trước đó.
        await Api.PostAsync("crop-groups/library/copy", new { keys = new[] { "crop-group.tt01.02" } });

        var reply = await Api.PostAsync("crop-species/library/copy", new { keys = new[] { "crop-species.00221", "crop-species.00072" } });

        reply.Data.GetProperty("addedCount").GetInt32().ShouldBe(2, "chỉ hai loài — nhóm đã có");
        (await Api.ItemsAsync("crop-groups")).Count.ShouldBe(1, "không tạo nhóm thứ hai");
        (await Api.ItemsAsync("crop-species")).Strings("cropGroupCode").Distinct().ShouldBe(["TT01.02"]);
    }

    [Fact]
    public async Task Copying_ASpecies_WhenTheGroupCodeIsTakenBySelfMadeGroup_AddsNothing_LCT_AC_08_3()
    {
        await Host.GroupAsync("TT01.02", "Tự tạo");

        var reply = await Api.PostAsync("crop-species/library/copy", new { keys = new[] { "crop-species.00221" } });

        reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
        reply.ErrorCode.ShouldBe("NONGNGHIEP.LIBRARY.CODE_TAKEN");
        reply.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("Codes").GetString().ShouldBe("TT01.02", "nêu mã của nhóm mẫu");
        (await Api.ItemsAsync("crop-species")).ShouldBeEmpty();
        (await Api.ItemsAsync("crop-groups")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task Copying_ASpecies_WhenItsOwnCodeIsTakenBySelfMadeSpecies_AddsNothing_LCT_AC_04_3()
    {
        var group = await Host.GroupAsync("ZZ", "Nhóm khác");
        await Host.SpeciesAsync(group, "00221", "Tự tạo");

        var reply = await Api.PostAsync("crop-species/library/copy", new { keys = new[] { "crop-species.00221", "crop-species.00072" } });

        reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
        reply.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("Codes").GetString().ShouldBe("00221");
        (await Api.ItemsAsync("crop-species")).Count.ShouldBe(1, "trọn hoặc không");
        (await Api.ItemsAsync("crop-groups")).Count.ShouldBe(1, "nhóm mẫu cũng không được sao");
    }

    [Fact]
    public async Task ADeletedInheritedSpecies_ReturnsToTheNotAddedList_AndCanBeAddedAgain_LCT_AC_08_4()
    {
        var copy = await Api.PostAsync("crop-species/library/copy", new { keys = new[] { "crop-species.00221" } });
        var speciesId = copy.Data.GetProperty("items").EnumerateArray().Single(i => i.GetProperty("key").GetString() == "crop-species.00221").GetProperty("id").GetString();
        (await Api.DeleteAsync($"crop-species/{speciesId}")).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.ItemsAsync("crop-species/library?pageSize=50")).Strings("code").ShouldContain("00221");

        var again = await Api.PostAsync("crop-species/library/copy", new { keys = new[] { "crop-species.00221" } });
        again.Data.GetProperty("addedCount").GetInt32().ShouldBe(1, "nhóm đã có, chỉ loài được thêm lại");
    }

    [Fact]
    public async Task Copying_TheWholeLibrary_Works_EveryTemplatePassesTheValidatorOfTheAddCommand()
    {
        var keys = (await Api.ItemsAsync("crop-species/library?pageSize=50")).Strings("key").ToArray();
        keys.Length.ShouldBe(15);

        var reply = await Api.PostAsync("crop-species/library/copy", new { keys });

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("addedCount").GetInt32().ShouldBe(17, "15 loài + 2 nhóm cha");
        (await Api.ItemsAsync("crop-species?pageSize=50")).Count.ShouldBe(15);
        (await Api.ItemsAsync("crop-groups")).Count.ShouldBe(2);
        (await Api.ItemsAsync("crop-species/library?pageSize=50")).ShouldBeEmpty("LCT-AC-04.4");
        (await Api.ItemsAsync("crop-species/library?pageSize=50&added=true")).Count.ShouldBe(15);
    }
}
