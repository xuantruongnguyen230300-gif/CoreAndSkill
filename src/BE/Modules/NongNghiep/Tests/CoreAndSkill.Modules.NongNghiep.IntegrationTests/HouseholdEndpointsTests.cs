using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Nông hộ qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/households.md; nghiệp vụ spec/nong-nghiep/nong-ho/business-rules.md (NH-AC-*) và loai-tai-khoan-doi-tuong
// (LTK-AC-*). Phần phạm vi dữ liệu theo tài khoản liên kết: HouseholdScopeDatabaseTests. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class HouseholdEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private async Task<(Guid Species, Guid Product, Guid Group)> SetupAsync(string groupCode = "NSX-PL06")
    {
        var (species, product) = await Host.CropAsync();
        return (species, product, await Host.ProductionGroupAsync(groupCode, species, product, "Nhóm SX Rau tía tô"));
    }

    [Fact]
    public async Task Create_Returns201_AndTheRecordReadsBackWithEveryField_NH_AC_02_1()
    {
        var (_, _, group) = await SetupAsync();

        var created = await Api.PostAsync("households", OrganizationKit.HouseholdBody(
            " NH-0001 ", "  Trần  Văn A ", group, "0849510130", " a@b.vn ", "Nam", "1985-03-12", "079185001234", "Cục CSQLHC", "2021-05-20"));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/households/{created.CreatedId}");
        var data = (await Api.GetAsync($"households/{created.CreatedId}")).Data;
        data.GetProperty("code").GetString().ShouldBe("NH-0001");
        data.GetProperty("name").GetString().ShouldBe("Trần Văn A");
        data.GetProperty("phone").GetString().ShouldBe("0849510130");
        data.GetProperty("email").GetString().ShouldBe("a@b.vn");
        data.GetProperty("gender").GetString().ShouldBe("MALE");
        data.GetProperty("dateOfBirth").GetString().ShouldBe("1985-03-12");
        data.GetProperty("idNumber").GetString().ShouldBe("079185001234");
        data.GetProperty("idIssuePlace").GetString().ShouldBe("Cục CSQLHC");
        data.GetProperty("idIssueDate").GetString().ShouldBe("2021-05-20");
        data.GetProperty("productionGroupId").GetGuid().ShouldBe(group);
        data.GetProperty("productionGroupCode").GetString().ShouldBe("NSX-PL06");
        data.GetProperty("productionGroupName").GetString().ShouldBe("Nhóm SX Rau tía tô");
        data.GetProperty("productionGroupIsActive").GetBoolean().ShouldBeTrue();
        data.GetProperty("address").GetProperty("provinceName").GetString().ShouldNotBeNullOrWhiteSpace();
        data.GetProperty("address").GetProperty("detail").GetString().ShouldBe("Ấp Trong");
        data.IsNull("account").ShouldBeTrue();
        data.GetProperty("plotCount").GetInt32().ShouldBe(0, "NH-AC-02.1");
        data.GetProperty("totalAreaHa").GetDecimal().ShouldBe(0m);
        data.IsNull("productionCapacity").ShouldBeTrue();
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue();
        (await Host.AuditCountAsync("nong-nghiep.household.create")).ShouldBe(1);
    }

    [Fact]
    public async Task Create_WithOnlyTheRequiredFields_Succeeds_TheOtherProfileFieldsAreOptional_NH_AC_02_5b()
    {
        var (_, _, group) = await SetupAsync();

        var created = await Api.PostAsync("households", OrganizationKit.HouseholdBody("NH-1", "Hộ A", group, detail: null));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        var data = (await Api.GetAsync($"households/{created.CreatedId}")).Data;
        data.IsNull("phone").ShouldBeTrue();
        data.IsNull("gender").ShouldBeTrue();
        data.GetProperty("address").IsNull("detail").ShouldBeTrue("địa chỉ chi tiết tuỳ chọn ở nông hộ");
    }

    [Fact]
    public async Task Create_WithEmptyBody_ReportsEveryRequiredFieldUnderItsKey_NH_AC_02_2()
    {
        var reply = await Api.PostAsync("households", new { });

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        foreach (var field in new[] { "Code", "Name", "ProductionGroupId", "ProvinceCode", "WardCode" })
            reply.FieldCodes(field).ShouldContain(CommonErrors.Required.Code, field);
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey_NH_AC_02_5()
    {
        var (_, _, group) = await SetupAsync();

        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C1", "N", group, phone: "12ab"))).FieldCodes("Phone").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C2", "N", group, phone: new string('0', 21)))).FieldCodes("Phone").ShouldBe([CommonErrors.MaxLength.Code]);
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C3", "N", group, email: "khong-phai-email"))).FieldCodes("Email").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C4", "N", group, gender: "Khác"))).FieldCodes("Gender").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C5", "N", group, idNumber: new string('1', 21)))).FieldCodes("IdNumber").ShouldBe([CommonErrors.MaxLength.Code]);
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C6", "N", group, idIssuePlace: new string('x', 201)))).FieldCodes("IdIssuePlace").ShouldBe([CommonErrors.MaxLength.Code]);
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody(new string('c', 51), "N", group))).FieldCodes("Code").ShouldBe([CommonErrors.MaxLength.Code]);
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C7", "N", group, gender: "nữ"))).Status.ShouldBe(HttpStatusCode.Created, "máy chủ nhận cả nhãn Nữ");
        (await Api.ItemsAsync("households")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task Create_WithABadAddress_Returns422_AndAnUnknownOrStoppedGroupIsRefused()
    {
        var (species, product, group) = await SetupAsync();
        var stopped = await Host.ProductionGroupAsync("NSX-OFF", species, product, isActive: false);

        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C1", "N", group, province: "999"))).ErrorCode.ShouldBe("NONGNGHIEP.ADDRESS.PROVINCE_NOT_FOUND");
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C2", "N", group, ward: "00000"))).ErrorCode.ShouldBe("NONGNGHIEP.ADDRESS.WARD_NOT_IN_PROVINCE");
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C3", "N", Guid.NewGuid()))).FieldCodes("ProductionGroupId").ShouldBe(["NONGNGHIEP.HOUSEHOLD.PRODUCTION_GROUP_NOT_FOUND"]);
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C4", "N", stopped))).FieldCodes("ProductionGroupId").ShouldBe(["NONGNGHIEP.HOUSEHOLD.PRODUCTION_GROUP_INACTIVE"], "NH-AC-02.7");
    }

    [Fact]
    public async Task TheCode_IsUniqueWithoutCase_ButTheNameAndPhoneMayRepeat_NH_AC_02_3_02_4()
    {
        var (_, _, group) = await SetupAsync();
        await Host.HouseholdAsync(group, "NH-0001", "Hộ A", phone: "0849510130");

        var taken = await Api.PostAsync("households", OrganizationKit.HouseholdBody(" nh-0001 ", "Hộ khác", group));

        taken.FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("NH-0002", "Hộ A", group, phone: "0849510130"))).Status.ShouldBe(HttpStatusCode.Created);
    }

    [Fact]
    public async Task Update_ChangesTheFields_AndTheVersionGuardsIt()
    {
        var (species, product, group) = await SetupAsync();
        var group2 = await Host.ProductionGroupAsync("NSX-PL07", species, product);
        var id = await Host.HouseholdAsync(group, "NH-1", "Tên cũ");
        var other = await Host.HouseholdAsync(group, "NH-2");
        var version = await Api.VersionOfAsync($"households/{id}");

        var ok = await Api.PutAsync($"households/{id}", OrganizationKit.HouseholdBody(
            "NH-1B", "Tên mới", group2, "0849510130", "x@y.vn", "Nữ", "1990-01-01", "123", "Nơi cấp", "2020-02-02", isActive: false, version: version, detail: "Ấp Mới"));

        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"households/{id}")).Data;
        data.GetProperty("code").GetString().ShouldBe("NH-1B", "mã nông hộ sửa được (khác mã nhóm)");
        data.GetProperty("name").GetString().ShouldBe("Tên mới");
        data.GetProperty("productionGroupId").GetGuid().ShouldBe(group2, "NH-AC-02.6: đổi nhóm");
        data.GetProperty("gender").GetString().ShouldBe("FEMALE");
        data.GetProperty("address").GetProperty("detail").GetString().ShouldBe("Ấp Mới");
        data.GetProperty("isActive").GetBoolean().ShouldBeFalse();

        var fresh = data.GetProperty("version").GetString();
        (await Api.PutAsync($"households/{id}", OrganizationKit.HouseholdBody("NH-1B", "Tên", group2, version: version))).Status.ShouldBe(HttpStatusCode.Conflict);
        (await Api.PutAsync($"households/{id}", OrganizationKit.HouseholdBody("nh-2", "Tên", group2, version: fresh))).FieldCodes("Code").ShouldBe(["NONGNGHIEP.CATALOG.CODE_TAKEN"]);
        (await Api.PutAsync($"households/{id}", OrganizationKit.HouseholdBody("NH-1B", "Tên", group2, phone: "x", version: fresh))).FieldCodes("Phone").ShouldBe([CommonErrors.Format.Code]);
        (await Api.PutAsync($"households/{id}", OrganizationKit.HouseholdBody("NH-1B", "Tên", null, version: fresh))).FieldCodes("ProductionGroupId").ShouldBe([CommonErrors.Required.Code]);
        (await Api.PutAsync($"households/{Guid.NewGuid()}", OrganizationKit.HouseholdBody("X", "Tên", group2, version: fresh))).ErrorCode.ShouldBe("NONGNGHIEP.HOUSEHOLD.NOT_FOUND");
        other.ShouldNotBe(id);
    }

    [Fact]
    public async Task Update_KeepsAStoppedGroup_ButRefusesSwitchingToOne()
    {
        var (species, product, group) = await SetupAsync();
        var stopped = await Host.ProductionGroupAsync("NSX-OFF", species, product, isActive: false);
        var id = await Host.HouseholdAsync(group, "NH-1");
        await Host.Db.QueryAsync("UPDATE nong_nghiep.production_group SET is_active = false WHERE id = @id RETURNING 1", r => r.GetInt32(0), new Npgsql.NpgsqlParameter("id", group));

        var version = await Api.VersionOfAsync($"households/{id}");
        (await Api.PutAsync($"households/{id}", OrganizationKit.HouseholdBody("NH-1", "Tên mới", group, version: version))).Status.ShouldBe(HttpStatusCode.OK, "nhóm ngừng nhưng không đổi nhóm");

        version = await Api.VersionOfAsync($"households/{id}");
        (await Api.PutAsync($"households/{id}", OrganizationKit.HouseholdBody("NH-1", "Tên", stopped, version: version))).FieldCodes("ProductionGroupId")
            .ShouldBe(["NONGNGHIEP.HOUSEHOLD.PRODUCTION_GROUP_INACTIVE"]);
    }

    [Fact]
    public async Task RemoveFromGroup_KeepsTheHouseholdAndItsPlots_ButNotTheGroup_NH_AC_04_1()
    {
        var (_, _, group) = await SetupAsync();
        var id = await Host.HouseholdAsync(group, "NH-1");
        await Host.PlotAsync(id, "V1", 2m, 15m);

        (await Api.PostAsync($"households/{id}/remove-from-group")).Status.ShouldBe(HttpStatusCode.OK);

        var data = (await Api.GetAsync($"households/{id}")).Data;
        data.IsNull("productionGroupId").ShouldBeTrue();
        data.IsNull("productionGroupName").ShouldBeTrue();
        data.GetProperty("plotCount").GetInt32().ShouldBe(1, "vườn không bị xoá");
        (await Api.GetAsync($"production-groups/{group}")).Data.GetProperty("householdCount").GetInt32().ShouldBe(0);
        (await Api.GetAsync($"production-groups/{group}")).Data.GetProperty("totalAreaHa").GetDecimal().ShouldBe(0m);
        (await Api.PostAsync($"households/{id}/remove-from-group")).ErrorCode.ShouldBe("NONGNGHIEP.HOUSEHOLD.NOT_IN_GROUP");
        (await Api.PostAsync($"households/{Guid.NewGuid()}/remove-from-group")).ErrorCode.ShouldBe("NONGNGHIEP.HOUSEHOLD.NOT_FOUND");

        // Hộ `Nhóm —` phải chọn nhóm mới lưu được (NH-AC-02.5d).
        var version = await Api.VersionOfAsync($"households/{id}");
        (await Api.PutAsync($"households/{id}", OrganizationKit.HouseholdBody("NH-1", "Đổi tên", null, version: version))).FieldCodes("ProductionGroupId").ShouldBe([CommonErrors.Required.Code]);
        (await Api.PutAsync($"households/{id}", OrganizationKit.HouseholdBody("NH-1", "Đổi tên", group, version: version))).Status.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task List_SearchesCodeOrNameWithoutAccents_FiltersByGroupAndStatus_AndSorts_NH_AC_01_x()
    {
        var (species, product, group) = await SetupAsync();
        var group2 = await Host.ProductionGroupAsync("NSX-PL07", species, product);
        await Host.HouseholdAsync(group, "NH-1", "Nguyễn Thị Xuân");
        await Host.HouseholdAsync(group, "NH-2", "Lê Văn Lý", isActive: false);
        await Host.HouseholdAsync(group2, "NH-3", "Võ Văn Tiền");

        (await Api.ItemsAsync("households?searchText=xuan")).Strings("code").ShouldBe(["NH-1"]);
        (await Api.ItemsAsync("households?searchText=nh-3")).Strings("code").ShouldBe(["NH-3"], "tìm cả theo mã");
        (await Api.ItemsAsync($"households?productionGroupId={group}")).Strings("code").ShouldBe(["NH-1", "NH-2"]);
        (await Api.ItemsAsync($"households?productionGroupId={group}&isActive=false")).Strings("code").ShouldBe(["NH-2"], "NH-AC-01.3");
        (await Api.ItemsAsync("households?sortBy=name&sortDescending=true")).Strings("code").First().ShouldBe("NH-3");
        (await Api.ItemsAsync("households?sortBy=productionGroupName")).Count.ShouldBe(3);
        (await Api.GetAsync("households?sortBy=phone")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);
        (await Api.ItemsAsync("households?searchText=zzz")).ShouldBeEmpty();
    }

    [Fact]
    public async Task TheListMentionsThePlotCountTheAreaAndTheWeightedCapacity_NH_AC_02_8()
    {
        var (_, _, group) = await SetupAsync();
        var id = await Host.HouseholdAsync(group, "NH-1");
        var empty = await Host.HouseholdAsync(group, "NH-2");
        await Host.PlotAsync(id, "V1", 1m, 10m);
        await Host.PlotAsync(id, "V2", 3m, 20m);
        await Host.PlotAsync(id, "V-OFF", 9m, 99m, isActive: false);

        var items = await Api.ItemsAsync("households");

        var row = items.Single(i => i.GetProperty("code").GetString() == "NH-1");
        row.GetProperty("plotCount").GetInt32().ShouldBe(2, "vườn ngừng không tính (NH-BR-04)");
        row.GetProperty("totalAreaHa").GetDecimal().ShouldBe(4m);
        row.GetProperty("productionCapacity").GetDecimal().ShouldBe(17.5m);
        var none = items.Single(i => i.GetProperty("id").GetGuid() == empty);
        none.GetProperty("plotCount").GetInt32().ShouldBe(0, "NH-AC-01.4");
        none.GetProperty("totalAreaHa").GetDecimal().ShouldBe(0m);
        none.IsNull("productionCapacity").ShouldBeTrue();
    }

    [Fact]
    public async Task Delete_IsSoft_ReleasesTheCodeAndTheAccountLink_ButIsRefusedWhileAPlotExists_NH_AC_03_x()
    {
        var (_, _, group) = await SetupAsync();
        var user = (await Host.LoginWithPermissionsAndIdAsync("tai.khoan", "core.user.read")).UserId;
        var free = await Host.HouseholdAsync(group, "NH-FREE", userId: user);
        var used = await Host.HouseholdAsync(group, "NH-USED", "Đang dùng");
        var plot = await Host.PlotAsync(used, "V1");
        await Host.PlotAsync(used, "V2", isActive: false);

        (await Api.DeleteAsync($"households/{free}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync($"households/{free}")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("NH-FREE", "Dùng lại mã và tài khoản", group, userId: user))).Status.ShouldBe(HttpStatusCode.Created);

        var refused = await Api.DeleteAsync($"households/{used}");
        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.HOUSEHOLD.IN_USE");
        var parameters = refused.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("Name").GetString().ShouldBe("Đang dùng");
        parameters.GetProperty("PlotCount").GetString().ShouldBe("2", "kể cả vườn ngừng hoạt động");
        parameters.GetProperty("BoardMemberCount").GetString().ShouldBe("0");

        (await Api.DeleteAsync($"plots/{plot}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.DeleteAsync($"households/{used}")).Envelope.GetProperty("error").GetProperty("messageParams")
            .GetProperty("PlotCount").GetString().ShouldBe("1", "vườn đã xoá không còn bị đếm");
        (await Host.AuditCountAsync("nong-nghiep.household.delete")).ShouldBe(1);
    }

    // ---- Liên kết tài khoản (ADR-0179 quyết định 1) --------------------------------------------------------------------------------

    [Fact]
    public async Task LinkingAnAccount_ShowsItOnTheRecord_AndUnlinkingClearsIt_NH_AC_05_1()
    {
        var (_, _, group) = await SetupAsync();
        var account = await Host.LoginWithPermissionsAndIdAsync("0849510130", "core.user.read");
        var id = await Host.HouseholdAsync(group, "NH-1", "Nguyễn Thị Xuân");
        var version = await Api.VersionOfAsync($"households/{id}");

        (await Api.PutAsync($"households/{id}", OrganizationKit.HouseholdBody("NH-1", "Nguyễn Thị Xuân", group, userId: account.UserId, version: version))).Status.ShouldBe(HttpStatusCode.OK);

        var linked = (await Api.GetAsync($"households/{id}")).Data.GetProperty("account");
        linked.GetProperty("userId").GetGuid().ShouldBe(account.UserId);
        linked.GetProperty("userName").GetString().ShouldBe(account.UserName);
        linked.GetProperty("fullName").GetString()!.ShouldContain(account.UserName);
        (await Api.ItemsAsync("households")).Single().GetProperty("account").GetProperty("userId").GetGuid().ShouldBe(account.UserId, "danh sách mang account");

        version = await Api.VersionOfAsync($"households/{id}");
        (await Api.PutAsync($"households/{id}", OrganizationKit.HouseholdBody("NH-1", "Nguyễn Thị Xuân", group, userId: null, version: version))).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.GetAsync($"households/{id}")).Data.IsNull("account").ShouldBeTrue("gỡ liên kết");
    }

    [Fact]
    public async Task AUserLinkedToOneHousehold_CannotBeLinkedToAnother_NH_AC_05_2()
    {
        var (_, _, group) = await SetupAsync();
        var account = await Host.LoginWithPermissionsAndIdAsync("tai.khoan", "core.user.read");
        await Host.HouseholdAsync(group, "NH-1", userId: account.UserId);

        var again = await Api.PostAsync("households", OrganizationKit.HouseholdBody("NH-2", "Hộ khác", group, userId: account.UserId));

        again.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, again.Describe());
        again.ErrorCode.ShouldBe("NONGNGHIEP.HOUSEHOLD.ACCOUNT_TAKEN");
        again.FieldCodes("UserId").ShouldBe(["NONGNGHIEP.HOUSEHOLD.ACCOUNT_TAKEN"]);
        (await Api.ItemsAsync("households")).Count.ShouldBe(1, "không lưu hộ thứ hai");

        var second = await Host.HouseholdAsync(group, "NH-3");
        var version = await Api.VersionOfAsync($"households/{second}");
        (await Api.PutAsync($"households/{second}", OrganizationKit.HouseholdBody("NH-3", "Nông hộ mẫu", group, userId: account.UserId, version: version))).ErrorCode
            .ShouldBe("NONGNGHIEP.HOUSEHOLD.ACCOUNT_TAKEN", "cả khi sửa");
    }

    [Fact]
    public async Task AnUnknownOrLockedOrOtherTenantUser_CannotBeLinked_NH_AC_05_3()
    {
        var (_, _, group) = await SetupAsync();
        var locked = await Host.LoginWithPermissionsAndIdAsync("khoa", "core.user.read");
        await Host.LockUserAsync(locked.UserId);
        var otherTenant = await Host.CreateOtherTenantAsync();

        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C1", "N", group, userId: Guid.NewGuid()))).FieldCodes("UserId").ShouldBe(["NONGNGHIEP.HOUSEHOLD.ACCOUNT_NOT_FOUND"]);
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C2", "N", group, userId: locked.UserId))).FieldCodes("UserId").ShouldBe(["NONGNGHIEP.HOUSEHOLD.ACCOUNT_LOCKED"]);
        (await Api.PostAsync("households", OrganizationKit.HouseholdBody("C3", "N", group, userId: otherTenant.AdminUserId))).FieldCodes("UserId")
            .ShouldBe(["NONGNGHIEP.HOUSEHOLD.ACCOUNT_NOT_FOUND"], "người dùng của đơn vị khác như không tồn tại");
        (await Api.ItemsAsync("households")).ShouldBeEmpty();
    }

    [Fact]
    public async Task TheAccountCandidates_AreActiveUsersOfTheTenantNotLinkedElsewhere_ButTheOwnAccountStays_NH_AC_05_3()
    {
        var (_, _, group) = await SetupAsync();
        var free = await Host.LoginWithPermissionsAndIdAsync("ranh", "core.user.read");
        var linkedHere = await Host.LoginWithPermissionsAndIdAsync("dang.o.day", "core.user.read");
        var linkedElsewhere = await Host.LoginWithPermissionsAndIdAsync("o.noi.khac", "core.user.read");
        var locked = await Host.LoginWithPermissionsAndIdAsync("bi.khoa", "core.user.read");
        await Host.LockUserAsync(locked.UserId);
        var here = await Host.HouseholdAsync(group, "NH-1", userId: linkedHere.UserId);
        await Host.HouseholdAsync(group, "NH-2", userId: linkedElsewhere.UserId);

        var forNew = await Api.GetAsync("households/account-candidates");
        var forEdit = await Api.GetAsync($"households/account-candidates?excludeHouseholdId={here}");
        var searched = await Api.GetAsync("households/account-candidates?search=RANH");

        forNew.Status.ShouldBe(HttpStatusCode.OK, forNew.Describe());
        var newIds = forNew.Data.EnumerateArray().Select(e => e.GetProperty("userId").GetGuid()).ToList();
        newIds.ShouldContain(free.UserId);
        newIds.ShouldNotContain(linkedHere.UserId);
        newIds.ShouldNotContain(linkedElsewhere.UserId);
        newIds.ShouldNotContain(locked.UserId, "người dùng bị khoá không hoạt động");

        var editIds = forEdit.Data.EnumerateArray().Select(e => e.GetProperty("userId").GetGuid()).ToList();
        editIds.ShouldContain(linkedHere.UserId, "form Sửa hiện đúng tài khoản đã chọn");
        editIds.ShouldNotContain(linkedElsewhere.UserId);

        searched.Data.EnumerateArray().Select(e => e.GetProperty("userName").GetString()).ShouldBe([free.UserName]);
        forNew.Data.EnumerateArray().First().EnumerateObject().Select(p => p.Name).ShouldBe(["userId", "userName", "fullName"]);
        (await Api.GetAsync($"households/account-candidates?search={new string('a', 101)}")).FieldCodes("Search").ShouldBe([CommonErrors.MaxLength.Code]);
    }

    [Fact]
    public async Task AnAccountDeletedInCore_ShowsAsNull_AndSavingWithItUnchangedStillWorks_NH_AC_05_14()
    {
        var (_, _, group) = await SetupAsync();
        var account = await Host.LoginWithPermissionsAndIdAsync("se.bi.xoa", "core.user.read");
        var id = await Host.HouseholdAsync(group, "NH-1", userId: account.UserId);
        await Host.DeleteUserAsync(account.UserId);

        (await Api.GetAsync($"households/{id}")).Data.IsNull("account").ShouldBeTrue("liên kết hết hiệu lực");

        var version = await Api.VersionOfAsync($"households/{id}");
        (await Api.PutAsync($"households/{id}", OrganizationKit.HouseholdBody("NH-1", "Đổi tên", group, userId: account.UserId, version: version))).Status
            .ShouldBe(HttpStatusCode.OK, "tài khoản không đổi nên bỏ qua kiểm có trong đơn vị");
    }

    // ---- Xuất tệp --------------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Export_WritesTheHouseholdsOfTheFilterInVietnamese_NH_AC_01_6()
    {
        var (species, product, group) = await SetupAsync();
        var group2 = await Host.ProductionGroupAsync("NSX-PL07", species, product, "Nhóm hai");
        var id = await Host.HouseholdAsync(group, "NH-1", "Nguyễn Thị Xuân", phone: "0849510130");
        await Host.HouseholdAsync(group2, "NH-2", "Hộ nhóm hai");
        await Host.PlotAsync(id, "V1", 1.9m, 15m);

        var reply = await Api.GetAsync($"households/export?format=csv&productionGroupId={group}");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var lines = CatalogKit.CsvLines(reply);
        lines.Length.ShouldBe(2, "một dòng tiêu đề và một nông hộ của nhóm đang xem");
        lines[0].ShouldBe("Mã nông hộ,Tên nông hộ,Số điện thoại,Nhóm sản xuất,Địa chỉ,Số lượng vườn,Tổng diện tích (ha),Năng lực sản xuất,Trạng thái");
        lines[1].ShouldContain("NH-1");
        lines[1].ShouldContain("Nguyễn Thị Xuân");
        lines[1].ShouldContain("Nhóm SX Rau tía tô");
        lines[1].ShouldContain("1,9", Case.Sensitive, "dấu phẩy thập phân kiểu Việt");
        lines[1].ShouldContain("Hoạt động");
        (await Host.AuditCountAsync("nong-nghiep.household.export")).ShouldBe(1);

        (await Api.GetAsync("households/export?columns=code&columns=khong-co")).Status.ShouldBe(HttpStatusCode.BadRequest);
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("households", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync("households"),
        "get" => api.GetAsync($"households/{existing}"),
        "candidates" => api.GetAsync("households/account-candidates"),
        "export" => api.GetAsync("households/export"),
        "create" => api.PostAsync("households", OrganizationKit.HouseholdBody("PERM-1", "N", existing)),
        "update" => api.PutAsync($"households/{existing}", OrganizationKit.HouseholdBody("X", "N", existing, version: "1")),
        "remove-from-group" => api.PostAsync($"households/{existing}/remove-from-group"),
        "delete" => api.DeleteAsync($"households/{Guid.NewGuid()}"),
        _ => throw new ArgumentOutOfRangeException(nameof(call)),
    };

    private static readonly string[] CallNames = ["list", "get", "candidates", "export", "create", "update", "remove-from-group", "delete"];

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

        (await Call(limited, call, Guid.NewGuid())).Status.ShouldBe(HttpStatusCode.Forbidden, call);
    }

    [Fact]
    public async Task AReadOnlyUser_ReadsButCannotWriteOrExportOrPickAccounts_NH_AC_02_9()
    {
        var (_, _, group) = await SetupAsync();
        var id = await Host.HouseholdAsync(group, "NH-1");
        var reader = await Host.LoginWithPermissionsAsync("chi.doc", Key("read"));

        (await Call(reader, "list", id)).Status.ShouldBe(HttpStatusCode.OK);
        (await Call(reader, "get", id)).Status.ShouldBe(HttpStatusCode.OK);
        foreach (var call in new[] { "candidates", "export", "create", "update", "remove-from-group", "delete" })
            (await Call(reader, call, id)).Status.ShouldBe(HttpStatusCode.Forbidden, call);
    }
}
