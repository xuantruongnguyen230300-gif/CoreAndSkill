using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.CatalogKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.ProcessKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Quy định xử lý dịch bệnh qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/disease-regulations.md; nghiệp vụ spec/nong-nghiep/quy-dinh-dich-benh/business-rules.md (QD-AC-*).
// Tệp đính kèm chưa có (card, đầu trang). Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class DiseaseRegulationEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private async Task<Guid> SpeciesAsync(string code = "LCT-1", string name = "Tía tô")
        => await Host.SpeciesAsync(await Host.GroupAsync("NNT-" + code), code, name);

    private static string Key(string action) => CatalogKit.Key("disease-regulations", action);

    private async Task<Guid> CreateAsync(object body)
    {
        var reply = await Api.PostAsync("disease-regulations", body);
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        return reply.CreatedId;
    }

    private async Task<System.Text.Json.JsonElement> ReadAsync(Guid id)
    {
        var reply = await Api.GetAsync($"disease-regulations/{id}");
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data;
    }

    // ---- Thêm, đọc lại ------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Create_Returns201_AndTheRecordReadsBackWithEveryField_ActiveByDefault_QD_AC_01_2_QD_AC_01_9()
    {
        var species = await SpeciesAsync();
        var disease = await Host.DiseaseAsync("DB-1", "Sâu tơ");

        var created = await Api.PostAsync("disease-regulations", RegulationBody("  Xử lý  sâu tơ ", species, disease, "haccp", "  Phun thuốc sinh học  "));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/disease-regulations/{created.CreatedId}");
        var data = await ReadAsync(created.CreatedId);
        data.GetProperty("name").GetString().ShouldBe("Xử lý sâu tơ");
        data.GetProperty("field").GetString().ShouldBe("CROP");
        data.GetProperty("cropSpeciesId").GetGuid().ShouldBe(species);
        data.GetProperty("cropSpeciesCode").GetString().ShouldBe("LCT-1");
        data.GetProperty("cropSpeciesName").GetString().ShouldBe("Tía tô");
        data.GetProperty("cropSpeciesIsActive").GetBoolean().ShouldBeTrue();
        data.GetProperty("diseaseId").GetGuid().ShouldBe(disease);
        data.GetProperty("diseaseCode").GetString().ShouldBe("DB-1");
        data.GetProperty("diseaseName").GetString().ShouldBe("Sâu tơ");
        data.GetProperty("standard").GetString().ShouldBe("HACCP");
        data.GetProperty("description").GetString().ShouldBe("Phun thuốc sinh học");
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue("mặc định bật");
        data.GetProperty("version").GetString().ShouldNotBeNullOrEmpty();
        data.GetProperty("createdBy").GetString().ShouldNotBeNullOrWhiteSpace();
        (await Host.AuditCountAsync("nong-nghiep.disease-regulation.create")).ShouldBe(1);
    }

    [Fact]
    public async Task Create_WithOnlyTheRequiredFields_LeavesTheOptionalOnesNull_QD_BR_02()
    {
        var species = await SpeciesAsync();

        var data = await ReadAsync(await CreateAsync(RegulationBody("Tối thiểu", species)));

        data.IsNull("diseaseId").ShouldBeTrue();
        data.IsNull("diseaseCode").ShouldBeTrue();
        data.IsNull("diseaseName").ShouldBeTrue();
        data.IsNull("diseaseIsActive").ShouldBeTrue();
        data.IsNull("standard").ShouldBeTrue();
    }

    [Fact]
    public async Task Create_CanStartInactive_WhenTheBodySaysSo()
    {
        var species = await SpeciesAsync();

        var data = await ReadAsync(await CreateAsync(RegulationBody("Ngừng ngay", species, isActive: false)));

        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();
    }

    [Fact]
    public async Task Create_WithEmptyBody_ReportsEveryRequiredFieldUnderItsKey_QD_AC_01_4()
    {
        var reply = await Api.PostAsync("disease-regulations", new { });

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        foreach (var field in new[] { "Name", "Field", "CropSpeciesId", "Description" })
            reply.FieldCodes(field).ShouldContain(CommonErrors.Required.Code, field);
        (await Api.ItemsAsync("disease-regulations")).ShouldBeEmpty("không lưu gì khi có lỗi");
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey_QD_AC_01_7()
    {
        var species = await SpeciesAsync();

        (await Api.PostAsync("disease-regulations", RegulationBody("A", species, description: "   "))).FieldCodes("Description").ShouldBe([CommonErrors.Required.Code]);
        (await Api.PostAsync("disease-regulations", RegulationBody("B", species, description: new string('m', 1001)))).FieldCodes("Description").ShouldBe([CommonErrors.MaxLength.Code]);
        (await Api.PostAsync("disease-regulations", RegulationBody(new string('n', 201), species))).FieldCodes("Name").ShouldBe([CommonErrors.MaxLength.Code]);
        (await Api.PostAsync("disease-regulations", RegulationBody("D", species, standard: "ISO_9001"))).FieldCodes("Standard").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PostAsync("disease-regulations", RegulationBody("   ", species))).FieldCodes("Name").ShouldBe([CommonErrors.Required.Code], "tên chỉ toàn khoảng trắng coi như trống");
        (await Api.PostAsync("disease-regulations", RegulationBody("E", species, description: new string('m', 1000)))).Status.ShouldBe(HttpStatusCode.Created, "đúng 1000 ký tự");
        (await Api.ItemsAsync("disease-regulations")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task Create_ReportsEveryBadReferenceUnderItsOwnKey()
    {
        var species = await SpeciesAsync();
        var inactiveSpecies = await Host.SpeciesAsync(await Host.GroupAsync("NNT-X"), "LCT-OFF", "Ngừng", isActive: false);
        var inactiveDisease = await Host.DiseaseAsync("DB-OFF", isActive: false);

        var noSpecies = await Api.PostAsync("disease-regulations", RegulationBody("A", Guid.NewGuid()));
        var offSpecies = await Api.PostAsync("disease-regulations", RegulationBody("B", inactiveSpecies));
        var noDisease = await Api.PostAsync("disease-regulations", RegulationBody("C", species, Guid.NewGuid()));
        var offDisease = await Api.PostAsync("disease-regulations", RegulationBody("D", species, inactiveDisease));

        noSpecies.FieldCodes("CropSpeciesId").ShouldBe(["NONGNGHIEP.DISEASE_REGULATION.CROP_SPECIES_NOT_FOUND"], noSpecies.Describe());
        offSpecies.FieldCodes("CropSpeciesId").ShouldBe(["NONGNGHIEP.DISEASE_REGULATION.CROP_SPECIES_INACTIVE"]);
        noDisease.FieldCodes("DiseaseId").ShouldBe(["NONGNGHIEP.DISEASE_REGULATION.DISEASE_NOT_FOUND"]);
        offDisease.FieldCodes("DiseaseId").ShouldBe(["NONGNGHIEP.DISEASE_REGULATION.DISEASE_INACTIVE"]);
        (await Api.ItemsAsync("disease-regulations")).ShouldBeEmpty();
    }

    [Fact]
    public async Task Create_RefusesADuplicateName_IgnoringCaseAndAccents_QD_AC_01_8()
    {
        var species = await SpeciesAsync();
        await CreateAsync(RegulationBody("Xử lý sâu tơ", species));

        var duplicate = await Api.PostAsync("disease-regulations", RegulationBody("XU LY SAU TO", species));

        duplicate.Status.ShouldBe(HttpStatusCode.BadRequest, duplicate.Describe());
        duplicate.FieldCodes("Name").ShouldBe(["NONGNGHIEP.DISEASE_REGULATION.NAME_TAKEN"]);
        duplicate.FieldParam("Name", "Name").ShouldBe("XU LY SAU TO");
        (await Api.ItemsAsync("disease-regulations")).Count.ShouldBe(1);
    }

    // ---- Sửa, bật/tắt, xoá -------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Put_ChangesTheFields_NeverTheStatus_AndRefreshesUpdatedAt_QD_AC_03_4()
    {
        var species = await SpeciesAsync();
        var other = await SpeciesAsync("LCT-2", "Cải thìa");
        var id = await CreateAsync(RegulationBody("Cũ", species, isActive: false));
        var before = await ReadAsync(id);

        var put = await Api.PutAsync($"disease-regulations/{id}", RegulationBody("Mới", other, standard: "HACCP", description: "Mô tả mới", isActive: true, version: before.GetProperty("version").GetString()));

        put.Status.ShouldBe(HttpStatusCode.OK, put.Describe());
        var after = await ReadAsync(id);
        after.GetProperty("name").GetString().ShouldBe("Mới");
        after.GetProperty("cropSpeciesId").GetGuid().ShouldBe(other);
        after.GetProperty("standard").GetString().ShouldBe("HACCP");
        after.GetProperty("description").GetString().ShouldBe("Mô tả mới");
        after.GetProperty("isActive").GetBoolean().ShouldBeFalse("PUT không đổi trạng thái — có endpoint riêng, quyền riêng");
        after.GetProperty("version").GetString().ShouldNotBe(before.GetProperty("version").GetString());
        (await Host.AuditCountAsync("nong-nghiep.disease-regulation.update")).ShouldBe(1);
    }

    [Fact]
    public async Task Put_WithAStaleOrMissingVersion_Returns409_AndWritesNothing()
    {
        var species = await SpeciesAsync();
        var id = await CreateAsync(RegulationBody("Quy định", species));
        var version = (await ReadAsync(id)).GetProperty("version").GetString();
        (await Api.PutAsync($"disease-regulations/{id}", RegulationBody("Quy định", species, description: "A đã lưu", version: version))).Status.ShouldBe(HttpStatusCode.OK);

        foreach (var stale in new[] { version, null, "abc" })
        {
            var reply = await Api.PutAsync($"disease-regulations/{id}", RegulationBody("Quy định", species, description: "B ghi đè", version: stale));
            reply.Status.ShouldBe(HttpStatusCode.Conflict, reply.Describe());
            reply.ErrorCode.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        }

        (await ReadAsync(id)).GetProperty("description").GetString().ShouldBe("A đã lưu");
    }

    [Fact]
    public async Task Put_RenamingToAnotherRegulationsName_IsRefused_ButKeepingYourOwnNameIsFine()
    {
        var species = await SpeciesAsync();
        await CreateAsync(RegulationBody("Quy định một", species));
        var second = await CreateAsync(RegulationBody("Quy định hai", species));
        var version = (await ReadAsync(second)).GetProperty("version").GetString();

        var taken = await Api.PutAsync($"disease-regulations/{second}", RegulationBody("QUY ĐỊNH MỘT", species, version: version));
        var own = await Api.PutAsync($"disease-regulations/{second}", RegulationBody("quy dinh hai", species, version: version));

        taken.FieldCodes("Name").ShouldBe(["NONGNGHIEP.DISEASE_REGULATION.NAME_TAKEN"], taken.Describe());
        own.Status.ShouldBe(HttpStatusCode.OK, own.Describe());
    }

    [Fact]
    public async Task Put_KeepsAnInactiveSpeciesOrDisease_ButRefusesSwitchingToOne()
    {
        var species = await SpeciesAsync();
        var disease = await Host.DiseaseAsync("DB-1");
        var id = await CreateAsync(RegulationBody("Quy định", species, disease));
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.crop_species SET is_active = false WHERE id = @id RETURNING 1", r => r.GetInt32(0), new Npgsql.NpgsqlParameter("id", species))).ShouldHaveSingleItem();
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.disease SET is_active = false WHERE id = @id RETURNING 1", r => r.GetInt32(0), new Npgsql.NpgsqlParameter("id", disease))).ShouldHaveSingleItem();
        var otherOff = await Host.DiseaseAsync("DB-OFF", isActive: false);
        var version = (await ReadAsync(id)).GetProperty("version").GetString();

        var same = await Api.PutAsync($"disease-regulations/{id}", RegulationBody("Quy định", species, disease, description: "Giữ nguyên loài và bệnh", version: version));
        version = (await ReadAsync(id)).GetProperty("version").GetString();
        var switched = await Api.PutAsync($"disease-regulations/{id}", RegulationBody("Quy định", species, otherOff, version: version));

        same.Status.ShouldBe(HttpStatusCode.OK, same.Describe());
        switched.Status.ShouldBe(HttpStatusCode.BadRequest, switched.Describe());
        switched.FieldCodes("DiseaseId").ShouldBe(["NONGNGHIEP.DISEASE_REGULATION.DISEASE_INACTIVE"]);
        switched.FieldCodes("CropSpeciesId").ShouldBeEmpty("loài giữ nguyên thì không bị từ chối");
    }

    [Fact]
    public async Task Status_TogglesActive_WithItsOwnConcurrencyToken_AndIsIdempotent_QD_AC_03_3()
    {
        var species = await SpeciesAsync();
        var id = await CreateAsync(RegulationBody("Quy định", species));
        var version = (await ReadAsync(id)).GetProperty("version").GetString();

        var off = await Api.PutAsync($"disease-regulations/{id}/status", new { isActive = false, version });
        off.Status.ShouldBe(HttpStatusCode.OK, off.Describe());
        (await ReadAsync(id)).GetProperty("isActive").GetBoolean().ShouldBeFalse();
        (await Api.ItemsAsync("disease-regulations?isActive=true")).ShouldBeEmpty("không chọn được cho mùa vụ mới");

        var stale = await Api.PutAsync($"disease-regulations/{id}/status", new { isActive = true, version });
        stale.Status.ShouldBe(HttpStatusCode.Conflict, "token cũ sau khi đổi trạng thái");

        version = (await ReadAsync(id)).GetProperty("version").GetString();
        (await Api.PutAsync($"disease-regulations/{id}/status", new { isActive = true, version })).Status.ShouldBe(HttpStatusCode.OK);
        (await ReadAsync(id)).GetProperty("isActive").GetBoolean().ShouldBeTrue();
        version = (await ReadAsync(id)).GetProperty("version").GetString();
        (await Api.PutAsync($"disease-regulations/{id}/status", new { isActive = true, version })).Status.ShouldBe(HttpStatusCode.OK, "đã đúng giá trị thì vẫn 200");
        (await Host.AuditCountAsync("nong-nghiep.disease-regulation.update-status")).ShouldBe(3);
    }

    [Fact]
    public async Task Status_RequiresTheFlag_AndAKnownRecord()
    {
        var species = await SpeciesAsync();
        var id = await CreateAsync(RegulationBody("Quy định", species));
        var version = (await ReadAsync(id)).GetProperty("version").GetString();

        var missing = await Api.PutAsync($"disease-regulations/{id}/status", new { version });
        var unknown = await Api.PutAsync($"disease-regulations/{Guid.NewGuid()}/status", new { isActive = false, version });

        missing.Status.ShouldBe(HttpStatusCode.BadRequest, missing.Describe());
        missing.FieldCodes("IsActive").ShouldBe([CommonErrors.Required.Code]);
        unknown.Status.ShouldBe(HttpStatusCode.NotFound);
        unknown.ErrorCode.ShouldBe("NONGNGHIEP.DISEASE_REGULATION.NOT_FOUND");
    }

    [Fact]
    public async Task Delete_IsSoft_AndReleasesTheName_QD_AC_03_1()
    {
        var species = await SpeciesAsync();
        var id = await CreateAsync(RegulationBody("Quy định", species));

        var deleted = await Api.DeleteAsync($"disease-regulations/{id}");

        deleted.Status.ShouldBe(HttpStatusCode.OK, deleted.Describe());
        (await Api.GetAsync($"disease-regulations/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.ItemsAsync("disease-regulations")).ShouldBeEmpty();
        (await Api.PostAsync("disease-regulations", RegulationBody("Quy định", species))).Status.ShouldBe(HttpStatusCode.Created, "tên được giải phóng");
        (await Host.AuditCountAsync("nong-nghiep.disease-regulation.delete")).ShouldBe(1);
        (await Api.DeleteAsync($"disease-regulations/{id}")).Status.ShouldBe(HttpStatusCode.NotFound, "xoá lần hai");
    }

    [Fact]
    public async Task GetPutAndDeleteOfAnUnknownRegulation_Return404()
    {
        var species = await SpeciesAsync();
        var unknown = Guid.NewGuid();

        foreach (var reply in new[]
        {
            await Api.GetAsync($"disease-regulations/{unknown}"),
            await Api.PutAsync($"disease-regulations/{unknown}", RegulationBody("A", species, version: "1")),
            await Api.DeleteAsync($"disease-regulations/{unknown}"),
        })
        {
            reply.Status.ShouldBe(HttpStatusCode.NotFound, reply.Describe());
            reply.ErrorCode.ShouldBe("NONGNGHIEP.DISEASE_REGULATION.NOT_FOUND");
        }
    }

    // ---- Danh sách ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task List_SearchesWithoutAccents_FiltersByEveryField_AndSorts_QD_AC_02_x()
    {
        var tia = await SpeciesAsync("LCT-1", "Tía tô");
        var cai = await SpeciesAsync("LCT-2", "Cải thìa");
        var sauTo = await Host.DiseaseAsync("DB-1", "Sâu tơ");
        var rep = await Host.DiseaseAsync("DB-2", "Rệp");
        await CreateAsync(RegulationBody("Xử lý sâu tơ trên tía tô", tia, sauTo, "VIETGAP"));
        await CreateAsync(RegulationBody("Xử lý rệp trên cải thìa", cai, rep, "HACCP"));
        await CreateAsync(RegulationBody("Quy định chung", cai, isActive: false));

        var all = await Api.GetAsync("disease-regulations");
        all.Data.GetProperty("totalCount").GetInt32().ShouldBe(3);
        all.Data.GetProperty("items").EnumerateArray().Strings("name").ShouldBe(["Quy định chung", "Xử lý rệp trên cải thìa", "Xử lý sâu tơ trên tía tô"], "mặc định theo tên tăng dần");

        (await Api.ItemsAsync("disease-regulations?searchText=sau to")).Strings("name").ShouldBe(["Xử lý sâu tơ trên tía tô"], "không phân biệt dấu và hoa thường");
        (await Api.ItemsAsync("disease-regulations?searchText=QUY DINH")).Strings("name").ShouldBe(["Quy định chung"]);
        (await Api.ItemsAsync($"disease-regulations?cropSpeciesId={cai}")).Count.ShouldBe(2);
        (await Api.ItemsAsync($"disease-regulations?diseaseId={rep}")).Strings("name").ShouldBe(["Xử lý rệp trên cải thìa"]);
        (await Api.ItemsAsync("disease-regulations?standard=haccp")).Strings("name").ShouldBe(["Xử lý rệp trên cải thìa"]);
        (await Api.ItemsAsync("disease-regulations?isActive=false")).Strings("name").ShouldBe(["Quy định chung"]);
        (await Api.ItemsAsync($"disease-regulations?cropSpeciesId={cai}&isActive=true")).Strings("name").ShouldBe(["Xử lý rệp trên cải thìa"], "bộ lọc giao nhau");
        (await Api.ItemsAsync("disease-regulations?searchText=khong-co")).ShouldBeEmpty("QD-AC-02.4");

        (await Api.ItemsAsync("disease-regulations?sortBy=name&sortDescending=true")).Strings("name").ShouldBe(["Xử lý sâu tơ trên tía tô", "Xử lý rệp trên cải thìa", "Quy định chung"]);
        foreach (var sort in new[] { "cropSpeciesName", "diseaseName", "standard", "updatedAt", "isActive" })
        {
            (await Api.GetAsync($"disease-regulations?sortBy={sort}")).Status.ShouldBe(HttpStatusCode.OK, sort);
            (await Api.GetAsync($"disease-regulations?sortBy={sort}&sortDescending=true")).Status.ShouldBe(HttpStatusCode.OK, sort);
        }

        var page = await Api.GetAsync("disease-regulations?pageSize=2&page=2");
        page.Data.GetProperty("items").GetArrayLength().ShouldBe(1);
        foreach (var bad in new[] { "sortBy=code", "standard=ISO_9001", "page=0", "pageSize=201", $"searchText={new string('x', 101)}", "isActive=maybe" })
            (await Api.GetAsync("disease-regulations?" + bad)).Status.ShouldBe(HttpStatusCode.BadRequest, bad);
    }

    [Fact]
    public async Task TheList_StillShowsARegulation_WhenItsSpeciesOrDiseaseWasLaterSoftDeleted()
    {
        var species = await SpeciesAsync();
        var id = await CreateAsync(RegulationBody("Quy định", species));
        var disease = await Host.DiseaseAsync("DB-1");
        var version = (await ReadAsync(id)).GetProperty("version").GetString();
        (await Api.PutAsync($"disease-regulations/{id}", RegulationBody("Quy định", species, disease, version: version))).Status.ShouldBe(HttpStatusCode.OK);

        // Vật lý không cho xoá loài/dịch bệnh đang được dùng; ép bằng SQL để kiểm phép nối ngoài không làm rơi dòng.
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.disease SET is_deleted = true WHERE id = @id RETURNING 1", r => r.GetInt32(0), new Npgsql.NpgsqlParameter("id", disease))).ShouldHaveSingleItem();

        var item = (await Api.ItemsAsync("disease-regulations")).Single();
        item.GetProperty("diseaseId").GetGuid().ShouldBe(disease);
        item.IsNull("diseaseName").ShouldBeTrue();
        (await ReadAsync(id)).GetProperty("name").GetString().ShouldBe("Quy định");
    }

    // ---- Nơi dùng khi xoá loài, dịch bệnh ----------------------------------------------------------------------------------------

    [Fact]
    public async Task ASpeciesOrDiseaseUsedByARegulation_CannotBeDeleted_UntilTheRegulationIsDeleted()
    {
        var group = await Host.GroupAsync("NNT-1");
        var species = await Host.SpeciesAsync(group, "LCT-1");
        var disease = await Host.DiseaseAsync("DB-1", "Sâu tơ");
        var id = await CreateAsync(RegulationBody("Quy định", species, disease));

        var speciesRefused = await Api.DeleteAsync($"crop-species/{species}");
        var diseaseRefused = await Api.DeleteAsync($"diseases/{disease}");

        speciesRefused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, speciesRefused.Describe());
        speciesRefused.ErrorCode.ShouldBe("NONGNGHIEP.CROP_SPECIES.IN_USE");
        speciesRefused.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("DiseaseRegulationCount").GetString().ShouldBe("1");
        diseaseRefused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, diseaseRefused.Describe());
        diseaseRefused.ErrorCode.ShouldBe("NONGNGHIEP.DISEASE.IN_USE");
        diseaseRefused.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("DiseaseRegulationCount").GetString().ShouldBe("1");

        (await Api.DeleteAsync($"disease-regulations/{id}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.DeleteAsync($"diseases/{disease}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.DeleteAsync($"crop-species/{species}")).Status.ShouldBe(HttpStatusCode.OK);
    }

    // ---- Quyền -------------------------------------------------------------------------------------------------------------------

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("disease-regulations"),
        "get" => api.GetAsync($"disease-regulations/{existing}"),
        "create" => api.PostAsync("disease-regulations", RegulationBody("PERM-1", existing)),
        "update" => api.PutAsync($"disease-regulations/{existing}", RegulationBody("PERM-2", existing, version: "1")),
        "status" => api.PutAsync($"disease-regulations/{existing}/status", new { isActive = false, version = "1" }),
        "delete" => api.DeleteAsync($"disease-regulations/{Guid.NewGuid()}"),
        _ => throw new ArgumentOutOfRangeException(nameof(call)),
    };

    private static readonly string[] CallNames = ["list", "get", "create", "update", "status", "delete"];

    public static IEnumerable<object[]> Calls => CallNames.Select(call => new object[] { call });

    [Theory]
    [MemberData(nameof(Calls))]
    public async Task AnAnonymousCaller_Gets401_OnEveryEndpoint(string call)
        => (await Call(Host.Anonymous(), call, Guid.NewGuid())).Status.ShouldBe(HttpStatusCode.Unauthorized, call);

    [Theory]
    [MemberData(nameof(Calls))]
    public async Task AUserWithoutAnyModuleKey_Gets403_OnEveryEndpoint(string call)
    {
        var limited = await Host.LoginWithPermissionsAsync("khong.quyen", "core.user.read");

        var reply = await Call(limited, call, Guid.NewGuid());

        reply.Status.ShouldBe(HttpStatusCode.Forbidden, $"{call}: {reply.Describe()}");
    }

    [Fact]
    public async Task EachEndpoint_NeedsExactlyTheKeyOfItsSpec_AndTheStatusKeyIsSeparate_QD_Quyen()
    {
        var species = await SpeciesAsync();
        var id = await CreateAsync(RegulationBody("Quy định", species));
        var version = (await ReadAsync(id)).GetProperty("version").GetString();

        var reader = await Host.LoginWithPermissionsAsync("chi.doc", Key("read"));
        (await Call(reader, "list", id)).Status.ShouldBe(HttpStatusCode.OK);
        (await Call(reader, "get", id)).Status.ShouldBe(HttpStatusCode.OK);
        foreach (var call in new[] { "create", "update", "status", "delete" })
            (await Call(reader, call, id)).Status.ShouldBe(HttpStatusCode.Forbidden, call);

        // `update` KHÔNG đủ để bật/tắt, và `update-status` KHÔNG đủ để sửa nội dung (hai quyền riêng ở nguồn).
        var updater = await Host.LoginWithPermissionsAsync("chi.sua", Key("update"));
        (await Call(updater, "status", id)).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await Call(updater, "update", id)).Status.ShouldNotBe(HttpStatusCode.Forbidden);

        var toggler = await Host.LoginWithPermissionsAsync("chi.bat.tat", Key("update-status"));
        (await Call(toggler, "update", id)).Status.ShouldBe(HttpStatusCode.Forbidden);
        var toggled = await toggler.PutAsync($"disease-regulations/{id}/status", new { isActive = false, version });
        toggled.Status.ShouldBe(HttpStatusCode.OK, toggled.Describe());

        var deleter = await Host.LoginWithPermissionsAsync("chi.xoa", Key("delete"));
        (await deleter.DeleteAsync($"disease-regulations/{id}")).Status.ShouldBe(HttpStatusCode.OK);
    }

    // ---- Nông hộ chỉ đọc quy định ------------------------------------------------------------------------------------------------

    [Fact]
    public async Task ALinkedHousehold_ReadsTheRegulationsOfTheWholeUnit_ButEveryWriteIs403_QD_AC_02_5()
    {
        var species = await SpeciesAsync();
        var product = await Host.ProductAsync(species, "SP-1");
        var group = await Host.ProductionGroupAsync("NSX-1", species, product);
        var id = await CreateAsync(RegulationBody("Quy định chung của đơn vị", species));
        var version = (await ReadAsync(id)).GetProperty("version").GetString();
        var account = await Host.LoginWithPermissionsAndIdAsync(
            "nong.ho", Key("read"), Key("create"), Key("update"), Key("update-status"), Key("delete"));
        await Host.HouseholdAsync(group, "NH-1", "Nông hộ một", userId: account.UserId);

        (await account.Api.ItemsAsync("disease-regulations")).Strings("name").ShouldBe(["Quy định chung của đơn vị"], "quy định là dữ liệu chung, không lọc theo hộ (QD-BR-07)");
        (await account.Api.GetAsync($"disease-regulations/{id}")).Status.ShouldBe(HttpStatusCode.OK);

        var replies = new[]
        {
            await account.Api.PostAsync("disease-regulations", RegulationBody("Lậu", species)),
            await account.Api.PutAsync($"disease-regulations/{id}", RegulationBody("Đổi tên", species, version: version)),
            await account.Api.PutAsync($"disease-regulations/{id}/status", new { isActive = false, version }),
            await account.Api.DeleteAsync($"disease-regulations/{id}"),
        };
        foreach (var reply in replies)
        {
            reply.Status.ShouldBe(HttpStatusCode.Forbidden, reply.Describe());
            reply.ErrorCode.ShouldBe("NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY");
        }

        var data = await ReadAsync(id);
        data.GetProperty("name").GetString().ShouldBe("Quy định chung của đơn vị");
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue();
    }
}
