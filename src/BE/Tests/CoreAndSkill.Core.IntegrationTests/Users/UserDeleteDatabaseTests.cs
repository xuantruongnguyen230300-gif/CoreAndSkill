using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using CoreAndSkill.Core.Application.Auth;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.IntegrationTests.Support;
using MediatR;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Users;

// Xoá mềm người dùng trên PostgreSQL THẬT — docs/contracts/users.md §10, ADR-0154 quyết định 2, 3 và bảng chuyển tiếp hàng 2. Thứ chỉ
// database thật chứng minh được: script 0011 thêm cột, bộ lọc SoftDeleteKey trên AppUser chạy ở MỌI đường đọc — danh sách, chi tiết,
// tệp xuất, UserManager của đăng nhập, phép kiểm phiên —, phép kiểm trùng tên đăng nhập vẫn thấy tài khoản đã xoá, email được giải
// phóng, vai trò gỡ qua ChangeTracker để lại nhật ký và không còn chặn xoá vai trò. Luật E3 không dò AppUser; lớp này là chốt thay.
//
// Cần Docker daemon (PostgresFixture). Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class UserDeleteDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string TenantCode = "DV-XOA";
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private B4DockerHost _host = null!;
    private TestTenant _tenant = null!;

    public async Task InitializeAsync()
    {
        await db.ResetAsync();
        _host = new B4DockerHost(db.ConnectionString);
        _tenant = await _host.CreateTenantAsync(TenantCode);
    }

    public async Task DisposeAsync() => await _host.DisposeAsync();

    private Task<T> AsAdmin<T>(Func<ISender, Task<T>> action)
        => _host.AsAsync(_tenant, sp => action(sp.GetRequiredService<ISender>()));

    // roleIds bắt buộc (luật S34): không truyền thì dùng vai trò seed có sẵn của đơn vị.
    private async Task<Guid> CreateUserAsync(string userName, string email, params Guid[] roleIds)
    {
        Guid[] effective = roleIds.Length > 0 ? roleIds : new[] { await _host.SeedRoleIdAsync(_tenant) };
        var created = await AsAdmin(s => s.Send(new CreateUserCommand(userName, email, $"Họ {userName}", B4DockerHost.Password, effective)));
        created.IsSuccess.ShouldBeTrue(created.Error?.Code);
        return created.Value.Id;
    }

    private async Task<Guid> CreateRoleAsync(string name)
    {
        var created = await AsAdmin(s => s.Send(new CreateRoleCommand(name)));
        created.IsSuccess.ShouldBeTrue(created.Error?.Code);
        return created.Value.Id;
    }

    private async Task<string> VersionOf(Guid userId)
    {
        var user = await AsAdmin(s => s.Send(new GetUserByIdQuery(userId)));
        user.IsSuccess.ShouldBeTrue(user.Error?.Code);
        return user.Value.Version;
    }

    private async Task DeleteAsync(Guid userId)
    {
        var deleted = await AsAdmin(s => s.Send(new DeleteUserCommand(userId)));
        deleted.IsSuccess.ShouldBeTrue(deleted.Error?.Code);
    }

    private sealed record Row(bool IsDeleted, string? Email, string? NormalizedEmail, string SecurityStamp, string UserName);

    private async Task<Row> ReadRowAsync(Guid userId)
        => (await db.QueryAsync(
            "SELECT is_deleted, email, normalized_email, security_stamp, user_name FROM core.app_user WHERE id = @id",
            r => new Row(r.GetBoolean(0), r.IsDBNull(1) ? null : r.GetString(1), r.IsDBNull(2) ? null : r.GetString(2), r.GetString(3), r.GetString(4)),
            new NpgsqlParameter("id", userId))).ShouldHaveSingleItem();

    // ---- Xoá làm gì (§10 "Ghi chú — xoá làm gì") ----------------------------------------------------

    [Fact]
    public async Task Delete_MarksTheRow_FreesTheEmail_RotatesTheStamp_AndKeepsTheUserName()
    {
        var userId = await CreateUserAsync("an.nv", "an@vd.vn");
        var before = await ReadRowAsync(userId);

        await DeleteAsync(userId);

        var after = await ReadRowAsync(userId);
        before.IsDeleted.ShouldBeFalse("chống test rỗng: cột mới có DEFAULT false");
        after.IsDeleted.ShouldBeTrue();
        after.Email.ShouldBeNull();
        after.NormalizedEmail.ShouldBeNull();
        after.SecurityStamp.ShouldNotBe(before.SecurityStamp);
        after.UserName.ShouldBe("an.nv", "dòng còn giữ tên đăng nhập — vết created_by trỏ về nó (ADR-0154 quyết định 3)");
    }

    [Fact]
    public async Task Delete_RemovesEveryRole_AndWritesOneDeleteRowAndOneRoleAssignRow_WithTheRevokedRole()
    {
        var roleId = await CreateRoleAsync("Kế toán");
        var userId = await CreateUserAsync("an.nv", "an@vd.vn", roleId);

        await DeleteAsync(userId);

        (await db.QueryAsync("SELECT count(*) FROM core.app_user_role WHERE user_id = @id", r => r.GetInt64(0), new NpgsqlParameter("id", userId)))
            .ShouldHaveSingleItem().ShouldBe(0L);

        var rows = await db.QueryAsync(
            "SELECT action_code, after_value::text FROM core.audit_log WHERE target_id = @id AND action_code IN ('core.user.delete', 'core.user.role_assign') ORDER BY occurred_at, action_code",
            r => (Action: r.GetString(0), After: r.IsDBNull(1) ? null : r.GetString(1)),
            new NpgsqlParameter("id", userId.ToString()));

        rows.Count(r => r.Action == "core.user.delete").ShouldBe(1);
        var revoke = rows.Where(r => r.Action == "core.user.role_assign").Last(); // dòng đầu là của lần tạo kèm vai trò
        using var after = JsonDocument.Parse(revoke.After!);
        after.RootElement.GetProperty("revoked").EnumerateArray().Select(e => e.GetProperty("id").GetGuid()).ShouldBe([roleId]);
        after.RootElement.GetProperty("granted").GetArrayLength().ShouldBe(0);
    }

    // Vai trò còn gắn thì tài khoản đã xoá vẫn bị đếm ở CORE.ROLE.IN_USE — ADR-0154 phương án G.
    [Fact]
    public async Task DeletingARole_OnceHeldOnlyByADeletedUser_IsNotInUse()
    {
        var roleId = await CreateRoleAsync("Kế toán");
        var userId = await CreateUserAsync("an.nv", "an@vd.vn", roleId);
        (await AsAdmin(s => s.Send(new DeleteRoleCommand(roleId)))).Error?.Code.ShouldBe("CORE.ROLE.IN_USE", "chống test rỗng: trước khi xoá người, vai trò đang dùng");

        await DeleteAsync(userId);

        var deleteRole = await AsAdmin(s => s.Send(new DeleteRoleCommand(roleId)));
        deleteRole.IsSuccess.ShouldBeTrue(deleteRole.Error?.Code);
    }

    // ---- Tài khoản đã xoá là tài khoản không tồn tại (§10) ------------------------------------------

    [Fact]
    public async Task ADeletedUser_IsAbsentFromTheList_TheDetail_AndTheExport()
    {
        var keptId = await CreateUserAsync("binh.tt", "binh@vd.vn");
        var deletedId = await CreateUserAsync("an.nv", "an@vd.vn");
        await DeleteAsync(deletedId);

        var list = await AsAdmin(s => s.Send(new GetUsersListQuery(PageSize: 100)));
        list.Value.Items.Select(u => u.Id).ShouldContain(keptId, "chống test rỗng");
        list.Value.Items.Select(u => u.Id).ShouldNotContain(deletedId);

        (await AsAdmin(s => s.Send(new GetUserByIdQuery(deletedId)))).Error!.Code.ShouldBe("CORE.USER.NOT_FOUND");

        var csv = await _host.AsAsync(_tenant, async sp =>
        {
            var file = await sp.GetRequiredService<ISender>().Send(new ExportUsersCommand(ExportFormats.Csv, Columns: ["userName"]));
            file.IsSuccess.ShouldBeTrue(file.Error?.Code);
            using var output = new MemoryStream();
            await file.Value.WriteToAsync(output, CancellationToken.None);
            return Encoding.UTF8.GetString(output.ToArray());
        });
        csv.ShouldContain("binh.tt");
        csv.ShouldNotContain("an.nv");
    }

    public static TheoryData<string> WritesById => new()
    {
        "lock", "unlock", "reset-password", "update", "delete",
    };

    // Mọi lệnh ghi theo id trả 404 NOT_FOUND cho tài khoản đã xoá — cùng mã với id không có, không lộ tài khoản từng có.
    [Theory]
    [MemberData(nameof(WritesById))]
    public async Task EveryWriteById_OnADeletedUser_IsNotFound(string write)
    {
        var userId = await CreateUserAsync("an.nv", "an@vd.vn");
        var version = await VersionOf(userId);
        await DeleteAsync(userId);

        var result = await AsAdmin(s => write switch
        {
            "lock" => s.Send(new LockUserCommand(userId, version)),
            "unlock" => s.Send(new UnlockUserCommand(userId, version)),
            "reset-password" => s.Send(new ResetPasswordCommand(userId, "Khac-Passw0rd-9", version)),
            "update" => s.Send(new UpdateUserCommand(userId, "moi@vd.vn", "Tên mới", [Guid.NewGuid()], version)),
            _ => s.Send(new DeleteUserCommand(userId)),
        });

        result.Error!.Code.ShouldBe("CORE.USER.NOT_FOUND", write);
    }

    // ---- Tên đăng nhập giữ, email giải phóng (ADR-0154 quyết định 3) --------------------------------

    [Fact]
    public async Task RecreatingTheSameUserName_IsUserNameDuplicated_409()
    {
        var userId = await CreateUserAsync("an.nv", "an@vd.vn");
        await DeleteAsync(userId);

        var seedRole = await _host.SeedRoleIdAsync(_tenant);
        var again = await AsAdmin(s => s.Send(new CreateUserCommand("an.nv", "khac@vd.vn", "Người mới", B4DockerHost.Password, [seedRole])));

        again.Error!.Code.ShouldBe("CORE.USER.USERNAME_DUPLICATED");
        again.Error.Type.ShouldBe(CoreAndSkill.Core.Domain.Common.ErrorType.Conflict);
        again.Error.Params["UserName"].ShouldBe("an.nv");
    }

    [Fact]
    public async Task RecreatingWithTheSameEmail_Succeeds()
    {
        var userId = await CreateUserAsync("an.nv", "an@vd.vn");
        await DeleteAsync(userId);

        var seedRole = await _host.SeedRoleIdAsync(_tenant);
        var again = await AsAdmin(s => s.Send(new CreateUserCommand("an.nguyen", "an@vd.vn", "Nguyễn An", B4DockerHost.Password, [seedRole])));

        again.IsSuccess.ShouldBeTrue(again.Error?.Code);
    }

    // ---- Đăng nhập và phiên (§10, auth.md §3) ----------------------------------------------------------

    [Fact]
    public async Task LoggingIn_AsADeletedUser_WithTheRightPassword_IsInvalidCredentials()
    {
        var userId = await CreateUserAsync("an.nv", "an@vd.vn");

        (await LoginAsync("an.nv")).IsSuccess.ShouldBeTrue("chống test rỗng: trước khi xoá, đúng mật khẩu thì vào được");

        await DeleteAsync(userId);

        var login = await LoginAsync("an.nv");
        login.Error!.Code.ShouldBe("CORE.AUTH.INVALID_CREDENTIALS", "nhánh 'không có tài khoản' — không LOCKED_OUT, không lộ tài khoản từng có");
    }

    private async Task<CoreAndSkill.Core.Domain.Common.Result<LoginOutcome>> LoginAsync(string userName)
    {
        using var scope = _host.Services.CreateScope();
        return await scope.ServiceProvider.GetRequiredService<ISender>().Send(new LoginCommand(TenantCode, userName, B4DockerHost.Password));
    }

    // Phiên đang mở — cookie thật, phép kiểm security stamp thật ở mỗi request: request kế tiếp sau khi xoá trả 401.
    [Fact]
    public async Task AnOpenSession_OfADeletedUser_Gets401_OnItsNextRequest()
    {
        var userId = await CreateUserAsync("an.nv", "an@vd.vn");
        using var client = _host.Factory.CreateHttpsClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false, HandleCookies = true });

        var token = (await client.GetFromJsonAsync<JsonElement>("/api/v1/core/antiforgery/token", Json)).GetProperty("data").GetProperty("token").GetString()!;
        using var login = new HttpRequestMessage(HttpMethod.Post, "/api/v1/core/auth/login")
        {
            Content = JsonContent.Create(new { tenantCode = TenantCode, userName = "an.nv", password = B4DockerHost.Password }),
        };
        login.Headers.Add("X-XSRF-TOKEN", token);
        (await client.SendAsync(login)).StatusCode.ShouldBe(HttpStatusCode.OK);
        (await client.GetAsync("/api/v1/core/auth/me")).StatusCode.ShouldBe(HttpStatusCode.OK, "chống test rỗng: phiên đang sống");

        await DeleteAsync(userId);

        var next = await client.GetAsync("/api/v1/core/auth/me");
        next.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
        (await next.Content.ReadFromJsonAsync<JsonElement>(Json)).GetProperty("error").GetProperty("code").GetString()
            .ShouldBe("CORE.AUTH.NOT_AUTHENTICATED");
    }
}
