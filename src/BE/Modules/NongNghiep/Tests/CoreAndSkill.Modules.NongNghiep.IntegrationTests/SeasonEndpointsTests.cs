using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.CatalogKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.OrganizationKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.ProcessKit;
using static CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support.SeasonKit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Mùa vụ qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/seasons.md; nghiệp vụ spec/nong-nghiep/mua-vu/business-rules.md (MV-AC-*): tạo, kiểm tham chiếu, tên trùng trong nhóm, gán vườn và "không chồng
// mùa vụ", sửa theo trạng thái, danh sách và dải tổng, phạm vi nông hộ, quyền từng khoá. Khởi chạy, vòng đời, kế hoạch: SeasonLaunchEndpointsTests. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class SeasonEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static string Key(string action) => CatalogKit.Key("seasons", action);

    // ---- Tạo, đọc lại ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Create_SavesACreatedSeasonWithNoPlots_AndReadsBackEveryField_MV_AC_01_4_02_8()
    {
        var world = await Host.WorldAsync(Api);

        var created = await Api.PostAsync(
            "seasons",
            SeasonBody(world.GroupId, world.ProcessId, "  Tía  tô vụ xuân ", province: "80", seasonType: "Chính vụ", mainProductId: world.ProductId, note: "Ghi chú mùa vụ"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/seasons/{created.CreatedId}");
        var data = await Api.SeasonAsync(created.CreatedId);
        data.GetProperty("name").GetString().ShouldBe("Tía tô vụ xuân");
        data.GetProperty("status").GetString().ShouldBe("CREATED");
        data.GetProperty("productionGroupId").GetGuid().ShouldBe(world.GroupId);
        data.GetProperty("productionGroupName").GetString().ShouldBe("Nhóm sản xuất 1");
        data.GetProperty("field").GetString().ShouldBe("CROP", "lĩnh vực lấy từ nhóm");
        data.GetProperty("cropSpeciesId").GetGuid().ShouldBe(world.SpeciesId);
        data.GetProperty("cropSpeciesName").GetString().ShouldBe("Loài 1", "loài lấy từ nhóm (MV-AC-01.2)");
        data.GetProperty("provinceCode").GetString().ShouldBe("80");
        data.GetProperty("provinceName").GetString().ShouldNotBeNullOrWhiteSpace();
        data.GetProperty("seasonType").GetString().ShouldBe("MAIN", "nhãn tiếng Việt chuẩn hoá về mã");
        data.GetProperty("mainProductName").GetString().ShouldBe("Sản phẩm 1");
        data.GetProperty("processId").GetGuid().ShouldBe(world.ProcessId);
        data.GetProperty("processName").GetString().ShouldBe("Quy trình 1");
        data.GetProperty("processVersionNo").GetInt32().ShouldBe(1, "ghim phiên bản đã xuất bản mới nhất");
        data.GetProperty("standard").GetString().ShouldBe("VIETGAP", "tiêu chuẩn lấy từ quy trình đã ghim");
        data.GetProperty("startDate").GetString().ShouldBe(Start);
        data.GetProperty("expectedEndDate").GetString().ShouldBe(End);
        data.GetProperty("harvestFrom").GetString().ShouldBe(HarvestFrom);
        data.GetProperty("harvestTo").GetString().ShouldBe(HarvestTo);
        data.GetProperty("lastLaunchDate").GetString().ShouldBe(LastLaunch);
        data.GetProperty("note").GetString().ShouldBe("Ghi chú mùa vụ");
        (data.GetProperty("householdCount").GetInt32(), data.GetProperty("plotCount").GetInt32(), data.GetProperty("areaHa").GetDecimal()).ShouldBe((0, 0, 0m));
        data.IsNull("expectedYield").ShouldBeTrue("chưa có vườn thì chưa có sản lượng dự kiến");
        data.IsNull("launchedAt").ShouldBeTrue();
        data.IsNull("cancelReason").ShouldBeTrue();
        data.GetProperty("plots").GetArrayLength().ShouldBe(0);
        data.GetProperty("taskCount").GetInt32().ShouldBe(0);
        data.IsNull("productionPlanId").ShouldBeTrue();
        data.IsNull("costPlanId").ShouldBeTrue();
        data.GetProperty("statusHistory").EnumerateArray().Select(h => h.GetProperty("status").GetString()).ShouldBe(["CREATED"]);
        data.GetProperty("version").GetString().ShouldNotBeNullOrEmpty();
        (await Host.AuditCountAsync("nong-nghiep.season.create")).ShouldBe(1);
    }

    [Fact]
    public async Task Create_WithPlots_ComputesHouseholdsAreaAndExpectedYieldFromThePinnedProcess_MV_AC_02_2_06_4()
    {
        var world = await Host.WorldAsync(Api);

        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, plotIds: [world.Plot1, world.Plot2]));

        var data = await Api.SeasonAsync(id);
        (data.GetProperty("householdCount").GetInt32(), data.GetProperty("plotCount").GetInt32()).ShouldBe((2, 2));
        data.GetProperty("areaHa").GetDecimal().ShouldBe(Plot1Area + Plot2Area);
        data.GetProperty("expectedYield").GetDecimal().ShouldBe(37.5m, "15 tấn/ha × 2,5 ha");
        data.GetProperty("yieldUnit").GetString().ShouldBe("tan");
        var plots = data.GetProperty("plots").EnumerateArray().ToList();
        plots.Select(p => p.GetProperty("plotName").GetString()).ShouldBe(["Vườn A", "Vườn B"], "sắp theo mã nông hộ");
        plots[0].GetProperty("householdName").GetString().ShouldBe("Nông hộ A");
        plots[0].GetProperty("address").GetProperty("provinceCode").GetString().ShouldBe(OrganizationKit.Province);
    }

    [Fact]
    public async Task ExpectedYield_IsNullWhenTheProcessDeclaresNone()
    {
        var world = await Host.WorldAsync(Api, yield: null);

        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, plotIds: [world.Plot1]));

        var data = await Api.SeasonAsync(id);
        data.IsNull("expectedYield").ShouldBeTrue();
        data.IsNull("yieldUnit").ShouldBeTrue();
        data.GetProperty("areaHa").GetDecimal().ShouldBe(Plot1Area);
    }

    [Fact]
    public async Task Create_WithEmptyBody_ReportsEveryRequiredFieldUnderItsKey_MV_AC_01_3()
    {
        var reply = await Api.PostAsync("seasons", new { });

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        foreach (var field in new[] { "ProductionGroupId", "Name", "ProcessId", "StartDate", "ExpectedEndDate", "HarvestFrom", "HarvestTo", "LastLaunchDate" })
            reply.FieldCodes(field).ShouldContain(CommonErrors.Required.Code, field);

        (await Api.ItemsAsync("seasons")).ShouldBeEmpty("không lưu gì khi có lỗi");
    }

    [Fact]
    public async Task Create_ChecksTheDateRules_AndNamesTheValidRange_MV_AC_01_8_01_9_BR_09()
    {
        var world = await Host.WorldAsync(Api);

        var endBeforeStart = await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, end: "2099-02-28"));
        var harvest = await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, harvestFrom: "2099-02-01", harvestTo: "2099-07-15"));
        var inverted = await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, harvestFrom: "2099-06-01", harvestTo: "2099-05-20"));
        var deadline = await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, lastLaunch: "2099-07-01"));
        var sameDay = await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "Một ngày", start: "2099-03-01", end: "2099-03-01", harvestFrom: "2099-03-01", harvestTo: "2099-03-01", lastLaunch: "2099-03-01"));

        endBeforeStart.Status.ShouldBe(HttpStatusCode.BadRequest);
        endBeforeStart.FieldCodes("ExpectedEndDate").ShouldBe(["NONGNGHIEP.SEASON.END_BEFORE_START"]);
        harvest.FieldCodes("HarvestFrom").ShouldBe(["NONGNGHIEP.SEASON.HARVEST_OUT_OF_RANGE"]);
        harvest.FieldCodes("HarvestTo").ShouldBe(["NONGNGHIEP.SEASON.HARVEST_OUT_OF_RANGE"]);
        inverted.FieldCodes("HarvestTo").ShouldBe(["NONGNGHIEP.SEASON.HARVEST_OUT_OF_RANGE"]);
        deadline.FieldCodes("LastLaunchDate").ShouldBe(["NONGNGHIEP.SEASON.LAUNCH_DEADLINE_OUT_OF_RANGE"]);
        sameDay.Status.ShouldBe(HttpStatusCode.Created, "ngày bắt đầu bằng ngày kết thúc hợp lệ (MV-AC-01 ca biên)");
    }

    [Fact]
    public async Task Create_ChecksLengthsAndTheSeasonType()
    {
        var world = await Host.WorldAsync(Api);

        var reply = await Api.PostAsync(
            "seasons", SeasonBody(world.GroupId, world.ProcessId, new string('x', 201), seasonType: "mùa gì", note: new string('n', 1001), province: "12345678901"));

        reply.Status.ShouldBe(HttpStatusCode.BadRequest);
        reply.FieldCodes("Name").ShouldBe([CommonErrors.MaxLength.Code]);
        reply.FieldCodes("Note").ShouldBe([CommonErrors.MaxLength.Code]);
        reply.FieldCodes("SeasonType").ShouldBe([CommonErrors.Format.Code]);
        reply.FieldCodes("ProvinceCode").ShouldBe([CommonErrors.Format.Code]);
    }

    [Fact]
    public async Task Create_ReportsEveryBadReferenceUnderItsOwnKey()
    {
        var world = await Host.WorldAsync(Api);
        var other = await Host.WorldAsync(Api, "2");
        var inactiveGroup = await Host.ProductionGroupAsync("NSX-OFF", world.SpeciesId, world.ProductId, "Nhóm ngừng", isActive: false);
        var foreignVariety = await Host.VarietyAsync(other.SpeciesId, "GCT-X");
        var offVariety = await Host.VarietyAsync(world.SpeciesId, "GCT-OFF", isActive: false);
        var foreignProduct = other.ProductId;
        var offProduct = await Host.ProductAsync(world.SpeciesId, "SP-OFF", isActive: false);
        var draft = await Api.CreateAsync(Body("Quy trình nháp", world.SpeciesId, levels: 1, tasks: [Work()]));
        var inactiveProcess = await Api.CreateAsync(Body("Quy trình dừng", world.SpeciesId, levels: 1, tasks: [Work()]));
        (await Api.PublishAsync(inactiveProcess)).Status.ShouldBe(HttpStatusCode.OK);
        var version = (await Api.ProcessAsync(inactiveProcess)).GetProperty("version").GetString();
        (await Api.PostAsync($"production-processes/{inactiveProcess}/deactivate", new { version })).Status.ShouldBe(HttpStatusCode.OK);
        var varietyProcess = await Api.CreateAsync(Body("Quy trình theo giống", world.SpeciesId, levels: 1, tasks: [Work()], varietyId: await Host.VarietyAsync(world.SpeciesId, "GCT-QT")));
        (await Api.PublishAsync(varietyProcess)).Status.ShouldBe(HttpStatusCode.OK);
        var provinceProcess = await Api.CreateAsync(Body("Quy trình theo tỉnh", world.SpeciesId, levels: 1, tasks: [Work()], provinces: ["01"]));
        (await Api.PublishAsync(provinceProcess)).Status.ShouldBe(HttpStatusCode.OK);
        var foreignRegulation = (await Api.PostAsync("disease-regulations", RegulationBody("Quy định loài khác", other.SpeciesId))).CreatedId;
        var offRegulation = (await Api.PostAsync("disease-regulations", RegulationBody("Quy định ngừng", world.SpeciesId, isActive: false))).CreatedId;

        var noGroup = await Api.PostAsync("seasons", SeasonBody(Guid.NewGuid(), world.ProcessId, "A"));
        var offGroup = await Api.PostAsync("seasons", SeasonBody(inactiveGroup, world.ProcessId, "B"));
        var varieties = new[]
        {
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "C1", varietyId: Guid.NewGuid())),
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "C2", varietyId: foreignVariety)),
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "C3", varietyId: offVariety)),
        };
        var products = new[]
        {
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "D1", mainProductId: Guid.NewGuid())),
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "D2", mainProductId: foreignProduct)),
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "D3", mainProductId: offProduct)),
        };
        var badProvince = await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "E", province: "999"));
        var processes = new[]
        {
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, Guid.NewGuid(), "F1")),
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, draft, "F2")),
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, inactiveProcess, "F3")),
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, other.ProcessId, "F4")),
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, varietyProcess, "F5")),
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, provinceProcess, "F6", province: "80")),
        };
        var regulations = new[]
        {
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "G1", regulationId: Guid.NewGuid())),
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "G2", regulationId: foreignRegulation)),
            await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "G3", regulationId: offRegulation)),
        };

        noGroup.FieldCodes("ProductionGroupId").ShouldBe(["NONGNGHIEP.SEASON.PRODUCTION_GROUP_NOT_FOUND"], noGroup.Describe());
        offGroup.FieldCodes("ProductionGroupId").ShouldBe(["NONGNGHIEP.SEASON.PRODUCTION_GROUP_INACTIVE"]);
        varieties.Select(r => r.FieldCodes("CropVarietyId").Single()).ShouldBe(
            ["NONGNGHIEP.SEASON.CROP_VARIETY_NOT_FOUND", "NONGNGHIEP.SEASON.CROP_VARIETY_NOT_OF_SPECIES", "NONGNGHIEP.SEASON.CROP_VARIETY_INACTIVE"]);
        products.Select(r => r.FieldCodes("MainProductId").Single()).ShouldBe(
            ["NONGNGHIEP.SEASON.MAIN_PRODUCT_NOT_FOUND", "NONGNGHIEP.SEASON.MAIN_PRODUCT_NOT_OF_SPECIES", "NONGNGHIEP.SEASON.MAIN_PRODUCT_INACTIVE"]);
        badProvince.FieldCodes("ProvinceCode").ShouldBe(["NONGNGHIEP.SEASON.PROVINCE_NOT_FOUND"]);
        processes.Select(r => r.FieldCodes("ProcessId").Single()).ShouldBe(
        [
            "NONGNGHIEP.SEASON.PROCESS_NOT_FOUND",
            "NONGNGHIEP.SEASON.PROCESS_NOT_PUBLISHED",
            "NONGNGHIEP.SEASON.PROCESS_INACTIVE",
            "NONGNGHIEP.SEASON.PROCESS_NOT_OF_SPECIES",
            "NONGNGHIEP.SEASON.PROCESS_VARIETY_MISMATCH",
            "NONGNGHIEP.SEASON.PROCESS_PROVINCE_MISMATCH",
        ]);
        regulations.Select(r => r.FieldCodes("DiseaseRegulationId").Single()).ShouldBe(
            ["NONGNGHIEP.SEASON.REGULATION_NOT_FOUND", "NONGNGHIEP.SEASON.REGULATION_NOT_OF_SPECIES", "NONGNGHIEP.SEASON.REGULATION_INACTIVE"]);
        (await Api.ItemsAsync("seasons")).ShouldBeEmpty("không lưu mùa vụ nào");
    }

    [Fact]
    public async Task Create_AProcessWithAVarietyOrRegion_AcceptsASeasonThatMatchesIt_P2_Q08()
    {
        var world = await Host.WorldAsync(Api);
        var variety = await Host.VarietyAsync(world.SpeciesId, "GCT-QT");
        var process = await Api.CreateAsync(Body("Quy trình giống tỉnh", world.SpeciesId, levels: 1, tasks: [Work()], varietyId: variety, provinces: ["80", "01"]));
        (await Api.PublishAsync(process)).Status.ShouldBe(HttpStatusCode.OK);

        var matching = await Api.PostAsync("seasons", SeasonBody(world.GroupId, process, "Khớp", varietyId: variety, province: "01"));
        var noRegion = await Api.PostAsync("seasons", SeasonBody(world.GroupId, process, "Không khu vực", varietyId: variety));

        matching.Status.ShouldBe(HttpStatusCode.Created, matching.Describe());
        noRegion.Status.ShouldBe(HttpStatusCode.Created, "mùa vụ không khai khu vực thì không có gì để so");
    }

    [Fact]
    public async Task Create_ARegulationOfTheSameSpecies_IsKept_ForLookupOnly_MV_AC_01_1()
    {
        var world = await Host.WorldAsync(Api);
        var regulation = (await Api.PostAsync("disease-regulations", RegulationBody("Xử lý sâu", world.SpeciesId))).CreatedId;

        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, regulationId: regulation));

        var data = await Api.SeasonAsync(id);
        data.GetProperty("diseaseRegulationId").GetGuid().ShouldBe(regulation);
        data.GetProperty("diseaseRegulationName").GetString().ShouldBe("Xử lý sâu");
        data.GetProperty("diseaseRegulationIsActive").GetBoolean().ShouldBeTrue();
    }

    [Fact]
    public async Task Create_ANameTakenInTheSameGroup_IsRefused_EvenWithOtherCaseOrAccents_ButAnotherGroupMayReuseIt_MV_AC_01_10()
    {
        var world = await Host.WorldAsync(Api);
        var group2 = await Host.ProductionGroupAsync("NSX-2", world.SpeciesId, world.ProductId, "Nhóm hai");
        await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Tía tô vụ xuân"));

        var same = await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "Tía tô vụ xuân"));
        var folded = await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "  TIA TO  VU XUAN "));
        var otherGroup = await Api.PostAsync("seasons", SeasonBody(group2, world.ProcessId, "Tía tô vụ xuân"));

        same.FieldCodes("Name").ShouldBe(["NONGNGHIEP.SEASON.NAME_TAKEN"], same.Describe());
        same.FieldParam("Name", "Name").ShouldBe("Tía tô vụ xuân");
        folded.FieldCodes("Name").ShouldBe(["NONGNGHIEP.SEASON.NAME_TAKEN"]);
        otherGroup.Status.ShouldBe(HttpStatusCode.Created, "tên chỉ duy nhất TRONG nhóm");
    }

    // ---- Vườn của mùa vụ ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Create_ReportsEveryBadPlotUnderItsOwnIndexedKey_MV_AC_02_6()
    {
        var world = await Host.WorldAsync(Api);
        var other = await Host.WorldAsync(Api, "2");
        var offPlot = await Host.PlotAsync(world.Household1, "Vườn ngừng", 1m, isActive: false);
        var offHousehold = await Host.HouseholdAsync(world.GroupId, "NH-OFF", "Hộ ngừng");
        var plotOfOffHousehold = await Host.PlotAsync(offHousehold, "Vườn của hộ ngừng");
        await Host.DeactivateHouseholdAsync(offHousehold);

        var reply = await Api.PostAsync(
            "seasons", SeasonBody(world.GroupId, world.ProcessId, plotIds: [world.Plot1, Guid.NewGuid(), other.Plot1, offPlot, plotOfOffHousehold]));

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.FieldCodes("PlotIds[0]").ShouldBeEmpty();
        reply.FieldCodes("PlotIds[1]").ShouldBe(["NONGNGHIEP.SEASON.PLOT_NOT_FOUND"]);
        reply.FieldCodes("PlotIds[2]").ShouldBe(["NONGNGHIEP.SEASON.PLOT_NOT_IN_GROUP"], "vườn của nhóm khác");
        reply.FieldCodes("PlotIds[3]").ShouldBe(["NONGNGHIEP.SEASON.PLOT_INACTIVE"]);
        reply.FieldCodes("PlotIds[4]").ShouldBe(["NONGNGHIEP.SEASON.PLOT_INACTIVE"], "nông hộ ngừng hoạt động");
        (await Api.ItemsAsync("seasons")).ShouldBeEmpty();
    }

    [Fact]
    public async Task Create_RefusesADuplicatedPlot_AndTooManyPlots()
    {
        var world = await Host.WorldAsync(Api);

        var duplicate = await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, plotIds: [world.Plot1, world.Plot1]));
        var tooMany = await Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, plotIds: [.. Enumerable.Range(0, 2001).Select(_ => Guid.NewGuid())]));

        duplicate.FieldCodes("PlotIds").ShouldBe([CommonErrors.DuplicateItems.Code]);
        tooMany.FieldCodes("PlotIds").ShouldBe([CommonErrors.MaxItems.Code]);
    }

    [Fact]
    public async Task APlotCannotBelongToTwoOverlappingOpenSeasons_AndTheErrorNamesTheHolder_MV_AC_02_3_BR_07()
    {
        var world = await Host.WorldAsync(Api);
        var holder = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Vụ giữ vườn", plotIds: [world.Plot1]));

        var overlapping = await Api.PostAsync(
            "seasons", SeasonBody(world.GroupId, world.ProcessId, "Vụ chồng", start: "2099-06-01", end: "2099-09-30", harvestFrom: "2099-08-01", harvestTo: "2099-09-01", lastLaunch: "2099-06-10", plotIds: [world.Plot2, world.Plot1]));

        overlapping.Status.ShouldBe(HttpStatusCode.BadRequest, overlapping.Describe());
        overlapping.FieldCodes("PlotIds[0]").ShouldBeEmpty("vườn B tự do");
        overlapping.FieldCodes("PlotIds[1]").ShouldBe(["NONGNGHIEP.SEASON.PLOT_HELD"]);
        overlapping.FieldParam("PlotIds[1]", "PlotName").ShouldBe("Vườn A");
        overlapping.FieldParam("PlotIds[1]", "SeasonName").ShouldBe("Vụ giữ vườn");
        overlapping.FieldParam("PlotIds[1]", "EndDate").ShouldBe(End);
        (await Host.CountRowsAsync("season")).ShouldBe(1, "không lưu mùa vụ chồng");
        holder.ShouldNotBe(Guid.Empty);
    }

    [Fact]
    public async Task TheBoundaryDayCountsAsOverlap_ButTheNextDayDoesNot_MV_BR_07()
    {
        var world = await Host.WorldAsync(Api);
        await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Vụ một", plotIds: [world.Plot1]));

        var touching = await Api.PostAsync(
            "seasons", SeasonBody(world.GroupId, world.ProcessId, "Chạm biên", start: End, end: "2099-09-30", harvestFrom: "2099-08-01", harvestTo: "2099-09-01", lastLaunch: "2099-07-02", plotIds: [world.Plot1]));
        var after = await Api.PostAsync(
            "seasons", SeasonBody(world.GroupId, world.ProcessId, "Sau biên", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-01", harvestTo: "2099-09-01", lastLaunch: "2099-07-02", plotIds: [world.Plot1]));

        touching.FieldCodes("PlotIds[0]").ShouldBe(["NONGNGHIEP.SEASON.PLOT_HELD"], "ngày biên 30/6 trùng");
        after.Status.ShouldBe(HttpStatusCode.Created, after.Describe());
    }

    [Fact]
    public async Task ACompletedOrCancelledSeason_ReleasesItsPlots_MV_BR_07()
    {
        var world = await Host.WorldAsync(Api);
        var first = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Vụ bị huỷ", plotIds: [world.Plot1]));
        var again = SeasonBody(world.GroupId, world.ProcessId, "Vụ thay thế", plotIds: [world.Plot1]);

        (await Api.PostAsync("seasons", again)).Status.ShouldBe(HttpStatusCode.BadRequest);
        (await Api.CancelSeasonAsync(first)).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.PostAsync("seasons", again)).Status.ShouldBe(HttpStatusCode.Created, "mùa vụ đã huỷ không còn giữ vườn");
    }

    // ---- Sửa ---------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Update_WhileCreated_ChangesEveryField_AndThePlotSet_MV_AC_05_1()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, plotIds: [world.Plot1]));
        var version = await Api.SeasonVersionAsync(id);

        var reply = await Api.PutAsync(
            $"seasons/{id}",
            SeasonBody(world.GroupId, world.ProcessId, "Tên mới", end: "2099-08-31", harvestFrom: "2099-07-01", harvestTo: "2099-08-15", seasonType: "Trái vụ", note: "đã sửa", plotIds: [world.Plot2], version: version));

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var data = await Api.SeasonAsync(id);
        data.GetProperty("name").GetString().ShouldBe("Tên mới");
        data.GetProperty("expectedEndDate").GetString().ShouldBe("2099-08-31");
        data.GetProperty("seasonType").GetString().ShouldBe("OFF_SEASON");
        data.GetProperty("note").GetString().ShouldBe("đã sửa");
        data.GetProperty("plots").Ids("plotId").ShouldBe([world.Plot2]);
        data.GetProperty("plotCount").GetInt32().ShouldBe(1);
        (await Host.AuditCountAsync("nong-nghiep.season.update")).ShouldBe(1);
    }

    [Fact]
    public async Task Update_WithoutPlotIds_KeepsThePlots_AndAnEmptyListClearsThem()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, plotIds: [world.Plot1, world.Plot2]));

        (await Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, "Đổi tên", version: await Api.SeasonVersionAsync(id)))).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.SeasonAsync(id)).GetProperty("plotCount").GetInt32().ShouldBe(2, "vắng plotIds = giữ nguyên");

        (await Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, "Đổi tên", plotIds: [], version: await Api.SeasonVersionAsync(id)))).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.SeasonAsync(id)).GetProperty("plotCount").GetInt32().ShouldBe(0, "[] = bỏ hết vườn");
    }

    [Fact]
    public async Task Update_KeepingItsOwnNameIsFine_ButTakingAnotherSeasonsNameIsNot()
    {
        var world = await Host.WorldAsync(Api);
        var first = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Vụ một"));
        await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Vụ hai"));

        var self = await Api.PutAsync($"seasons/{first}", SeasonBody(world.GroupId, world.ProcessId, "Vụ một", version: await Api.SeasonVersionAsync(first)));
        var clash = await Api.PutAsync($"seasons/{first}", SeasonBody(world.GroupId, world.ProcessId, "vụ hai", version: await Api.SeasonVersionAsync(first)));

        self.Status.ShouldBe(HttpStatusCode.OK, self.Describe());
        clash.FieldCodes("Name").ShouldBe(["NONGNGHIEP.SEASON.NAME_TAKEN"]);
    }

    [Fact]
    public async Task Update_ReSelectsThePinnedVersion_WhileTheProcessIsActive_ButKeepsItWhenTheProcessWasStopped_MV_AC_03_4()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId));
        (await Api.SeasonAsync(id)).GetProperty("processVersionNo").GetInt32().ShouldBe(1);

        // Sửa quy trình rồi xuất bản bản 2.
        var process = await Api.ProcessAsync(world.ProcessId);
        var edit = await Api.PutAsync(
            $"production-processes/{world.ProcessId}",
            Body("Quy trình 1", world.SpeciesId, levels: 1, tasks: [Work("Việc mới", 1, 2)], yield: 20m, yieldUnit: "tấn", version: process.GetProperty("version").GetString()));
        edit.Status.ShouldBe(HttpStatusCode.OK, edit.Describe());
        (await Api.PublishAsync(world.ProcessId)).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.SeasonAsync(id)).GetProperty("processVersionNo").GetInt32().ShouldBe(1, "mùa vụ giữ bản đã ghim khi quy trình có bản mới");
        (await Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, version: await Api.SeasonVersionAsync(id)))).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.SeasonAsync(id)).GetProperty("processVersionNo").GetInt32().ShouldBe(2, "lưu lại khi mùa vụ còn Khởi tạo thì ghim bản mới nhất");

        var stopVersion = (await Api.ProcessAsync(world.ProcessId)).GetProperty("version").GetString();
        (await Api.PostAsync($"production-processes/{world.ProcessId}/deactivate", new { version = stopVersion })).Status.ShouldBe(HttpStatusCode.OK);
        var afterStop = await Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, "Đổi tên sau khi dừng", version: await Api.SeasonVersionAsync(id)));
        afterStop.Status.ShouldBe(HttpStatusCode.OK, "quy trình dừng nhưng không đổi quy trình thì vẫn sửa được ô khác");
        (await Api.SeasonAsync(id)).GetProperty("processVersionNo").GetInt32().ShouldBe(2, "giữ bản đã ghim");

        var other = await Api.CreateAsync(Body("Quy trình khác", world.SpeciesId, levels: 1, tasks: [Work()]));
        (await Api.PublishAsync(other)).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, other, "Đổi tên sau khi dừng", version: await Api.SeasonVersionAsync(id)))).Status.ShouldBe(HttpStatusCode.OK);
        var back = await Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, "Đổi tên sau khi dừng", version: await Api.SeasonVersionAsync(id)));
        back.FieldCodes("ProcessId").ShouldBe(["NONGNGHIEP.SEASON.PROCESS_INACTIVE"], "chọn lại quy trình đã dừng là chọn mới");
    }

    [Fact]
    public async Task Update_WhileInSeason_ChangesOnlyEndHarvestAndNote_AndReportsAnyLockedFieldThatDiffers_MV_AC_05_2()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.RunningSeasonAsync(world);

        var ok = await Api.PutAsync(
            $"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, end: "2099-07-31", harvestFrom: "2099-06-01", harvestTo: "2099-07-15", note: "đã dời", version: await Api.SeasonVersionAsync(id)));
        var locked = await Api.PutAsync(
            $"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, "Tên khác", start: "2099-03-02", end: "2099-07-31", harvestFrom: "2099-06-01", harvestTo: "2099-07-15", plotIds: [world.Plot1], version: await Api.SeasonVersionAsync(id)));

        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = await Api.SeasonAsync(id);
        data.GetProperty("expectedEndDate").GetString().ShouldBe("2099-07-31");
        data.GetProperty("harvestTo").GetString().ShouldBe("2099-07-15");
        data.GetProperty("note").GetString().ShouldBe("đã dời");
        data.GetProperty("name").GetString().ShouldBe("Tía tô vụ xuân");
        locked.Status.ShouldBe(HttpStatusCode.BadRequest, locked.Describe());
        locked.FieldCodes("Name").ShouldBe(["NONGNGHIEP.SEASON.FIELD_LOCKED"]);
        locked.FieldCodes("StartDate").ShouldBe(["NONGNGHIEP.SEASON.FIELD_LOCKED"]);
        locked.FieldCodes("PlotIds").ShouldBe(["NONGNGHIEP.SEASON.FIELD_LOCKED"], "đổi tập vườn sau khởi chạy bị khoá");
        locked.FieldCodes("ExpectedEndDate").ShouldBeEmpty();
    }

    [Fact]
    public async Task Update_ExtendingARunningSeasonIntoAnotherSeasonsPlots_IsRefused_MV_BR_07()
    {
        var world = await Host.WorldAsync(Api);
        var running = await Api.RunningSeasonAsync(world);
        // Một mùa vụ khác của vườn A bắt đầu 1/8 — còn trống vì mùa vụ đang chạy kết thúc 30/6.
        var later = await Api.CreateSeasonAsync(
            SeasonBody(world.GroupId, world.ProcessId, "Vụ sau", start: "2099-08-01", end: "2099-10-31", harvestFrom: "2099-09-01", harvestTo: "2099-10-15", lastLaunch: "2099-08-10", plotIds: [world.Plot1]));

        var extend = await Api.PutAsync(
            $"seasons/{running}", SeasonBody(world.GroupId, world.ProcessId, end: "2099-08-15", version: await Api.SeasonVersionAsync(running)));

        extend.Status.ShouldBe(HttpStatusCode.BadRequest, extend.Describe());
        extend.FieldCodes("PlotIds[0]").ShouldBe(["NONGNGHIEP.SEASON.PLOT_HELD"]);
        extend.FieldParam("PlotIds[0]", "SeasonName").ShouldBe("Vụ sau");
        (await Api.SeasonAsync(running)).GetProperty("expectedEndDate").GetString().ShouldBe(End, "không đổi gì khi bị từ chối");
        later.ShouldNotBe(Guid.Empty);
    }

    [Fact]
    public async Task Update_OfAClosedSeason_IsRefusedWithItsStatus_MV_AC_05_3()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId));
        (await Api.CancelSeasonAsync(id)).Status.ShouldBe(HttpStatusCode.OK);

        var reply = await Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, "Sửa sau huỷ", version: await Api.SeasonVersionAsync(id)));

        reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
        reply.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.INVALID_STATUS");
        reply.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("Status").GetString().ShouldBe("CANCELLED");
    }

    [Fact]
    public async Task Update_WithAStaleOrMissingVersion_IsAConflict_AndChangesNothing_P2_TB_04()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId));
        var stale = await Api.SeasonVersionAsync(id);
        (await Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, "Lần một", version: stale))).Status.ShouldBe(HttpStatusCode.OK);

        var lost = await Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, "Lần hai", version: stale));
        var missing = await Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, "Lần ba"));

        lost.Status.ShouldBe(HttpStatusCode.Conflict, lost.Describe());
        lost.ErrorCode.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        missing.Status.ShouldBe(HttpStatusCode.Conflict);
        (await Api.SeasonAsync(id)).GetProperty("name").GetString().ShouldBe("Lần một");
    }

    [Fact]
    public async Task Update_OfAnUnknownSeason_Is404()
    {
        var world = await Host.WorldAsync(Api);

        var reply = await Api.PutAsync($"seasons/{Guid.NewGuid()}", SeasonBody(world.GroupId, world.ProcessId, version: "1"));

        reply.Status.ShouldBe(HttpStatusCode.NotFound);
        reply.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.NOT_FOUND");
    }

    // ---- Gán vườn riêng ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Assign_ReplacesThePlotSetOfACreatedSeason_AndIsRefusedOnceItRuns_MV_AC_02_5_02_9()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId));

        var assigned = await Api.PutAsync($"seasons/{id}/plots", new { plotIds = new[] { world.Plot1, world.Plot2 }, version = await Api.SeasonVersionAsync(id) });
        var narrowed = await Api.PutAsync($"seasons/{id}/plots", new { plotIds = new[] { world.Plot2 }, version = await Api.SeasonVersionAsync(id) });

        assigned.Status.ShouldBe(HttpStatusCode.OK, assigned.Describe());
        narrowed.Status.ShouldBe(HttpStatusCode.OK, narrowed.Describe());
        (await Api.SeasonAsync(id)).GetProperty("plots").Ids("plotId").ShouldBe([world.Plot2]);
        (await Host.AuditCountAsync("nong-nghiep.season.assign")).ShouldBe(2);

        (await Api.LaunchSeasonAsync(id)).Status.ShouldBe(HttpStatusCode.OK);
        var late = await Api.PutAsync($"seasons/{id}/plots", new { plotIds = new[] { world.Plot1 }, version = await Api.SeasonVersionAsync(id) });
        late.Status.ShouldBe(HttpStatusCode.UnprocessableEntity);
        late.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.INVALID_STATUS");
    }

    [Fact]
    public async Task Assign_ChecksEachPlot_AndRequiresTheListAndTheVersion()
    {
        var world = await Host.WorldAsync(Api);
        var other = await Host.WorldAsync(Api, "2");
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId));
        var version = await Api.SeasonVersionAsync(id);

        var foreign = await Api.PutAsync($"seasons/{id}/plots", new { plotIds = new[] { other.Plot1 }, version });
        var noList = await Api.PutAsync($"seasons/{id}/plots", new { version });
        var noVersion = await Api.PutAsync($"seasons/{id}/plots", new { plotIds = Array.Empty<Guid>() });

        foreign.FieldCodes("PlotIds[0]").ShouldBe(["NONGNGHIEP.SEASON.PLOT_NOT_IN_GROUP"], foreign.Describe());
        noList.FieldCodes("PlotIds").ShouldBe([CommonErrors.Required.Code]);
        noVersion.Status.ShouldBe(HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task APlotInASeason_CannotBeDeleted_UntilItIsTakenOutOfTheSeason_VAC_BR_06_CH_TB_06()
    {
        var world = await Host.WorldAsync(Api);
        var spare = await Host.PlotAsync(world.Household1, "Vườn thừa", 0.5m);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Vụ giữ vườn", plotIds: [world.Plot1]));

        var refused = await Api.DeleteAsync($"plots/{world.Plot1}");
        var spareDeleted = await Api.DeleteAsync($"plots/{spare}");
        (await Api.PutAsync($"seasons/{id}/plots", new { plotIds = Array.Empty<Guid>(), version = await Api.SeasonVersionAsync(id) })).Status.ShouldBe(HttpStatusCode.OK);
        var afterRelease = await Api.DeleteAsync($"plots/{world.Plot1}");

        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.PLOT.IN_USE");
        var parameters = refused.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("Name").GetString().ShouldBe("Vườn A");
        parameters.GetProperty("SeasonCount").GetString().ShouldBe("1");
        parameters.GetProperty("SeasonNames").GetString().ShouldBe("Vụ giữ vườn");
        spareDeleted.Status.ShouldBe(HttpStatusCode.OK, "vườn không thuộc mùa vụ nào xoá được");
        afterRelease.Status.ShouldBe(HttpStatusCode.OK, "gỡ khỏi mùa vụ rồi thì xoá được");
    }

    // ---- Hộp chọn vườn -------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task PlotOptions_ListThePlotsOfTheGroupWithSelectabilityAndTheHolder_C7()
    {
        var world = await Host.WorldAsync(Api);
        var offPlot = await Host.PlotAsync(world.Household1, "Vườn ngừng", 0.5m, isActive: false);
        var offHousehold = await Host.HouseholdAsync(world.GroupId, "NH-OFF", "Hộ ngừng");
        var plotOfOff = await Host.PlotAsync(offHousehold, "Vườn hộ ngừng");
        await Host.DeactivateHouseholdAsync(offHousehold);
        var holder = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Vụ giữ vườn", plotIds: [world.Plot1]));
        var other = await Host.WorldAsync(Api, "2");

        var all = await Api.GetAsync($"seasons/plot-options?productionGroupId={world.GroupId}&startDate=2099-06-15&endDate=2099-09-30&pageSize=50");
        var selectable = await Api.GetAsync($"seasons/plot-options?productionGroupId={world.GroupId}&startDate=2099-06-15&endDate=2099-09-30&selectable=true");
        var blocked = await Api.GetAsync($"seasons/plot-options?productionGroupId={world.GroupId}&startDate=2099-06-15&endDate=2099-09-30&selectable=false");
        var excluded = await Api.GetAsync($"seasons/plot-options?productionGroupId={world.GroupId}&startDate=2099-06-15&endDate=2099-09-30&seasonId={holder}&selectable=true");
        var noDates = await Api.GetAsync($"seasons/plot-options?productionGroupId={world.GroupId}&selectable=true");
        var search = await Api.GetAsync($"seasons/plot-options?productionGroupId={world.GroupId}&searchText=nong%20ho%20b");

        all.Status.ShouldBe(HttpStatusCode.OK, all.Describe());
        var items = all.Data.GetProperty("items").EnumerateArray().ToDictionary(i => i.GetProperty("plotId").GetGuid());
        items.Keys.ShouldBe([world.Plot1, world.Plot2, offPlot, plotOfOff], ignoreOrder: true, "vườn của nhóm khác không có mặt");
        items.ContainsKey(other.Plot1).ShouldBeFalse();
        items[world.Plot1].GetProperty("selectable").GetBoolean().ShouldBeFalse();
        items[world.Plot1].GetProperty("unselectableReason").GetString().ShouldBe("PLOT_HELD");
        items[world.Plot1].GetProperty("heldBySeasonId").GetGuid().ShouldBe(holder);
        items[world.Plot1].GetProperty("heldBySeasonName").GetString().ShouldBe("Vụ giữ vườn");
        items[world.Plot1].GetProperty("heldByEndDate").GetString().ShouldBe(End);
        items[world.Plot1].GetProperty("householdName").GetString().ShouldBe("Nông hộ A");
        items[world.Plot2].GetProperty("selectable").GetBoolean().ShouldBeTrue();
        items[world.Plot2].IsNull("unselectableReason").ShouldBeTrue();
        items[world.Plot2].IsNull("heldBySeasonId").ShouldBeTrue();
        items[offPlot].GetProperty("unselectableReason").GetString().ShouldBe("PLOT_INACTIVE");
        items[plotOfOff].GetProperty("unselectableReason").GetString().ShouldBe("HOUSEHOLD_INACTIVE");
        items[world.Plot1].GetProperty("address").GetProperty("provinceCode").GetString().ShouldBe(OrganizationKit.Province);
        selectable.Data.GetProperty("items").Ids("plotId").ShouldBe([world.Plot2]);
        blocked.Data.GetProperty("totalCount").GetInt32().ShouldBe(3);
        excluded.Data.GetProperty("items").Ids("plotId").ShouldBe([world.Plot1, world.Plot2], "mùa vụ đang sửa không tự giữ vườn của nó");
        noDates.Data.GetProperty("items").Ids("plotId").ShouldBe([world.Plot1, world.Plot2], "thiếu khoảng ngày thì không vườn nào bị giữ");
        search.Data.GetProperty("items").Ids("plotId").ShouldBe([world.Plot2], "tìm theo tên nông hộ, không phân biệt hoa thường và dấu");
    }

    [Fact]
    public async Task PlotOptions_RequireTheGroup_AndThePageParametersAreChecked()
    {
        var world = await Host.WorldAsync(Api);

        var none = await Api.GetAsync("seasons/plot-options");
        var unknown = await Api.GetAsync($"seasons/plot-options?productionGroupId={Guid.NewGuid()}");
        var badPage = await Api.GetAsync($"seasons/plot-options?productionGroupId={world.GroupId}&page=0&pageSize=500");

        none.Status.ShouldBe(HttpStatusCode.BadRequest, none.Describe());
        none.FieldCodes("ProductionGroupId").ShouldContain(CommonErrors.Required.Code);
        unknown.Status.ShouldBe(HttpStatusCode.NotFound);
        unknown.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_GROUP.NOT_FOUND");
        badPage.FieldCodes("Page").ShouldNotBeEmpty();
        badPage.FieldCodes("PageSize").ShouldNotBeEmpty();
    }

    // ---- Danh sách, dải tổng --------------------------------------------------------------------------------------------------------------

    private async Task<(SeasonWorld World, Guid Spring, Guid Summer, Guid Autumn)> ThreeSeasonsAsync()
    {
        var world = await Host.WorldAsync(Api);
        var spring = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Tía tô vụ xuân", plotIds: [world.Plot1]));
        var summer = await Api.CreateSeasonAsync(
            SeasonBody(world.GroupId, world.ProcessId, "Vụ hè thu", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-15", harvestTo: "2099-09-15", lastLaunch: "2099-07-05", plotIds: [world.Plot1, world.Plot2]));
        var autumn = await Api.CreateSeasonAsync(
            SeasonBody(world.GroupId, world.ProcessId, "Vụ thu đông", start: "2099-10-01", end: "2099-12-31", harvestFrom: "2099-11-15", harvestTo: "2099-12-15", lastLaunch: "2099-10-05"));
        (await Api.CancelSeasonAsync(autumn)).Status.ShouldBe(HttpStatusCode.OK);
        return (world, spring, summer, autumn);
    }

    [Fact]
    public async Task List_FiltersByTextStatusGroupAndOverlappingPeriod_AndSortsWithAStableTieBreak_MV_AC_06_3_06_10()
    {
        var (world, spring, summer, autumn) = await ThreeSeasonsAsync();
        var group2 = await Host.ProductionGroupAsync("NSX-2", world.SpeciesId, world.ProductId, "Nhóm hai");
        var elsewhere = await Api.CreateSeasonAsync(SeasonBody(group2, world.ProcessId, "Tía tô nhóm hai"));

        async Task<List<Guid>> Ids(string query) => (await Api.GetAsync($"seasons?{query}")).Data.GetProperty("items").Ids("id").ToList();

        (await Ids("searchText=tia%20to&sortBy=name")).ShouldBe([elsewhere, spring], ignoreOrder: true, "tìm không phân biệt hoa thường và dấu");
        (await Ids("status=CREATED&sortBy=startDate")).ShouldBe([spring, elsewhere, summer], "khởi tạo, theo ngày bắt đầu; hai vụ cùng ngày xếp theo id");
        (await Ids("status=CANCELLED")).ShouldBe([autumn]);
        (await Ids("status=CREATED&status=CANCELLED&sortBy=startDate&sortDescending=true")).ShouldBe([autumn, summer, spring, elsewhere], "HOẶC giữa các trạng thái; giảm dần, hòa thì theo id tăng");
        (await Ids($"productionGroupId={world.GroupId}&sortBy=startDate")).ShouldBe([spring, summer, autumn]);
        (await Ids($"productionGroupId={group2}")).ShouldBe([elsewhere]);
        // 01/06–31/08 giao [1/3–30/6] của vụ xuân, [1/7–30/9] của vụ hè thu, và vụ nhóm hai (cùng khoảng vụ xuân); không giao vụ thu đông.
        (await Ids($"productionGroupId={world.GroupId}&from=2099-06-01&to=2099-08-31&sortBy=startDate")).ShouldBe([spring, summer]);
        (await Ids($"productionGroupId={world.GroupId}&from=2099-10-15&sortBy=startDate")).ShouldBe([autumn]);
        (await Ids($"productionGroupId={world.GroupId}&to=2099-02-01")).ShouldBeEmpty();
        (await Ids($"productionGroupId={world.GroupId}&sortBy=householdCount&sortDescending=true")).First().ShouldBe(summer);
        (await Ids($"productionGroupId={world.GroupId}&sortBy=areaHa")).Last().ShouldBe(summer);
    }

    [Fact]
    public async Task List_PagesWithATotalCount_AndRejectsABadSortOrStatusOrDateRange()
    {
        var (world, _, _, _) = await ThreeSeasonsAsync();

        var page = await Api.GetAsync($"seasons?productionGroupId={world.GroupId}&page=2&pageSize=2&sortBy=startDate");
        var badSort = await Api.GetAsync("seasons?sortBy=password");
        var badStatus = await Api.GetAsync("seasons?status=DONE");
        var badRange = await Api.GetAsync("seasons?from=2099-06-01&to=2099-05-01");

        page.Data.GetProperty("totalCount").GetInt32().ShouldBe(3);
        page.Data.GetProperty("items").GetArrayLength().ShouldBe(1);
        page.Data.GetProperty("page").GetInt32().ShouldBe(2);
        badSort.FieldCodes("SortBy").ShouldNotBeEmpty();
        badStatus.FieldCodes("Status").ShouldBe([CommonErrors.Format.Code]);
        badRange.FieldCodes("To").ShouldBe([CommonErrors.DateRangeInvalid.Code]);
    }

    [Fact]
    public async Task List_ItemsCarryTheComputedNumbers_ButNotTheDetailOnlyFields_MV_AC_06_2()
    {
        var (world, _, summer, _) = await ThreeSeasonsAsync();

        var item = (await Api.GetAsync($"seasons?productionGroupId={world.GroupId}&searchText=hè")).Data.GetProperty("items").EnumerateArray().Single();

        item.GetProperty("id").GetGuid().ShouldBe(summer);
        (item.GetProperty("householdCount").GetInt32(), item.GetProperty("plotCount").GetInt32(), item.GetProperty("areaHa").GetDecimal()).ShouldBe((2, 2, 2.5m));
        item.GetProperty("expectedYield").GetDecimal().ShouldBe(37.5m);
        item.GetProperty("processName").GetString().ShouldBe("Quy trình 1");
        item.GetProperty("cropSpeciesName").GetString().ShouldBe("Loài 1");
        item.IsNull("plots").ShouldBeTrue();
        item.IsNull("statusHistory").ShouldBeTrue();
        item.IsNull("taskCount").ShouldBeTrue();
    }

    [Fact]
    public async Task Summary_CountsSeasonsHouseholdsAreaAndYieldOverTheFilteredRows_MV_AC_06_1_06_4()
    {
        var (world, _, _, _) = await ThreeSeasonsAsync();

        var all = (await Api.GetAsync($"seasons/summary?productionGroupId={world.GroupId}")).Data;
        var open = (await Api.GetAsync($"seasons/summary?productionGroupId={world.GroupId}&status=CREATED")).Data;
        var empty = (await Api.GetAsync($"seasons/summary?productionGroupId={world.GroupId}&searchText=khong-co")).Data;

        all.GetProperty("seasonCount").GetInt32().ShouldBe(3);
        all.GetProperty("householdCount").GetInt32().ShouldBe(3, "một hộ ở vụ xuân + hai hộ ở vụ hè thu: cộng các dòng");
        all.GetProperty("areaHa").GetDecimal().ShouldBe(3.5m);
        all.GetProperty("expectedYield").GetDecimal().ShouldBe(52.5m, "15 × 3,5");
        all.GetProperty("yieldUnit").GetString().ShouldBe("tan");
        all.GetProperty("hasMultipleYieldUnits").GetBoolean().ShouldBeFalse();
        open.GetProperty("seasonCount").GetInt32().ShouldBe(2);
        empty.GetProperty("seasonCount").GetInt32().ShouldBe(0);
        (empty.GetProperty("householdCount").GetInt32(), empty.GetProperty("areaHa").GetDecimal()).ShouldBe((0, 0m));
        empty.IsNull("expectedYield").ShouldBeTrue();
        empty.GetProperty("hasMultipleYieldUnits").GetBoolean().ShouldBeFalse();
    }

    [Fact]
    public async Task Summary_WithTwoYieldUnits_ShowsNoTotalAndTheMultipleUnitsFlag_MV_AC_06_11()
    {
        var world = await Host.WorldAsync(Api);
        var otherUnitProcess = await Api.CreateAsync(Body("Quy trình kg", world.SpeciesId, levels: 1, tasks: [Work()], yield: 800m, yieldUnit: "kg"));
        (await Api.PublishAsync(otherUnitProcess)).Status.ShouldBe(HttpStatusCode.OK);
        await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "Vụ tấn", plotIds: [world.Plot1]));
        await Api.CreateSeasonAsync(
            SeasonBody(world.GroupId, otherUnitProcess, "Vụ kg", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-15", harvestTo: "2099-09-15", lastLaunch: "2099-07-05", plotIds: [world.Plot2]));

        var summary = (await Api.GetAsync("seasons/summary")).Data;

        summary.GetProperty("seasonCount").GetInt32().ShouldBe(2);
        summary.IsNull("expectedYield").ShouldBeTrue("không cộng khác đơn vị tính");
        summary.IsNull("yieldUnit").ShouldBeTrue();
        summary.GetProperty("hasMultipleYieldUnits").GetBoolean().ShouldBeTrue();
        summary.GetProperty("areaHa").GetDecimal().ShouldBe(2.5m);
    }

    [Fact]
    public async Task Get_OfAnUnknownSeason_Is404_AndAMalformedIdIsARouteError()
    {
        var unknown = await Api.GetAsync($"seasons/{Guid.NewGuid()}");
        var malformed = await Api.GetAsync("seasons/khong-phai-uuid");

        unknown.Status.ShouldBe(HttpStatusCode.NotFound);
        unknown.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.NOT_FOUND");
        malformed.Status.ShouldBe(HttpStatusCode.NotFound);
    }

    // ---- Quyền từng khoá -----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task EveryEndpoint_RequiresItsOwnPermissionKey_AndNothingElseUnlocksIt()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, plotIds: [world.Plot1]));
        var version = await Api.SeasonVersionAsync(id);
        var everyOther = new[] { "read", "create", "update", "launch", "transition", "assign" };

        async Task<NongNghiepApi> OnlyAsync(string key) => await Host.LoginWithPermissionsAsync($"chi.{key}", [Key(key)]);
        var readOnly = await OnlyAsync("read");
        var createOnly = await OnlyAsync("create");
        var updateOnly = await OnlyAsync("update");
        var launchOnly = await OnlyAsync("launch");
        var transitionOnly = await OnlyAsync("transition");
        var assignOnly = await OnlyAsync("assign");

        // Mỗi cặp (tài khoản chỉ có một khoá, lời gọi): chỉ lời gọi ĐÚNG khoá được qua cổng phân quyền (403 là bị chặn; mã khác là đã qua).
        async Task<HttpStatusCode> CallAsync(NongNghiepApi api, string call) => call switch
        {
            "list" => (await api.GetAsync("seasons")).Status,
            "summary" => (await api.GetAsync("seasons/summary")).Status,
            "detail" => (await api.GetAsync($"seasons/{id}")).Status,
            "create" => (await api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, $"Mới {Guid.NewGuid():N}"))).Status,
            "update" => (await api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, "Sửa", version: version))).Status,
            "plot-options" => (await api.GetAsync($"seasons/plot-options?productionGroupId={world.GroupId}")).Status,
            "assign" => (await api.PutAsync($"seasons/{id}/plots", new { plotIds = new[] { world.Plot1 }, version })).Status,
            "preview" => (await api.GetAsync($"seasons/{id}/launch-preview")).Status,
            "launch" => (await api.PostAsync($"seasons/{id}/launch", new { version = "0" })).Status,
            "complete" => (await api.PostAsync($"seasons/{id}/complete", new { version = "0" })).Status,
            "cancel" => (await api.PostAsync($"seasons/{id}/cancel", new { reason = "x", version = "0" })).Status,
            _ => throw new ArgumentOutOfRangeException(nameof(call), call, null),
        };

        var matrix = new (NongNghiepApi Api, string Key, string[] Allowed)[]
        {
            (readOnly, "read", ["list", "summary", "detail"]),
            (createOnly, "create", ["create"]),
            (updateOnly, "update", ["update"]),
            (launchOnly, "launch", ["preview", "launch"]),
            (transitionOnly, "transition", ["complete", "cancel"]),
            (assignOnly, "assign", ["plot-options", "assign"]),
        };
        var allCalls = new[] { "list", "summary", "detail", "create", "update", "plot-options", "assign", "preview", "launch", "complete", "cancel" };

        foreach (var (api, key, allowed) in matrix)
        {
            foreach (var call in allCalls)
            {
                var status = await CallAsync(api, call);
                if (allowed.Contains(call))
                    status.ShouldNotBe(HttpStatusCode.Forbidden, $"khoá {key} phải mở '{call}'");
                else
                    status.ShouldBe(HttpStatusCode.Forbidden, $"khoá {key} không được mở '{call}'");
            }
        }

        everyOther.Length.ShouldBe(matrix.Length, "mọi khoá của mùa vụ (trừ delete — không có xoá) đã được thử");
    }

    [Fact]
    public async Task Create_WithPlotsOrLaunch_NeedsTheExtraKeys_BeyondCreate_AndSavesNothingWithout_MV_US_02_03()
    {
        var world = await Host.WorldAsync(Api);
        var createOnly = await Host.LoginWithPermissionsAsync("chi.tao", Key("create"));
        var createAndAssign = await Host.LoginWithPermissionsAsync("tao.gan", Key("create"), Key("assign"));

        var withPlots = await createOnly.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "Có vườn", plotIds: [world.Plot1]));
        var withLaunch = await createAndAssign.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "Có khởi chạy", plotIds: [world.Plot1], launch: true));
        var plain = await createOnly.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "Trơn"));
        var assigning = await createAndAssign.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "Có vườn được", plotIds: [world.Plot1]));

        withPlots.Status.ShouldBe(HttpStatusCode.Forbidden, withPlots.Describe());
        withLaunch.Status.ShouldBe(HttpStatusCode.Forbidden, withLaunch.Describe());
        plain.Status.ShouldBe(HttpStatusCode.Created, plain.Describe());
        assigning.Status.ShouldBe(HttpStatusCode.Created, assigning.Describe());
        (await Host.CountRowsAsync("season")).ShouldBe(2, "hai lời gọi bị từ chối không lưu gì");
    }

    [Fact]
    public async Task Update_ChangingThePlotSet_NeedsAssign_ButAnUnchangedSetDoesNot()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, plotIds: [world.Plot1]));
        var updateOnly = await Host.LoginWithPermissionsAsync("chi.sua", Key("update"), Key("read"));

        var same = await updateOnly.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, "Đổi tên", plotIds: [world.Plot1], version: await Api.SeasonVersionAsync(id)));
        var changed = await updateOnly.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, "Đổi tên", plotIds: [world.Plot2], version: await Api.SeasonVersionAsync(id)));

        same.Status.ShouldBe(HttpStatusCode.OK, same.Describe());
        changed.Status.ShouldBe(HttpStatusCode.Forbidden, changed.Describe());
        (await Api.SeasonAsync(id)).GetProperty("plots").Ids("plotId").ShouldBe([world.Plot1]);
    }

    [Fact]
    public async Task Anonymous_IsUnauthorized()
        => (await Host.Anonymous().GetAsync("seasons")).Status.ShouldBe(HttpStatusCode.Unauthorized);

    // ---- Phạm vi nông hộ (ADR-0179, MV-BR-12) ------------------------------------------------------------------------------------------

    [Fact]
    public async Task ALinkedHousehold_SeesOnlySeasonsWithItsOwnPlots_WithItsOwnNumbers_MV_AC_06_7_06_9()
    {
        var world = await Host.WorldAsync(Api);
        var m1 = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "M1 hai vườn", plotIds: [world.Plot1, world.Plot2]));
        var m2 = await Api.CreateSeasonAsync(
            SeasonBody(world.GroupId, world.ProcessId, "M2 chỉ hộ B", start: "2099-07-01", end: "2099-09-30", harvestFrom: "2099-08-15", harvestTo: "2099-09-15", lastLaunch: "2099-07-05", plotIds: [world.Plot2]));
        var empty = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, "M3 chưa có vườn", start: "2099-10-01", end: "2099-12-31", harvestFrom: "2099-11-15", harvestTo: "2099-12-15", lastLaunch: "2099-10-05"));
        var otherGroupWorld = await Host.WorldAsync(Api, "2");
        var otherGroup = await Api.CreateSeasonAsync(SeasonBody(otherGroupWorld.GroupId, otherGroupWorld.ProcessId, "Nhóm khác", plotIds: [otherGroupWorld.Plot1]));
        var account = await Host.LoginWithPermissionsAndIdAsync("nong.ho.a", Key("read"));
        await Host.LinkHouseholdAsync(world.Household1, account.UserId);

        var list = (await account.Api.GetAsync("seasons?sortBy=startDate")).Data;
        var summary = (await account.Api.GetAsync("seasons/summary")).Data;
        var detail = await account.Api.GetAsync($"seasons/{m1}");

        list.GetProperty("items").Ids("id").ShouldBe([m1], "chỉ mùa vụ có vườn của hộ A; M2 (chỉ hộ B), M3 (chưa có vườn) và nhóm khác như không tồn tại");
        var row = list.GetProperty("items")[0];
        (row.GetProperty("householdCount").GetInt32(), row.GetProperty("plotCount").GetInt32(), row.GetProperty("areaHa").GetDecimal()).ShouldBe((1, 1, Plot1Area), "số liệu chỉ của hộ A");
        row.GetProperty("expectedYield").GetDecimal().ShouldBe(15m * Plot1Area);
        summary.GetProperty("seasonCount").GetInt32().ShouldBe(1);
        summary.GetProperty("areaHa").GetDecimal().ShouldBe(Plot1Area);
        detail.Data.GetProperty("plots").Ids("plotId").ShouldBe([world.Plot1], "không lộ vườn của hộ B");
        foreach (var hidden in new[] { m2, empty, otherGroup })
        {
            var reply = await account.Api.GetAsync($"seasons/{hidden}");
            reply.Status.ShouldBe(HttpStatusCode.NotFound, reply.Describe());
            reply.ErrorCode.ShouldBe("NONGNGHIEP.SEASON.NOT_FOUND");
        }

        (await Api.GetAsync("seasons")).Data.GetProperty("totalCount").GetInt32().ShouldBe(4, "quản trị không bị giới hạn thấy đủ");
    }

    [Fact]
    public async Task ALinkedHousehold_CannotWriteAnything_EvenWithEveryKey_AndCannotUsePlotOptionsOrPreview()
    {
        var world = await Host.WorldAsync(Api);
        var id = await Api.CreateSeasonAsync(SeasonBody(world.GroupId, world.ProcessId, plotIds: [world.Plot1]));
        var version = await Api.SeasonVersionAsync(id);
        var account = await Host.LoginWithPermissionsAndIdAsync("nong.ho.b", Key("read"), Key("create"), Key("update"), Key("launch"), Key("transition"), Key("assign"));
        await Host.LinkHouseholdAsync(world.Household1, account.UserId);

        var replies = new[]
        {
            await account.Api.PostAsync("seasons", SeasonBody(world.GroupId, world.ProcessId, "Hộ tạo")),
            await account.Api.PutAsync($"seasons/{id}", SeasonBody(world.GroupId, world.ProcessId, "Hộ sửa", version: version)),
            await account.Api.PutAsync($"seasons/{id}/plots", new { plotIds = new[] { world.Plot1 }, version }),
            await account.Api.PostAsync($"seasons/{id}/launch", new { version }),
            await account.Api.PostAsync($"seasons/{id}/complete", new { version }),
            await account.Api.PostAsync($"seasons/{id}/cancel", new { reason = "x", version }),
            await account.Api.GetAsync($"seasons/{id}/launch-preview"),
            await account.Api.GetAsync($"seasons/plot-options?productionGroupId={world.GroupId}"),
        };

        foreach (var reply in replies)
        {
            reply.Status.ShouldBe(HttpStatusCode.Forbidden, reply.Describe());
            reply.ErrorCode.ShouldBe("NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY");
        }

        var data = await Api.SeasonAsync(id);
        data.GetProperty("status").GetString().ShouldBe("CREATED");
        data.GetProperty("name").GetString().ShouldBe("Tía tô vụ xuân");
        (await Host.CountRowsAsync("season")).ShouldBe(1);
    }
}
