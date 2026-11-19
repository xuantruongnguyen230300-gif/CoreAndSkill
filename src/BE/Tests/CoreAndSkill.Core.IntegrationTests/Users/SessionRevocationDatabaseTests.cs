using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Infrastructure.Identity;
using CoreAndSkill.Core.IntegrationTests.Support;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Users;

// Luật S35 — mọi phép làm phiên hết hiệu lực theo tài khoản đi qua UserManager.UpdateSecurityStampAsync, đổi cả concurrency_stamp;
// đăng xuất luôn xoá cookie của trình duyệt đang gọi, kể cả khi phép xoay hỏng. docs/contracts/auth.md §4, docs/contracts/users.md §14;
// docs/adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md quyết định 1–3;
// dòng nhật ký — docs/adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md
// quyết định 11.
//
// Đi đủ đường thật: đăng nhập thật qua HTTP phát cookie thật, phép kiểm security stamp thật ở mỗi request, PostgreSQL thật. "Bản sao
// cookie" là bản chụp hũ cookie (CookieBrowser) phát lại ở một "máy khác" — đúng ca lỗ hổng mà ADR-0160 đóng.
//
// Ca tài khoản vận hành đang làm việc trong một đơn vị: OperatorWorkingModeLogoutDatabaseTests.
// Cần Docker daemon (PostgresFixture). Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class SessionRevocationDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string TenantCode = "DV-PHIEN";
    private const string AdminUserName = "admin";
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private readonly RotationSwitch _rotation = new();
    private B4DockerHost _host = null!;
    private TestTenant _tenant = null!;

    public async Task InitializeAsync()
    {
        await db.ResetAsync();
        // Hạn mức đăng nhập theo IP (5/phút) nâng lên: một test đăng nhập vài lần, và thứ cần kiểm không phải 429.
        _host = new B4DockerHost(
            db.ConnectionString,
            extraConfig: new Dictionary<string, string?> { ["Core:RateLimit:LoginPermitLimit"] = "100" },
            configure: services => services.Replace(ServiceDescriptor.Scoped<IIdentityService>(sp =>
                new SwitchableIdentityService(ActivatorUtilities.CreateInstance<IdentityService>(sp), _rotation))));
        _tenant = await _host.CreateTenantAsync(TenantCode);

        // Quản trị đơn vị mới tạo còn cờ buộc đổi mật khẩu — chặn mọi endpoint ngoài bốn đường (auth.md §1.2).
        await ClearMustChangePasswordAsync(AdminUserName);
    }

    public async Task DisposeAsync() => await _host.DisposeAsync();

    // ---- Dựng ----------------------------------------------------------------------------------------

    private CookieBrowser NewBrowser()
        => new(_host.Factory.CreateHttpsClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false, HandleCookies = false }));

    private async Task<Guid> CreateUserAsync(string userName)
    {
        var seedRole = await _host.SeedRoleIdAsync(_tenant);
        var created = await _host.AsAsync(_tenant, sp => sp.GetRequiredService<ISender>()
            .Send(new CreateUserCommand(userName, $"{userName}@vd.vn", $"Họ {userName}", B4DockerHost.Password, [seedRole])));
        created.IsSuccess.ShouldBeTrue(created.Error?.Code);

        await ClearMustChangePasswordAsync(userName);
        return created.Value.Id;
    }

    private async Task ClearMustChangePasswordAsync(string userName)
        => (await db.QueryAsync(
            "UPDATE core.app_user SET must_change_password = false WHERE user_name = @n RETURNING 1",
            r => r.GetInt32(0), new NpgsqlParameter("n", userName))).ShouldHaveSingleItem();

    private async Task<(CookieBrowser Browser, string Csrf)> LoginAsync(string userName)
    {
        var browser = NewBrowser();
        var csrf = await browser.LoginAsync(TenantCode, userName, B4DockerHost.Password);
        browser.Holds(CookieBrowser.SessionCookie).ShouldBeTrue("chống test rỗng: đăng nhập phải phát cookie phiên");
        return (browser, csrf);
    }

    private sealed record StampRow(string SecurityStamp, string ConcurrencyStamp);

    private async Task<StampRow> StampsOf(Guid userId)
        => (await db.QueryAsync(
            "SELECT security_stamp, concurrency_stamp FROM core.app_user WHERE id = @id",
            r => new StampRow(r.GetString(0), r.GetString(1)), new NpgsqlParameter("id", userId))).ShouldHaveSingleItem();

    private sealed record AuditRow(string ActionCode, string ActorDisplay, Guid? ActorUserId, string TargetType, string TargetId, string? TargetDisplay, Guid TenantId);

    private Task<IReadOnlyList<AuditRow>> AuditRowsAsync(string actionCode)
        => db.QueryAsync(
            "SELECT action_code, actor_display, actor_user_id, target_type, target_id, target_display, tenant_id FROM core.audit_log WHERE action_code = @a ORDER BY occurred_at",
            r => new AuditRow(r.GetString(0), r.GetString(1), r.IsDBNull(2) ? null : r.GetGuid(2), r.GetString(3), r.GetString(4), r.IsDBNull(5) ? null : r.GetString(5), r.GetGuid(6)),
            new NpgsqlParameter("a", actionCode));

    private static async Task<string?> ErrorCodeAsync(HttpResponseMessage response)
    {
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(Json);
        return body.TryGetProperty("error", out var error) && error.ValueKind == JsonValueKind.Object ? error.GetProperty("code").GetString() : null;
    }

    private static async Task AssertNotAuthenticatedAsync(HttpResponseMessage response, string because)
    {
        response.StatusCode.ShouldBe(HttpStatusCode.Unauthorized, because);
        (await ErrorCodeAsync(response)).ShouldBe("CORE.AUTH.NOT_AUTHENTICATED", because);
    }

    // ---- Đăng xuất (auth.md §4) -----------------------------------------------------------------------

    [Fact]
    public async Task Logout_KillsACopyOfTheCookie_OnAnotherMachine_AndDeletesTheCallersOwnCookie()
    {
        await CreateUserAsync("an.nv");
        var (browser, csrf) = await LoginAsync("an.nv");
        var copy = browser.Snapshot();
        using (var before = await browser.GetWithCopyAsync("/api/v1/core/auth/me", copy))
            before.StatusCode.ShouldBe(HttpStatusCode.OK, "chống test rỗng: bản sao dùng được TRƯỚC khi đăng xuất");

        using var logout = await browser.PostAsync("/api/v1/core/auth/logout", csrf);

        logout.StatusCode.ShouldBe(HttpStatusCode.OK);
        browser.Holds(CookieBrowser.SessionCookie).ShouldBeFalse("cookie của trình duyệt đang gọi bị xoá");
        using var replay = await browser.GetWithCopyAsync("/api/v1/core/auth/me", copy);
        await AssertNotAuthenticatedAsync(replay, "bản sao cookie ở máy khác chết ở request kế tiếp — lỗ hổng 12 giờ của ADR-0160 đã đóng");
    }

    // Đăng xuất một máy đá mọi máy khác của cùng tài khoản — người dùng chốt "đăng xuất mọi máy" (ADR-0160 Q1).
    [Fact]
    public async Task Logout_OnOneMachine_EndsEverySessionOfThatAccount_NotJustThisOne()
    {
        await CreateUserAsync("an.nv");
        var (machineA, csrfA) = await LoginAsync("an.nv");
        var (machineB, _) = await LoginAsync("an.nv");
        (await machineB.GetAsync("/api/v1/core/auth/me")).StatusCode.ShouldBe(HttpStatusCode.OK, "chống test rỗng");

        (await machineA.PostAsync("/api/v1/core/auth/logout", csrfA)).StatusCode.ShouldBe(HttpStatusCode.OK);

        await AssertNotAuthenticatedAsync(await machineB.GetAsync("/api/v1/core/auth/me"), "máy B cũng bị đá");
    }

    // Phép xoay đổi CẢ concurrency_stamp (quyết định 1) — nên một form sửa đang mở nhận 409, không ghi đè stamp mới bằng stamp cũ.
    [Fact]
    public async Task Logout_RotatesBothStamps_OfTheCallersOwnRow()
    {
        var userId = await CreateUserAsync("an.nv");
        var before = await StampsOf(userId);
        var (browser, csrf) = await LoginAsync("an.nv");
        var afterLogin = await StampsOf(userId);

        (await browser.PostAsync("/api/v1/core/auth/logout", csrf)).StatusCode.ShouldBe(HttpStatusCode.OK);

        var after = await StampsOf(userId);
        after.SecurityStamp.ShouldNotBe(afterLogin.SecurityStamp);
        after.ConcurrencyStamp.ShouldNotBe(afterLogin.ConcurrencyStamp, "luật S35: đổi cả concurrency_stamp");
        before.SecurityStamp.ShouldBe(afterLogin.SecurityStamp, "chống test rỗng: đăng nhập KHÔNG xoay stamp — chỉ đăng xuất xoay");
    }

    // Luật S35 vế 3: lệnh xoay bị ép hỏng mà cookie của trình duyệt đang gọi VẪN bị xoá. Lỗi trả đúng mã; không dòng nhật ký.
    [Fact]
    public async Task Logout_WhenTheRotationFails_StillDeletesTheCallersCookie_AndReportsTheConflict()
    {
        await CreateUserAsync("an.nv");
        var (browser, csrf) = await LoginAsync("an.nv");
        var copy = browser.Snapshot();
        _rotation.Fail = true;

        using var logout = await browser.PostAsync("/api/v1/core/auth/logout", csrf);

        logout.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        (await ErrorCodeAsync(logout)).ShouldBe("CORE.CONCURRENCY.CONFLICT");
        browser.Holds(CookieBrowser.SessionCookie).ShouldBeFalse("người dùng không bao giờ kẹt trong một phiên họ muốn rời");

        // Hệ quả có chủ đích, nói thẳng: lệnh hỏng nên bản sao cookie ở máy khác CÒN sống (ADR-0160 "Đăng xuất có thể hỏng").
        _rotation.Fail = false;
        using var replay = await browser.GetWithCopyAsync("/api/v1/core/auth/me", copy);
        replay.StatusCode.ShouldBe(HttpStatusCode.OK);
        (await AuditRowsAsync("core.user.logout")).ShouldBeEmpty("lệnh hỏng ⇒ transaction không commit ⇒ không dòng nhật ký");
    }

    // ---- Nhật ký đăng nhập, đăng xuất (ADR-0161 quyết định 11) ------------------------------------------

    [Fact]
    public async Task Login_Success_WritesOneLoginRow_ByTheAccountItself_InItsTenant()
    {
        var userId = await CreateUserAsync("an.nv");

        await LoginAsync("an.nv");

        var row = (await AuditRowsAsync("core.user.login")).ShouldHaveSingleItem();
        row.ActorDisplay.ShouldBe("an.nv", "người làm là chính tài khoản vừa qua phép kiểm");
        row.ActorUserId.ShouldBe(userId);
        row.TargetType.ShouldBe("core.user");
        row.TargetId.ShouldBe(userId.ToString());
        row.TargetDisplay.ShouldBe("Họ an.nv");
        row.TenantId.ShouldBe(_tenant.Id);
    }

    // Người dùng chốt: KHÔNG ghi đăng nhập trượt — sai mật khẩu, tên không có, đơn vị không có đều không để lại dòng.
    [Fact]
    public async Task Login_Failures_WriteNoRow()
    {
        await CreateUserAsync("an.nv");
        var browser = NewBrowser();
        var token = await browser.GetCsrfTokenAsync();

        foreach (var (tenant, user, password) in new[] { (TenantCode, "an.nv", "sai-mat-khau"), (TenantCode, "khong.co", B4DockerHost.Password), ("KHONG-CO", "an.nv", B4DockerHost.Password) })
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/core/auth/login") { Content = JsonContent.Create(new { tenantCode = tenant, userName = user, password }) };
            request.Headers.Add("X-XSRF-TOKEN", token);
            using var response = await browser.SendRawAsync(request);
            response.StatusCode.ShouldBe(HttpStatusCode.UnprocessableEntity, $"{tenant}/{user}");
        }

        (await AuditRowsAsync("core.user.login")).ShouldBeEmpty();
    }

    [Fact]
    public async Task Logout_WritesOneLogoutRow_ByTheAccountItself()
    {
        var userId = await CreateUserAsync("an.nv");
        var (browser, csrf) = await LoginAsync("an.nv");

        (await browser.PostAsync("/api/v1/core/auth/logout", csrf)).StatusCode.ShouldBe(HttpStatusCode.OK);

        var row = (await AuditRowsAsync("core.user.logout")).ShouldHaveSingleItem();
        row.ActorDisplay.ShouldBe("an.nv");
        row.ActorUserId.ShouldBe(userId);
        row.TargetType.ShouldBe("core.user");
        row.TargetId.ShouldBe(userId.ToString());
        row.TenantId.ShouldBe(_tenant.Id);
    }

    // ---- Buộc đăng xuất (users.md §14) -----------------------------------------------------------------

    [Fact]
    public async Task RevokeSessions_KillsTheTargetsCopies_LetsItLogInAgain_AndLeavesTheCallerAlone()
    {
        var targetId = await CreateUserAsync("binh.tt");
        var (target, _) = await LoginAsync("binh.tt");
        var copy = target.Snapshot();
        var (admin, adminCsrf) = await LoginAsync(AdminUserName);
        var before = await StampsOf(targetId);

        using var revoke = await admin.PostAsync($"/api/v1/core/users/{targetId}/revoke-sessions", adminCsrf);

        revoke.StatusCode.ShouldBe(HttpStatusCode.OK);
        (await revoke.Content.ReadFromJsonAsync<JsonElement>(Json)).GetProperty("data").ValueKind.ShouldBe(JsonValueKind.Null);
        await AssertNotAuthenticatedAsync(await target.GetAsync("/api/v1/core/auth/me"), "phiên của chính người bị buộc đăng xuất");
        await AssertNotAuthenticatedAsync(await target.GetWithCopyAsync("/api/v1/core/auth/me", copy), "bản sao cookie của người đó");
        (await admin.GetAsync("/api/v1/core/auth/me")).StatusCode.ShouldBe(HttpStatusCode.OK, "người gọi không bị đá");

        var after = await StampsOf(targetId);
        after.SecurityStamp.ShouldNotBe(before.SecurityStamp);
        after.ConcurrencyStamp.ShouldNotBe(before.ConcurrencyStamp, "đổi cả version — FE tải lại danh sách (users.md §14)");

        // Khác Khoá: người đó đăng nhập lại được NGAY.
        var (again, _) = await LoginAsync("binh.tt");
        (await again.GetAsync("/api/v1/core/auth/me")).StatusCode.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task RevokeSessions_WritesOneSessionRevokeRow_ByTheCaller_OnTheTarget()
    {
        var targetId = await CreateUserAsync("binh.tt");
        var (admin, adminCsrf) = await LoginAsync(AdminUserName);

        (await admin.PostAsync($"/api/v1/core/users/{targetId}/revoke-sessions", adminCsrf)).StatusCode.ShouldBe(HttpStatusCode.OK);

        var row = (await AuditRowsAsync("core.user.session_revoke")).ShouldHaveSingleItem();
        row.ActorDisplay.ShouldBe(AdminUserName);
        row.ActorUserId.ShouldBe(_tenant.AdminUserId);
        row.TargetType.ShouldBe("core.user");
        row.TargetId.ShouldBe(targetId.ToString());
        row.TargetDisplay.ShouldBe("Họ binh.tt");
    }

    // Luật 3 của Khoá — đích là chính người gọi: 422, dùng Đăng xuất thay vì buộc đăng xuất chính mình; không xoay gì.
    [Fact]
    public async Task RevokeSessions_OnYourself_Is422CannotLockSelf_AndRotatesNothing()
    {
        var (admin, adminCsrf) = await LoginAsync(AdminUserName);
        var before = await StampsOf(_tenant.AdminUserId);

        using var response = await admin.PostAsync($"/api/v1/core/users/{_tenant.AdminUserId}/revoke-sessions", adminCsrf);

        response.StatusCode.ShouldBe(HttpStatusCode.UnprocessableEntity);
        (await ErrorCodeAsync(response)).ShouldBe("CORE.USER.CANNOT_LOCK_SELF");
        (await StampsOf(_tenant.AdminUserId)).ShouldBe(before);
        (await AuditRowsAsync("core.user.session_revoke")).ShouldBeEmpty();
    }

    [Fact]
    public async Task RevokeSessions_OnAnUnknownId_Is404UserNotFound()
    {
        var (admin, adminCsrf) = await LoginAsync(AdminUserName);

        using var response = await admin.PostAsync($"/api/v1/core/users/{Guid.NewGuid()}/revoke-sessions", adminCsrf);

        response.StatusCode.ShouldBe(HttpStatusCode.NotFound);
        (await ErrorCodeAsync(response)).ShouldBe("CORE.USER.NOT_FOUND");
    }

    // Luật 4 của Khoá — đích mang cờ bypass: không ai trong đơn vị buộc đăng xuất được nó. Người gọi ở đây có quyền Khoá (qua vai
    // trò) nhưng không mang cờ; quản trị đơn vị (đích) mang cờ ⇒ 403 như Khoá, và stamp của quản trị không đổi.
    [Fact]
    public async Task RevokeSessions_OnAnAccountCarryingTheBypassFlag_Is403_AndTheAdminSessionSurvives()
    {
        var (admin, _) = await LoginAsync(AdminUserName);
        var lockerId = await CreateUserWithLockPermissionAsync("khoa.nv");
        var (locker, lockerCsrf) = await LoginAsync("khoa.nv");
        var before = await StampsOf(_tenant.AdminUserId);

        using var response = await locker.PostAsync($"/api/v1/core/users/{_tenant.AdminUserId}/revoke-sessions", lockerCsrf);

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
        (await ErrorCodeAsync(response)).ShouldBe("CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN");
        (await StampsOf(_tenant.AdminUserId)).ShouldBe(before);
        (await admin.GetAsync("/api/v1/core/auth/me")).StatusCode.ShouldBe(HttpStatusCode.OK);
        lockerId.ShouldNotBe(Guid.Empty);
    }

    // Thiếu core.user.lock ⇒ 403 FORBIDDEN của lớp phân quyền — vai trò seed chỉ có core.user.read.
    [Fact]
    public async Task RevokeSessions_WithoutTheLockPermission_Is403Forbidden()
    {
        var targetId = await CreateUserAsync("binh.tt");
        await CreateUserAsync("an.nv");
        var (caller, callerCsrf) = await LoginAsync("an.nv");
        var before = await StampsOf(targetId);

        using var response = await caller.PostAsync($"/api/v1/core/users/{targetId}/revoke-sessions", callerCsrf);

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
        (await ErrorCodeAsync(response)).ShouldBe("CORE.AUTH.FORBIDDEN");
        (await StampsOf(targetId)).ShouldBe(before);
    }

    // ---- Phép xoay không bị một lượt sửa song song ghi đè (quyết định 1) -----------------------------------

    // Đúng lỗ mà phương án F của ADR-0160 mở: một lượt UpdateAsync đọc tài khoản TRƯỚC lúc xoay, lưu SAU đó. Vì xoay đổi cả
    // concurrency_stamp nên lượt lưu nhận ConcurrencyFailure, và stamp trong database SAU CÙNG là stamp mới của phép xoay —
    // không phải stamp cũ mà lượt sửa đang cầm (thế là phiên đã huỷ sống lại, không lỗi nào báo).
    [Fact]
    public async Task AnUpdateThatReadBeforeTheRevoke_AndSavesAfterIt_IsAConflict_AndTheNewStampSurvives()
    {
        var targetId = await CreateUserAsync("binh.tt");
        var original = await StampsOf(targetId);

        var (updateResult, finalStamps, rotatedStamps) = await _host.AsAsync(_tenant, async _ =>
        {
            using var staleScope = _host.Services.CreateScope();
            var staleUsers = staleScope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();
            var stale = await staleUsers.FindByIdAsync(targetId.ToString());
            stale.ShouldNotBeNull();

            var revoked = await _host.AsAsync(_tenant, sp => sp.GetRequiredService<ISender>().Send(new RevokeUserSessionsCommand(targetId)));
            revoked.IsSuccess.ShouldBeTrue(revoked.Error?.Code);
            var rotated = await StampsOf(targetId);

            stale.PhoneNumber = "0911222333";
            var result = await staleUsers.UpdateAsync(stale);
            return (result, await StampsOf(targetId), rotated);
        });

        rotatedStamps.SecurityStamp.ShouldNotBe(original.SecurityStamp, "chống test rỗng: phép xoay đã đổi stamp");
        updateResult.Succeeded.ShouldBeFalse();
        updateResult.Errors.ShouldContain(e => e.Code == "ConcurrencyFailure");
        finalStamps.SecurityStamp.ShouldBe(rotatedStamps.SecurityStamp, "stamp mới của phép xoay không bị ghi đè bằng stamp cũ");
    }

    // Xung đột ở phép xoay, lần thử lại duy nhất qua: ca "một lượt ghi chen giữa lúc đọc và lúc ghi". Dựng bằng cách để một lượt ghi
    // khác đổi concurrency_stamp NGAY SAU lần đọc đầu tiên — qua một UserManager thứ hai, đã commit.
    [Fact]
    public async Task ARotationThatLosesTheRaceOnce_ReadsAgain_AndStillRotatesTheStamp()
    {
        var targetId = await CreateUserAsync("binh.tt");
        var original = await StampsOf(targetId);

        var result = await _host.AsAsync(_tenant, async sp =>
        {
            var identity = sp.GetRequiredService<IIdentityService>();

            // Một lượt ghi khác đã commit từ lúc đọc cuối: đổi concurrency_stamp bằng SQL. Lần xoay đầu mang stamp đọc từ lần
            // FindByIdAsync đầu — nên để chắc nó đọc TRƯỚC khi stamp đổi, ta nạp bản ghi vào bộ theo dõi của phạm vi này trước.
            var users = sp.GetRequiredService<UserManager<AppUser>>();
            (await users.FindByIdAsync(targetId.ToString())).ShouldNotBeNull();
            (await db.QueryAsync(
                "UPDATE core.app_user SET concurrency_stamp = @s WHERE id = @id RETURNING 1",
                r => r.GetInt32(0), new NpgsqlParameter("s", Guid.NewGuid().ToString()), new NpgsqlParameter("id", targetId))).ShouldHaveSingleItem();

            return await identity.RevokeSessionsAsync(targetId, CancellationToken.None);
        });

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
        (await StampsOf(targetId)).SecurityStamp.ShouldNotBe(original.SecurityStamp, "lần thử lại đã đọc bản mới từ database và xoay thành công");
    }

    // ---- Dựng thêm ---------------------------------------------------------------------------------

    // Người có core.user.lock qua một vai trò — để kiểm luật 4 (đích mang cờ) mà không dùng chính tài khoản mang cờ làm người gọi.
    private async Task<Guid> CreateUserWithLockPermissionAsync(string userName)
    {
        var role = await _host.AsAsync(_tenant, sp => sp.GetRequiredService<ISender>().Send(new CoreAndSkill.Core.Application.Roles.CreateRoleCommand("Khoá người dùng")));
        role.IsSuccess.ShouldBeTrue(role.Error?.Code);

        // Cấp quyền vào vai trò: ghi thẳng một dòng ánh xạ — cùng cách các test khác dựng vai trò có quyền cụ thể.
        (await db.QueryAsync(
            """
            INSERT INTO core.role_permission (id, tenant_id, role_id, permission_id, is_deleted)
            SELECT gen_random_uuid(), @t, @r, p.id, false FROM core.permission p WHERE p.code IN ('core.user.lock', 'core.user.read')
            RETURNING 1
            """,
            r => r.GetInt32(0), new NpgsqlParameter("t", _tenant.Id), new NpgsqlParameter("r", role.Value.Id))).Count.ShouldBe(2);

        var created = await _host.AsAsync(_tenant, sp => sp.GetRequiredService<ISender>()
            .Send(new CreateUserCommand(userName, $"{userName}@vd.vn", $"Họ {userName}", B4DockerHost.Password, [role.Value.Id])));
        created.IsSuccess.ShouldBeTrue(created.Error?.Code);
        await ClearMustChangePasswordAsync(userName);
        return created.Value.Id;
    }

    // Công tắc ép phép xoay hỏng — của MỘT test, đọc ở lúc gọi.
    private sealed class RotationSwitch
    {
        public volatile bool Fail;
    }

    // Bọc IIdentityService thật; chỉ RevokeSessionsAsync đổi hành vi khi công tắc bật — mọi thứ còn lại (đăng nhập, kiểm phiên) là thật.
    private sealed class SwitchableIdentityService(IIdentityService inner, RotationSwitch rotation) : IIdentityService
    {
        public Task<Result<CredentialCheck>> CheckCredentialsAsync(string userName, string password, CancellationToken ct)
            => inner.CheckCredentialsAsync(userName, password, ct);

        public Task SimulateCredentialCheckAsync(string password, CancellationToken ct)
            => inner.SimulateCredentialCheckAsync(password, ct);

        public Task<Result<CredentialCheck>> ChangePasswordAsync(
            Guid userId, string currentPassword, string newPassword, bool clearMustChangePassword, CancellationToken ct)
            => inner.ChangePasswordAsync(userId, currentPassword, newPassword, clearMustChangePassword, ct);

        public Task<bool> IsSessionValidAsync(Guid userId, string securityStamp, CancellationToken ct)
            => inner.IsSessionValidAsync(userId, securityStamp, ct);

        public Task<Result> RevokeSessionsAsync(Guid userId, CancellationToken ct)
            => rotation.Fail
                ? Task.FromResult(Result.Failure(CommonErrors.ConcurrencyConflict))
                : inner.RevokeSessionsAsync(userId, ct);
    }
}
