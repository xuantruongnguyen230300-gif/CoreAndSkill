using System.Net;
using System.Net.Http.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.IntegrationTests.Support;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Core.IntegrationTests.Support.RolePermissionsHttp;

namespace CoreAndSkill.Core.IntegrationTests.Users;

// PUT /api/v1/core/users/{id} MANG vai trò qua HTTP tới PostgreSQL thật — docs/contracts/users.md §6, §7 mục "Ghi chú — đồng thời",
// docs/adr/0082-gan-vai-tro-dung-token-cua-tai-khoan.md, ADR-0159 quyết định 12. `version` là concurrency_stamp của TÀI KHOẢN đích;
// thay endpoint PUT /users/{id}/roles đã gỡ.
//
// Đồng thời: hai PUT cùng giữ một `version` — đúng MỘT lượt thắng, lượt kia nhận 409 CORE.CONCURRENCY.CONFLICT và không ghi gì.
// Không có câu UPDATE so-và-đổi token (giữ khoá dòng tài khoản) thì lượt sau hoặc gỡ im lặng vai trò lượt trước vừa cấp (hai vai
// trò KHÁC nhau), hoặc vỡ khoá chính (user_id, role_id) thành 500 (CÙNG một vai trò).
//
// Hai request chạy song song thật, nhưng không có gì ép chúng CHỒNG nhau về thời gian: nếu chúng tình cờ nối đuôi, test vẫn xanh
// (lượt sau vẫn lệch version). Ca đồng thời có thể xanh trên code chỉ so token mà KHÔNG giữ khoá — nó không đứng một mình.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class UserUpdateWithRolesDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string UsersUrl = "/api/v1/core/users";
    private const string RolesUrl = "/api/v1/core/roles";
    private const string RoleAssignAction = "core.user.role_assign";
    private const string UserUpdateAction = "core.user.update";

    private readonly B4DockerHost _host = new(db.ConnectionString, configure: ConfigureTestAuthentication);

    public Task InitializeAsync() => db.ResetAsync();

    public async Task DisposeAsync() => await _host.DisposeAsync();

    [Theory]
    [InlineData(false)] // hai người cấp hai vai trò KHÁC nhau — không token thì lượt sau gỡ im lặng vai trò lượt trước cấp
    [InlineData(true)]  // hai người cấp CÙNG một vai trò — không khoá thì lượt sau vỡ khoá chính app_user_role thành 500
    public async Task TwoUpdatesHoldingTheSameVersion_ExactlyOneWins_TheOtherGets409(bool sameRole)
    {
        var tenant = await _host.CreateTenantAsync("DV-GVT");
        using var client = CreateClient(_host, tenant);
        var seedRole = await SeedRoleIdAsync(client);
        var userId = await CreateUserAsync(client, seedRole);
        var roleA = await CreateRoleAsync(client, "Vai trò A");
        var roleB = sameRole ? roleA : await CreateRoleAsync(client, "Vai trò B");
        var v0 = await GetVersionAsync(client, userId);
        var auditBefore = await RoleAssignAuditRowsAsync(userId);

        var responses = await Task.WhenAll(
            client.PutAsJsonAsync($"{UsersUrl}/{userId}", Body(roleIds: [seedRole, roleA], version: v0)),
            client.PutAsJsonAsync($"{UsersUrl}/{userId}", Body(roleIds: [seedRole, roleB], version: v0)));

        responses.Select(r => r.StatusCode).ShouldBe([HttpStatusCode.OK, HttpStatusCode.Conflict], ignoreOrder: true,
            string.Join(" | ", await Task.WhenAll(responses.Select(r => r.Content.ReadAsStringAsync()))));

        (await ReadEnvelope(responses.Single(r => r.StatusCode == HttpStatusCode.Conflict))).Error!.Code
            .ShouldBe(CommonErrors.ConcurrencyConflict.Code);

        // Trạng thái cuối = đúng tập của bên thắng, không phải hợp của hai bên.
        var winnerRole = responses[0].StatusCode == HttpStatusCode.OK ? roleA : roleB;
        (await RoleIdsInDatabaseAsync(userId)).ShouldBe([seedRole, winnerRole], ignoreOrder: true);

        // Lượt thua không ghi gì — kể cả dòng nhật ký.
        (await RoleAssignAuditRowsAsync(userId)).ShouldBe(auditBefore + 1);
        (await StampInDatabaseAsync(userId)).ShouldNotBe(v0);
    }

    [Fact]
    public async Task StaleVersion_Returns409_AndChangesNothing()
    {
        var tenant = await _host.CreateTenantAsync("DV-GVT");
        using var client = CreateClient(_host, tenant);
        var seedRole = await SeedRoleIdAsync(client);
        var userId = await CreateUserAsync(client, seedRole);
        var roleA = await CreateRoleAsync(client, "Vai trò A");
        var roleB = await CreateRoleAsync(client, "Vai trò B");
        var v0 = await GetVersionAsync(client, userId);

        var first = await client.PutAsJsonAsync($"{UsersUrl}/{userId}", Body(roleIds: [seedRole, roleA], version: v0));
        first.StatusCode.ShouldBe(HttpStatusCode.OK, await first.Content.ReadAsStringAsync());
        var v1 = await StampInDatabaseAsync(userId);
        v1.ShouldNotBe(v0, "đổi tập vai trò phải đổi token của tài khoản (users.md §7 ràng buộc 1)");
        var auditAfterFirst = await RoleAssignAuditRowsAsync(userId);

        var stale = await client.PutAsJsonAsync($"{UsersUrl}/{userId}", Body(roleIds: [seedRole, roleB], version: v0));

        stale.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        (await ReadEnvelope(stale)).Error!.Code.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        (await RoleIdsInDatabaseAsync(userId)).ShouldBe([seedRole, roleA], ignoreOrder: true);
        (await StampInDatabaseAsync(userId)).ShouldBe(v1);
        (await RoleAssignAuditRowsAsync(userId)).ShouldBe(auditAfterFirst);
    }

    // users.md §7 ràng buộc 3: PUT không đổi vai trò nào VẪN so version.
    [Fact]
    public async Task SameRoleSet_StillComparesTheVersion_AndWritesNoRoleAuditRow()
    {
        var tenant = await _host.CreateTenantAsync("DV-GVT");
        using var client = CreateClient(_host, tenant);
        var seedRole = await SeedRoleIdAsync(client);
        var userId = await CreateUserAsync(client, seedRole);
        var current = await GetVersionAsync(client, userId);
        var auditBefore = await RoleAssignAuditRowsAsync(userId);

        var stale = await client.PutAsJsonAsync($"{UsersUrl}/{userId}", Body(roleIds: [seedRole], version: "khong-khop"));
        stale.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        (await ReadEnvelope(stale)).Error!.Code.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        (await StampInDatabaseAsync(userId)).ShouldBe(current);

        var matching = await client.PutAsJsonAsync($"{UsersUrl}/{userId}", Body(roleIds: [seedRole], version: current));
        matching.StatusCode.ShouldBe(HttpStatusCode.OK, await matching.Content.ReadAsStringAsync());
        (await RoleAssignAuditRowsAsync(userId)).ShouldBe(auditBefore, "không dòng app_user_role nào đổi thì không có dòng nhật ký");
    }

    [Fact]
    public async Task MissingVersion_Returns409_AndChangesNothing()
    {
        var tenant = await _host.CreateTenantAsync("DV-GVT");
        using var client = CreateClient(_host, tenant);
        var seedRole = await SeedRoleIdAsync(client);
        var userId = await CreateUserAsync(client, seedRole);
        var roleA = await CreateRoleAsync(client, "Vai trò A");
        var current = await GetVersionAsync(client, userId);

        var response = await client.PutAsJsonAsync($"{UsersUrl}/{userId}",
            new { email = "an@vd.vn", fullName = "Nguyễn Văn An", roleIds = new[] { seedRole, roleA } });

        response.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        (await ReadEnvelope(response)).Error!.Code.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        (await RoleIdsInDatabaseAsync(userId)).ShouldBe([seedRole]);
        (await StampInDatabaseAsync(userId)).ShouldBe(current);
    }

    // Luật S34: tài khoản không mang cờ cần ít nhất một vai trò — rỗng là 400 trên RoleIds, không gỡ gì.
    [Fact]
    public async Task EmptyRoleIds_ForAnAccountWithoutTheFlag_Returns400_OnRoleIds_AndChangesNothing()
    {
        var tenant = await _host.CreateTenantAsync("DV-GVT");
        using var client = CreateClient(_host, tenant);
        var seedRole = await SeedRoleIdAsync(client);
        var userId = await CreateUserAsync(client, seedRole);
        var current = await GetVersionAsync(client, userId);

        var response = await client.PutAsJsonAsync($"{UsersUrl}/{userId}", Body(roleIds: [], version: current));
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await response.Content.ReadAsStringAsync());
        error.Code.ShouldBe(CommonErrors.ValidationFailed.Code);
        error.FieldErrors!["RoleIds"].Single().Code.ShouldBe(CommonErrors.Required.Code);
        (await RoleIdsInDatabaseAsync(userId)).ShouldBe([seedRole]);
        (await StampInDatabaseAsync(userId)).ShouldBe(current);
    }

    // roleIds KHÔNG gửi: 400, không thành lệnh gỡ hết vai trò (users.md §6).
    [Fact]
    public async Task MissingRoleIds_Returns400_AndRemovesNothing()
    {
        var tenant = await _host.CreateTenantAsync("DV-GVT");
        using var client = CreateClient(_host, tenant);
        var seedRole = await SeedRoleIdAsync(client);
        var userId = await CreateUserAsync(client, seedRole);
        var current = await GetVersionAsync(client, userId);

        var response = await client.PutAsJsonAsync($"{UsersUrl}/{userId}",
            new { email = "an@vd.vn", fullName = "Nguyễn Văn An", version = current });

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await response.Content.ReadAsStringAsync());
        (await RoleIdsInDatabaseAsync(userId)).ShouldBe([seedRole]);
    }

    // users.md §7 mục "Nhật ký kiểm toán": sửa có đổi vai trò sinh dòng role_assign; đổi họ tên sinh dòng update.
    [Fact]
    public async Task ChangingProfileAndRoles_WritesAnUpdateRowAndARoleAssignRow_InOneTransaction()
    {
        var tenant = await _host.CreateTenantAsync("DV-GVT");
        using var client = CreateClient(_host, tenant);
        var seedRole = await SeedRoleIdAsync(client);
        var userId = await CreateUserAsync(client, seedRole);
        var roleA = await CreateRoleAsync(client, "Vai trò A");
        var v0 = await GetVersionAsync(client, userId);
        var assignBefore = await RoleAssignAuditRowsAsync(userId);
        var updateBefore = await AuditRowsAsync(UserUpdateAction, userId);

        var response = await client.PutAsJsonAsync($"{UsersUrl}/{userId}",
            new { email = "an.moi@vd.vn", fullName = "Nguyễn Văn An (mới)", roleIds = new[] { seedRole, roleA }, version = v0 });

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        (await RoleAssignAuditRowsAsync(userId)).ShouldBe(assignBefore + 1);
        (await AuditRowsAsync(UserUpdateAction, userId)).ShouldBe(updateBefore + 1);
        (await RoleIdsInDatabaseAsync(userId)).ShouldBe([seedRole, roleA], ignoreOrder: true);
    }

    // Vai trò vừa bị xoá giữa lúc đọc và lúc ghi: 422 ROLE_NOT_FOUND, không phải 500 — phép kiểm ngoài khoá của handler cho qua
    // một vai trò đã có; ở đây gửi hẳn một id không tồn tại để chứng minh mã lỗi và việc không ghi gì (nợ E17 có test riêng).
    [Fact]
    public async Task AddingARoleThatDoesNotExist_Returns422RoleNotFound_AndChangesNothing()
    {
        var tenant = await _host.CreateTenantAsync("DV-GVT");
        using var client = CreateClient(_host, tenant);
        var seedRole = await SeedRoleIdAsync(client);
        var userId = await CreateUserAsync(client, seedRole);
        var v0 = await GetVersionAsync(client, userId);
        var ghost = Guid.NewGuid();

        var response = await client.PutAsJsonAsync($"{UsersUrl}/{userId}", Body(roleIds: [seedRole, ghost], version: v0));
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe(HttpStatusCode.UnprocessableEntity, await response.Content.ReadAsStringAsync());
        error.Code.ShouldBe("CORE.USER.ROLE_NOT_FOUND");
        error.MessageParams!["RoleId"].ShouldBe(ghost.ToString());
        (await RoleIdsInDatabaseAsync(userId)).ShouldBe([seedRole]);
        (await StampInDatabaseAsync(userId)).ShouldBe(v0);
    }

    // ---- Hạ tầng của test --------------------------------------------------------------------

    private static object Body(Guid[] roleIds, string? version)
        => new { email = "an@vd.vn", fullName = "Nguyễn Văn An", roleIds, version };

    private static async Task<Guid> CreateUserAsync(HttpClient client, params Guid[] roleIds)
    {
        var response = await client.PostAsJsonAsync(UsersUrl, new
        {
            userName = "an.nv",
            email = "an@vd.vn",
            fullName = "Nguyễn Văn An",
            tempPassword = B4DockerHost.Password,
            roleIds,
        });
        response.StatusCode.ShouldBe(HttpStatusCode.Created, await response.Content.ReadAsStringAsync());
        return (await ReadEnvelope(response)).Data.GetProperty("id").GetGuid();
    }

    // `version` lấy từ GET chi tiết — đúng đường FE lấy token (users.md §6: "token nhận từ GET gần nhất").
    private static async Task<string> GetVersionAsync(HttpClient client, Guid userId)
    {
        var response = await client.GetAsync($"{UsersUrl}/{userId}");
        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        return (await ReadEnvelope(response)).Data.GetProperty("version").GetString()!;
    }

    // Vai trò seed (không phải hệ thống) của FakeTenantSeedSource.
    private static async Task<Guid> SeedRoleIdAsync(HttpClient client)
    {
        var response = await client.GetAsync(RolesUrl);
        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        return (await ReadEnvelope(response)).Data.GetProperty("items").EnumerateArray()
            .Single(i => i.GetProperty("name").GetString() == FakeTenantSeedSource.RoleName)
            .GetProperty("id").GetGuid();
    }

    private static async Task<Guid> CreateRoleAsync(HttpClient client, string name)
    {
        var response = await client.PostAsJsonAsync(RolesUrl, new { name });
        response.StatusCode.ShouldBe(HttpStatusCode.Created, await response.Content.ReadAsStringAsync());
        return (await ReadEnvelope(response)).Data.GetProperty("id").GetGuid();
    }

    // Đọc THẲNG qua Npgsql — độc lập với bộ lọc và interceptor của chính code đang test.
    private Task<IReadOnlyList<Guid>> RoleIdsInDatabaseAsync(Guid userId)
        => db.QueryAsync("SELECT role_id FROM core.app_user_role WHERE user_id = @id", r => r.GetGuid(0), new NpgsqlParameter("id", userId));

    private async Task<string> StampInDatabaseAsync(Guid userId)
        => (await db.QueryAsync("SELECT concurrency_stamp FROM core.app_user WHERE id = @id", r => r.GetString(0), new NpgsqlParameter("id", userId)))
            .ShouldHaveSingleItem();

    private Task<long> RoleAssignAuditRowsAsync(Guid userId) => AuditRowsAsync(RoleAssignAction, userId);

    private Task<long> AuditRowsAsync(string actionCode, Guid userId)
        => db.CountAsync(
            "SELECT count(*) FROM core.audit_log WHERE action_code = @code AND target_id = @id",
            new NpgsqlParameter("code", actionCode), new NpgsqlParameter("id", userId.ToString()));
}
