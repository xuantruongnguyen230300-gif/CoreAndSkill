using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.CatalogKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.ProcessKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Quy trình sản xuất qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/production-processes.md; nghiệp vụ spec/nong-nghiep/quy-trinh-san-xuat/business-rules.md (QT-AC-*):
// lưu nháp, cây 1/2/3 cấp, PUT giữ id, xuất bản chụp phiên bản không đổi, sửa sau xuất bản, dừng hoạt động, lịch sử phiên bản, xoá, nhân bản, thư viện mẫu, quyền, nhật ký. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class ProductionProcessEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private async Task<Guid> SpeciesAsync(string code = "LCT-1", string name = "Tía tô")
        => await Host.SpeciesAsync(await Host.GroupAsync("NNT-" + code), code, name);

    private static string Key(string action) => CatalogKit.Key("production-processes", action);

    // ---- Lưu nháp, đọc lại --------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Create_ASavedDraft_ReadsBackWithEveryField_AndTheComputedNumbers_QT_AC_01_3()
    {
        var species = await SpeciesAsync();

        var created = await Api.PostAsync("production-processes", Body("  Quy trình  tía tô VietGAP ", species, yield: 15m, yieldUnit: "tấn", requireApproval: true, description: "Mô tả"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/production-processes/{created.CreatedId}");
        var data = await Api.ProcessAsync(created.CreatedId);
        data.GetProperty("name").GetString().ShouldBe("Quy trình tía tô VietGAP");
        data.GetProperty("field").GetString().ShouldBe("CROP");
        data.GetProperty("status").GetString().ShouldBe("DRAFT");
        data.GetProperty("publishedVersionNo").GetInt32().ShouldBe(0);
        data.GetProperty("hasUnpublishedChanges").GetBoolean().ShouldBeFalse();
        data.IsNull("versionNo").ShouldBeTrue();
        data.GetProperty("cropSpeciesId").GetGuid().ShouldBe(species);
        data.GetProperty("cropSpeciesName").GetString().ShouldBe("Tía tô");
        data.IsNull("cropVarietyId").ShouldBeTrue();
        data.GetProperty("standard").GetString().ShouldBe("VIETGAP");
        data.GetProperty("expectedYield").GetDecimal().ShouldBe(15m);
        data.GetProperty("yieldUnit").GetString().ShouldBe("tan", "nhãn tấn được chuẩn hoá về mã");
        data.GetProperty("baseUnit").GetString().ShouldBe("ha", "đơn vị cơ sở lấy từ loài");
        data.GetProperty("requireTaskApproval").GetBoolean().ShouldBeTrue();
        data.GetProperty("description").GetString().ShouldBe("Mô tả");
        var provinces = data.GetProperty("provinces").EnumerateArray().ToList();
        provinces.Count.ShouldBe(1);
        provinces[0].GetProperty("code").GetString().ShouldBe(Province);
        provinces[0].GetProperty("name").GetString().ShouldNotBeNullOrWhiteSpace("tên tỉnh đọc từ danh mục hành chính");
        data.GetProperty("structureLevels").GetInt32().ShouldBe(3);
        data.GetProperty("totalDays").GetInt32().ShouldBe(58);
        (data.GetProperty("stageCount").GetInt32(), data.GetProperty("stepCount").GetInt32(), data.GetProperty("taskCount").GetInt32()).ShouldBe((2, 2, 3));
        data.IsNull("steps").ShouldBeTrue();
        data.IsNull("tasks").ShouldBeTrue();
        data.GetProperty("version").GetString().ShouldNotBeNullOrEmpty();

        var stages = data.GetProperty("stages").EnumerateArray().ToList();
        stages.Select(s => s.GetProperty("number").GetString()).ShouldBe(["1", "2"]);
        stages.Select(s => s.GetProperty("days").GetInt32()).ShouldBe([5, 50]);
        stages[0].GetProperty("id").GetGuid().ShouldNotBe(Guid.Empty);
        var steps = stages[0].GetProperty("steps").EnumerateArray().ToList();
        steps[0].GetProperty("number").GetString().ShouldBe("1.1");
        var tasks = steps[0].GetProperty("tasks").EnumerateArray().ToList();
        tasks.Select(t => t.GetProperty("number").GetString()).ShouldBe(["1.1.1", "1.1.2"]);
        tasks[0].GetProperty("name").GetString().ShouldBe("Cày");
        tasks[0].GetProperty("startDay").GetInt32().ShouldBe(1);
        tasks[0].GetProperty("endDay").GetInt32().ShouldBe(3);
        tasks[0].GetProperty("materials").GetArrayLength().ShouldBe(0);
        (await Host.AuditCountAsync("nong-nghiep.production-process.create")).ShouldBe(1);
    }

    [Fact]
    public async Task Create_WithEmptyBody_ReportsEveryRequiredFieldUnderItsKey_QT_AC_01_2()
    {
        var reply = await Api.PostAsync("production-processes", new { });

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        foreach (var field in new[] { "Name", "Field", "CropSpeciesId", "Standard", "ProvinceCodes", "StructureLevels" })
            reply.FieldCodes(field).ShouldContain(CommonErrors.Required.Code, field);
        (await Api.ItemsAsync("production-processes")).ShouldBeEmpty("không lưu gì khi có lỗi");
    }

    [Fact]
    public async Task Create_AllowsADraftWithEmptyNamesAndNoDates_ButNotAnEmptyName_QT_AC_02_9()
    {
        var species = await SpeciesAsync();

        var draft = await Api.PostAsync("production-processes", Body("Nháp trống tên", species, stages: [Stage("", [Step(null, [Work("", null, null)])])]));
        var blankName = await Api.PostAsync("production-processes", Body("   ", species));

        draft.Status.ShouldBe(HttpStatusCode.Created, draft.Describe());
        blankName.Status.ShouldBe(HttpStatusCode.BadRequest);
        blankName.FieldCodes("Name").ShouldBe([CommonErrors.Required.Code], "tên chỉ toàn khoảng trắng coi như trống");
    }

    [Fact]
    public async Task Create_ReportsEveryBadReferenceUnderItsOwnKey()
    {
        var species = await SpeciesAsync();
        var otherSpecies = await SpeciesAsync("LCT-2", "Loài khác");
        var inactive = await Host.SpeciesAsync(await Host.GroupAsync("NNT-X"), "LCT-OFF", "Loài ngừng", isActive: false);
        var variety = await Host.VarietyAsync(otherSpecies, "GCT-1");
        var supplier = await Host.SupplierAsync("DN-1");
        var fertilizer = await Host.FertilizerAsync(supplier, "PB-OFF", isActive: false);

        var noSpecies = await Api.PostAsync("production-processes", Body("A", Guid.NewGuid()));
        var inactiveSpecies = await Api.PostAsync("production-processes", Body("B", inactive));
        var foreignVariety = await Api.PostAsync("production-processes", Body("C", species, varietyId: variety));
        var noVariety = await Api.PostAsync("production-processes", Body("D", species, varietyId: Guid.NewGuid()));
        var badProvince = await Api.PostAsync("production-processes", Body("E", species, provinces: [Province, "999"]));
        var badMaterials = await Api.PostAsync(
            "production-processes",
            Body("F", species, levels: 1, tasks: [Work("t", materials: [Material("FERTILIZER", Guid.NewGuid()), Material("FERTILIZER", fertilizer)])]));

        noSpecies.FieldCodes("CropSpeciesId").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.CROP_SPECIES_NOT_FOUND"], noSpecies.Describe());
        inactiveSpecies.FieldCodes("CropSpeciesId").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.CROP_SPECIES_INACTIVE"]);
        foreignVariety.FieldCodes("CropVarietyId").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.CROP_VARIETY_NOT_OF_SPECIES"]);
        noVariety.FieldCodes("CropVarietyId").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.CROP_VARIETY_NOT_FOUND"]);
        badProvince.FieldCodes("ProvinceCodes[1]").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.PROVINCE_NOT_FOUND"]);
        badProvince.FieldCodes("ProvinceCodes[0]").ShouldBeEmpty();
        badMaterials.FieldCodes("Tasks[0].Materials[0].MaterialId").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.MATERIAL_NOT_FOUND"]);
        badMaterials.FieldCodes("Tasks[0].Materials[1].MaterialId").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.MATERIAL_INACTIVE"]);
        (await Api.ItemsAsync("production-processes")).ShouldBeEmpty();
    }

    [Fact]
    public async Task Create_RefusesADuplicateName_IgnoringCaseAndAccents_ButAnotherUnitMayReuseIt_QT_AC_01_8()
    {
        var species = await SpeciesAsync();
        await Api.CreateAsync(Body("Quy trình tía tô VietGAP", species));

        var duplicate = await Api.PostAsync("production-processes", Body("QUY TRINH TIA TO vietgap", species));

        duplicate.Status.ShouldBe(HttpStatusCode.BadRequest, duplicate.Describe());
        duplicate.FieldCodes("Name").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.NAME_TAKEN"]);
        duplicate.FieldParam("Name", "Name").ShouldBe("QUY TRINH TIA TO vietgap");
        (await Api.ItemsAsync("production-processes")).Count.ShouldBe(1);
    }

    [Theory]
    [InlineData(1)]
    [InlineData(2)]
    [InlineData(3)]
    public async Task EachStructureLevel_ReadsBackOnlyItsOwnArray_AndTheNames_QT_AC_02_x(int levels)
    {
        var species = await SpeciesAsync();
        var body = levels switch
        {
            3 => Body("Ba cấp", species, 3),
            2 => Body("Hai cấp", species, 2, steps: [Step("A", [Work("a1", 1, 2), Work("a2", 3, 4)]), Step("B", [Work("b1", 5, 20)])]),
            _ => Body("Một cấp", species, 1, tasks: [Work("t1", 1, 2), Work("t2", 3, 40)]),
        };

        var data = await Api.ProcessAsync(await Api.CreateAsync(body));

        data.GetProperty("structureLevels").GetInt32().ShouldBe(levels);
        data.IsNull("stages").ShouldBe(levels != 3);
        data.IsNull("steps").ShouldBe(levels != 2);
        data.IsNull("tasks").ShouldBe(levels != 1);
        Names(data).ShouldBe(levels switch
        {
            3 => ["Chuẩn bị", "Làm đất", "Cày", "Bón lót", "Chăm sóc", "Tưới", "Tưới nước"],
            2 => ["A", "a1", "a2", "B", "b1"],
            _ => ["t1", "t2"],
        });
        data.GetProperty("totalDays").GetInt32().ShouldBe(levels switch { 3 => 58, 2 => 20, _ => 40 });
        if (levels == 2)
            data.GetProperty("steps")[1].GetProperty("tasks")[0].GetProperty("number").GetString().ShouldBe("2.1");
        if (levels == 1)
            data.GetProperty("tasks")[1].GetProperty("number").GetString().ShouldBe("2");
    }

    [Fact]
    public async Task Create_RejectsTheArrayOfAnotherLevel_AndBadTaskValues_UnderTheRowKey()
    {
        var species = await SpeciesAsync();

        var wrongTier = await Api.PostAsync("production-processes", Body("A", species, 1, tasks: [Work()], stages: [Stage("G")]));
        var badTask = await Api.PostAsync("production-processes", Body("B", species, 1, tasks: [Work(), Work("x", 5, 3), Work(new string('v', 201))]));

        wrongTier.FieldCodes("Stages").ShouldBe([CommonErrors.Format.Code]);
        badTask.FieldCodes("Tasks[1].EndDay").ShouldBe([CommonErrors.Format.Code]);
        badTask.FieldCodes("Tasks[2].Name").ShouldBe([CommonErrors.MaxLength.Code]);
        badTask.FieldCodes("Tasks[0].Name").ShouldBeEmpty();
    }

    [Fact]
    public async Task Materials_ReadBackWithCodeNameAndUnit_AndAnInactiveOneAlreadyInTheProcessIsKept_QT_AC_02_8()
    {
        var species = await SpeciesAsync();
        var supplier = await Host.SupplierAsync("DN-1");
        var fertilizer = await Host.FertilizerAsync(supplier, "PB-1", "Phân hữu cơ");
        var tool = await Host.EquipmentAsync("TB-1", "Máy cày");
        var other = await Host.FertilizerAsync(supplier, "PB-2", "Phân vô cơ", isActive: false);

        var id = await Api.CreateAsync(Body("Có vật tư", species, 1, tasks: [Work("Bón", materials: [Material("FERTILIZER", fertilizer, 2000m), Material("equipment", tool, 0.5m)], laborCostType: "Công bón", laborNorm: 16m)]));

        var task = (await Api.ProcessAsync(id)).GetProperty("tasks")[0];
        task.GetProperty("laborCostType").GetString().ShouldBe("Công bón");
        task.GetProperty("laborNorm").GetDecimal().ShouldBe(16m);
        var materials = task.GetProperty("materials").EnumerateArray().ToList();
        materials.Count.ShouldBe(2);
        materials[0].GetProperty("materialGroup").GetString().ShouldBe("FERTILIZER");
        materials[0].GetProperty("materialCode").GetString().ShouldBe("PB-1");
        materials[0].GetProperty("materialName").GetString().ShouldBe("Phân hữu cơ");
        materials[0].GetProperty("unit").GetString().ShouldBe("kg");
        materials[0].GetProperty("materialIsActive").GetBoolean().ShouldBeTrue();
        materials[0].GetProperty("norm").GetDecimal().ShouldBe(2000m);
        materials[1].GetProperty("materialGroup").GetString().ShouldBe("EQUIPMENT", "nhãn nhóm được chuẩn hoá về mã");
        materials[1].GetProperty("materialName").GetString().ShouldBe("Máy cày");

        // Vật tư bị xoá mềm khỏi danh mục: quy trình vẫn đọc được, dòng vật tư để trống mã và tên (không làm hỏng cả trang).
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.equipment SET is_deleted = true WHERE id = @id RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("id", tool))).ShouldHaveSingleItem();
        var gone = (await Api.ProcessAsync(id)).GetProperty("tasks")[0].GetProperty("materials")[1];
        gone.GetProperty("materialId").GetGuid().ShouldBe(tool);
        gone.IsNull("materialName").ShouldBeTrue();
        gone.IsNull("materialCode").ShouldBeTrue();
        gone.GetProperty("norm").GetDecimal().ShouldBe(0.5m);

        // Vật tư Ngừng hoạt động SAU khi vào quy trình: PUT cùng thân vẫn lưu được; thêm vật tư ngừng khác thì không.
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.fertilizer SET is_active = false WHERE id = @id RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("id", fertilizer))).ShouldHaveSingleItem();
        var version = (await Api.ProcessAsync(id)).GetProperty("version").GetString();
        var same = await Api.PutAsync(
            $"production-processes/{id}",
            Body("Có vật tư", species, 1, tasks: [Work("Bón", materials: [Material("FERTILIZER", fertilizer, 2000m)])], version: version));
        same.Status.ShouldBe(HttpStatusCode.OK, same.Describe());

        version = (await Api.ProcessAsync(id)).GetProperty("version").GetString();
        var added = await Api.PutAsync(
            $"production-processes/{id}",
            Body("Có vật tư", species, 1, tasks: [Work("Bón", materials: [Material("FERTILIZER", fertilizer, 1m), Material("FERTILIZER", other, 1m)])], version: version));
        added.Status.ShouldBe(HttpStatusCode.BadRequest, added.Describe());
        added.FieldCodes("Tasks[0].Materials[1].MaterialId").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.MATERIAL_INACTIVE"]);
        added.FieldCodes("Tasks[0].Materials[0].MaterialId").ShouldBeEmpty("vật tư đã có giữ được");
    }

    // ---- Sửa: thay toàn bộ, giữ id ------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Put_ReplacesTheDraft_KeepsTheRowsWhoseIdIsSent_AndReordersAndRenumbers_QT_AC_02_5()
    {
        var species = await SpeciesAsync();
        var id = await Api.CreateAsync(Body("Quy trình", species));
        var before = await Api.ProcessAsync(id);
        var stage1 = before.GetProperty("stages")[0];
        var stage2 = before.GetProperty("stages")[1];
        var cay = stage1.GetProperty("steps")[0].GetProperty("tasks")[0];

        // Kéo giai đoạn 2 lên trước; bỏ "Bón lót"; đổi tên "Cày" nhưng giữ id; thêm "Mới".
        var put = await Api.PutAsync($"production-processes/{id}", Body(
            "Quy trình",
            species,
            stages:
            [
                Stage("Chăm sóc", [Step("Tưới", [Work("Tưới nước", 9, 58, stage2.GetProperty("steps")[0].GetProperty("tasks")[0].GetProperty("id").GetGuid())], stage2.GetProperty("steps")[0].GetProperty("id").GetGuid())], stage2.GetProperty("id").GetGuid()),
                Stage("Chuẩn bị", [Step("Làm đất", [Work("Cày sâu", 1, 3, cay.GetProperty("id").GetGuid()), Work("Mới", 6, 7)], stage1.GetProperty("steps")[0].GetProperty("id").GetGuid())], stage1.GetProperty("id").GetGuid()),
            ],
            version: before.GetProperty("version").GetString()));

        put.Status.ShouldBe(HttpStatusCode.OK, put.Describe());
        var after = await Api.ProcessAsync(id);
        Names(after).ShouldBe(["Chăm sóc", "Tưới", "Tưới nước", "Chuẩn bị", "Làm đất", "Cày sâu", "Mới"]);
        after.GetProperty("stages").EnumerateArray().Select(s => s.GetProperty("number").GetString()).ShouldBe(["1", "2"]);
        after.GetProperty("stages")[1].GetProperty("steps")[0].GetProperty("tasks")[0].GetProperty("id").GetGuid().ShouldBe(cay.GetProperty("id").GetGuid(), "id gửi lại thì giữ dòng");
        after.GetProperty("stages")[1].GetProperty("steps")[0].GetProperty("tasks")[0].GetProperty("number").GetString().ShouldBe("2.1.1");
        after.GetProperty("stages")[1].GetProperty("steps")[0].GetProperty("tasks")[1].GetProperty("startDay").GetInt32().ShouldBe(6);
        after.GetProperty("taskCount").GetInt32().ShouldBe(3);
        after.GetProperty("version").GetString().ShouldNotBe(before.GetProperty("version").GetString());
        (await Api.GetAsync($"production-processes/{id}")).Data.GetProperty("status").GetString().ShouldBe("DRAFT");
        (await Host.AuditCountAsync("nong-nghiep.production-process.update")).ShouldBe(1);
    }

    [Fact]
    public async Task Put_ChangingTheStructureLevel_DropsTheRowsOfTheOldTree_AndLeavesNoGarbageAlive_QT_AC_02_4()
    {
        var species = await SpeciesAsync();
        var id = await Api.CreateAsync(Body("Đổi cấp", species));
        var version = (await Api.ProcessAsync(id)).GetProperty("version").GetString();

        var put = await Api.PutAsync($"production-processes/{id}", Body("Đổi cấp", species, 2, steps: [Step("Công đoạn trống")], version: version));

        put.Status.ShouldBe(HttpStatusCode.OK, put.Describe());
        var data = await Api.ProcessAsync(id);
        data.GetProperty("structureLevels").GetInt32().ShouldBe(2);
        data.IsNull("stages").ShouldBeTrue();
        Names(data).ShouldBe(["Công đoạn trống"]);
        data.GetProperty("totalDays").GetInt32().ShouldBe(0);
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.production_process_item WHERE process_id = @p AND is_deleted = false", new NpgsqlParameter("p", id))).ShouldBe(1);
    }

    [Fact]
    public async Task Put_WithAStaleOrMissingVersion_Returns409_AndWritesNothing_QT_AC_05_4()
    {
        var species = await SpeciesAsync();
        var id = await Api.CreateAsync(Body("Quy trình", species));
        var version = (await Api.ProcessAsync(id)).GetProperty("version").GetString();
        (await Api.PutAsync($"production-processes/{id}", Body("Quy trình", species, description: "A đã lưu", version: version))).Status.ShouldBe(HttpStatusCode.OK);

        var stale = await Api.PutAsync($"production-processes/{id}", Body("Quy trình", species, description: "B ghi đè", version: version));
        var missing = await Api.PutAsync($"production-processes/{id}", Body("Quy trình", species, description: "C", version: null));
        var garbage = await Api.PutAsync($"production-processes/{id}", Body("Quy trình", species, description: "D", version: "abc"));

        foreach (var reply in new[] { stale, missing, garbage })
        {
            reply.Status.ShouldBe(HttpStatusCode.Conflict, reply.Describe());
            reply.ErrorCode.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        }

        (await Api.ProcessAsync(id)).GetProperty("description").GetString().ShouldBe("A đã lưu");
    }

    [Fact]
    public async Task Put_RenamingToAnotherProcessesName_IsRefused_ButKeepingYourOwnNameIsFine()
    {
        var species = await SpeciesAsync();
        await Api.CreateAsync(Body("Quy trình một", species));
        var second = await Api.CreateAsync(Body("Quy trình hai", species));
        var version = (await Api.ProcessAsync(second)).GetProperty("version").GetString();

        var taken = await Api.PutAsync($"production-processes/{second}", Body("QUY TRÌNH MỘT", species, version: version));
        var own = await Api.PutAsync($"production-processes/{second}", Body("quy trình hai", species, version: version));

        taken.FieldCodes("Name").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.NAME_TAKEN"], taken.Describe());
        own.Status.ShouldBe(HttpStatusCode.OK, own.Describe());
        (await Api.ProcessAsync(second)).GetProperty("name").GetString().ShouldBe("quy trình hai");
    }

    [Fact]
    public async Task GetPutAndDeleteOfAnUnknownProcess_Return404()
    {
        var species = await SpeciesAsync();
        var unknown = Guid.NewGuid();

        foreach (var reply in new[]
        {
            await Api.GetAsync($"production-processes/{unknown}"),
            await Api.PutAsync($"production-processes/{unknown}", Body("A", species, version: "1")),
            await Api.DeleteAsync($"production-processes/{unknown}"),
            await Api.PostAsync($"production-processes/{unknown}/publish", new { version = "1" }),
            await Api.PostAsync($"production-processes/{unknown}/deactivate", new { version = "1" }),
            await Api.PostAsync($"production-processes/{unknown}/duplicate"),
            await Api.GetAsync($"production-processes/{unknown}/versions"),
            await Api.GetAsync($"production-processes/{unknown}/versions/1"),
        })
        {
            reply.Status.ShouldBe(HttpStatusCode.NotFound, reply.Describe());
            reply.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_PROCESS.NOT_FOUND");
        }
    }

    // ---- Xuất bản, phiên bản ------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Publish_MakesTheProcessActive_AsVersion1_AndTheVersionReadsBackUnchanged_QT_AC_03_1()
    {
        var species = await SpeciesAsync();
        var id = await Api.CreateAsync(Body("Quy trình", species));

        var published = await Api.PublishAsync(id);

        published.Status.ShouldBe(HttpStatusCode.OK, published.Describe());
        published.Data.GetProperty("versionNo").GetInt32().ShouldBe(1);
        var data = await Api.ProcessAsync(id);
        data.GetProperty("status").GetString().ShouldBe("ACTIVE");
        data.GetProperty("publishedVersionNo").GetInt32().ShouldBe(1);
        data.GetProperty("hasUnpublishedChanges").GetBoolean().ShouldBeFalse();

        var versions = (await Api.GetAsync($"production-processes/{id}/versions")).Data.EnumerateArray().ToList();
        versions.Count.ShouldBe(1);
        versions[0].GetProperty("versionNo").GetInt32().ShouldBe(1);
        versions[0].GetProperty("totalDays").GetInt32().ShouldBe(58);
        (versions[0].GetProperty("stageCount").GetInt32(), versions[0].GetProperty("stepCount").GetInt32(), versions[0].GetProperty("taskCount").GetInt32()).ShouldBe((2, 2, 3));
        versions[0].GetProperty("publishedBy").GetString().ShouldNotBeNullOrWhiteSpace();
        versions[0].IsNull("publishedAt").ShouldBeFalse();

        var snapshot = (await Api.GetAsync($"production-processes/{id}/versions/1")).Data;
        snapshot.GetProperty("versionNo").GetInt32().ShouldBe(1);
        snapshot.GetProperty("hasUnpublishedChanges").GetBoolean().ShouldBeFalse();
        Names(snapshot).ShouldBe(Names(data));
        snapshot.GetProperty("stages")[0].GetProperty("number").GetString().ShouldBe("1");
        snapshot.GetProperty("stages")[0].GetProperty("steps")[0].GetProperty("number").GetString().ShouldBe("1.1");
        snapshot.GetProperty("stages")[0].GetProperty("id").GetGuid().ShouldNotBe(data.GetProperty("stages")[0].GetProperty("id").GetGuid(), "bản chụp có id riêng");
        (await Host.AuditCountAsync("nong-nghiep.production-process.publish")).ShouldBe(1);
    }

    [Fact]
    public async Task Publish_OfAnIncompleteDraft_ReportsEveryMissingPieceUnderItsNodeKey_AndChangesNothing_QT_AC_02_9()
    {
        var species = await SpeciesAsync();
        var id = await Api.CreateAsync(Body(
            "Thiếu nhiều",
            species,
            stages:
            [
                Stage("", [Step("Làm đất", [Work("Cày", null, 3), Work("", 4, null)])]),
                Stage("Trống"),
                Stage("Có công đoạn trống", [Step("Rỗng")]),
            ]));

        var reply = await Api.PublishAsync(id);

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.FieldCodes("Stages[0].Name").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.NODE_NAME_REQUIRED"]);
        reply.FieldCodes("Stages[0].Steps[0].Tasks[0].StartDay").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.TASK_DAYS_REQUIRED"]);
        reply.FieldCodes("Stages[0].Steps[0].Tasks[1].Name").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.NODE_NAME_REQUIRED"]);
        reply.FieldCodes("Stages[0].Steps[0].Tasks[1].EndDay").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.TASK_DAYS_REQUIRED"]);
        reply.FieldCodes("Stages[1].Steps").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.EMPTY_BRANCH"]);
        reply.FieldCodes("Stages[2].Steps[0].Tasks").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.EMPTY_BRANCH"]);
        var data = await Api.ProcessAsync(id);
        data.GetProperty("status").GetString().ShouldBe("DRAFT");
        data.GetProperty("publishedVersionNo").GetInt32().ShouldBe(0);
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.production_process_version")).ShouldBe(0);
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.production_process_item WHERE version_no > 0")).ShouldBe(0, "không để lại bản chụp nửa vời");
    }

    [Fact]
    public async Task Publish_OfADraftWithNoTasks_SaysSo_QT_AC_03_2()
    {
        var species = await SpeciesAsync();
        var id = await Api.CreateAsync(Body("Chưa có việc", species, 1, tasks: []));

        var reply = await Api.PublishAsync(id);

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.FieldCodes("Tasks").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.NO_TASKS"]);
    }

    [Fact]
    public async Task Publish_WithNothingNewOrAStaleVersion_IsRefused()
    {
        var species = await SpeciesAsync();
        var id = await Api.CreateAsync(Body("Quy trình", species));
        var version = (await Api.ProcessAsync(id)).GetProperty("version").GetString();
        (await Api.PostAsync($"production-processes/{id}/publish", new { version = "1" })).Status.ShouldBe(HttpStatusCode.Conflict, "token lệch");
        (await Api.PostAsync($"production-processes/{id}/publish", new { })).Status.ShouldBe(HttpStatusCode.Conflict, "thiếu token");
        (await Api.PostAsync($"production-processes/{id}/publish", new { version })).Status.ShouldBe(HttpStatusCode.OK);

        var again = await Api.PublishAsync(id);

        again.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, again.Describe());
        again.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_PROCESS.NOTHING_TO_PUBLISH");
        (await Api.GetAsync($"production-processes/{id}/versions")).Data.GetArrayLength().ShouldBe(1);
    }

    [Fact]
    public async Task Publish_RefusesAProcessWhoseSpeciesWasDeactivatedAfterSaving()
    {
        var species = await SpeciesAsync();
        var id = await Api.CreateAsync(Body("Quy trình", species));
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.crop_species SET is_active = false WHERE id = @id RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("id", species))).ShouldHaveSingleItem();

        var reply = await Api.PublishAsync(id);

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.FieldCodes("CropSpeciesId").ShouldBe(["NONGNGHIEP.PRODUCTION_PROCESS.CROP_SPECIES_INACTIVE"]);
    }

    [Fact]
    public async Task EditingAnActiveProcess_KeepsItActiveAndVersion1Untouched_ThenPublishingGivesVersion2_QT_AC_03_3_QT_AC_05_3()
    {
        var species = await SpeciesAsync();
        var id = await Api.CreateAsync(Body("Quy trình", species));
        (await Api.PublishAsync(id)).Status.ShouldBe(HttpStatusCode.OK);
        var v1Names = Names((await Api.GetAsync($"production-processes/{id}/versions/1")).Data);
        var version = (await Api.ProcessAsync(id)).GetProperty("version").GetString();

        var put = await Api.PutAsync($"production-processes/{id}", Body("Quy trình", species, stages: [Stage("Giai đoạn mới", [Step("Công đoạn mới", [Work("Việc mới", 1, 9)])])], version: version));
        put.Status.ShouldBe(HttpStatusCode.OK, put.Describe());

        var edited = await Api.ProcessAsync(id);
        edited.GetProperty("status").GetString().ShouldBe("ACTIVE", "sửa không đổi trạng thái");
        edited.GetProperty("hasUnpublishedChanges").GetBoolean().ShouldBeTrue();
        edited.GetProperty("publishedVersionNo").GetInt32().ShouldBe(1);
        Names(edited).ShouldBe(["Giai đoạn mới", "Công đoạn mới", "Việc mới"]);
        Names((await Api.GetAsync($"production-processes/{id}/versions/1")).Data).ShouldBe(v1Names, "phiên bản 1 không đổi");

        var second = await Api.PublishAsync(id);
        second.Data.GetProperty("versionNo").GetInt32().ShouldBe(2);
        var published = await Api.ProcessAsync(id);
        published.GetProperty("hasUnpublishedChanges").GetBoolean().ShouldBeFalse();
        published.GetProperty("publishedVersionNo").GetInt32().ShouldBe(2);

        var versions = (await Api.GetAsync($"production-processes/{id}/versions")).Data.EnumerateArray().Select(v => v.GetProperty("versionNo").GetInt32()).ToList();
        versions.ShouldBe([2, 1], "mới nhất trước");
        Names((await Api.GetAsync($"production-processes/{id}/versions/1")).Data).ShouldBe(v1Names);
        Names((await Api.GetAsync($"production-processes/{id}/versions/2")).Data).ShouldBe(["Giai đoạn mới", "Công đoạn mới", "Việc mới"]);
        (await Api.GetAsync($"production-processes/{id}/versions/2")).Data.GetProperty("totalDays").GetInt32().ShouldBe(9);

        var missing = await Api.GetAsync($"production-processes/{id}/versions/3");
        missing.Status.ShouldBe(HttpStatusCode.NotFound);
        missing.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_PROCESS.VERSION_NOT_FOUND");
        (await Api.GetAsync($"production-processes/{id}/versions/0")).ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_PROCESS.VERSION_NOT_FOUND", "0 là bản đang soạn, không phải phiên bản");
    }

    [Fact]
    public async Task APublishedVersion_KeepsItsOwnContent_EvenWhenTheDraftChangesSpeciesAndLevels()
    {
        var species = await SpeciesAsync();
        var other = await SpeciesAsync("LCT-2", "Loài khác");
        var id = await Api.CreateAsync(Body("Quy trình", species, yield: 10m, yieldUnit: "tan"));
        (await Api.PublishAsync(id)).Status.ShouldBe(HttpStatusCode.OK);
        var version = (await Api.ProcessAsync(id)).GetProperty("version").GetString();

        (await Api.PutAsync($"production-processes/{id}", Body("Quy trình", other, 1, tasks: [Work("x", 1, 2)], standard: "HACCP", provinces: ["01"], version: version))).Status.ShouldBe(HttpStatusCode.OK);

        var snapshot = (await Api.GetAsync($"production-processes/{id}/versions/1")).Data;
        snapshot.GetProperty("cropSpeciesId").GetGuid().ShouldBe(species);
        snapshot.GetProperty("standard").GetString().ShouldBe("VIETGAP");
        snapshot.GetProperty("structureLevels").GetInt32().ShouldBe(3);
        snapshot.GetProperty("expectedYield").GetDecimal().ShouldBe(10m);
        snapshot.GetProperty("provinces")[0].GetProperty("code").GetString().ShouldBe(Province);
        snapshot.IsNull("tasks").ShouldBeTrue();
        var working = await Api.ProcessAsync(id);
        working.GetProperty("cropSpeciesId").GetGuid().ShouldBe(other);
        working.GetProperty("structureLevels").GetInt32().ShouldBe(1);
    }

    // ---- Dừng hoạt động -----------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Deactivate_OnlyAnActiveProcess_AndItCanBePublishedAgainToBecomeActive_QT_AC_03_4()
    {
        var species = await SpeciesAsync();
        var id = await Api.CreateAsync(Body("Quy trình", species));
        var draft = await Api.PostAsync($"production-processes/{id}/deactivate", new { version = (await Api.ProcessAsync(id)).GetProperty("version").GetString() });
        draft.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, draft.Describe());
        draft.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_PROCESS.NOT_ACTIVE");

        (await Api.PublishAsync(id)).Status.ShouldBe(HttpStatusCode.OK);
        var version = (await Api.ProcessAsync(id)).GetProperty("version").GetString();
        (await Api.PostAsync($"production-processes/{id}/deactivate", new { version = "1" })).Status.ShouldBe(HttpStatusCode.Conflict);
        var stopped = await Api.PostAsync($"production-processes/{id}/deactivate", new { version });
        stopped.Status.ShouldBe(HttpStatusCode.OK, stopped.Describe());

        var data = await Api.ProcessAsync(id);
        data.GetProperty("status").GetString().ShouldBe("INACTIVE");
        data.GetProperty("publishedVersionNo").GetInt32().ShouldBe(1, "phiên bản đã xuất bản không đổi");
        (await Api.GetAsync($"production-processes/{id}/versions/1")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.ItemsAsync("production-processes?status=ACTIVE")).ShouldBeEmpty("không chọn được cho mùa vụ mới");

        // Chỉ có cách xuất bản lại để bật lại.
        var again = await Api.PublishAsync(id);
        again.Status.ShouldBe(HttpStatusCode.OK, again.Describe());
        again.Data.GetProperty("versionNo").GetInt32().ShouldBe(2);
        (await Api.ProcessAsync(id)).GetProperty("status").GetString().ShouldBe("ACTIVE");
        (await Host.AuditCountAsync("nong-nghiep.production-process.deactivate")).ShouldBe(1);
    }

    // ---- Xoá ----------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Delete_IsSoft_ReleasesTheName_AndTakesTheVersionsAndTheirRowsWithIt_QT_AC_05_1()
    {
        var species = await SpeciesAsync();
        var id = await Api.CreateAsync(Body("Quy trình", species));
        (await Api.PublishAsync(id)).Status.ShouldBe(HttpStatusCode.OK);
        var other = await Api.CreateAsync(Body("Quy trình khác", species));
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.production_process_item WHERE process_id = @p AND is_deleted = false", new NpgsqlParameter("p", id))).ShouldBe(14);

        var deleted = await Api.DeleteAsync($"production-processes/{id}");

        deleted.Status.ShouldBe(HttpStatusCode.OK, deleted.Describe());
        (await Api.GetAsync($"production-processes/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.GetAsync($"production-processes/{id}/versions/1")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.production_process_item WHERE process_id = @p AND is_deleted = false", new NpgsqlParameter("p", id))).ShouldBe(0, "cả bản đang soạn lẫn bản chụp");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.production_process_version WHERE process_id = @p AND is_deleted = false", new NpgsqlParameter("p", id))).ShouldBe(0);
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.production_process_item WHERE process_id = @p AND is_deleted = false", new NpgsqlParameter("p", other))).ShouldBe(7, "quy trình khác không bị chạm");
        (await Api.PostAsync("production-processes", Body("Quy trình", species))).Status.ShouldBe(HttpStatusCode.Created, "tên được giải phóng");
        (await Host.AuditCountAsync("nong-nghiep.production-process.delete")).ShouldBe(1);
    }


    // ---- Nhân bản -----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Duplicate_MakesAFreshDraftOfTheWorkingCopy_WithNewIds_AndNumberedNames()
    {
        var species = await SpeciesAsync();
        var supplier = await Host.SupplierAsync("DN-1");
        var fertilizer = await Host.FertilizerAsync(supplier, "PB-1");
        var id = await Api.CreateAsync(Body("Quy trình", species, 1, tasks: [Work("Bón", 1, 2, required: true, approval: true, materials: [Material("FERTILIZER", fertilizer, 3m)], laborNorm: 8m)], yield: 12m, yieldUnit: "ta", requireApproval: true));
        (await Api.PublishAsync(id)).Status.ShouldBe(HttpStatusCode.OK);

        var first = await Api.PostAsync($"production-processes/{id}/duplicate");
        var second = await Api.PostAsync($"production-processes/{id}/duplicate");

        first.Status.ShouldBe(HttpStatusCode.Created, first.Describe());
        first.Response!.Headers.Location!.ToString().ShouldEndWith($"/production-processes/{first.CreatedId}");
        var copy = await Api.ProcessAsync(first.CreatedId);
        copy.GetProperty("name").GetString().ShouldBe("Quy trình (2)");
        (await Api.ProcessAsync(second.CreatedId)).GetProperty("name").GetString().ShouldBe("Quy trình (3)");
        copy.GetProperty("status").GetString().ShouldBe("DRAFT");
        copy.GetProperty("publishedVersionNo").GetInt32().ShouldBe(0);
        copy.GetProperty("expectedYield").GetDecimal().ShouldBe(12m);
        copy.GetProperty("yieldUnit").GetString().ShouldBe("ta");
        copy.GetProperty("requireTaskApproval").GetBoolean().ShouldBeTrue();
        var task = copy.GetProperty("tasks")[0];
        (task.GetProperty("isRequired").GetBoolean(), task.GetProperty("needsApproval").GetBoolean(), task.GetProperty("laborNorm").GetDecimal()).ShouldBe((true, true, 8m));
        task.GetProperty("materials")[0].GetProperty("materialCode").GetString().ShouldBe("PB-1");
        task.GetProperty("id").GetGuid().ShouldNotBe((await Api.ProcessAsync(id)).GetProperty("tasks")[0].GetProperty("id").GetGuid());
        (await Host.AuditCountAsync("nong-nghiep.production-process.duplicate")).ShouldBe(2);
        (await Api.ItemsAsync("production-processes")).Count.ShouldBe(3);
    }

    // ---- Danh sách ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task List_ShowsTheColumnsWithoutTheTree_SearchesWithoutAccents_AndFiltersByEveryField_QT_AC_04_x()
    {
        var tia = await SpeciesAsync("LCT-1", "Tía tô");
        var cai = await SpeciesAsync("LCT-2", "Cải thìa");
        var a = await Api.CreateAsync(Body("Quy trình tía tô VietGAP", tia, provinces: ["80", "01"]));
        await Api.CreateAsync(Body("Quy trình cải thìa", cai, 1, tasks: [Work()], standard: "HACCP"));
        var c = await Api.CreateAsync(Body("Quy trình đang chạy", cai, 1, tasks: [Work()]));
        (await Api.PublishAsync(c)).Status.ShouldBe(HttpStatusCode.OK);

        var all = await Api.GetAsync("production-processes");
        var items = all.Data.GetProperty("items").EnumerateArray().ToList();
        all.Data.GetProperty("totalCount").GetInt32().ShouldBe(3);
        items.Strings("name").ShouldBe(["Quy trình cải thìa", "Quy trình đang chạy", "Quy trình tía tô VietGAP"], "mặc định theo tên tăng dần (vi-VN)");
        var item = items.Single(i => i.GetProperty("id").GetGuid() == a);
        item.IsNull("stages").ShouldBeTrue("danh sách không mang cây");
        item.IsNull("steps").ShouldBeTrue();
        item.IsNull("tasks").ShouldBeTrue();
        (item.GetProperty("stageCount").GetInt32(), item.GetProperty("stepCount").GetInt32(), item.GetProperty("taskCount").GetInt32()).ShouldBe((2, 2, 3));
        item.GetProperty("provinces").GetArrayLength().ShouldBe(2);
        item.GetProperty("cropSpeciesName").GetString().ShouldBe("Tía tô");
        item.GetProperty("publishedVersionNo").GetInt32().ShouldBe(0);

        (await Api.ItemsAsync("production-processes?searchText=tia to")).Strings("name").ShouldBe(["Quy trình tía tô VietGAP"], "không phân biệt dấu và hoa thường");
        (await Api.ItemsAsync("production-processes?searchText=QUY TRINH CAI")).Strings("name").ShouldBe(["Quy trình cải thìa"]);
        (await Api.ItemsAsync("production-processes?status=DRAFT")).Count.ShouldBe(2);
        (await Api.ItemsAsync("production-processes?status=active")).Strings("name").ShouldBe(["Quy trình đang chạy"], "trạng thái không phân biệt hoa thường");
        (await Api.ItemsAsync($"production-processes?cropSpeciesId={cai}")).Count.ShouldBe(2);
        (await Api.ItemsAsync("production-processes?standard=haccp")).Strings("name").ShouldBe(["Quy trình cải thìa"]);
        (await Api.ItemsAsync("production-processes?provinceCode=01")).Strings("name").ShouldBe(["Quy trình tía tô VietGAP"], "lọc theo một tỉnh trong số khu vực (QT-AC-04.6)");
        (await Api.ItemsAsync($"production-processes?cropSpeciesId={cai}&status=DRAFT")).Strings("name").ShouldBe(["Quy trình cải thìa"], "bộ lọc giao nhau");
        (await Api.ItemsAsync("production-processes?searchText=khong-co")).ShouldBeEmpty();
    }

    [Fact]
    public async Task List_SortsByTheAllowlist_PagesAndRejectsAnythingElse()
    {
        var species = await SpeciesAsync();
        foreach (var name in new[] { "Quy trình C", "Quy trình A", "Quy trình B" })
            await Api.CreateAsync(Body(name, species));

        (await Api.ItemsAsync("production-processes?sortBy=name&sortDescending=true")).Strings("name").ShouldBe(["Quy trình C", "Quy trình B", "Quy trình A"]);
        foreach (var sort in new[] { "cropSpeciesName", "standard", "publishedVersionNo", "updatedAt", "status" })
        {
            (await Api.GetAsync($"production-processes?sortBy={sort}")).Status.ShouldBe(HttpStatusCode.OK, sort);
            (await Api.GetAsync($"production-processes?sortBy={sort}&sortDescending=true")).Status.ShouldBe(HttpStatusCode.OK, sort);
        }

        var page = await Api.GetAsync("production-processes?pageSize=2&page=2");
        page.Data.GetProperty("items").GetArrayLength().ShouldBe(1);
        page.Data.GetProperty("totalCount").GetInt32().ShouldBe(3);
        foreach (var bad in new[] { "sortBy=code", "status=LẠ", "standard=ISO_9001", "page=0", "pageSize=201", $"searchText={new string('x', 101)}" })
        {
            var reply = await Api.GetAsync("production-processes?" + bad);
            reply.Status.ShouldBe(HttpStatusCode.BadRequest, bad + " " + reply.Describe());
        }
    }

    // ---- Thư viện quy trình mẫu --------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Library_ListsTheReadOnlySamples_SearchesWithoutAccents_AndShowsOneWithItsTree_QT_AC_06_1()
    {
        var list = await Api.GetAsync("production-processes/library");

        list.Status.ShouldBe(HttpStatusCode.OK, list.Describe());
        var samples = list.Data.EnumerateArray().ToList();
        samples.Count.ShouldBeGreaterThanOrEqualTo(2);
        var tia = samples.Single(s => s.GetProperty("key").GetString() == "production-process.tia-to-vietgap");
        tia.GetProperty("name").GetString().ShouldBe("Quy trình tía tô VietGAP");
        tia.GetProperty("cropSpeciesName").GetString().ShouldBe("Tía tô");
        tia.GetProperty("cropSpeciesLibraryKey").GetString().ShouldBe("crop-species.00221");
        tia.GetProperty("structureLevels").GetInt32().ShouldBe(3);
        tia.GetProperty("totalDays").GetInt32().ShouldBe(70);
        (tia.GetProperty("stageCount").GetInt32(), tia.GetProperty("stepCount").GetInt32(), tia.GetProperty("taskCount").GetInt32()).ShouldBe((3, 6, 10));
        tia.IsNull("stages").ShouldBeTrue("danh sách mẫu không mang cây");

        (await Api.GetAsync("production-processes/library?search=TIA TO")).Data.EnumerateArray().Strings("key").ShouldBe(["production-process.tia-to-vietgap"]);
        (await Api.GetAsync("production-processes/library?search=khong-co")).Data.GetArrayLength().ShouldBe(0, "rỗng, không lỗi (QT-AC-06.4)");
        (await Api.GetAsync($"production-processes/library?search={new string('x', 101)}")).Status.ShouldBe(HttpStatusCode.BadRequest);

        var detail = await Api.GetAsync("production-processes/library/production-process.tia-to-vietgap");
        detail.Status.ShouldBe(HttpStatusCode.OK, detail.Describe());
        detail.Data.GetProperty("stages").GetArrayLength().ShouldBe(3);
        detail.Data.GetProperty("stages")[0].GetProperty("steps")[0].GetProperty("tasks")[0].GetProperty("number").GetString().ShouldBe("1.1.1");
        var flat = await Api.GetAsync("production-processes/library/production-process.cai-thia-ngan-ngay");
        flat.Data.GetProperty("tasks").GetArrayLength().ShouldBe(6);
        flat.Data.IsNull("stages").ShouldBeTrue();

        var unknown = await Api.GetAsync("production-processes/library/production-process.khong-co");
        unknown.Status.ShouldBe(HttpStatusCode.NotFound);
        unknown.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_NOT_FOUND");
    }

    private async Task<Guid> AddLibrarySpeciesAsync(params string[] keys)
    {
        var copy = await Api.PostAsync("crop-species/library/copy", new { keys });
        copy.Status.ShouldBe(HttpStatusCode.OK, copy.Describe());

        // Loài mang `library_key` đầu tiên trong `keys` (trong `items` còn có cả nhóm cha được sao kèm).
        return (await Host.Db.QueryAsync(
            "SELECT id FROM nong_nghiep.crop_species WHERE library_key = @k AND is_deleted = false",
            r => r.GetGuid(0),
            new NpgsqlParameter("k", keys[0]))).Single();
    }

    [Fact]
    public async Task LibraryCopy_NeedsTheSpeciesOfTheSampleInTheUnit_AndLeavesNothingBehindWhenItFails_QT_AC_06_5()
    {
        var missing = await Api.PostAsync("production-processes/library/production-process.tia-to-vietgap/copy");

        missing.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, missing.Describe());
        missing.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_SPECIES_MISSING");
        missing.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("SpeciesName").GetString().ShouldBe("Tía tô");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.production_process")).ShouldBe(0);
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.production_process_item")).ShouldBe(0);

        var notFound = await Api.PostAsync("production-processes/library/production-process.khong-co/copy");
        notFound.Status.ShouldBe(HttpStatusCode.NotFound);
        notFound.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_NOT_FOUND");

        var species = await AddLibrarySpeciesAsync("crop-species.00221");
        (await Host.Db.QueryAsync("UPDATE nong_nghiep.crop_species SET is_active = false WHERE id = @id RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("id", species))).ShouldHaveSingleItem();
        var inactive = await Api.PostAsync("production-processes/library/production-process.tia-to-vietgap/copy");
        inactive.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, inactive.Describe());
        inactive.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_SPECIES_INACTIVE");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.production_process")).ShouldBe(0);
    }

    [Fact]
    public async Task LibraryCopy_MakesAnIndependentDraftForEveryProvince_AndAPublishableTree_QT_AC_06_2()
    {
        var species = await AddLibrarySpeciesAsync("crop-species.00221");

        var copy = await Api.PostAsync("production-processes/library/production-process.tia-to-vietgap/copy");

        copy.Status.ShouldBe(HttpStatusCode.Created, copy.Describe());
        copy.Response!.Headers.Location!.ToString().ShouldEndWith($"/production-processes/{copy.CreatedId}");
        var data = await Api.ProcessAsync(copy.CreatedId);
        data.GetProperty("name").GetString().ShouldBe("Quy trình tía tô VietGAP");
        data.GetProperty("status").GetString().ShouldBe("DRAFT");
        data.GetProperty("cropSpeciesId").GetGuid().ShouldBe(species);
        data.GetProperty("standard").GetString().ShouldBe("VIETGAP");
        data.GetProperty("baseUnit").GetString().ShouldBe("ha");
        data.GetProperty("structureLevels").GetInt32().ShouldBe(3);
        data.GetProperty("totalDays").GetInt32().ShouldBe(70);
        (data.GetProperty("stageCount").GetInt32(), data.GetProperty("stepCount").GetInt32(), data.GetProperty("taskCount").GetInt32()).ShouldBe((3, 6, 10));
        data.GetProperty("provinces").GetArrayLength().ShouldBe(Host.Services.GetRequiredService<IAdministrativeUnitCatalog>().GetProvinces().Count, "\"Chọn tất cả\" khu vực");
        data.GetProperty("stages")[0].GetProperty("id").GetGuid().ShouldNotBe(Guid.Empty);

        // Bản nháp độc lập với mẫu: sửa bản nháp không đổi mẫu; xuất bản được ngay.
        var version = data.GetProperty("version").GetString();
        (await Api.PutAsync($"production-processes/{copy.CreatedId}", Body("Quy trình của tôi", species, 1, tasks: [Work("x", 1, 2)], version: version))).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync("production-processes/library/production-process.tia-to-vietgap")).Data.GetProperty("stages").GetArrayLength().ShouldBe(3, "mẫu không đổi");

        var second = await Api.PostAsync("production-processes/library/production-process.tia-to-vietgap/copy");
        var third = await Api.PostAsync("production-processes/library/production-process.tia-to-vietgap/copy");
        (await Api.ProcessAsync(second.CreatedId)).GetProperty("name").GetString().ShouldBe("Quy trình tía tô VietGAP", "bản đầu đã được đổi tên nên tên mẫu lại trống");
        (await Api.ProcessAsync(third.CreatedId)).GetProperty("name").GetString().ShouldBe("Quy trình tía tô VietGAP (2)", "tên đã có thì thêm số");
        (await Api.PublishAsync(second.CreatedId)).Status.ShouldBe(HttpStatusCode.OK);
        (await Host.AuditCountAsync("nong-nghiep.production-process.copy-from-library")).ShouldBe(3);
    }

    [Fact]
    public async Task LibraryCopy_OfAOneLevelSample_KeepsTheLevel()
    {
        await AddLibrarySpeciesAsync("crop-species.00465");

        var copy = await Api.PostAsync("production-processes/library/production-process.cai-thia-ngan-ngay/copy");

        copy.Status.ShouldBe(HttpStatusCode.Created, copy.Describe());
        var data = await Api.ProcessAsync(copy.CreatedId);
        data.GetProperty("structureLevels").GetInt32().ShouldBe(1);
        data.IsNull("stages").ShouldBeTrue();
        data.GetProperty("tasks").GetArrayLength().ShouldBe(6);
        data.GetProperty("totalDays").GetInt32().ShouldBe(35);
        data.GetProperty("tasks")[2].GetProperty("isRecurring").GetBoolean().ShouldBeTrue();
        data.GetProperty("tasks")[3].GetProperty("needsApproval").GetBoolean().ShouldBeTrue();
        data.GetProperty("tasks")[4].GetProperty("needsTechnicalCheck").GetBoolean().ShouldBeTrue();
    }

    // ---- Nơi dùng khi xoá loài, giống, dịch bệnh ----------------------------------------------------------------------------------

    [Fact]
    public async Task ASpeciesOrVarietyUsedByAProcess_CannotBeDeleted_UntilTheProcessIsDeleted()
    {
        var group = await Host.GroupAsync("NNT-1");
        var species = await Host.SpeciesAsync(group, "LCT-1");
        var variety = await Host.VarietyAsync(species, "GCT-1");
        var id = await Api.CreateAsync(Body("Quy trình", species, varietyId: variety));

        var speciesRefused = await Api.DeleteAsync($"crop-species/{species}");
        var varietyRefused = await Api.DeleteAsync($"crop-varieties/{variety}");

        speciesRefused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, speciesRefused.Describe());
        speciesRefused.ErrorCode.ShouldBe("NONGNGHIEP.CROP_SPECIES.IN_USE");
        speciesRefused.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("ProductionProcessCount").GetString().ShouldBe("1");
        varietyRefused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, varietyRefused.Describe());
        varietyRefused.ErrorCode.ShouldBe("NONGNGHIEP.CROP_VARIETY.IN_USE");
        varietyRefused.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("ProductionProcessCount").GetString().ShouldBe("1");

        (await Api.DeleteAsync($"production-processes/{id}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.DeleteAsync($"crop-varieties/{variety}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.DeleteAsync($"crop-species/{species}")).Status.ShouldBe(HttpStatusCode.OK);
    }

    // ---- Quyền --------------------------------------------------------------------------------------------------------------------

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("production-processes"),
        "get" => api.GetAsync($"production-processes/{existing}"),
        "versions" => api.GetAsync($"production-processes/{existing}/versions"),
        "version" => api.GetAsync($"production-processes/{existing}/versions/1"),
        "create" => api.PostAsync("production-processes", Body("PERM-1", existing)),
        "update" => api.PutAsync($"production-processes/{existing}", Body("PERM-2", existing, version: "1")),
        "publish" => api.PostAsync($"production-processes/{existing}/publish", new { version = "1" }),
        "deactivate" => api.PostAsync($"production-processes/{existing}/deactivate", new { version = "1" }),
        "duplicate" => api.PostAsync($"production-processes/{existing}/duplicate"),
        "delete" => api.DeleteAsync($"production-processes/{Guid.NewGuid()}"),
        "library" => api.GetAsync("production-processes/library"),
        "library-item" => api.GetAsync("production-processes/library/production-process.tia-to-vietgap"),
        "library-copy" => api.PostAsync("production-processes/library/production-process.tia-to-vietgap/copy"),
        _ => throw new ArgumentOutOfRangeException(nameof(call)),
    };

    private static readonly string[] CallNames =
        ["list", "get", "versions", "version", "create", "update", "publish", "deactivate", "duplicate", "delete", "library", "library-item", "library-copy"];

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
    public async Task EachEndpoint_NeedsExactlyTheKeyOfItsSpec_QT_Quyen()
    {
        var species = await SpeciesAsync();
        var id = await Api.CreateAsync(Body("Quy trình", species));
        (await Api.PublishAsync(id)).Status.ShouldBe(HttpStatusCode.OK);
        await AddLibrarySpeciesAsync("crop-species.00221");

        var reader = await Host.LoginWithPermissionsAsync("chi.doc", Key("read"));
        foreach (var call in new[] { "list", "get", "versions", "version" })
            (await Call(reader, call, id)).Status.ShouldBe(HttpStatusCode.OK, call);
        foreach (var call in new[] { "create", "update", "publish", "deactivate", "duplicate", "delete", "library", "library-item", "library-copy" })
            (await Call(reader, call, id)).Status.ShouldBe(HttpStatusCode.Forbidden, call);

        // Xuất bản và nhân bản đi cùng `create` (QT-AC-03.5); `update` KHÔNG đủ.
        var updater = await Host.LoginWithPermissionsAsync("chi.sua", Key("update"));
        (await Call(updater, "publish", id)).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await Call(updater, "duplicate", id)).Status.ShouldBe(HttpStatusCode.Forbidden);
        var stopped = await Call(updater, "deactivate", id);
        stopped.Status.ShouldNotBe(HttpStatusCode.Forbidden, "Dừng hoạt động đi cùng `update`");

        var creator = await Host.LoginWithPermissionsAsync("chi.tao", Key("create"), Key("read"));
        (await Call(creator, "duplicate", id)).Status.ShouldBe(HttpStatusCode.Created);
        (await Call(creator, "library-copy", id)).Status.ShouldBe(HttpStatusCode.Forbidden, "sao chép mẫu đòi cả `library`");

        // Thư viện: `library` đủ để xem; sao chép đòi thêm `create`.
        var librarian = await Host.LoginWithPermissionsAsync("thu.vien", Key("library"));
        (await Call(librarian, "library", id)).Status.ShouldBe(HttpStatusCode.OK);
        (await Call(librarian, "library-item", id)).Status.ShouldBe(HttpStatusCode.OK);
        (await Call(librarian, "library-copy", id)).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await Call(librarian, "list", id)).Status.ShouldBe(HttpStatusCode.Forbidden);

        var both = await Host.LoginWithPermissionsAsync("thu.vien.tao", Key("library"), Key("create"));
        (await Call(both, "library-copy", id)).Status.ShouldBe(HttpStatusCode.Created);

        var deleter = await Host.LoginWithPermissionsAsync("chi.xoa", Key("delete"));
        (await deleter.DeleteAsync($"production-processes/{id}")).Status.ShouldBe(HttpStatusCode.OK);
    }
}
