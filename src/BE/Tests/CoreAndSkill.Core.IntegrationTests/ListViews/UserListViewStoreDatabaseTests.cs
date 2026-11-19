using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.ListViews;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.IntegrationTests.Support;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using NpgsqlTypes;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.ListViews;

// Lượt L2 của pha 5 (docs/wiki-core/be/trien-khai/06-nxt-pha-5-tinh-nang-be.md §4): query và command đọc/ghi chế độ xem, đi qua pipeline
// thật (validator → transaction) trên PostgreSQL THẬT và DI của ứng dụng thật — không HTTP (controller là lượt L3). Mỗi lời gọi là một
// "request": ngữ cảnh đơn vị/người dùng mở, DI scope mới, DbContext/kết nối/UnitOfWork mới (B4DockerHost.AsAsync).
//
// Ghim luật S32 (docs/RULES-BE.md §6) ở tầng handler + kho: người khác trong cùng đơn vị, tài khoản quản trị mang cờ bỏ qua kiểm quyền,
// và cùng người dùng ở đơn vị khác — không ai đọc hay ghi đè được tài liệu không phải của mình. Ca hai người dùng qua HTTP là việc của L3.
//
// Cần Docker daemon (PostgresFixture). Máy không có Docker: loại nhóm này bằng `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class UserListViewStoreDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string Key = "core.users";
    private const string Document = """{"views":[{"id":"v-01","name":"Tài khoản đã khoá"}],"defaultId":"v-01"}""";

    private readonly B4DockerHost _host = new(db.ConnectionString);

    public Task InitializeAsync() => db.ResetAsync();

    public async Task DisposeAsync() => await _host.DisposeAsync();

    // ---- Đọc / ghi cơ bản ---------------------------------------------------------------------

    [Fact]
    public async Task Get_BeforeAnySave_Is200WithNullDocument()
    {
        var tenant = await _host.CreateTenantAsync("DV-LV-A");

        var result = await GetAsync(tenant, UserOf("an.nv"), Key);

        result.IsSuccess.ShouldBeTrue();
        result.Value.ListKey.ShouldBe(Key);
        result.Value.Document.ShouldBeNull();
    }

    [Fact]
    public async Task Put_ThenGet_ReturnsTheDocument_WithUnicodeIntact_AndStampsAuditColumns()
    {
        var tenant = await _host.CreateTenantAsync("DV-LV-A");
        var user = UserOf("an.nv");

        var put = await PutAsync(tenant, user, Key, Document);
        var get = await GetAsync(tenant, user, Key);

        put.IsSuccess.ShouldBeTrue();
        put.Value.Document!.Value.GetProperty("defaultId").GetString().ShouldBe("v-01");
        var views = get.Value.Document!.Value.GetProperty("views");
        views[0].GetProperty("name").GetString().ShouldBe("Tài khoản đã khoá");

        var row = (await db.QueryAsync(
            "SELECT tenant_id, user_id, list_key, created_by FROM core.user_list_view",
            r => (Tenant: r.GetGuid(0), User: r.GetGuid(1), Key: r.GetString(2), CreatedBy: r.GetString(3)))).ShouldHaveSingleItem();
        row.ShouldBe((tenant.Id, user.Id, Key, user.Name));
    }

    [Fact]
    public async Task Put_OnAnExistingKey_ReplacesTheWholeDocument_InTheSameRow()
    {
        var tenant = await _host.CreateTenantAsync("DV-LV-A");
        var user = UserOf("an.nv");
        await PutAsync(tenant, user, Key, """{"old":true,"views":[]}""");
        var rowId = await RowIdAsync(tenant.Id, user.Id, Key);

        var put = await PutAsync(tenant, user, Key, Document);
        var get = await GetAsync(tenant, user, Key);

        put.IsSuccess.ShouldBeTrue();
        get.Value.Document!.Value.TryGetProperty("old", out _).ShouldBeFalse("ghi đè là thay CẢ tài liệu, không gộp");
        get.Value.Document!.Value.GetProperty("defaultId").GetString().ShouldBe("v-01");
        (await RowIdAsync(tenant.Id, user.Id, Key)).ShouldBe(rowId);
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(1);
    }

    // ---- Trần độ dài tài liệu, độ dài khoá ----------------------------------------------------

    [Fact]
    public async Task Put_ADocumentOfExactly65536Characters_IsAccepted_AndComesBackWhole()
    {
        var tenant = await _host.CreateTenantAsync("DV-LV-A");
        var user = UserOf("an.nv");
        var filler = new string('ế', ListViewLimits.MaxDocumentLength - 8);
        var json = "{\"a\":\"" + filler + "\"}";
        json.Length.ShouldBe(65_536, "chống test rỗng");

        var put = await PutAsync(tenant, user, Key, json);
        var get = await GetAsync(tenant, user, Key);

        put.IsSuccess.ShouldBeTrue();
        get.Value.Document!.Value.GetProperty("a").GetString().ShouldBe(filler);
    }

    [Fact]
    public async Task Put_ADocumentOf65537Characters_IsRejected_WithMaxLength_AndWritesNothing()
    {
        var tenant = await _host.CreateTenantAsync("DV-LV-A");
        var json = "{\"a\":\"" + new string('x', ListViewLimits.MaxDocumentLength - 7) + "\"}";
        json.Length.ShouldBe(65_537, "chống test rỗng");

        var put = await PutAsync(tenant, UserOf("an.nv"), Key, json);

        put.IsFailure.ShouldBeTrue();
        put.Error!.Code.ShouldBe(CommonErrors.ValidationFailed.Code);
        var field = put.Error.FieldErrors["Document"].ShouldHaveSingleItem();
        field.Code.ShouldBe(CommonErrors.MaxLength.Code);
        field.Params["MaxLength"].ShouldBe("65536");
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(0);
    }

    [Theory]
    [InlineData("[]")]
    [InlineData("\"x\"")]
    [InlineData("7")]
    public async Task Put_ADocumentThatIsNotAnObject_IsRejected_WithFormat_AndWritesNothing(string json)
    {
        var tenant = await _host.CreateTenantAsync("DV-LV-A");

        var put = await PutAsync(tenant, UserOf("an.nv"), Key, json);

        put.Error!.FieldErrors["Document"].ShouldHaveSingleItem().Code.ShouldBe(CommonErrors.Format.Code);
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(0);
    }

    [Fact]
    public async Task Put_AMissingDocument_IsRejected_WithRequired()
    {
        var tenant = await _host.CreateTenantAsync("DV-LV-A");
        var user = UserOf("an.nv");

        var put = await _host.AsAsync(tenant.As(user), sp => sp.GetRequiredService<IMediator>().Send(new SaveUserListViewCommand(Key, null)));

        put.Error!.FieldErrors["Document"].ShouldHaveSingleItem().Code.ShouldBe(CommonErrors.Required.Code);
    }

    [Fact]
    public async Task AListKeyOfExactly100Characters_IsAccepted_ByPutAndGet_AndStoredWhole()
    {
        var tenant = await _host.CreateTenantAsync("DV-LV-A");
        var user = UserOf("an.nv");
        var key = new string('k', ListViewLimits.MaxListKeyLength);

        var put = await PutAsync(tenant, user, key, Document);
        var get = await GetAsync(tenant, user, key);

        put.IsSuccess.ShouldBeTrue();
        get.Value.Document.ShouldNotBeNull();
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view WHERE length(list_key) = 100")).ShouldBe(1);
    }

    [Fact]
    public async Task AListKeyOf101Characters_IsRejected_ByPutAndGet_WithMaxLength()
    {
        var tenant = await _host.CreateTenantAsync("DV-LV-A");
        var user = UserOf("an.nv");
        var key = new string('k', ListViewLimits.MaxListKeyLength + 1);

        var put = await PutAsync(tenant, user, key, Document);
        var get = await GetAsync(tenant, user, key);

        foreach (var error in new[] { put.Error!, get.Error! })
        {
            error.Code.ShouldBe(CommonErrors.ValidationFailed.Code);
            var field = error.FieldErrors["ListKey"].ShouldHaveSingleItem();
            field.Code.ShouldBe(CommonErrors.MaxLength.Code);
            field.Params["MaxLength"].ShouldBe("100");
        }

        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(0);
    }

    // ---- Trần 100 khoá mỗi người --------------------------------------------------------------

    [Fact]
    public async Task The101stKey_IsRejected_WithLimitReached_ButAnExistingKeyCanStillBeOverwritten_AndAnotherUserIsUnaffected()
    {
        var tenant = await _host.CreateTenantAsync("DV-LV-A");
        var user = UserOf("an.nv");
        for (var i = 1; i <= ListViewLimits.MaxListsPerUser; i++)
            (await PutAsync(tenant, user, $"core.list-{i}", Document)).IsSuccess.ShouldBeTrue($"khoá thứ {i} phải được nhận");
        (await CountOfAsync(tenant.Id, user.Id)).ShouldBe(100);

        var rejected = await PutAsync(tenant, user, "core.list-101", Document);

        rejected.IsFailure.ShouldBeTrue();
        rejected.Error!.Code.ShouldBe(ListViewErrors.LimitReached.Code);
        rejected.Error.Type.ShouldBe(ErrorType.BusinessRule);
        rejected.Error.Params.ShouldContainKeyAndValue("MaxLists", "100");
        (await CountOfAsync(tenant.Id, user.Id)).ShouldBe(100);
        (await GetAsync(tenant, user, "core.list-101")).Value.Document.ShouldBeNull();

        // Ghi đè khoá đã có không bao giờ ra mã này.
        var overwrite = await PutAsync(tenant, user, "core.list-1", """{"views":[],"defaultId":null}""");
        overwrite.IsSuccess.ShouldBeTrue();
        (await GetAsync(tenant, user, "core.list-1")).Value.Document!.Value.GetProperty("views").GetArrayLength().ShouldBe(0);
        (await CountOfAsync(tenant.Id, user.Id)).ShouldBe(100);

        // Trần tính theo từng người dùng.
        (await PutAsync(tenant, UserOf("binh.tv"), "core.list-101", Document)).IsSuccess.ShouldBeTrue();
    }

    // ---- Hai lần ghi ĐẦU TIÊN cùng lúc --------------------------------------------------------

    // ADR-0134 quyết định 4. "Lượt kia" là một kết nối riêng giữ INSERT chưa commit; request thật phải CHỜ trên chỉ mục duy nhất, rồi
    // vỡ ngay khi lượt kia commit — và nhận CORE.CONCURRENCY.CONFLICT chứ không phải 500; lượt thua không ghi gì.
    [Fact]
    public async Task TwoFirstWrites_TheOneThatWaitsGetsConflict_AfterTheOtherCommits_AndWritesNothing()
    {
        var tenant = await _host.CreateTenantAsync("DV-LV-A");
        var user = UserOf("an.nv");
        const string winnerDocument = """{"winner":true}""";

        await using var other = await HeldTransaction.OpenAsync(db.ConnectionString);
        await other.ExecuteOneRowAsync(
            "INSERT INTO core.user_list_view (id, tenant_id, user_id, list_key, document) VALUES (gen_random_uuid(), @tenant, @user, @key, @doc)",
            new NpgsqlParameter("tenant", tenant.Id), new NpgsqlParameter("user", user.Id), new NpgsqlParameter("key", Key),
            new NpgsqlParameter("doc", NpgsqlDbType.Jsonb) { Value = winnerDocument });

        var loser = PutAsync(tenant, user, Key, Document);
        await LockContention.WaitUntilSomeSessionWaitsOnALockAsync(db, loser);
        await other.CommitAsync();

        var result = await loser;
        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        result.Error.Type.ShouldBe(ErrorType.Conflict);

        (await db.QueryAsync("SELECT document::text FROM core.user_list_view", r => r.GetString(0)))
            .ShouldHaveSingleItem().ShouldContain("winner");

        // Thử lại sau xung đột là ghi đè một khoá đã có — không bao giờ CONFLICT nữa.
        (await PutAsync(tenant, user, Key, Document)).IsSuccess.ShouldBeTrue();
        (await GetAsync(tenant, user, Key)).Value.Document!.Value.GetProperty("defaultId").GetString().ShouldBe("v-01");
    }

    // Hai request thật chạy song song: tuỳ lịch chạy mà lượt thứ hai thấy dòng của lượt đầu (ghi đè, người ghi sau thắng) hoặc vỡ chỉ
    // mục (CONFLICT). Cả hai kết quả đều đúng hợp đồng; điều KHÔNG được xảy ra là 500, hai dòng, hay không ai thắng.
    [Fact]
    public async Task TwoParallelFirstWrites_EachEndsAsSuccessOrConflict_NeverAnErrorNorADuplicateRow()
    {
        var tenant = await _host.CreateTenantAsync("DV-LV-A");
        var user = UserOf("an.nv");

        var results = await Task.WhenAll(
            Task.Run(() => PutAsync(tenant, user, Key, """{"by":"first"}""")),
            Task.Run(() => PutAsync(tenant, user, Key, """{"by":"second"}""")));

        results.ShouldContain(r => r.IsSuccess);
        results.Where(r => r.IsFailure).ShouldAllBe(r => r.Error!.Code == CommonErrors.ConcurrencyConflict.Code);
        (await CountOfAsync(tenant.Id, user.Id)).ShouldBe(1);
    }

    // ---- S32: không ai đọc/ghi tài liệu của người khác ----------------------------------------

    [Fact]
    public async Task AnotherUserOfTheSameTenant_CannotReadOrOverwrite_AndTheTenantAdminWithBypassIsNoException()
    {
        var tenant = await _host.CreateTenantAsync("DV-LV-A");
        var owner = UserOf("an.nv");
        await PutAsync(tenant, owner, Key, Document);

        // Người khác cùng đơn vị, cùng khoá: không thấy gì.
        var other = UserOf("binh.tv");
        (await GetAsync(tenant, other, Key)).Value.Document.ShouldBeNull();

        // Quản trị đơn vị (mang cờ bỏ qua kiểm quyền) cũng không đọc được: không tham số, không cờ nào mở tài liệu của người khác.
        var admin = await _host.AsAsync(tenant, sp => sp.GetRequiredService<IMediator>().Send(new GetUserListViewQuery(Key)));
        admin.Value.Document.ShouldBeNull();

        // Người khác ghi cùng khoá: tạo dòng của CHÍNH họ, không đụng dòng của chủ.
        var put = await PutAsync(tenant, other, Key, """{"views":[],"defaultId":"của-binh"}""");
        put.IsSuccess.ShouldBeTrue();

        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(2);
        (await GetAsync(tenant, owner, Key)).Value.Document!.Value.GetProperty("defaultId").GetString().ShouldBe("v-01");
        (await GetAsync(tenant, other, Key)).Value.Document!.Value.GetProperty("defaultId").GetString().ShouldBe("của-binh");
    }

    [Fact]
    public async Task AnotherTenant_CannotReadOrOverwrite_EvenWithTheSameUserIdAndKey()
    {
        var tenantA = await _host.CreateTenantAsync("DV-LV-A");
        var tenantB = await _host.CreateTenantAsync("DV-LV-B");
        var user = UserOf("an.nv");
        await PutAsync(tenantA, user, Key, Document);

        (await GetAsync(tenantB, user, Key)).Value.Document.ShouldBeNull();

        var put = await PutAsync(tenantB, user, Key, """{"views":[],"defaultId":"của-b"}""");
        put.IsSuccess.ShouldBeTrue();

        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(2);
        (await GetAsync(tenantA, user, Key)).Value.Document!.Value.GetProperty("defaultId").GetString().ShouldBe("v-01");
        (await GetAsync(tenantB, user, Key)).Value.Document!.Value.GetProperty("defaultId").GetString().ShouldBe("của-b");
    }

    [Fact]
    public async Task TheCapOf100IsPerTenant_ForTheSameUserId()
    {
        var tenantA = await _host.CreateTenantAsync("DV-LV-A");
        var tenantB = await _host.CreateTenantAsync("DV-LV-B");
        var user = UserOf("an.nv");
        for (var i = 1; i <= ListViewLimits.MaxListsPerUser; i++)
            await PutAsync(tenantA, user, $"core.list-{i}", Document);

        (await PutAsync(tenantA, user, "core.extra", Document)).Error!.Code.ShouldBe(ListViewErrors.LimitReached.Code);
        (await PutAsync(tenantB, user, "core.extra", Document)).IsSuccess.ShouldBeTrue();
    }

    // ---- Phụ trợ ------------------------------------------------------------------------------

    private static TestUser UserOf(string name) => new(Guid.NewGuid(), name);

    private Task<Result<UserListViewDto>> PutAsync(TestTenant tenant, TestUser user, string key, string json)
    {
        using var parsed = JsonDocument.Parse(json);
        var document = parsed.RootElement.Clone();
        return _host.AsAsync(tenant.As(user), sp => sp.GetRequiredService<IMediator>().Send(new SaveUserListViewCommand(key, document)));
    }

    private Task<Result<UserListViewDto>> GetAsync(TestTenant tenant, TestUser user, string key)
        => _host.AsAsync(tenant.As(user), sp => sp.GetRequiredService<IMediator>().Send(new GetUserListViewQuery(key)));

    private Task<long> CountOfAsync(Guid tenantId, Guid userId)
        => db.CountAsync(
            "SELECT count(*) FROM core.user_list_view WHERE tenant_id = @t AND user_id = @u",
            new NpgsqlParameter("t", tenantId), new NpgsqlParameter("u", userId));

    private async Task<Guid> RowIdAsync(Guid tenantId, Guid userId, string key)
        => (await db.QueryAsync(
            "SELECT id FROM core.user_list_view WHERE tenant_id = @t AND user_id = @u AND list_key = @k",
            r => r.GetGuid(0),
            new NpgsqlParameter("t", tenantId), new NpgsqlParameter("u", userId), new NpgsqlParameter("k", key))).ShouldHaveSingleItem();
}

internal sealed record TestUser(Guid Id, string Name);

internal static class TestTenantExtensions
{
    // Cùng đơn vị, nhưng gọi dưới danh tính người dùng khác — AsAsync mở ngữ cảnh theo AdminUserId/AdminUserName của bản ghi.
    public static TestTenant As(this TestTenant tenant, TestUser user) => tenant with { AdminUserId = user.Id, AdminUserName = user.Name };
}
