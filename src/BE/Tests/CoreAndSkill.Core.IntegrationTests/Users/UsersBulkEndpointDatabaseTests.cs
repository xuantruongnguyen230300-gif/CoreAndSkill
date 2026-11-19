using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.IntegrationTests.Support;
using MediatR;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Users;

// DELETE và ba endpoint hàng loạt của người dùng, QUA HTTP tới PostgreSQL thật — docs/contracts/users.md §10, §13; ADR-0147 quyết định
// 1–3, ADR-0154 quyết định 7 và bảng chuyển tiếp hàng 1: mục hỏng giữa lô không huỷ mục khác, 101 mục, id trùng, thiếu quyền không chạy
// mục nào, thứ tự items, tự xoá trong lô. Đi đủ đường thật: controller → validator → điều phối → lệnh đơn lẻ (mỗi mục một transaction
// của TransactionBehavior) → UserManager → dòng thật.
//
// Danh tính: scheme thử của InMemoryCoreHost (header → claim), như ListViewsEndpointDatabaseTests; người gọi là tài khoản có thật — quản
// trị đơn vị (cờ bypass, đủ mọi quyền) hay một tài khoản không vai trò (không quyền nào) — vì phép kiểm quyền đọc database.
// Cần Docker daemon (PostgresFixture). Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class UsersBulkEndpointDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private readonly B4DockerHost _host = new(db.ConnectionString, configure: services =>
    {
        services.AddAuthentication(options =>
            {
                options.DefaultScheme = InMemoryCoreHost.TestScheme;
                options.DefaultAuthenticateScheme = InMemoryCoreHost.TestScheme;
                options.DefaultChallengeScheme = InMemoryCoreHost.TestScheme;
            })
            .AddScheme<AuthenticationSchemeOptions, InMemoryCoreHost.TestAuthHandler>(InMemoryCoreHost.TestScheme, _ => { });
        services.AddDataProtection().UseEphemeralDataProtectionProvider();
    });

    private TestTenant _tenant = null!;

    public async Task InitializeAsync()
    {
        await db.ResetAsync();
        _tenant = await _host.CreateTenantAsync("DV-HANG-LOAT");
    }

    public async Task DisposeAsync() => await _host.DisposeAsync();

    private HttpClient ClientFor(Guid userId, string userName)
    {
        var client = _host.Factory.CreateHttpsClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });
        client.DefaultRequestHeaders.Add("X-Test-User", userId.ToString());
        client.DefaultRequestHeaders.Add("X-Test-UserName", userName);
        client.DefaultRequestHeaders.Add("X-Test-Tenant", _tenant.Id.ToString());

        var token = client.GetFromJsonAsync<JsonElement>("/api/v1/core/antiforgery/token", Json).GetAwaiter().GetResult()
            .GetProperty("data").GetProperty("token").GetString()!;
        client.DefaultRequestHeaders.Add("X-XSRF-TOKEN", token);
        return client;
    }

    private HttpClient AdminClient() => ClientFor(_tenant.AdminUserId, _tenant.AdminUserName);

    private async Task<(Guid Id, string Version)> CreateUserAsync(string userName)
    {
        var seedRole = await _host.SeedRoleIdAsync(_tenant);
        return await _host.AsAsync(_tenant, async sp =>
        {
            var sender = sp.GetRequiredService<ISender>();
            var created = await sender.Send(new CreateUserCommand(userName, $"{userName}@vd.vn", $"Họ {userName}", B4DockerHost.Password, [seedRole]));
            created.IsSuccess.ShouldBeTrue(created.Error?.Code);
            var read = await sender.Send(new GetUserByIdQuery(created.Value.Id));
            return (created.Value.Id, read.Value.Version);
        });
    }

    private async Task<(bool LockedByAdmin, bool IsDeleted)> StateOf(Guid userId)
        => (await db.QueryAsync(
            "SELECT locked_by_admin, is_deleted FROM core.app_user WHERE id = @id",
            r => (r.GetBoolean(0), r.GetBoolean(1)),
            new NpgsqlParameter("id", userId))).ShouldHaveSingleItem();

    private static JsonContent Body(params object[] items) => JsonContent.Create(new { items });

    private static async Task<JsonElement> ReadAsync(HttpResponseMessage response)
        => (await response.Content.ReadFromJsonAsync<JsonElement>(Json));

    // ---- Kết quả từng mục ------------------------------------------------------------------------------

    [Fact]
    public async Task BulkLock_AFailingMiddleItem_DoesNotStopTheOthers_AndItemsComeBackInTheOrderSent()
    {
        var a = await CreateUserAsync("a.nv");
        var b = await CreateUserAsync("b.nv");
        var c = await CreateUserAsync("c.nv");
        using var client = AdminClient();

        var response = await client.PostAsync("/api/v1/core/users/bulk-lock",
            Body(new { id = a.Id, version = a.Version }, new { id = b.Id, version = "khong-phai-version" }, new { id = c.Id, version = c.Version }));

        response.StatusCode.ShouldBe(HttpStatusCode.OK, "200 kể cả khi có mục hỏng — ADR-0147 quyết định 3");
        var data = (await ReadAsync(response)).GetProperty("data");
        data.GetProperty("succeeded").GetInt32().ShouldBe(2);
        data.GetProperty("failedCount").GetInt32().ShouldBe(1);
        var items = data.GetProperty("items").EnumerateArray().ToList();
        items.Select(i => i.GetProperty("id").GetGuid()).ShouldBe([a.Id, b.Id, c.Id]);
        items[0].GetProperty("error").ValueKind.ShouldBe(JsonValueKind.Null);
        items[2].GetProperty("error").ValueKind.ShouldBe(JsonValueKind.Null);

        // Lỗi của mục cùng hình khối `error` của envelope, cùng mã endpoint đơn lẻ trả.
        var error = items[1].GetProperty("error");
        error.GetProperty("code").GetString().ShouldBe("CORE.CONCURRENCY.CONFLICT");
        error.GetProperty("type").GetString().ShouldBe("Conflict");
        error.GetProperty("message").GetString().ShouldNotBeNullOrWhiteSpace();
        error.TryGetProperty("messageParams", out _).ShouldBeTrue();

        (await StateOf(a.Id)).LockedByAdmin.ShouldBeTrue();
        (await StateOf(b.Id)).LockedByAdmin.ShouldBeFalse("mục hỏng không ghi gì");
        (await StateOf(c.Id)).LockedByAdmin.ShouldBeTrue("mục SAU mục hỏng vẫn chạy — mỗi mục một transaction");
    }

    [Fact]
    public async Task BulkUnlock_UnlocksEachItem_WithItsOwnVersion()
    {
        var a = await CreateUserAsync("a.nv");
        using var client = AdminClient();
        (await client.PostAsync("/api/v1/core/users/bulk-lock", Body(new { id = a.Id, version = a.Version }))).StatusCode.ShouldBe(HttpStatusCode.OK);
        var lockedVersion = await _host.AsAsync(_tenant, async sp => (await sp.GetRequiredService<ISender>().Send(new GetUserByIdQuery(a.Id))).Value.Version);

        var response = await client.PostAsync("/api/v1/core/users/bulk-unlock", Body(new { id = a.Id, version = lockedVersion }));

        (await ReadAsync(response)).GetProperty("data").GetProperty("succeeded").GetInt32().ShouldBe(1);
        (await StateOf(a.Id)).LockedByAdmin.ShouldBeFalse();
    }

    // Người gọi có trong danh sách thì MỤC đó hỏng với mã tự thao tác; các mục khác vẫn chạy (users.md §13).
    [Fact]
    public async Task BulkDelete_TheCallerInTheList_ThatItemIsCannotDeleteSelf_AndTheOthersAreDeleted()
    {
        var a = await CreateUserAsync("a.nv");
        var b = await CreateUserAsync("b.nv");
        using var client = AdminClient();

        var response = await client.PostAsync("/api/v1/core/users/bulk-delete",
            Body(new { id = a.Id }, new { id = _tenant.AdminUserId }, new { id = b.Id }));

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var items = (await ReadAsync(response)).GetProperty("data").GetProperty("items").EnumerateArray().ToList();
        items[1].GetProperty("error").GetProperty("code").GetString().ShouldBe("CORE.USER.CANNOT_DELETE_SELF");
        items[1].GetProperty("error").GetProperty("type").GetString().ShouldBe("BusinessRule");
        (await StateOf(a.Id)).IsDeleted.ShouldBeTrue();
        (await StateOf(b.Id)).IsDeleted.ShouldBeTrue();
        (await StateOf(_tenant.AdminUserId)).IsDeleted.ShouldBeFalse();
    }

    // Tài khoản đã xoá giữa lô — mục thứ hai cùng một người ở hai lô liền nhau: lô sau nhận NOT_FOUND cho mục đó.
    [Fact]
    public async Task BulkDelete_AnAlreadyDeletedUser_IsNotFound_ForThatItem()
    {
        var a = await CreateUserAsync("a.nv");
        using var client = AdminClient();
        (await client.PostAsync("/api/v1/core/users/bulk-delete", Body(new { id = a.Id }))).StatusCode.ShouldBe(HttpStatusCode.OK);

        var response = await client.PostAsync("/api/v1/core/users/bulk-delete", Body(new { id = a.Id }));

        var data = (await ReadAsync(response)).GetProperty("data");
        data.GetProperty("failedCount").GetInt32().ShouldBe(1);
        data.GetProperty("items")[0].GetProperty("error").GetProperty("code").GetString().ShouldBe("CORE.USER.NOT_FOUND");
    }

    // ---- Lỗi của request — không mục nào chạy ----------------------------------------------------------

    [Fact]
    public async Task BulkLock_OneHundredAndOneItems_Is400_MaxItems_AndNoItemRuns()
    {
        var real = await CreateUserAsync("a.nv");
        using var client = AdminClient();
        var items = Enumerable.Range(0, 100).Select(_ => (object)new { id = Guid.NewGuid(), version = "v" })
            .Prepend(new { id = real.Id, version = real.Version }).ToArray();

        var response = await client.PostAsync("/api/v1/core/users/bulk-lock", Body(items));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        var error = (await ReadAsync(response)).GetProperty("error");
        error.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FAILED");
        var field = error.GetProperty("fieldErrors").GetProperty("Items").EnumerateArray().Single();
        field.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.MAX_ITEMS");
        field.GetProperty("messageParams").GetProperty("MaxItems").GetString().ShouldBe("100");
        (await StateOf(real.Id)).LockedByAdmin.ShouldBeFalse("lỗi của request: không mục nào chạy, kể cả mục hợp lệ đứng đầu");
    }

    [Fact]
    public async Task BulkLock_TheSameIdTwice_Is400_DuplicateItems_AndNoItemRuns()
    {
        var a = await CreateUserAsync("a.nv");
        using var client = AdminClient();

        var response = await client.PostAsync("/api/v1/core/users/bulk-lock",
            Body(new { id = a.Id, version = a.Version }, new { id = a.Id, version = a.Version }));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        (await ReadAsync(response)).GetProperty("error").GetProperty("fieldErrors").GetProperty("Items").EnumerateArray()
            .Select(e => e.GetProperty("code").GetString()).ShouldBe(["CORE.VALIDATION.DUPLICATE_ITEMS"]);
        (await StateOf(a.Id)).LockedByAdmin.ShouldBeFalse();
    }

    [Theory]
    [InlineData("""{"items":[]}""")]
    [InlineData("""{}""")]
    public async Task BulkDelete_EmptyOrMissingItems_Is400_Required(string body)
    {
        using var client = AdminClient();

        var response = await client.PostAsync("/api/v1/core/users/bulk-delete", new StringContent(body, System.Text.Encoding.UTF8, "application/json"));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        (await ReadAsync(response)).GetProperty("error").GetProperty("fieldErrors").GetProperty("Items").EnumerateArray()
            .Select(e => e.GetProperty("code").GetString()).ShouldBe(["CORE.VALIDATION.REQUIRED"]);
    }

    // Quyền kiểm MỘT lần cho cả request: thiếu thì 403 và không mục nào chạy.
    [Theory]
    [InlineData("bulk-lock")]
    [InlineData("bulk-unlock")]
    [InlineData("bulk-delete")]
    public async Task ACallerWithoutThePermission_Gets403_AndNoItemRuns(string endpoint)
    {
        var target = await CreateUserAsync("a.nv");
        var noRights = await CreateUserAsync("khong.quyen");
        using var client = ClientFor(noRights.Id, "khong.quyen");

        var response = await client.PostAsync($"/api/v1/core/users/{endpoint}", Body(new { id = target.Id, version = target.Version }));

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
        (await ReadAsync(response)).GetProperty("error").GetProperty("code").GetString().ShouldBe("CORE.AUTH.FORBIDDEN");
        (await StateOf(target.Id)).ShouldBe((false, false));
    }

    // ---- DELETE đơn lẻ (§10) ---------------------------------------------------------------------------

    [Fact]
    public async Task Delete_Returns200WithNullData_ThenTheSameIdIs404()
    {
        var a = await CreateUserAsync("a.nv");
        using var client = AdminClient();

        var first = await client.DeleteAsync($"/api/v1/core/users/{a.Id}");
        var second = await client.DeleteAsync($"/api/v1/core/users/{a.Id}");

        first.StatusCode.ShouldBe(HttpStatusCode.OK);
        (await ReadAsync(first)).GetProperty("data").ValueKind.ShouldBe(JsonValueKind.Null);
        second.StatusCode.ShouldBe(HttpStatusCode.NotFound);
        (await ReadAsync(second)).GetProperty("error").GetProperty("code").GetString().ShouldBe("CORE.USER.NOT_FOUND");
        (await client.GetAsync($"/api/v1/core/users/{a.Id}")).StatusCode.ShouldBe(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Delete_Self_Is422_CannotDeleteSelf()
    {
        using var client = AdminClient();

        var response = await client.DeleteAsync($"/api/v1/core/users/{_tenant.AdminUserId}");

        response.StatusCode.ShouldBe((HttpStatusCode)422);
        (await ReadAsync(response)).GetProperty("error").GetProperty("code").GetString().ShouldBe("CORE.USER.CANNOT_DELETE_SELF");
    }

    [Fact]
    public async Task Delete_WithoutTheDeletePermission_Is403_AndWritesNothing()
    {
        var target = await CreateUserAsync("a.nv");
        var noRights = await CreateUserAsync("khong.quyen");
        using var client = ClientFor(noRights.Id, "khong.quyen");

        var response = await client.DeleteAsync($"/api/v1/core/users/{target.Id}");

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
        (await StateOf(target.Id)).IsDeleted.ShouldBeFalse();
    }
}
