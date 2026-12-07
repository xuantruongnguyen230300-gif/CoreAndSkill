using System.Net;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// ADR-0179 quyết định 7 — phần CHẠY TRÊN POSTGRESQL THẬT, qua HOST THẬT và đăng nhập thật:
//   ca d — một đơn vị, hai hộ H1 (có tài khoản U1) và H2: với MỖI entity mang bộ lọc `HouseholdScope` đã có trong model (nông hộ, nhóm sản xuất, vườn, thành viên ban quản lý),
//          U1 chỉ thấy dòng của H1, nhân viên thấy cả hai; U1 mở theo id dòng của H2 ra 404; U1 tạo bản ghi ghi hộ H2 ra 404;
//   ca e — hai lượt cùng liên kết một người dùng cho hai hộ: đúng một lượt thành công, lượt kia `ACCOUNT_TAKEN`;
//   cùng các ca bảo mật: không nâng quyền bằng cách đổi id, quản trị có cờ toàn quyền mà liên kết vẫn bị giới hạn (LTK-AC-03.2), gỡ liên kết trả lại quyền xem theo vai trò (LTK-AC-03.4).
// Ca a, b, c (mô hình, controller, ném khi chưa nạp) ở HouseholdScopeTests, ModuleStructureTests. Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class HouseholdScopeDatabaseTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Staff => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    // Một đơn vị với hai nhóm (G1, G2), ba nông hộ (H1 của G1 có tài khoản U1, H2 của G1, H3 của G2), mỗi hộ một vườn, hai thành viên ban quản lý ở G1.
    private sealed record World(
        NongNghiepApi U1, Guid U1Id, Guid G1, Guid G2, Guid H1, Guid H2, Guid H3, Guid P1, Guid P2, Guid P3, Guid M1, Guid M2, Guid Species, Guid Product);

    private async Task<World> BuildAsync()
    {
        var (species, product) = await Host.CropAsync("A");
        var (species2, product2) = await Host.CropAsync("B");
        var g1 = await Host.ProductionGroupAsync("NSX-1", species, product, "Nhóm một");
        var g2 = await Host.ProductionGroupAsync("NSX-2", species2, product2, "Nhóm hai");

        // U1: người dùng THẬT mang MỌI khoá quyền của module (vai trò đủ quyền) — để chứng minh phạm vi theo liên kết, không theo vai trò.
        var u1 = await Host.LoginWithPermissionsAndIdAsync("ho.mot", [.. CatalogKit.AllPermissionCodes, "core.user.read"]);

        var h1 = await Host.HouseholdAsync(g1, "NH-1", "Nguyễn Thị Xuân", userId: u1.UserId);
        var h2 = await Host.HouseholdAsync(g1, "NH-2", "Lê Văn Lý");
        var h3 = await Host.HouseholdAsync(g2, "NH-3", "Võ Văn Tiền");
        var p1 = await Host.PlotAsync(h1, "Vườn H1", 1.9m, 15m);
        var p2 = await Host.PlotAsync(h2, "Vườn H2", 2m, 15m);
        var p3 = await Host.PlotAsync(h3, "Vườn H3", 0.6m, 15m);
        var m1 = await Host.BoardMemberAsync(g1, h1, "Điều hành", "Trưởng nhóm");
        var m2 = await Host.BoardMemberAsync(g1, h2, "Điều hành", "Phó nhóm");

        return new World(u1.Api, u1.UserId, g1, g2, h1, h2, h3, p1, p2, p3, m1, m2, species, product);
    }

    private static IEnumerable<Guid> Ids(IEnumerable<System.Text.Json.JsonElement> items) => items.Select(i => i.GetProperty("id").GetGuid());

    // ---- Ca d — mỗi entity có bộ lọc ----------------------------------------------------------------------------------------------

    [Fact]
    public async Task CaseD_Staff_SeesEveryHouseholdPlotGroupAndBoardRow()
    {
        var w = await BuildAsync();

        Ids(await Staff.ItemsAsync("households")).ShouldBe([w.H1, w.H2, w.H3], ignoreOrder: true);
        Ids(await Staff.ItemsAsync("plots")).ShouldBe([w.P1, w.P2, w.P3], ignoreOrder: true);
        Ids(await Staff.ItemsAsync("production-groups")).ShouldBe([w.G1, w.G2], ignoreOrder: true);
        Ids(await Staff.ItemsAsync($"management-boards?productionGroupId={w.G1}")).ShouldBe([w.M1, w.M2], ignoreOrder: true);
        (await Staff.GetAsync("me/household")).Data.ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null, "nhân viên không giới hạn — data null");
    }

    [Fact]
    public async Task CaseD_ALinkedUser_SeesOnlyTheRowsOfTheirOwnHousehold_OnEveryFilteredEntity()
    {
        var w = await BuildAsync();

        Ids(await w.U1.ItemsAsync("households")).ShouldBe([w.H1], "NH-AC-05.4: chỉ một dòng");
        Ids(await w.U1.ItemsAsync("plots")).ShouldBe([w.P1], "NH-AC-05.5");
        Ids(await w.U1.ItemsAsync("production-groups")).ShouldBe([w.G1], "NSX-AC-05.1: chỉ nhóm của mình");
        Ids(await w.U1.ItemsAsync($"management-boards?productionGroupId={w.G1}")).ShouldBe([w.M1], "chỉ dòng ban quản lý của hộ mình");
        Ids(await w.U1.ItemsAsync($"management-boards?productionGroupId={w.G2}")).ShouldBeEmpty();

        // Bộ lọc của chính request không mở rộng được phạm vi.
        Ids(await w.U1.ItemsAsync($"households?productionGroupId={w.G2}")).ShouldBeEmpty();
        Ids(await w.U1.ItemsAsync($"households?searchText=Lê")).ShouldBeEmpty();
        Ids(await w.U1.ItemsAsync($"plots?householdId={w.H2}")).ShouldBeEmpty();
        Ids(await w.U1.ItemsAsync($"plots?productionGroupId={w.G1}")).ShouldBe([w.P1], "cùng nhóm với H2 vẫn chỉ thấy vườn của mình");
        (await w.U1.GetAsync($"management-boards/household-candidates?productionGroupId={w.G1}")).Data.GetArrayLength().ShouldBe(0, "không lộ nông hộ H2 qua ô chọn");

        // Số tính ra chỉ cộng bản ghi của hộ mình (card production-groups.md §1).
        var group = (await w.U1.GetAsync($"production-groups/{w.G1}")).Data;
        group.GetProperty("householdCount").GetInt32().ShouldBe(1);
        group.GetProperty("totalAreaHa").GetDecimal().ShouldBe(1.9m);
    }

    [Fact]
    public async Task CaseD_ALinkedUser_OpeningARowOfAnotherHouseholdByItsId_Gets404_LikeARecordThatDoesNotExist()
    {
        var w = await BuildAsync();

        var unknownHousehold = await w.U1.GetAsync($"households/{Guid.NewGuid()}");

        var foreignHousehold = await w.U1.GetAsync($"households/{w.H2}");
        var foreignOtherGroup = await w.U1.GetAsync($"households/{w.H3}");
        var foreignPlot = await w.U1.GetAsync($"plots/{w.P2}");
        var foreignGroup = await w.U1.GetAsync($"production-groups/{w.G2}");
        var foreignMember = await w.U1.GetAsync($"management-boards/{w.M2}");

        foreach (var reply in new[] { foreignHousehold, foreignOtherGroup, foreignPlot, foreignGroup, foreignMember })
            reply.Status.ShouldBe(HttpStatusCode.NotFound, reply.Describe());

        foreignHousehold.ErrorCode.ShouldBe("NONGNGHIEP.HOUSEHOLD.NOT_FOUND");
        foreignHousehold.ErrorCode.ShouldBe(unknownHousehold.ErrorCode, "CH-TB-11: cùng mã lỗi với bản ghi không tồn tại");
        foreignPlot.ErrorCode.ShouldBe("NONGNGHIEP.PLOT.NOT_FOUND");
        foreignGroup.ErrorCode.ShouldBe("NONGNGHIEP.PRODUCTION_GROUP.NOT_FOUND");
        foreignMember.ErrorCode.ShouldBe("NONGNGHIEP.MANAGEMENT_BOARD.NOT_FOUND");

        (await w.U1.GetAsync($"households/{w.H1}")).Status.ShouldBe(HttpStatusCode.OK);
        (await w.U1.GetAsync($"plots/{w.P1}")).Status.ShouldBe(HttpStatusCode.OK);
        (await w.U1.GetAsync($"production-groups/{w.G1}")).Status.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task CaseD_ALinkedUser_CannotChangeOrDeleteARowOfAnotherHouseholdByChangingTheId()
    {
        var w = await BuildAsync();
        var plotVersion = await Staff.VersionOfAsync($"plots/{w.P2}");
        var householdVersion = await Staff.VersionOfAsync($"households/{w.H2}");
        var memberVersion = await Staff.VersionOfAsync($"management-boards/{w.M2}");

        var updatePlot = await w.U1.PutAsync($"plots/{w.P2}", OrganizationKit.PlotBody(null, "Chiếm vườn", 9m, version: plotVersion));
        var deletePlot = await w.U1.DeleteAsync($"plots/{w.P2}");
        var updateHousehold = await w.U1.PutAsync($"households/{w.H2}", OrganizationKit.HouseholdBody("NH-2", "Bị sửa", w.G1, version: householdVersion));
        var updateMember = await w.U1.PutAsync($"management-boards/{w.M2}", new { roleType = "X", roleName = "Y", version = memberVersion });

        updatePlot.ErrorCode.ShouldBe("NONGNGHIEP.PLOT.NOT_FOUND");
        deletePlot.ErrorCode.ShouldBe("NONGNGHIEP.PLOT.NOT_FOUND");
        updateHousehold.ErrorCode.ShouldBe("NONGNGHIEP.HOUSEHOLD.NOT_FOUND");
        updateMember.Status.ShouldBe(HttpStatusCode.NotFound, "dòng ban quản lý của hộ khác như không tồn tại");

        // Dữ liệu của H2 không đổi.
        (await Staff.GetAsync($"plots/{w.P2}")).Data.GetProperty("name").GetString().ShouldBe("Vườn H2");
        (await Staff.GetAsync($"plots/{w.P2}")).Data.GetProperty("areaHa").GetDecimal().ShouldBe(2m);
        (await Staff.GetAsync($"households/{w.H2}")).Data.GetProperty("name").GetString().ShouldBe("Lê Văn Lý");
        (await Staff.GetAsync($"management-boards/{w.M2}")).Data.GetProperty("roleName").GetString().ShouldBe("Phó nhóm");
    }

    [Fact]
    public async Task CaseD_ALinkedUser_CreatingAPlotForAnotherHousehold_Gets404_AndWithoutOneItGoesToTheirOwn()
    {
        var w = await BuildAsync();

        var foreign = await w.U1.PostAsync("plots", OrganizationKit.PlotBody(w.H2, "Vườn lậu", 3m));
        var own = await w.U1.PostAsync("plots", OrganizationKit.PlotBody(null, "Vườn của tôi", 3m));
        var explicitOwn = await w.U1.PostAsync("plots", OrganizationKit.PlotBody(w.H1, "Vườn của tôi 2", 1m));

        foreign.Status.ShouldBe(HttpStatusCode.NotFound, foreign.Describe());
        foreign.ErrorCode.ShouldBe("NONGNGHIEP.HOUSEHOLD.NOT_FOUND");
        own.Status.ShouldBe(HttpStatusCode.Created, own.Describe());
        explicitOwn.Status.ShouldBe(HttpStatusCode.Created, explicitOwn.Describe());
        (await Staff.GetAsync($"plots/{own.CreatedId}")).Data.GetProperty("householdId").GetGuid().ShouldBe(w.H1, "ghi hộ của phiên");
        (await Staff.GetAsync($"plots/{own.CreatedId}")).Data.GetProperty("code").GetString().ShouldBe("NH-1.002");
        Ids(await Staff.ItemsAsync($"plots?householdId={w.H2}")).ShouldBe([w.P2], "H2 không có vườn lậu");
    }

    [Fact]
    public async Task ALinkedUser_MayChangeAndDeleteTheirOwnPlots_WhenTheRoleAllowsIt_VAC_BR_12()
    {
        var w = await BuildAsync();
        var version = await w.U1.VersionOfAsync($"plots/{w.P1}");

        (await w.U1.PutAsync($"plots/{w.P1}", OrganizationKit.PlotBody(null, "Vườn đã đổi", 2.5m, version: version))).Status.ShouldBe(HttpStatusCode.OK);
        (await Staff.GetAsync($"plots/{w.P1}")).Data.GetProperty("name").GetString().ShouldBe("Vườn đã đổi");
        (await w.U1.DeleteAsync($"plots/{w.P1}")).Status.ShouldBe(HttpStatusCode.OK);
    }

    // ---- Hộ chỉ đọc nhóm và ban quản lý, không tự thêm / xoá / loại bỏ ---------------------------------------------------------------------

    [Fact]
    public async Task ALinkedUser_WhoseRoleHasEveryKey_StillCannotWriteGroupsOrBoardOrAddOrDeleteHouseholds()
    {
        var w = await BuildAsync();
        var groupVersion = await Staff.VersionOfAsync($"production-groups/{w.G1}");

        var replies = new[]
        {
            await w.U1.PostAsync("production-groups", OrganizationKit.GroupBody("NSX-9", "Nhóm lậu", w.Species, w.Product)),
            await w.U1.PutAsync($"production-groups/{w.G1}", OrganizationKit.GroupBody(null, "Đổi tên", w.Species, w.Product, version: groupVersion)),
            await w.U1.DeleteAsync($"production-groups/{w.G1}"),
            await w.U1.PostAsync("management-boards", new { productionGroupId = w.G1, householdId = w.H1, roleType = "A", roleName = "B" }),
            await w.U1.DeleteAsync($"management-boards/{w.M1}"),
            await w.U1.PostAsync("households", OrganizationKit.HouseholdBody("NH-9", "Hộ lậu", w.G1)),
            await w.U1.DeleteAsync($"households/{w.H1}"),
            await w.U1.PostAsync($"households/{w.H1}/remove-from-group"),
        };

        foreach (var reply in replies)
        {
            reply.Status.ShouldBe(HttpStatusCode.Forbidden, reply.Describe());
            reply.ErrorCode.ShouldBe("NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY");
        }

        (await Staff.GetAsync($"production-groups/{w.G1}")).Data.GetProperty("name").GetString().ShouldBe("Nhóm một");
        (await Staff.ItemsAsync("households")).Count.ShouldBe(3);
        (await Staff.GetAsync($"households/{w.H1}")).Data.GetProperty("productionGroupId").GetGuid().ShouldBe(w.G1);
    }

    [Fact]
    public async Task SelfEdit_ChangesOnlyTheProfile_NeverTheCodeGroupAccountOrStatus_NH_AC_05_12_13()
    {
        var w = await BuildAsync();
        var version = await w.U1.VersionOfAsync($"households/{w.H1}");

        var reply = await w.U1.PutAsync(
            $"households/{w.H1}",
            OrganizationKit.HouseholdBody(
                "NH-DOI-MA", "Tên mới của tôi", w.G2, "0849510130", "toi@vd.vn", "Nữ", "1985-03-12", "079185001234", "Nơi cấp", "2021-05-20",
                userId: Guid.NewGuid(), isActive: false, version: version, detail: "Ấp mới"));

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var data = (await Staff.GetAsync($"households/{w.H1}")).Data;
        data.GetProperty("name").GetString().ShouldBe("Tên mới của tôi");
        data.GetProperty("phone").GetString().ShouldBe("0849510130");
        data.GetProperty("email").GetString().ShouldBe("toi@vd.vn");
        data.GetProperty("gender").GetString().ShouldBe("FEMALE");
        data.GetProperty("address").GetProperty("detail").GetString().ShouldBe("Ấp mới");
        data.GetProperty("code").GetString().ShouldBe("NH-1", "không sửa mã");
        data.GetProperty("productionGroupId").GetGuid().ShouldBe(w.G1, "không đổi nhóm");
        data.GetProperty("account").GetProperty("userId").GetGuid().ShouldBe(w.U1Id, "không đổi tài khoản");
        data.GetProperty("isActive").GetBoolean().ShouldBeTrue("không tự ngừng hoạt động");
        Ids(await w.U1.ItemsAsync("households")).ShouldBe([w.H1], "vẫn là người dùng liên kết sau khi sửa");
    }

    [Fact]
    public async Task TheAccountCandidates_AreEmptyForALinkedUser_EvenWithTheUpdateKey()
    {
        var w = await BuildAsync();

        (await Staff.GetAsync("households/account-candidates")).Data.GetArrayLength().ShouldBeGreaterThan(0);
        var reply = await w.U1.GetAsync("households/account-candidates");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetArrayLength().ShouldBe(0, "không lộ người dùng khác của đơn vị");
    }

    // ---- me/household ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task MeHousehold_ReturnsTheLinkedHousehold_AndTheGroupBecomesNullWhenRemovedFromIt()
    {
        var w = await BuildAsync();

        var data = (await w.U1.GetAsync("me/household")).Data;
        data.GetProperty("householdId").GetGuid().ShouldBe(w.H1);
        data.GetProperty("householdCode").GetString().ShouldBe("NH-1");
        data.GetProperty("householdName").GetString().ShouldBe("Nguyễn Thị Xuân");
        data.GetProperty("productionGroupId").GetGuid().ShouldBe(w.G1);
        data.GetProperty("productionGroupName").GetString().ShouldBe("Nhóm một");

        (await Staff.PostAsync($"households/{w.H1}/remove-from-group")).Status.ShouldBe(HttpStatusCode.OK);

        var after = (await w.U1.GetAsync("me/household")).Data;
        after.GetProperty("householdId").GetGuid().ShouldBe(w.H1);
        after.IsNull("productionGroupId").ShouldBeTrue();
        after.IsNull("productionGroupName").ShouldBeTrue();

        // NH-AC-05.11: vẫn thấy hồ sơ và vườn của mình, không còn thấy nhóm cũ.
        Ids(await w.U1.ItemsAsync("households")).ShouldBe([w.H1]);
        Ids(await w.U1.ItemsAsync("plots")).ShouldBe([w.P1]);
        Ids(await w.U1.ItemsAsync("production-groups")).ShouldBeEmpty();
        (await w.U1.GetAsync($"production-groups/{w.G1}")).Status.ShouldBe(HttpStatusCode.NotFound);
    }

    // ---- Phạm vi theo liên kết, không theo vai trò -----------------------------------------------------------------------------------

    [Fact]
    public async Task AnAdminWithTheBypassFlag_WhoIsLinked_IsStillLimitedToTheirOwnHousehold_LTK_AC_03_2()
    {
        var w = await BuildAsync();
        var admin = Host.Tenant.AdminUserId;
        var h4 = await Host.HouseholdAsync(w.G2, "NH-4", "Quản trị đang liên kết", userId: admin);

        try
        {
            Ids(await Staff.ItemsAsync("households")).ShouldBe([h4], "quản trị có cờ toàn quyền mà liên kết vẫn bị giới hạn");
            Ids(await Staff.ItemsAsync("plots")).ShouldBeEmpty("hộ H4 chưa có vườn");
            (await Staff.GetAsync($"households/{w.H1}")).Status.ShouldBe(HttpStatusCode.NotFound);
            (await Staff.GetAsync("me/household")).Data.GetProperty("householdId").GetGuid().ShouldBe(h4);
        }
        finally
        {
            // Trả quản trị về không liên kết — phiên đăng nhập của lớp test dùng chung.
            (await Host.Db.QueryAsync("UPDATE nong_nghiep.household SET user_id = NULL WHERE id = @id RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("id", h4))).ShouldHaveSingleItem();
        }

        Ids(await Staff.ItemsAsync("households")).Count().ShouldBe(4, "gỡ liên kết thì thấy lại cả đơn vị");
    }

    [Fact]
    public async Task Unlinking_GivesBackTheViewByRole_AndTheRoleIsNotLocked_LTK_AC_03_4()
    {
        var w = await BuildAsync();
        Ids(await w.U1.ItemsAsync("households")).Count().ShouldBe(1);
        var version = await Staff.VersionOfAsync($"households/{w.H1}");

        (await Staff.PutAsync($"households/{w.H1}", OrganizationKit.HouseholdBody("NH-1", "Nguyễn Thị Xuân", w.G1, userId: null, version: version))).Status.ShouldBe(HttpStatusCode.OK);

        Ids(await w.U1.ItemsAsync("households")).ShouldBe([w.H1, w.H2, w.H3], ignoreOrder: true, "thành người dùng không liên kết, thấy theo vai trò như nhân viên");
        (await w.U1.GetAsync("me/household")).Data.ValueKind.ShouldBe(System.Text.Json.JsonValueKind.Null);
        (await w.U1.GetAsync($"plots/{w.P2}")).Status.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task ADeletedHousehold_NoLongerLimitsItsFormerAccount()
    {
        var w = await BuildAsync();
        var spare = await Host.HouseholdAsync(w.G2, "NH-5", "Hộ tạm");
        await Staff.DeleteAsync($"plots/{w.P1}");
        await Staff.DeleteAsync($"management-boards/{w.M1}");

        (await Staff.DeleteAsync($"households/{w.H1}")).Status.ShouldBe(HttpStatusCode.OK);

        Ids(await w.U1.ItemsAsync("households")).ShouldBe([w.H2, w.H3, spare], ignoreOrder: true, "xoá mềm nông hộ thì liên kết hết hiệu lực");
    }

    // ---- Ca e — liên kết trùng ------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task CaseE_TwoSimultaneousCreates_LinkingTheSameUser_ExactlyOneSucceeds_TheOtherGetsAccountTaken()
    {
        var w = await BuildAsync();
        var spare = await Host.LoginWithPermissionsAndIdAsync("du.phong", "core.user.read");

        var replies = await Task.WhenAll(
            Enumerable.Range(0, 4).Select(i => Staff.PostAsync("households", OrganizationKit.HouseholdBody($"NH-RACE-{i}", $"Hộ đua {i}", w.G1, userId: spare.UserId))));

        replies.Count(r => r.Status == HttpStatusCode.Created).ShouldBe(1, string.Join(" | ", replies.Select(r => r.Describe())));
        replies.Where(r => r.Status != HttpStatusCode.Created).ShouldAllBe(r => r.Status == HttpStatusCode.UnprocessableEntity && r.ErrorCode == "NONGNGHIEP.HOUSEHOLD.ACCOUNT_TAKEN");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.household WHERE user_id = @u AND is_deleted = false", new NpgsqlParameter("u", spare.UserId))).ShouldBe(1);
        (await Staff.ItemsAsync("households?searchText=NH-RACE")).Count.ShouldBe(1, "hộ thua không được lưu");
    }

    [Fact]
    public async Task CaseE_TwoSimultaneousEdits_LinkingTheSameUserToTwoHouseholds_ExactlyOneSucceeds()
    {
        var w = await BuildAsync();
        var spare = await Host.LoginWithPermissionsAndIdAsync("du.phong", "core.user.read");
        var a = await Host.HouseholdAsync(w.G1, "NH-A", "Hộ A");
        var b = await Host.HouseholdAsync(w.G1, "NH-B", "Hộ B");
        var versionA = await Staff.VersionOfAsync($"households/{a}");
        var versionB = await Staff.VersionOfAsync($"households/{b}");

        var replies = await Task.WhenAll(
            Staff.PutAsync($"households/{a}", OrganizationKit.HouseholdBody("NH-A", "Hộ A", w.G1, userId: spare.UserId, version: versionA)),
            Staff.PutAsync($"households/{b}", OrganizationKit.HouseholdBody("NH-B", "Hộ B", w.G1, userId: spare.UserId, version: versionB)));

        replies.Count(r => r.Status == HttpStatusCode.OK).ShouldBe(1, string.Join(" | ", replies.Select(r => r.Describe())));
        replies.Single(r => r.Status != HttpStatusCode.OK).ErrorCode.ShouldBe("NONGNGHIEP.HOUSEHOLD.ACCOUNT_TAKEN");
        (await Host.Db.CountAsync("SELECT count(*) FROM nong_nghiep.household WHERE user_id = @u AND is_deleted = false", new NpgsqlParameter("u", spare.UserId))).ShouldBe(1);
    }

    [Fact]
    public async Task CaseE_TheDatabaseItself_RefusesTwoLiveHouseholdsOfOneUser_AndAllowsItAgainAfterASoftDelete()
    {
        var w = await BuildAsync();
        var spare = await Host.LoginWithPermissionsAndIdAsync("du.phong", "core.user.read");
        var a = await Host.HouseholdAsync(w.G1, "NH-A", "Hộ A", userId: spare.UserId);
        var b = await Host.HouseholdAsync(w.G1, "NH-B", "Hộ B");

        async Task<string?> SqlStateAsync(string sql)
        {
            await using var connection = new NpgsqlConnection(Host.Db.ConnectionString);
            await connection.OpenAsync();
            await using var command = new NpgsqlCommand(sql, connection);
            command.Parameters.AddWithValue("u", spare.UserId);
            command.Parameters.AddWithValue("a", a);
            command.Parameters.AddWithValue("b", b);
            try
            {
                await command.ExecuteNonQueryAsync();
                return null;
            }
            catch (PostgresException ex)
            {
                return ex.SqlState;
            }
        }

        (await SqlStateAsync("UPDATE nong_nghiep.household SET user_id = @u WHERE id = @b")).ShouldBe("23505", "chỉ mục duy nhất (tenant_id, user_id) là hàng rào cuối");
        (await SqlStateAsync("UPDATE nong_nghiep.household SET is_deleted = true WHERE id = @a")).ShouldBeNull();
        (await SqlStateAsync("UPDATE nong_nghiep.household SET user_id = @u WHERE id = @b")).ShouldBeNull("hộ đã xoá mềm nhả liên kết");
    }
}
