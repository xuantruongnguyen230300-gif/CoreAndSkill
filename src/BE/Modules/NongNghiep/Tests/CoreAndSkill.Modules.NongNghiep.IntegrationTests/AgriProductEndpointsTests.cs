using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Sản phẩm nông nghiệp qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/agri-products.md (khuôn catalog.md, library.md); nghiệp vụ
// spec/nong-nghiep/san-pham-nong-nghiep/business-rules.md (SPN-AC-*). Cần Docker daemon. Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class AgriProductEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private static readonly string[] ImportKeys = ["cropSpeciesCode", "code", "name", "unit"];
    private static readonly string[] ImportLabels = ["Mã loài nuôi trồng", "Mã sản phẩm", "Tên sản phẩm", "Đơn vị tính"];

    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private async Task<(Guid Group, Guid Species)> SpeciesOfGroupAsync(string groupCode = "TT01.02", string speciesCode = "00221")
    {
        var group = await Host.GroupAsync(groupCode, "Cây rau");
        return (group, await Host.SpeciesAsync(group, speciesCode, "Tía tô"));
    }

    private static object Row(string? code, string? name = "Tên", string? unit = "kg", bool isActive = true) => new { code, name, unit, isActive };

    private static object Batch(Guid species, params object[] items) => new { cropSpeciesId = species, items };

    // ---- Thêm NHIỀU dòng một lần ---------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Create_AddsEveryRowOfTheRequest_ReturnsTheIdsInTheRequestOrder_AndTheListShowsTheGroupAndField()
    {
        var (group, species) = await SpeciesOfGroupAsync();

        var reply = await Api.PostAsync("agri-products", Batch(species, Row("TT-1", "Tía tô tươi"), Row("TT-2", "Tía tô khô", "ta")));

        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        reply.Response!.Headers.Location!.ToString().ShouldEndWith("/api/v1/nong-nghiep/agri-products");
        var ids = reply.Data.GetProperty("ids").EnumerateArray().Select(i => i.GetString()!).ToList();
        ids.Count.ShouldBe(2);

        var first = (await Api.GetAsync($"agri-products/{ids[0]}")).Data;
        first.GetProperty("code").GetString().ShouldBe("TT-1");
        first.GetProperty("name").GetString().ShouldBe("Tía tô tươi");
        first.GetProperty("unit").GetString().ShouldBe("kg");
        first.GetProperty("cropSpeciesId").GetString().ShouldBe(species.ToString());
        first.GetProperty("cropSpeciesName").GetString().ShouldBe("Tía tô");
        first.GetProperty("cropSpeciesIsActive").GetBoolean().ShouldBeTrue();
        first.GetProperty("cropGroupId").GetString().ShouldBe(group.ToString(), "nhóm suy từ loài (SPN-BR-01)");
        first.GetProperty("cropGroupName").GetString().ShouldBe("Cây rau");
        first.GetProperty("field").GetString().ShouldBe("CROP");
        first.GetProperty("source").GetString().ShouldBe("ENTERPRISE");
        first.GetProperty("isActive").GetBoolean().ShouldBeTrue("SPN-AC-02.1");
        (await Api.GetAsync($"agri-products/{ids[1]}")).Data.GetProperty("unit").GetString().ShouldBe("ta");
        (await Host.AuditCountAsync("nong-nghiep.agri-product.create")).ShouldBe(2, "mỗi sản phẩm một dòng nhật ký");
    }

    [Fact]
    public async Task Create_WithOneBadRow_AddsNoRowAtAll_AndPutsEachErrorUnderItsRowKey_SPN_BR_03()
    {
        var (_, species) = await SpeciesOfGroupAsync();
        await Host.ProductAsync(species, "TAKEN");

        // Lỗi của VALIDATOR (hình dạng dòng) trả trước, một lượt: không dòng nào chạm tới database.
        var shape = await Api.PostAsync("agri-products", Batch(
            species,
            Row("OK-1"),
            Row("", "Thiếu mã"),
            Row("OK-3", "", "lạng"),   // thiếu tên + sai đơn vị
            Row("OK-4", "Tên", null)));

        shape.Status.ShouldBe(HttpStatusCode.BadRequest, shape.Describe());
        shape.ErrorCode.ShouldBe(CommonErrors.ValidationFailed.Code);
        shape.FieldCodes("Items[0].Code").ShouldBeEmpty("dòng đúng không mang lỗi");
        shape.FieldCodes("Items[1].Code").ShouldBe([CommonErrors.Required.Code]);
        shape.FieldCodes("Items[2].Name").ShouldBe([CommonErrors.Required.Code]);
        shape.FieldCodes("Items[2].Unit").ShouldBe([CommonErrors.Format.Code]);
        shape.FieldCodes("Items[3].Unit").ShouldBe([CommonErrors.Required.Code]);

        // Lỗi cần ĐỌC database (mã trùng, mã lặp) ra ở lượt sau, khi hình dạng đã đúng.
        var codes = await Api.PostAsync("agri-products", Batch(
            species,
            Row("OK-1"),
            Row("taken"),                  // trùng bản có sẵn (không phân biệt hoa thường)
            Row("OK-1", "Lặp trong yêu cầu")));

        codes.Status.ShouldBe(HttpStatusCode.BadRequest, codes.Describe());
        codes.FieldCodes("Items[0].Code").ShouldBeEmpty();
        codes.FieldCodes("Items[1].Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        codes.FieldCodes("Items[2].Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_REPEATED"], "lỗi gắn vào dòng đứng SAU");
        codes.FieldParam("Items[2].Code", "Code").ShouldBe("OK-1");
        (await Api.ItemsAsync("agri-products")).Strings("code").ShouldBe(["TAKEN"], "trọn hoặc không: OK-1 cũng không được thêm");
    }

    [Fact]
    public async Task Create_WithTheCodeRepeatedAndAlsoTaken_ReportsBothOnTheLaterRow()
    {
        var (_, species) = await SpeciesOfGroupAsync();
        await Host.ProductAsync(species, "A-1");

        var reply = await Api.PostAsync("agri-products", Batch(species, Row("a-1"), Row("A-1")));

        reply.FieldCodes("Items[0].Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        reply.FieldCodes("Items[1].Code").Order().ShouldBe(["NONGNGHIEP.CATALOG.CODE_REPEATED", "NONGNGHIEP.CATALOG.CODE_TAKEN"]);
    }

    [Fact]
    public async Task Create_WithoutRowsOrWithATooLongList_IsRefused()
    {
        var (_, species) = await SpeciesOfGroupAsync();

        var none = await Api.PostAsync("agri-products", new { cropSpeciesId = species });
        var empty = await Api.PostAsync("agri-products", Batch(species));
        var tooMany = await Api.PostAsync("agri-products", Batch(species, Enumerable.Range(0, 51).Select(i => Row($"C{i}")).ToArray()));

        none.FieldCodes("Items").ShouldBe([CommonErrors.Required.Code], "SPN-AC-02.x: bắt buộc ít nhất một dòng");
        empty.FieldCodes("Items").ShouldBe([CommonErrors.Required.Code]);
        tooMany.FieldCodes("Items").ShouldBe([CommonErrors.MaxItems.Code]);
        tooMany.FieldParam("Items", "MaxItems").ShouldBe("50");
        (await Api.ItemsAsync("agri-products")).ShouldBeEmpty();
    }

    [Fact]
    public async Task Create_WithASpeciesThatDoesNotExistOrIsInactive_ReportsTheSpeciesField_AddingNothing()
    {
        var group = await Host.GroupAsync("TT01.02");
        var inactive = await Host.SpeciesAsync(group, "OLD", isActive: false);

        var missing = await Api.PostAsync("agri-products", Batch(Guid.NewGuid(), Row("A")));
        var stopped = await Api.PostAsync("agri-products", Batch(inactive, Row("A")));
        var empty = await Api.PostAsync("agri-products", Batch(Guid.Empty, Row("A")));

        missing.FieldCodes("CropSpeciesId").ShouldBe(["NONGNGHIEP.AGRI_PRODUCT.CROP_SPECIES_NOT_FOUND"]);
        stopped.FieldCodes("CropSpeciesId").ShouldBe(["NONGNGHIEP.AGRI_PRODUCT.CROP_SPECIES_INACTIVE"]);
        empty.FieldCodes("CropSpeciesId").ShouldBe([CommonErrors.Required.Code]);
        (await Api.ItemsAsync("agri-products")).ShouldBeEmpty();
    }

    // ---- Danh sách ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task List_FiltersByGroupAndSpecies_SearchesAndSortsByTheJoinedNames()
    {
        var (rau, tiato) = await SpeciesOfGroupAsync();
        var muong = await Host.SpeciesAsync(rau, "00072", "Rau muống");
        var cu = await Host.GroupAsync("TT01.04", "Cây củ");
        var khoai = await Host.SpeciesAsync(cu, "00052", "Khoai lang");
        await Host.ProductAsync(tiato, "TT00070-01", "Tía tô tươi");
        await Host.ProductAsync(muong, "TT00061-01", "Rau muống tươi", "ta");
        await Host.ProductAsync(khoai, "TT00086-02", "Ngọn rau lang", isActive: false);

        (await Api.ItemsAsync($"agri-products?cropGroupId={rau}")).Strings("code").ShouldBe(["TT00061-01", "TT00070-01"]);
        (await Api.ItemsAsync($"agri-products?cropSpeciesId={khoai}")).Strings("code").ShouldBe(["TT00086-02"]);
        (await Api.ItemsAsync($"agri-products?cropGroupId={rau}&cropSpeciesId={khoai}")).ShouldBeEmpty("hai bộ lọc giao nhau");
        (await Api.ItemsAsync($"agri-products?cropGroupId={rau}&searchText=tuoi")).Count.ShouldBe(2, "tìm không dấu");
        (await Api.ItemsAsync("agri-products?searchText=NGON")).Strings("code").ShouldBe(["TT00086-02"]);
        (await Api.ItemsAsync("agri-products?isActive=false")).Strings("code").ShouldBe(["TT00086-02"]);
        (await Api.ItemsAsync("agri-products?sortBy=cropGroupName&sortDescending=true")).Strings("cropGroupName").First().ShouldBe("Cây rau");
        (await Api.ItemsAsync("agri-products?sortBy=cropSpeciesName")).Strings("cropSpeciesName").ShouldBe(["Khoai lang", "Rau muống", "Tía tô"]);
        (await Api.ItemsAsync("agri-products?sortBy=unit")).Count.ShouldBe(3);
        (await Api.GetAsync("agri-products?sortBy=scientificName")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);
    }

    // ---- Sửa, xoá ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Update_ChangesTheSpecies_TheGroupFollows_AndAnInactiveTargetIsRefused()
    {
        var (_, tiato) = await SpeciesOfGroupAsync();
        var cu = await Host.GroupAsync("TT01.04", "Cây củ");
        var khoai = await Host.SpeciesAsync(cu, "00052", "Khoai lang");
        var stopped = await Host.SpeciesAsync(cu, "OLD", "Loài ngừng", isActive: false);
        var id = await Host.ProductAsync(tiato, "TT-1");
        var version = (await Api.GetAsync($"agri-products/{id}")).Data.GetProperty("version").GetString();

        var refused = await Api.PutAsync($"agri-products/{id}", new { cropSpeciesId = stopped, code = "TT-1", name = "Tên", unit = "kg", version });
        refused.FieldCodes("CropSpeciesId").ShouldBe(["NONGNGHIEP.AGRI_PRODUCT.CROP_SPECIES_INACTIVE"]);

        var moved = await Api.PutAsync($"agri-products/{id}", new { cropSpeciesId = khoai, code = "TT-1", name = "Đổi loài", unit = "Tạ", isActive = false, version });
        moved.Status.ShouldBe(HttpStatusCode.OK, moved.Describe());
        var data = (await Api.GetAsync($"agri-products/{id}")).Data;
        data.GetProperty("cropSpeciesName").GetString().ShouldBe("Khoai lang", "SPN-BR-04: đổi loài được");
        data.GetProperty("cropGroupName").GetString().ShouldBe("Cây củ", "nhóm đi theo loài mới");
        data.GetProperty("unit").GetString().ShouldBe("ta");
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();
    }

    [Fact]
    public async Task Update_KeepingAnInactiveSpecies_IsFine_StaleVersionIs409_TakenCodeIs400()
    {
        var (_, species) = await SpeciesOfGroupAsync();
        var id = await Host.ProductAsync(species, "TT-1");
        await Host.ProductAsync(species, "TT-2");
        var version = (await Api.GetAsync($"agri-products/{id}")).Data.GetProperty("version").GetString();

        // Ngừng hoạt động loài rồi sửa tên sản phẩm: loài giữ nguyên nên được.
        var speciesVersion = (await Api.GetAsync($"crop-species/{species}")).Data.GetProperty("version").GetString();
        var group = (await Api.GetAsync($"crop-species/{species}")).Data.GetProperty("cropGroupId").GetString();
        await Api.PutAsync($"crop-species/{species}", new { cropGroupId = group, code = "00221", name = "Tía tô", yieldUnit = "tan", baseUnit = "ha", isActive = false, version = speciesVersion });
        (await Api.PutAsync($"agri-products/{id}", new { cropSpeciesId = species, code = "TT-1", name = "Tên mới", unit = "kg", version })).Status.ShouldBe(HttpStatusCode.OK);

        var stale = await Api.PutAsync($"agri-products/{id}", new { cropSpeciesId = species, code = "TT-1", name = "Lần hai", unit = "kg", version });
        stale.Status.ShouldBe(HttpStatusCode.Conflict, stale.Describe());

        var fresh = (await Api.GetAsync($"agri-products/{id}")).Data.GetProperty("version").GetString();
        var taken = await Api.PutAsync($"agri-products/{id}", new { cropSpeciesId = species, code = "tt-2", name = "Trùng", unit = "kg", version = fresh });
        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
    }

    [Fact]
    public async Task Delete_IsSoft_ReleasesTheCode_AndPhase1HasNoUsageToBlockIt()
    {
        var (_, species) = await SpeciesOfGroupAsync();
        var id = await Host.ProductAsync(species, "TT-1");

        (await Api.DeleteAsync($"agri-products/{id}")).Status.ShouldBe(HttpStatusCode.OK, "SPN-AC-03.5");

        (await Api.GetAsync($"agri-products/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.DeleteAsync($"agri-products/{id}")).ErrorCode.ShouldBe("NONGNGHIEP.AGRI_PRODUCT.NOT_FOUND");
        (await Api.PostAsync("agri-products", Batch(species, Row("TT-1")))).Status.ShouldBe(HttpStatusCode.Created, "xoá mềm không giữ mã");
        (await Host.AuditCountAsync("nong-nghiep.agri-product.delete")).ShouldBe(1);
    }

    [Fact]
    public async Task ARecordOfAnotherTenant_ReadsAs404_AndIsNeverListed()
    {
        var other = await Host.CreateOtherTenantAsync();
        var foreign = await Host.InScopeAsync(other, async sp =>
        {
            var sender = sp.GetRequiredService<MediatR.ISender>();
            var group = await sender.Send(new CoreAndSkill.Modules.NongNghiep.Application.CropGroups.CreateCropGroupCommand("G", "G", "CROP", "tan", "ha", null));
            var species = await sender.Send(new CoreAndSkill.Modules.NongNghiep.Application.Species.CreateCropSpeciesCommand(
                group.Value.Id, "S", "S", null, "tan", "ha", null, null, null, null, null));
            return await sender.Send(new CoreAndSkill.Modules.NongNghiep.Application.AgriProducts.CreateAgriProductCommand(species.Value.Id, "TT-1", "Của đơn vị khác", "kg"));
        });
        var (_, species) = await SpeciesOfGroupAsync();
        await Host.ProductAsync(species, "TT-1");

        (await Api.ItemsAsync("agri-products")).Count.ShouldBe(1, "SPN-AC-01.7");
        (await Api.GetAsync($"agri-products/{foreign.Value.Id}")).Status.ShouldBe(HttpStatusCode.NotFound);
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("agri-products", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("agri-products"),
        "get" => api.GetAsync($"agri-products/{existing}"),
        "create" => api.PostAsync("agri-products", Batch(existing, Row("PERM-1"))),
        "update" => api.PutAsync($"agri-products/{existing}", new { cropSpeciesId = existing, code = "X", name = "Y", unit = "kg", version = "1" }),
        "delete" => api.DeleteAsync($"agri-products/{Guid.NewGuid()}"),
        "export" => api.GetAsync("agri-products/export"),
        "import-template" => api.PostAsync("agri-products/import/template"),
        "import" => api.PostFileAsync("agri-products/import", ImportFiles.Csv("Mã sản phẩm", "A"), presentationJson: NongNghiepApi.Presentation(null)),
        "library" => api.GetAsync("agri-products/library"),
        "copy" => api.PostAsync("agri-products/library/copy", new { keys = new[] { "agri-product.tt00070-01" } }),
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

    // ---- Xuất, nhập ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Export_WritesTheGridColumnsInVietnamese_ForTheFilteredRows()
    {
        var (rau, tiato) = await SpeciesOfGroupAsync();
        await Host.ProductAsync(tiato, "TT00070-01", "Tía tô tươi");
        var cu = await Host.GroupAsync("TT01.04", "Cây củ");
        var khoai = await Host.SpeciesAsync(cu, "00052", "Khoai lang");
        await Host.ProductAsync(khoai, "TT00086-02", "Ngọn rau lang", "tan", isActive: false);

        var lines = CatalogKit.CsvLines(await Api.GetAsync("agri-products/export"));

        lines[0].ShouldBe("Mã sản phẩm nông nghiệp,Tên sản phẩm,Đơn vị tính,Loài nuôi trồng,Nhóm nuôi trồng,Lĩnh vực,Nguồn dữ liệu,Trạng thái");
        lines[1].ShouldBe("TT00070-01,Tía tô tươi,kg,Tía tô,Cây rau,Trồng trọt,Doanh nghiệp,Hoạt động");
        lines[2].ShouldBe("TT00086-02,Ngọn rau lang,tấn,Khoai lang,Cây củ,Trồng trọt,Doanh nghiệp,Ngừng hoạt động");
        CatalogKit.CsvLines(await Api.GetAsync($"agri-products/export?cropGroupId={rau}")).Length.ShouldBe(2, "SPN-AC-05.x: chỉ các dòng đang lọc");
        (await Api.GetAsync("agri-products/export?columns=name&columns=name")).FieldCodes("Columns").ShouldBe([CommonErrors.Format.Code]);
        (await Host.AuditCountAsync("nong-nghiep.agri-product.export")).ShouldBe(2);
    }

    private static string Presentation()
        => NongNghiepApi.Presentation(ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second));

    private async Task<ImportOutcome> ImportAsync(params string[] lines)
    {
        var file = ImportFiles.Csv([string.Join(",", ImportLabels), .. lines]);
        var reply = await Api.PostFileAsync("agri-products/import", file, presentationJson: Presentation());
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var outcome = await ImportRunner.RunAsync(Host, Guid.Parse(reply.Data.GetProperty("jobId").GetString()!));
        outcome.Status.ShouldBe("succeeded");
        return outcome;
    }

    [Fact]
    public async Task TheImportTemplate_HasOneHeaderRow_OfTheFourFields()
    {
        var reply = await Api.PostAsync("agri-products/import/template", new { presentation = new { labels = ImportKeys.Zip(ImportLabels).ToDictionary(p => p.First, p => p.Second) } });

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        (await ImportFiles.ReadAsync(Host, reply.Bytes)).Headers.ShouldBe(ImportLabels, "loài, mã, tên, đơn vị tính — nhóm suy từ loài nên không cột");
    }

    [Fact]
    public async Task Import_AddsTheValidRows_OneProductPerRow_ResolvingTheSpeciesByCode()
    {
        var (_, species) = await SpeciesOfGroupAsync();
        await Host.ProductAsync(species, "CO-SAN");

        var outcome = await ImportAsync(
            "00221,TT-1,Tía tô tươi,Kg",
            "00221,TT-2,Tía tô khô,tạ",
            "NOPE,TT-3,Loài lạ,kg",
            "00221,co-san,Trùng bản có sẵn,kg",
            "00221,TT-1,Lặp trong tệp,kg",
            "00221,TT-6,Sai đơn vị,lạng");

        outcome.Succeeded.ShouldBe(2);
        outcome.FailedCount.ShouldBe(4);
        outcome.FailureRows.Select((_, i) => outcome.ErrorOf(i)).ShouldAllBe(error => error.Length > 0);
        var items = await Api.ItemsAsync("agri-products");
        items.Strings("code").ShouldBe(["CO-SAN", "TT-1", "TT-2"], "SPN-AC: dòng trùng là dòng lỗi, bản có sẵn không đổi");
        items.Single(i => i.GetProperty("code").GetString() == "TT-2").GetProperty("unit").GetString().ShouldBe("ta");
        items.Single(i => i.GetProperty("code").GetString() == "TT-1").GetProperty("source").GetString().ShouldBe("ENTERPRISE");
    }

    // ---- Thư viện mẫu ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheLibraryBox_Lists15Products_WithUnitSpeciesAndGroup_AndFiltersByGroupAndSpecies()
    {
        var reply = await Api.GetAsync("agri-products/library?pageSize=50");

        reply.Data.GetProperty("totalCount").GetInt32().ShouldBe(15);
        var row = reply.Data.GetProperty("items").EnumerateArray().Single(i => i.GetProperty("code").GetString() == "TT00070-01");
        row.GetProperty("key").GetString().ShouldBe("agri-product.tt00070-01");
        row.GetProperty("name").GetString().ShouldBe("Tía tô tươi");
        var fields = row.GetProperty("fields");
        fields.GetProperty("unit").GetString().ShouldBe("kg");
        fields.GetProperty("cropSpeciesName").GetString().ShouldBe("Tía tô");
        fields.GetProperty("cropGroupName").GetString().ShouldBe("Cây rau", "nhóm suy qua loài mẫu");

        (await Api.ItemsAsync("agri-products/library?cropGroupKey=crop-group.tt01.04")).Strings("code").ShouldBe(["TT00086-02"], "Ngọn rau lang thuộc loài Khoai lang, nhóm Cây củ");
        (await Api.ItemsAsync("agri-products/library?cropSpeciesKey=crop-species.00221")).Strings("code").ShouldBe(["TT00070-01"]);
    }

    [Fact]
    public async Task Copying_AProduct_WhenSpeciesAndGroupAreMissing_AddsThreeRecordsPointingAtEachOther_SPN_AC_08_1()
    {
        var reply = await Api.PostAsync("agri-products/library/copy", new { keys = new[] { "agri-product.tt00070-01" } });

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("addedCount").GetInt32().ShouldBe(3);
        reply.Data.GetProperty("items").EnumerateArray().Strings("key").ShouldBe(["crop-group.tt01.02", "crop-species.00221", "agri-product.tt00070-01"], "nhóm → loài → sản phẩm");

        var group = (await Api.ItemsAsync("crop-groups")).Single();
        var species = (await Api.ItemsAsync("crop-species")).Single();
        var product = (await Api.ItemsAsync("agri-products")).Single();
        group.GetProperty("source").GetString().ShouldBe("INHERITED");
        species.GetProperty("source").GetString().ShouldBe("INHERITED");
        product.GetProperty("source").GetString().ShouldBe("INHERITED");
        species.GetProperty("cropGroupId").GetString().ShouldBe(group.GetProperty("id").GetString());
        product.GetProperty("cropSpeciesId").GetString().ShouldBe(species.GetProperty("id").GetString());
        product.GetProperty("code").GetString().ShouldBe("TT00070-01");
        product.GetProperty("unit").GetString().ShouldBe("kg");
        product.GetProperty("libraryKey").GetString().ShouldBe("agri-product.tt00070-01");
    }

    [Fact]
    public async Task Copying_AProduct_WhenTheSpeciesIsAlreadyInherited_AddsOnlyTheProduct_SPN_AC_08_2()
    {
        await Api.PostAsync("crop-species/library/copy", new { keys = new[] { "crop-species.00221" } });

        var reply = await Api.PostAsync("agri-products/library/copy", new { keys = new[] { "agri-product.tt00070-01" } });

        reply.Data.GetProperty("addedCount").GetInt32().ShouldBe(1);
        (await Api.ItemsAsync("crop-species")).Count.ShouldBe(1);
        (await Api.ItemsAsync("crop-groups")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task Copying_TwoProductsOfTheSameGroup_CopiesTheGroupOnce_SPN_AC_08_4()
    {
        // Thư viện mỗi loài một sản phẩm — dùng hai sản phẩm của hai loài cùng nhóm để thấy nhóm (và mỗi loài) chỉ sao một lần.
        var reply = await Api.PostAsync("agri-products/library/copy", new { keys = new[] { "agri-product.tt00070-01", "agri-product.tt00061-01" } });

        reply.Data.GetProperty("addedCount").GetInt32().ShouldBe(5, "2 sản phẩm + 2 loài + 1 nhóm chung");
        (await Api.ItemsAsync("crop-groups")).Count.ShouldBe(1, "nhóm Cây rau chỉ sao một lần");
        (await Api.ItemsAsync("crop-species")).Count.ShouldBe(2);
    }

    [Fact]
    public async Task Copying_AProduct_WhenTheSpeciesCodeIsTakenBySelfMadeSpecies_AddsNothing_SPN_AC_08_3()
    {
        var group = await Host.GroupAsync("ZZ", "Nhóm khác");
        await Host.SpeciesAsync(group, "00221", "Tự tạo");

        var reply = await Api.PostAsync("agri-products/library/copy", new { keys = new[] { "agri-product.tt00070-01" } });

        reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
        reply.ErrorCode.ShouldBe("NONGNGHIEP.LIBRARY.CODE_TAKEN");
        reply.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("Codes").GetString().ShouldBe("00221");
        (await Api.ItemsAsync("agri-products")).ShouldBeEmpty();
        (await Api.ItemsAsync("crop-groups")).Count.ShouldBe(1, "nhóm mẫu cũng không được sao");
    }

    [Fact]
    public async Task Copying_TheWholeLibrary_Works_AndATemplateOfTheDeletedProductComesBack()
    {
        var keys = (await Api.ItemsAsync("agri-products/library?pageSize=50")).Strings("key").ToArray();
        keys.Length.ShouldBe(15);

        var reply = await Api.PostAsync("agri-products/library/copy", new { keys });

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("addedCount").GetInt32().ShouldBe(32, "15 sản phẩm + 15 loài + 2 nhóm");
        (await Api.ItemsAsync("agri-products?pageSize=50")).Count.ShouldBe(15);
        (await Api.ItemsAsync("agri-products/library?pageSize=50")).ShouldBeEmpty();

        var product = (await Api.ItemsAsync("agri-products?searchText=TT00070-01")).Single().GetProperty("id").GetString();
        (await Api.DeleteAsync($"agri-products/{product}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.ItemsAsync("agri-products/library")).Strings("code").ShouldBe(["TT00070-01"]);
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.agri_product WHERE is_deleted"))
            .ShouldBe(1);
    }
}
