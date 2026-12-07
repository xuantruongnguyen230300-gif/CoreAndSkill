using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Nhóm nuôi trồng qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/crop-groups.md (khuôn catalog.md, library.md); nghiệp vụ spec/nong-nghiep/nhom-nuoi-trong/
// business-rules.md (NNT-AC-*). Cần Docker daemon. Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class CropGroupEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static object Body(string code, string name = "Cây rau", string field = "CROP", string yieldUnit = "tan", string baseUnit = "ha", string? description = null, bool isActive = true)
        => new { code, name, field, yieldUnit, baseUnit, description, isActive };

    // ---- Thêm, đọc --------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Create_Returns201WithLocation_AndTheRecordReadsBackWithEveryField()
    {
        var reply = await Api.PostAsync("crop-groups", Body("ZZ-001", "Bản mới", description: "Nhóm thử"));

        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        reply.Response!.Headers.Location!.ToString().ShouldEndWith($"/api/v1/nong-nghiep/crop-groups/{reply.CreatedId}");

        var read = await Api.GetAsync($"crop-groups/{reply.CreatedId}");
        read.Status.ShouldBe(HttpStatusCode.OK, read.Describe());
        var data = read.Data;
        data.GetProperty("code").GetString().ShouldBe("ZZ-001");
        data.GetProperty("name").GetString().ShouldBe("Bản mới");
        data.GetProperty("field").GetString().ShouldBe("CROP");
        data.GetProperty("yieldUnit").GetString().ShouldBe("tan");
        data.GetProperty("baseUnit").GetString().ShouldBe("ha");
        data.GetProperty("description").GetString().ShouldBe("Nhóm thử");
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue("NNT-AC-02.1: bản mới Hoạt động");
        data.GetProperty("source").GetString().ShouldBe("ENTERPRISE", "NNT-AC-02.1");
        data.GetProperty("libraryKey").ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null);
        data.GetProperty("createdBy").GetString().ShouldBe(Host.Tenant.AdminUserName);
        data.GetProperty("createdAt").GetDateTimeOffset().ShouldBeGreaterThan(DateTimeOffset.UtcNow.AddMinutes(-5));
        uint.TryParse(data.GetProperty("version").GetString(), out _).ShouldBeTrue("token đồng thời là chuỗi số của xmin");
    }

    [Fact]
    public async Task Create_NormalisesTheVietnameseLabels_ToTheAsciiCodes_AndTheCodeAndName()
    {
        var reply = await Api.PostAsync("crop-groups", Body("  tt-01  ", "  Cây   rau  ", field: "Trồng trọt", yieldUnit: "Tấn", baseUnit: "m²"));

        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        var data = (await Api.GetAsync($"crop-groups/{reply.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("tt-01", "CH-BR-05: chỉ bỏ khoảng trắng hai đầu, không đổi hoa thường");
        data.GetProperty("name").GetString().ShouldBe("Cây rau", "CH-BR-06: gộp khoảng trắng liên tiếp");
        data.GetProperty("field").GetString().ShouldBe("CROP");
        data.GetProperty("yieldUnit").GetString().ShouldBe("tan");
        data.GetProperty("baseUnit").GetString().ShouldBe("m2");
    }

    [Fact]
    public async Task Create_WithADuplicateCode_IgnoringCaseAndSpaces_IsA400OnTheCodeField_AndCreatesNothing()
    {
        (await Api.PostAsync("crop-groups", Body("TT01.02"))).Status.ShouldBe(HttpStatusCode.Created);

        var reply = await Api.PostAsync("crop-groups", Body(" tt01.02 ", "Tên khác"));

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.ErrorCode.ShouldBe(CommonErrors.ValidationFailed.Code);
        reply.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"], "NNT-AC-02.3");
        reply.FieldParam("Code", "Code").ShouldBe("tt01.02", "CH-TB-12 nêu mã đã gửi, đã cắt khoảng trắng");
        (await Api.ItemsAsync("crop-groups")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task TwoGroupsMayShareAName_AndTwoTenantsMayShareACode()
    {
        (await Api.PostAsync("crop-groups", Body("TT01.02", "Cây rau"))).Status.ShouldBe(HttpStatusCode.Created);
        (await Api.PostAsync("crop-groups", Body("ZZ-002", "Cây rau"))).Status.ShouldBe(HttpStatusCode.Created);

        var other = await Host.CreateOtherTenantAsync();
        var seeded = await Host.InScopeAsync(other, sp => sp.GetRequiredService<MediatR.ISender>()
            .Send(new CoreAndSkill.Modules.NongNghiep.Application.CropGroups.CreateCropGroupCommand("TT01.02", "Cây rau", "CROP", "tan", "ha", null)));

        seeded.IsSuccess.ShouldBeTrue("NNT-AC-02.4: hai đơn vị độc lập");
        (await Api.ItemsAsync("crop-groups")).Count.ShouldBe(2, "NNT-AC-02.5: hai dòng cùng tên khác mã; bản của đơn vị khác không lọt vào");
    }

    [Fact]
    public async Task ADeletedGroup_ReleasesItsCode()
    {
        var id = await Host.GroupAsync("ZZ-001");
        (await Api.DeleteAsync($"crop-groups/{id}")).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.PostAsync("crop-groups", Body("ZZ-001"))).Status.ShouldBe(HttpStatusCode.Created, "NNT-AC-02.6: xoá mềm không giữ mã");
    }

    [Fact]
    public async Task Create_WithMissingOrBadFields_ReportsEachOneUnderItsOwnKey()
    {
        var empty = await Api.PostAsync("crop-groups", new { });

        empty.Status.ShouldBe(HttpStatusCode.BadRequest, empty.Describe());
        foreach (var field in new[] { "Code", "Name", "Field", "YieldUnit", "BaseUnit" })
            empty.FieldCodes(field).ShouldBe([CommonErrors.Required.Code], field);

        var bad = await Api.PostAsync("crop-groups", Body("C", "N", field: "LIVESTOCK", yieldUnit: "lạng", baseUnit: "tan", description: new string('d', 1001)));
        bad.FieldCodes("Field").ShouldBe([CommonErrors.Format.Code], "P1-Q05: chỉ Trồng trọt");
        bad.FieldCodes("YieldUnit").ShouldBe([CommonErrors.Format.Code]);
        bad.FieldCodes("BaseUnit").ShouldBe([CommonErrors.Format.Code], "tấn không phải đơn vị cơ sở");
        bad.FieldCodes("Description").ShouldBe([CommonErrors.MaxLength.Code]);
        bad.FieldParam("Description", "MaxLength").ShouldBe("1000");
        (await Api.ItemsAsync("crop-groups")).ShouldBeEmpty();
    }

    // ---- Danh sách ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task List_SortsByCodeByDefault_SearchesWithoutCaseOrAccents_AndFiltersBySourceAndStatus()
    {
        await Host.GroupAsync("TT01.04", "Cây củ và cây có thân, rễ, củ");
        await Host.GroupAsync("TT01.02", "Cây rau");
        await Host.GroupAsync("ZZ-003", "Cây ăn quả", isActive: false);

        (await Api.ItemsAsync("crop-groups")).Strings("code").ShouldBe(["TT01.02", "TT01.04", "ZZ-003"]);
        (await Api.ItemsAsync("crop-groups?sortBy=name&sortDescending=true")).Strings("name").ShouldBe(["Cây rau", "Cây củ và cây có thân, rễ, củ", "Cây ăn quả"]);

        (await Api.ItemsAsync("crop-groups?searchText=RAU")).Strings("code").ShouldBe(["TT01.02"], "NNT-AC-01.2: không phân biệt hoa thường");
        (await Api.ItemsAsync("crop-groups?searchText=cu va cay")).Strings("code").ShouldBe(["TT01.04"], "không phân biệt dấu");
        (await Api.ItemsAsync("crop-groups?searchText=zz-00")).Strings("code").ShouldBe(["ZZ-003"], "tìm trên mã");
        (await Api.ItemsAsync("crop-groups?searchText=zzzz")).ShouldBeEmpty("NNT-AC-01.3");
        (await Api.ItemsAsync("crop-groups?searchText=%25")).ShouldBeEmpty("% khớp đúng ký tự %, không phải ký tự đại diện");

        (await Api.ItemsAsync("crop-groups?isActive=false")).Strings("code").ShouldBe(["ZZ-003"], "NNT-AC-01.5");
        (await Api.ItemsAsync("crop-groups?isActive=true")).Count.ShouldBe(2);
        (await Api.ItemsAsync("crop-groups?source=INHERITED")).ShouldBeEmpty("NNT-AC-01.4: chưa có bản kế thừa");
        (await Api.ItemsAsync("crop-groups?source=ENTERPRISE")).Count.ShouldBe(3);
    }

    [Fact]
    public async Task List_Pages_AndRejectsABadQuery_With400_OnTheNamedKeys()
    {
        for (var i = 1; i <= 5; i++)
            await Host.GroupAsync($"G{i}");

        var page = await Api.GetAsync("crop-groups?pageSize=2&page=3");
        page.Data.GetProperty("totalCount").GetInt32().ShouldBe(5);
        page.Data.GetProperty("items").EnumerateArray().Strings("code").ShouldBe(["G5"]);

        var bad = await Api.GetAsync("crop-groups?page=0&pageSize=201&sortBy=Code&source=enterprise");
        bad.Status.ShouldBe(HttpStatusCode.BadRequest, bad.Describe());
        foreach (var field in new[] { "Page", "PageSize", "SortBy", "Source" })
            bad.FieldCodes(field).ShouldBe([CommonErrors.Format.Code], field);

        var tooLong = await Api.GetAsync($"crop-groups?searchText={new string('a', 101)}");
        tooLong.FieldCodes("SearchText").ShouldBe([CommonErrors.MaxLength.Code]);
    }

    [Fact]
    public async Task ARecordOfAnotherTenant_IsNeverListed_AndReadsAs404_LikeOneThatDoesNotExist()
    {
        var other = await Host.CreateOtherTenantAsync();
        var foreign = await Host.InScopeAsync(other, sp => sp.GetRequiredService<MediatR.ISender>()
            .Send(new CoreAndSkill.Modules.NongNghiep.Application.CropGroups.CreateCropGroupCommand("TT01.02", "Của đơn vị khác", "CROP", "tan", "ha", null)));
        await Host.GroupAsync("MINE");

        (await Api.ItemsAsync("crop-groups?searchText=TT01.02")).ShouldBeEmpty("NNT-AC-01.7");
        var foreignRead = await Api.GetAsync($"crop-groups/{foreign.Value.Id}");
        var missingRead = await Api.GetAsync($"crop-groups/{Guid.NewGuid()}");

        foreignRead.Status.ShouldBe(HttpStatusCode.NotFound, foreignRead.Describe());
        foreignRead.ErrorCode.ShouldBe("NONGNGHIEP.CROP_GROUP.NOT_FOUND");
        foreignRead.ErrorCode.ShouldBe(missingRead.ErrorCode, "luật M7: hai phản hồi cùng một mã");
        (await Api.PutAsync($"crop-groups/{foreign.Value.Id}", new { code = "X", name = "Y", field = "CROP", yieldUnit = "tan", baseUnit = "ha", version = "1" }))
            .Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.DeleteAsync($"crop-groups/{foreign.Value.Id}")).Status.ShouldBe(HttpStatusCode.NotFound);
    }

    // ---- Sửa -----------------------------------------------------------------------------------------------------------------------

    private async Task<(Guid Id, string Version)> CreatedAsync(string code)
    {
        var id = await Host.GroupAsync(code);
        return (id, (await Api.GetAsync($"crop-groups/{id}")).Data.GetProperty("version").GetString()!);
    }

    [Fact]
    public async Task Update_ChangesEveryField_IncludingTheStatus_AndTheVersionMovesOn()
    {
        var (id, version) = await CreatedAsync("ZZ-001");

        var reply = await Api.PutAsync($"crop-groups/{id}", new
        {
            code = "ZZ-001B",
            name = "Tên mới",
            field = "CROP",
            yieldUnit = "ta",
            baseUnit = "cong",
            description = "Mô tả mới",
            isActive = false,
            version,
        });

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var data = (await Api.GetAsync($"crop-groups/{id}")).Data;
        data.GetProperty("code").GetString().ShouldBe("ZZ-001B");
        data.GetProperty("name").GetString().ShouldBe("Tên mới");
        data.GetProperty("yieldUnit").GetString().ShouldBe("ta");
        data.GetProperty("baseUnit").GetString().ShouldBe("cong");
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse("NNT-AC-03.3");
        data.GetProperty("version").GetString().ShouldNotBe(version);

        (await Api.ItemsAsync("crop-groups?isActive=false")).Strings("code").ShouldBe(["ZZ-001B"], "ngừng hoạt động vẫn hiện ở danh sách");
    }

    [Fact]
    public async Task Update_WithAStaleOrMissingVersion_IsA409_AndWritesNothing()
    {
        var (id, version) = await CreatedAsync("ZZ-001");
        (await Api.PutAsync($"crop-groups/{id}", new { code = "ZZ-001", name = "Lần một", field = "CROP", yieldUnit = "tan", baseUnit = "ha", version }))
            .Status.ShouldBe(HttpStatusCode.OK);

        var stale = await Api.PutAsync($"crop-groups/{id}", new { code = "ZZ-001", name = "Lần hai", field = "CROP", yieldUnit = "tan", baseUnit = "ha", version });
        var missing = await Api.PutAsync($"crop-groups/{id}", new { code = "ZZ-001", name = "Lần ba", field = "CROP", yieldUnit = "tan", baseUnit = "ha" });

        stale.Status.ShouldBe(HttpStatusCode.Conflict, stale.Describe());
        stale.ErrorCode.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        missing.Status.ShouldBe(HttpStatusCode.Conflict, missing.Describe());
        (await Api.GetAsync($"crop-groups/{id}")).Data.GetProperty("name").GetString().ShouldBe("Lần một");
    }

    [Fact]
    public async Task Update_KeepingItsOwnCode_IsNotADuplicate_ButTakingAnotherGroupsCode_Is()
    {
        var (id, version) = await CreatedAsync("ZZ-001");
        await Host.GroupAsync("ZZ-002");

        (await Api.PutAsync($"crop-groups/{id}", new { code = "zz-001", name = "Đổi hoa thường", field = "CROP", yieldUnit = "tan", baseUnit = "ha", version }))
            .Status.ShouldBe(HttpStatusCode.OK, "đổi hoa thường mã của chính nó không phải trùng");

        var fresh = (await Api.GetAsync($"crop-groups/{id}")).Data.GetProperty("version").GetString();
        var taken = await Api.PutAsync($"crop-groups/{id}", new { code = " ZZ-002 ", name = "Trùng", field = "CROP", yieldUnit = "tan", baseUnit = "ha", version = fresh });

        taken.Status.ShouldBe(HttpStatusCode.BadRequest, taken.Describe());
        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        (await Api.GetAsync($"crop-groups/{id}")).Data.GetProperty("code").GetString().ShouldBe("zz-001", "lượt trùng không ghi gì");
    }

    [Fact]
    public async Task Update_OfAMissingGroup_Is404_BeforeAnyVersionCheck()
    {
        var reply = await Api.PutAsync($"crop-groups/{Guid.NewGuid()}", new { code = "A", name = "B", field = "CROP", yieldUnit = "tan", baseUnit = "ha" });

        reply.Status.ShouldBe(HttpStatusCode.NotFound, reply.Describe());
        reply.ErrorCode.ShouldBe("NONGNGHIEP.CROP_GROUP.NOT_FOUND");
    }

    // ---- Xoá ------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Delete_IsSoft_TheRecordDisappearsFromReadAndList()
    {
        var id = await Host.GroupAsync("ZZ-001");

        (await Api.DeleteAsync($"crop-groups/{id}")).Status.ShouldBe(HttpStatusCode.OK, "NNT-AC-03.5");

        (await Api.GetAsync($"crop-groups/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.ItemsAsync("crop-groups")).ShouldBeEmpty();
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.crop_group WHERE id = @id AND is_deleted", new NpgsqlParameter("id", id)))
            .ShouldBe(1, "xoá mềm: dòng còn, cờ is_deleted bật");
        (await Api.DeleteAsync($"crop-groups/{id}")).Status.ShouldBe(HttpStatusCode.NotFound, "xoá lần hai");
    }

    [Fact]
    public async Task Delete_OfAGroupThatHasSpecies_IsRefused_WithTheCountsOfWhereItIsUsed()
    {
        var group = await Host.GroupAsync("TT01.02", "Cây rau");
        var species = await Host.SpeciesAsync(group, "00221", "Tía tô");
        await Host.SpeciesAsync(group, "00072", "Rau muống", isActive: false);
        await Host.ProductAsync(species, "TT00070-01");

        var reply = await Api.DeleteAsync($"crop-groups/{group}");

        reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
        reply.ErrorCode.ShouldBe("NONGNGHIEP.CROP_GROUP.IN_USE");
        var parameters = reply.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("Name").GetString().ShouldBe("Cây rau");
        parameters.GetProperty("SpeciesCount").GetString().ShouldBe("2", "kể cả loài Ngừng hoạt động");
        parameters.GetProperty("ProductCount").GetString().ShouldBe("1", "sản phẩm của các loài thuộc nhóm");
        (await Api.GetAsync($"crop-groups/{group}")).Status.ShouldBe(HttpStatusCode.OK, "không xoá gì");
    }

    [Fact]
    public async Task Delete_AfterTheSpeciesAreGone_Succeeds()
    {
        var group = await Host.GroupAsync("TT01.02");
        var species = await Host.SpeciesAsync(group, "00221");
        (await Api.DeleteAsync($"crop-groups/{group}")).Status.ShouldBe(HttpStatusCode.UnprocessableEntity);

        (await Api.DeleteAsync($"crop-species/{species}")).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.DeleteAsync($"crop-groups/{group}")).Status.ShouldBe(HttpStatusCode.OK, "hết nơi dùng thì xoá được");
    }

    [Fact]
    public async Task Delete_OfAGroupWithAnInactiveSpecies_StillBlocks_DeactivatingIsTheOnlyWay()
    {
        var group = await Host.GroupAsync("TT01.02");
        await Host.SpeciesAsync(group, "00221", isActive: false);
        var version = (await Api.GetAsync($"crop-groups/{group}")).Data.GetProperty("version").GetString();

        (await Api.DeleteAsync($"crop-groups/{group}")).ErrorCode.ShouldBe("NONGNGHIEP.CROP_GROUP.IN_USE");
        (await Api.PutAsync($"crop-groups/{group}", new { code = "TT01.02", name = "Nhóm mẫu", field = "CROP", yieldUnit = "tan", baseUnit = "ha", isActive = false, version }))
            .Status.ShouldBe(HttpStatusCode.OK, "NNT-AC-03.3: ngừng hoạt động là cách thay thế");
    }

    // ---- Nhật ký --------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task EveryWrite_LeavesAnAuditRow_UnderTheModuleActionCode()
    {
        var created = await Api.PostAsync("crop-groups", Body("ZZ-001"));
        var version = (await Api.GetAsync($"crop-groups/{created.CreatedId}")).Data.GetProperty("version").GetString();
        await Api.PutAsync($"crop-groups/{created.CreatedId}", new { code = "ZZ-001", name = "Đổi", field = "CROP", yieldUnit = "tan", baseUnit = "ha", version });
        await Api.DeleteAsync($"crop-groups/{created.CreatedId}");

        (await Host.AuditCountAsync("nong-nghiep.crop-group.create")).ShouldBe(1, "CH-BR-12");
        (await Host.AuditCountAsync("nong-nghiep.crop-group.update")).ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.crop-group.delete")).ShouldBe(1);

        var target = (await Host.Db.QueryAsync(
            "SELECT target_type, target_id, target_display FROM core.audit_log WHERE action_code = 'nong-nghiep.crop-group.create'",
            r => (r.GetString(0), r.GetString(1), r.GetString(2)))).Single();
        target.ShouldBe(("nong-nghiep.crop-group", created.CreatedId.ToString(), "ZZ-001"));
    }

    [Fact]
    public async Task ARejectedWrite_LeavesNoAuditRow()
    {
        await Host.GroupAsync("ZZ-001");
        var before = await Host.AuditCountAsync("nong-nghiep.crop-group.create");

        (await Api.PostAsync("crop-groups", Body("ZZ-001"))).Status.ShouldBe(HttpStatusCode.BadRequest);

        (await Host.AuditCountAsync("nong-nghiep.crop-group.create")).ShouldBe(before);
    }

    // ---- Xuất -----------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Export_WritesAVietnameseCsv_OfExactlyTheFilteredRows_AndAnAuditRow()
    {
        await Host.GroupAsync("TT01.02", "Cây rau");
        await Host.GroupAsync("ZZ-001", "Nhóm ngừng", isActive: false);

        var all = await Api.GetAsync("crop-groups/export?format=csv");
        all.Status.ShouldBe(HttpStatusCode.OK, all.Describe());
        all.Response!.Content.Headers.ContentDisposition!.FileName.ShouldStartWith("nhom-nuoi-trong-");
        var lines = CatalogKit.CsvLines(all);
        lines[0].ShouldBe("Mã nhóm,Tên nhóm,Lĩnh vực,Nguồn dữ liệu,Trạng thái");
        lines[1].ShouldBe("TT01.02,Cây rau,Trồng trọt,Doanh nghiệp,Hoạt động");
        lines[2].ShouldBe("ZZ-001,Nhóm ngừng,Trồng trọt,Doanh nghiệp,Ngừng hoạt động");

        var filtered = await Api.GetAsync("crop-groups/export?format=csv&isActive=false&searchText=ngung");
        CatalogKit.CsvLines(filtered).Length.ShouldBe(2, "NNT-AC-05.1: chỉ các dòng đang lọc");

        var columns = await Api.GetAsync("crop-groups/export?format=csv&columns=name&columns=code");
        CatalogKit.CsvLines(columns)[0].ShouldBe("Tên nhóm,Mã nhóm", "thứ tự cột là thứ tự gửi");

        (await Host.AuditCountAsync("nong-nghiep.crop-group.export")).ShouldBe(3, "mỗi lần xuất một dòng nhật ký");
    }

    [Fact]
    public async Task Export_AsXlsx_ReturnsAnOfficeFile()
    {
        await Host.GroupAsync("TT01.02", "Cây rau");

        var reply = await Api.GetAsync("crop-groups/export?format=xlsx");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Response!.Content.Headers.ContentType!.MediaType.ShouldBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        reply.Bytes.Take(2).ShouldBe(new byte[] { 0x50, 0x4B }, "chữ ký của tệp nén");
    }

    [Fact]
    public async Task Export_RejectsAnUnknownOrRepeatedColumn_AndAFormatOutsideTheTwo()
    {
        (await Api.GetAsync("crop-groups/export?columns=khong-co")).FieldCodes("Columns").ShouldBe([CommonErrors.Format.Code]);
        (await Api.GetAsync("crop-groups/export?format=pdf")).FieldCodes("Format").ShouldBe([CommonErrors.Format.Code]);
        (await Api.GetAsync("crop-groups/export?columns=code&columns=code")).FieldCodes("Columns").ShouldBe([CommonErrors.Format.Code]);
    }

    [Fact]
    public async Task ThereIsNoImportForGroups_TheScreenHasNoImportButton()
    {
        var template = await Api.PostAsync("crop-groups/import/template");
        var import = await Api.PostFileAsync("crop-groups/import", ImportFiles.Csv("Mã nhóm", "A"));

        template.Status.ShouldBeOneOf(HttpStatusCode.NotFound, HttpStatusCode.MethodNotAllowed);
        import.Status.ShouldBeOneOf(HttpStatusCode.NotFound, HttpStatusCode.MethodNotAllowed);
        (await Host.Db.CountAsync("SELECT count(*) FROM core.permission WHERE code = 'nong-nghiep.crop-groups.import'"))
            .ShouldBe(0, "không có khoá import cho nhóm nuôi trồng");
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("crop-groups", action);

    // Mỗi dòng: tên thao tác, khoá quyền đòi, hàm gọi.
    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("crop-groups"),
        "get" => api.GetAsync($"crop-groups/{existing}"),
        "create" => api.PostAsync("crop-groups", Body("PERM-1")),
        "update" => api.PutAsync($"crop-groups/{existing}", new { code = "X", name = "Y", field = "CROP", yieldUnit = "tan", baseUnit = "ha", version = "1" }),
        "delete" => api.DeleteAsync($"crop-groups/{Guid.NewGuid()}"),
        "export" => api.GetAsync("crop-groups/export"),
        "library" => api.GetAsync("crop-groups/library"),
        "copy" => api.PostAsync("crop-groups/library/copy", new { keys = new[] { "crop-group.tt01.02" } }),
        _ => throw new ArgumentOutOfRangeException(nameof(call)),
    };

    private static readonly string[] CallNames = ["list", "get", "create", "update", "delete", "export", "library", "copy"];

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
        reply.ErrorCode.ShouldBe("CORE.AUTH.FORBIDDEN");
    }

    [Theory]
    [InlineData("read", new[] { "list", "get" })]
    [InlineData("create", new[] { "create" })]
    [InlineData("update", new[] { "update" })]
    [InlineData("delete", new[] { "delete" })]
    [InlineData("export", new[] { "export" })]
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
    public async Task TheCopyEndpoint_NeedsBothAddFromSystemAndCreate_NeitherAloneIsEnough()
    {
        var onlyAdd = await Host.LoginWithPermissionsAsync("chi.them.tu.he.thong", Key("add-from-system"));
        var onlyCreate = await Host.LoginWithPermissionsAsync("chi.them.moi", Key("create"));
        var both = await Host.LoginWithPermissionsAsync("ca.hai", Key("add-from-system"), Key("create"));

        (await Call(onlyAdd, "copy", Guid.Empty)).Status.ShouldBe(HttpStatusCode.Forbidden, "NNT-AC-04.6");
        (await Call(onlyCreate, "copy", Guid.Empty)).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await Call(both, "copy", Guid.Empty)).Status.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task TheRoutes_FollowTheModulePrefix()
    {
        // Chống test rỗng: đường dẫn trong card đúng là thứ host phục vụ.
        (await Api.GetAsync("crop-groups")).Status.ShouldBe(HttpStatusCode.OK);
        NongNghiepApi.Root.ShouldBe("/api/v1/nong-nghiep/");
    }

    // ---- Thư viện mẫu ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task TheLibraryBox_ListsTheTwoTemplates_NotYetAdded_ByDefault()
    {
        var reply = await Api.GetAsync("crop-groups/library");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("totalCount").GetInt32().ShouldBe(2);
        var items = reply.Data.GetProperty("items").EnumerateArray().ToList();
        items.Strings("code").ShouldBe(["TT01.02", "TT01.04"]);
        items.Strings("key").ShouldBe(["crop-group.tt01.02", "crop-group.tt01.04"]);
        items.ShouldAllBe(i => !i.GetProperty("added").GetBoolean());
        (await Api.ItemsAsync("crop-groups/library?search=cu%20va")).Strings("code").ShouldBe(["TT01.04"], "tìm không dấu");
    }

    [Fact]
    public async Task Copying_AddsAnInheritedActiveRecord_SameCodeAndName_AndTheTemplateLeavesTheNotAddedList()
    {
        var copy = await Api.PostAsync("crop-groups/library/copy", new { keys = new[] { "crop-group.tt01.02" } });

        copy.Status.ShouldBe(HttpStatusCode.OK, copy.Describe());
        copy.Data.GetProperty("addedCount").GetInt32().ShouldBe(1);
        var id = copy.Data.GetProperty("items")[0].GetProperty("id").GetString();
        var record = (await Api.GetAsync($"crop-groups/{id}")).Data;
        record.GetProperty("code").GetString().ShouldBe("TT01.02", "NNT-AC-04.1");
        record.GetProperty("name").GetString().ShouldBe("Cây rau");
        record.GetProperty("source").GetString().ShouldBe("INHERITED");
        record.GetProperty("libraryKey").GetString().ShouldBe("crop-group.tt01.02");
        record.GetProperty("isActive").GetBoolean().ShouldBeTrue();
        record.GetProperty("yieldUnit").GetString().ShouldBe("tan");
        record.GetProperty("baseUnit").GetString().ShouldBe("ha");

        (await Api.ItemsAsync("crop-groups/library")).Strings("key").ShouldBe(["crop-group.tt01.04"], "NNT-AC-04.2");
        (await Api.ItemsAsync("crop-groups/library?added=true")).Strings("key").ShouldBe(["crop-group.tt01.02"]);
        (await Api.ItemsAsync("crop-groups?source=INHERITED")).Strings("code").ShouldBe(["TT01.02"], "NNT-AC-01.4");
        (await Host.AuditCountAsync("nong-nghiep.library.copy")).ShouldBe(1, "một dòng nhật ký cho cả lần sao chép");
    }

    [Fact]
    public async Task AnInheritedRecord_IsEditedLikeAnyOther_AndKeepsItsSourceAndLibraryKey()
    {
        var copy = await Api.PostAsync("crop-groups/library/copy", new { keys = new[] { "crop-group.tt01.02" } });
        var id = copy.Data.GetProperty("items")[0].GetProperty("id").GetString();
        var version = (await Api.GetAsync($"crop-groups/{id}")).Data.GetProperty("version").GetString();

        var update = await Api.PutAsync($"crop-groups/{id}", new { code = "TT01.02", name = "Rau các loại", field = "CROP", yieldUnit = "ta", baseUnit = "ha", version });

        update.Status.ShouldBe(HttpStatusCode.OK, update.Describe());
        var record = (await Api.GetAsync($"crop-groups/{id}")).Data;
        record.GetProperty("name").GetString().ShouldBe("Rau các loại", "NNT-AC-03.2");
        record.GetProperty("source").GetString().ShouldBe("INHERITED");
        record.GetProperty("libraryKey").GetString().ShouldBe("crop-group.tt01.02");
        (await Api.ItemsAsync("crop-groups/library?added=true")).Strings("key").ShouldBe(["crop-group.tt01.02"], "sao chép không đồng bộ ngược — bản gốc không đổi");
        (await Api.ItemsAsync("crop-groups/library?added=true&search=rau")).Strings("name").ShouldBe(["Cây rau"], "tên mẫu vẫn là tên gốc (NNT-AC-04.5)");
    }

    [Fact]
    public async Task Copying_ATemplateAgain_IsAnEmptyOk_NotAnError()
    {
        await Api.PostAsync("crop-groups/library/copy", new { keys = new[] { "crop-group.tt01.02" } });

        var again = await Api.PostAsync("crop-groups/library/copy", new { keys = new[] { "crop-group.tt01.02" } });

        again.Status.ShouldBe(HttpStatusCode.OK, again.Describe());
        again.Data.GetProperty("addedCount").GetInt32().ShouldBe(0);
        (await Api.ItemsAsync("crop-groups")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task Copying_WhenTheCodeIsTakenByASelfMadeRecord_AddsNothing_AndNamesTheCode()
    {
        await Host.GroupAsync("tt01.02", "Tự tạo");

        var reply = await Api.PostAsync("crop-groups/library/copy", new { keys = new[] { "crop-group.tt01.04", "crop-group.tt01.02" } });

        reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
        reply.ErrorCode.ShouldBe("NONGNGHIEP.LIBRARY.CODE_TAKEN");
        reply.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("Codes").GetString().ShouldBe("TT01.02", "NNT-AC-04.3");
        (await Api.ItemsAsync("crop-groups")).Count.ShouldBe(1, "trọn hoặc không: bản TT01.04 cũng không được thêm");
    }

    [Fact]
    public async Task Copying_AnUnknownKey_Is422_AndTheListedKeysAreNotAddedEither()
    {
        var reply = await Api.PostAsync("crop-groups/library/copy", new { keys = new[] { "crop-group.tt01.02", "khong-co" } });

        reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
        reply.ErrorCode.ShouldBe("NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND");
        (await Api.ItemsAsync("crop-groups")).ShouldBeEmpty();
    }

    [Fact]
    public async Task ADeletedInheritedRecord_ReturnsToTheNotAddedList_AndCanBeAddedAgain()
    {
        var copy = await Api.PostAsync("crop-groups/library/copy", new { keys = new[] { "crop-group.tt01.02" } });
        var id = copy.Data.GetProperty("items")[0].GetProperty("id").GetString();
        (await Api.DeleteAsync($"crop-groups/{id}")).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.ItemsAsync("crop-groups/library")).Strings("key").ShouldContain("crop-group.tt01.02");

        var again = await Api.PostAsync("crop-groups/library/copy", new { keys = new[] { "crop-group.tt01.02" } });
        again.Data.GetProperty("addedCount").GetInt32().ShouldBe(1, "ADR-0178 quyết định 7: xoá mềm bản kế thừa thì thêm lại được");
    }

    [Fact]
    public async Task Copying_BothTemplates_AddsBoth()
    {
        var reply = await Api.PostAsync("crop-groups/library/copy", new { keys = new[] { "crop-group.tt01.02", "crop-group.tt01.04" } });

        reply.Data.GetProperty("addedCount").GetInt32().ShouldBe(2);
        (await Api.ItemsAsync("crop-groups/library")).ShouldBeEmpty("NNT-AC-04.4: đã có đủ bản mẫu");
        (await Api.ItemsAsync("crop-groups")).Strings("code").ShouldBe(["TT01.02", "TT01.04"]);
    }

    [Fact]
    public async Task TheLibraryBodyIsValidated_EmptyAndRepeatedKeys_Are400()
    {
        var empty = await Api.PostAsync("crop-groups/library/copy", new { keys = Array.Empty<string>() });
        var repeated = await Api.PostAsync("crop-groups/library/copy", new { keys = new[] { "a", "a" } });

        empty.FieldCodes("Keys").ShouldBe([CommonErrors.Required.Code]);
        repeated.FieldCodes("Keys").ShouldBe([CommonErrors.DuplicateItems.Code]);
    }
}
