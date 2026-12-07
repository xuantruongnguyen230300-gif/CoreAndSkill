using System.Net;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Ban quản lý của nhóm sản xuất qua HOST THẬT + PostgreSQL thật — card docs/contracts/du-an/management-boards.md; nghiệp vụ spec/nong-nghiep/ban-quan-ly/business-rules.md (BQL-AC-*).
// Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class ManagementBoardEndpointsTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static object Body(Guid groupId, Guid householdId, string roleType = "Điều hành", string roleName = "Trưởng nhóm")
        => new { productionGroupId = groupId, householdId, roleType, roleName };

    private async Task<(Guid Group, Guid H1, Guid H2)> SetupAsync()
    {
        var (species, product) = await Host.CropAsync();
        var group = await Host.ProductionGroupAsync("NSX-PL06", species, product);
        return (group, await Host.HouseholdAsync(group, "NH-1", "Nguyễn Thị Xuân"), await Host.HouseholdAsync(group, "NH-2", "Lê Văn Lý"));
    }

    [Fact]
    public async Task Create_Returns201_AndTheMemberReadsBackWithTheHouseholdName_BQL_AC_02_1()
    {
        var (group, h1, _) = await SetupAsync();

        var created = await Api.PostAsync("management-boards", Body(group, h1, " Điều hành ", " Phó  nhóm "));

        created.Status.ShouldBe(HttpStatusCode.Created, created.Describe());
        created.Response!.Headers.Location!.ToString().ShouldEndWith($"/management-boards/{created.CreatedId}");
        var data = (await Api.GetAsync($"management-boards/{created.CreatedId}")).Data;
        data.GetProperty("productionGroupId").GetGuid().ShouldBe(group);
        data.GetProperty("householdId").GetGuid().ShouldBe(h1);
        data.GetProperty("householdName").GetString().ShouldBe("Nguyễn Thị Xuân");
        data.GetProperty("householdCode").GetString().ShouldBe("NH-1");
        data.GetProperty("roleType").GetString().ShouldBe("Điều hành");
        data.GetProperty("roleName").GetString().ShouldBe("Phó nhóm");
        (await Host.AuditCountAsync("nong-nghiep.management-board.create")).ShouldBe(1);
    }

    [Fact]
    public async Task Create_WithBadValues_ReportsEachFieldUnderItsKey_BQL_AC_02_3()
    {
        var (group, h1, _) = await SetupAsync();

        var empty = await Api.PostAsync("management-boards", new { });
        var longRole = await Api.PostAsync("management-boards", Body(group, h1, new string('a', 101), new string('b', 101)));

        foreach (var field in new[] { "ProductionGroupId", "HouseholdId", "RoleType", "RoleName" })
            empty.FieldCodes(field).ShouldBe([CommonErrors.Required.Code], field);
        longRole.FieldCodes("RoleType").ShouldBe([CommonErrors.MaxLength.Code]);
        longRole.FieldCodes("RoleName").ShouldBe([CommonErrors.MaxLength.Code]);
        (await Api.ItemsAsync($"management-boards?productionGroupId={group}")).ShouldBeEmpty();
    }

    [Fact]
    public async Task Create_ChecksTheGroupAndTheHousehold_BQL_BR_01()
    {
        var (group, h1, _) = await SetupAsync();
        var (species, product) = await Host.CropAsync("B");
        var otherGroup = await Host.ProductionGroupAsync("NSX-PL07", species, product);
        var foreign = await Host.HouseholdAsync(otherGroup, "NH-X");
        var stopped = await Host.HouseholdAsync(group, "NH-OFF", isActive: false);

        (await Api.PostAsync("management-boards", Body(Guid.NewGuid(), h1))).FieldCodes("ProductionGroupId").ShouldContain("NONGNGHIEP.MANAGEMENT_BOARD.PRODUCTION_GROUP_NOT_FOUND");
        (await Api.PostAsync("management-boards", Body(group, Guid.NewGuid()))).FieldCodes("HouseholdId").ShouldBe(["NONGNGHIEP.MANAGEMENT_BOARD.HOUSEHOLD_NOT_FOUND"]);
        (await Api.PostAsync("management-boards", Body(group, foreign))).FieldCodes("HouseholdId").ShouldBe(["NONGNGHIEP.MANAGEMENT_BOARD.HOUSEHOLD_NOT_IN_GROUP"], "hộ của nhóm khác");
        (await Api.PostAsync("management-boards", Body(group, stopped))).FieldCodes("HouseholdId").ShouldBe(["NONGNGHIEP.MANAGEMENT_BOARD.HOUSEHOLD_NOT_IN_GROUP"], "hộ ngừng hoạt động");
    }

    [Fact]
    public async Task AHouseholdHoldsAtMostOneRolePerGroup_BQL_AC_02_4()
    {
        var (group, h1, _) = await SetupAsync();
        await Host.BoardMemberAsync(group, h1);

        var again = await Api.PostAsync("management-boards", Body(group, h1, roleName: "Phó nhóm"));

        again.Status.ShouldBe(HttpStatusCode.BadRequest, again.Describe());
        again.FieldCodes("HouseholdId").ShouldBe(["NONGNGHIEP.MANAGEMENT_BOARD.MEMBER_EXISTS"]);
    }

    [Fact]
    public async Task TwoSimultaneousAssignments_OfTheSameHousehold_ExactlyOneWins_TheOtherGetsMemberExists()
    {
        var (group, h1, _) = await SetupAsync();

        var replies = await Task.WhenAll(
            Enumerable.Range(0, 4).Select(i => Api.PostAsync("management-boards", Body(group, h1, roleName: $"Vai trò {i}"))));

        replies.Count(r => r.Status == HttpStatusCode.Created).ShouldBe(1, string.Join(" | ", replies.Select(r => r.Describe())));
        replies.Where(r => r.Status != HttpStatusCode.Created).ShouldAllBe(r => r.Status == HttpStatusCode.BadRequest && r.FieldCodes("HouseholdId").Contains("NONGNGHIEP.MANAGEMENT_BOARD.MEMBER_EXISTS"));
        (await Api.ItemsAsync($"management-boards?productionGroupId={group}")).Count.ShouldBe(1);
    }

    [Fact]
    public async Task List_NeedsAGroup_FiltersByRoleName_SearchesAndSorts_BQL_AC_01_x()
    {
        var (group, h1, h2) = await SetupAsync();
        await Host.BoardMemberAsync(group, h1, "Điều hành", "Trưởng nhóm");
        await Host.BoardMemberAsync(group, h2, "Kỹ thuật", "Phó nhóm");

        (await Api.GetAsync("management-boards")).FieldCodes("ProductionGroupId").ShouldBe([CommonErrors.Required.Code]);
        (await Api.ItemsAsync($"management-boards?productionGroupId={group}")).Strings("householdName").ShouldBe(["Lê Văn Lý", "Nguyễn Thị Xuân"], "sắp theo tên thành viên");
        (await Api.ItemsAsync($"management-boards?productionGroupId={group}&roleName=trưởng%20nhóm")).Strings("householdCode").ShouldBe(["NH-1"], "BQL-AC-01.1c");
        (await Api.ItemsAsync($"management-boards?productionGroupId={group}&searchText=xuan")).Strings("householdCode").ShouldBe(["NH-1"]);
        (await Api.ItemsAsync($"management-boards?productionGroupId={group}&sortBy=roleName&sortDescending=true")).Strings("roleName").ShouldBe(["Trưởng nhóm", "Phó nhóm"]);
        (await Api.ItemsAsync($"management-boards?productionGroupId={Guid.NewGuid()}")).ShouldBeEmpty();
        (await Api.GetAsync($"management-boards?productionGroupId={group}&sortBy=code")).FieldCodes("SortBy").ShouldBe([CommonErrors.Format.Code]);

        var roles = await Api.GetAsync($"management-boards/role-names?productionGroupId={group}");
        roles.Data.EnumerateArray().Select(e => e.GetString()).ShouldBe(["Phó nhóm", "Trưởng nhóm"]);
    }

    [Fact]
    public async Task TheHouseholdCandidates_AreActiveHouseholdsOfThisGroupWithoutARole_BQL_AC_02_2()
    {
        var (group, h1, h2) = await SetupAsync();
        await Host.HouseholdAsync(group, "NH-OFF", isActive: false);
        var (species, product) = await Host.CropAsync("B");
        var otherGroup = await Host.ProductionGroupAsync("NSX-PL07", species, product);
        await Host.HouseholdAsync(otherGroup, "NH-X");
        await Host.BoardMemberAsync(group, h1);

        var reply = await Api.GetAsync($"management-boards/household-candidates?productionGroupId={group}");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.EnumerateArray().Select(e => e.GetProperty("householdId").GetGuid()).ShouldBe([h2]);
        (await Api.GetAsync($"management-boards/household-candidates?productionGroupId={group}&searchText=ly")).Data.GetArrayLength().ShouldBe(1);
        (await Api.GetAsync($"management-boards/household-candidates?productionGroupId={group}&searchText=zzz")).Data.GetArrayLength().ShouldBe(0);
    }

    [Fact]
    public async Task Update_ChangesOnlyTheRole_AndTheVersionGuardsIt_BQL_AC_02_5()
    {
        var (group, h1, _) = await SetupAsync();
        var id = await Host.BoardMemberAsync(group, h1, "Điều hành", "Phó nhóm");
        var version = await Api.VersionOfAsync($"management-boards/{id}");

        var ok = await Api.PutAsync($"management-boards/{id}", new { roleType = "Điều hành", roleName = "Trưởng nhóm", version });

        ok.Status.ShouldBe(HttpStatusCode.OK, ok.Describe());
        var data = (await Api.GetAsync($"management-boards/{id}")).Data;
        data.GetProperty("roleName").GetString().ShouldBe("Trưởng nhóm");
        data.GetProperty("householdId").GetGuid().ShouldBe(h1);
        (await Api.PutAsync($"management-boards/{id}", new { roleType = "A", roleName = "B", version })).Status.ShouldBe(HttpStatusCode.Conflict);
        (await Api.PutAsync($"management-boards/{id}", new { roleType = "", roleName = "B", version = data.GetProperty("version").GetString() })).FieldCodes("RoleType").ShouldBe([CommonErrors.Required.Code]);
        (await Api.PutAsync($"management-boards/{Guid.NewGuid()}", new { roleType = "A", roleName = "B", version = "1" })).ErrorCode.ShouldBe("NONGNGHIEP.MANAGEMENT_BOARD.NOT_FOUND");
    }

    [Fact]
    public async Task Delete_RemovesTheMemberButTheHouseholdStaysInTheGroup_BQL_AC_02_6()
    {
        var (group, h1, _) = await SetupAsync();
        var id = await Host.BoardMemberAsync(group, h1);

        (await Api.DeleteAsync($"management-boards/{id}")).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.GetAsync($"management-boards/{id}")).ErrorCode.ShouldBe("NONGNGHIEP.MANAGEMENT_BOARD.NOT_FOUND");
        (await Api.GetAsync($"households/{h1}")).Data.GetProperty("productionGroupId").GetGuid().ShouldBe(group);
        (await Api.PostAsync("management-boards", Body(group, h1))).Status.ShouldBe(HttpStatusCode.Created, "gỡ rồi gán lại được");
        (await Host.AuditCountAsync("nong-nghiep.management-board.delete")).ShouldBe(1);
    }

    [Fact]
    public async Task TheMemberIsRemovedForGood_WhenTheHouseholdStopsChangesGroupOrLeavesTheGroup_BQL_AC_02_7()
    {
        var (group, h1, h2) = await SetupAsync();
        var h3 = await Host.HouseholdAsync(group, "NH-3", "Hộ ba");
        var (species, product) = await Host.CropAsync("B");
        var otherGroup = await Host.ProductionGroupAsync("NSX-PL07", species, product);
        foreach (var household in new[] { h1, h2, h3 })
            await Host.BoardMemberAsync(group, household);

        // h1 ngừng hoạt động.
        (await Api.PutAsync($"households/{h1}", OrganizationKit.HouseholdBody("NH-1", "Nguyễn Thị Xuân", group, isActive: false, version: await Api.VersionOfAsync($"households/{h1}")))).Status.ShouldBe(HttpStatusCode.OK);
        // h2 chuyển sang nhóm khác.
        (await Api.PutAsync($"households/{h2}", OrganizationKit.HouseholdBody("NH-2", "Lê Văn Lý", otherGroup, version: await Api.VersionOfAsync($"households/{h2}")))).Status.ShouldBe(HttpStatusCode.OK);
        // h3 bị loại khỏi nhóm.
        (await Api.PostAsync($"households/{h3}/remove-from-group")).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.ItemsAsync($"management-boards?productionGroupId={group}")).ShouldBeEmpty("dòng gỡ hẳn, không đánh dấu");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.management_board_member WHERE is_deleted = false")).ShouldBe(0);
    }

    [Fact]
    public async Task AHouseholdOnTheBoard_CannotBeDeleted_NH_BR_09()
    {
        var (group, h1, _) = await SetupAsync();
        await Host.BoardMemberAsync(group, h1);

        var refused = await Api.DeleteAsync($"households/{h1}");

        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.HOUSEHOLD.IN_USE");
        refused.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("BoardMemberCount").GetString().ShouldBe("1");
    }

    // ---- Quyền ----------------------------------------------------------------------------------------------------------------------

    private static string Key(string action) => CatalogKit.Key("management-boards", action);

    private static Task<ApiReply> Call(NongNghiepApi api, string call, Guid existing) => call switch
    {
        "list" => api.GetAsync($"management-boards?productionGroupId={existing}"),
        "get" => api.GetAsync($"management-boards/{existing}"),
        "role-names" => api.GetAsync($"management-boards/role-names?productionGroupId={existing}"),
        "candidates" => api.GetAsync($"management-boards/household-candidates?productionGroupId={existing}"),
        "create" => api.PostAsync("management-boards", Body(existing, existing)),
        "update" => api.PutAsync($"management-boards/{existing}", new { roleType = "A", roleName = "B", version = "1" }),
        "delete" => api.DeleteAsync($"management-boards/{Guid.NewGuid()}"),
        _ => throw new ArgumentOutOfRangeException(nameof(call)),
    };

    private static readonly string[] CallNames = ["list", "get", "role-names", "candidates", "create", "update", "delete"];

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
    public async Task AReadOnlyUser_ReadsButCannotAssignOrChange_BQL_AC_02_8()
    {
        var (group, h1, _) = await SetupAsync();
        var id = await Host.BoardMemberAsync(group, h1);
        var reader = await Host.LoginWithPermissionsAsync("chi.doc", Key("read"));

        (await Call(reader, "list", group)).Status.ShouldBe(HttpStatusCode.OK);
        (await Call(reader, "role-names", group)).Status.ShouldBe(HttpStatusCode.OK);
        (await Call(reader, "get", id)).Status.ShouldBe(HttpStatusCode.OK);
        (await Call(reader, "candidates", group)).Status.ShouldBe(HttpStatusCode.Forbidden, "ô chọn nông hộ cần quyền gán");
        (await Call(reader, "create", group)).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await Call(reader, "update", id)).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await Call(reader, "delete", id)).Status.ShouldBe(HttpStatusCode.Forbidden);
    }
}
