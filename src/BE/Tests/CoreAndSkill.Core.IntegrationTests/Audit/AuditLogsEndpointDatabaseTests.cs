using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using NpgsqlTypes;
using Shouldly;
using Xunit;
using static CoreAndSkill.Core.IntegrationTests.Support.RolePermissionsHttp;

namespace CoreAndSkill.Core.IntegrationTests.Audit;

// Hai endpoint đọc nhật ký — GET /audit-logs, GET /audit-logs/{id} — qua HTTP tới PostgreSQL thật. docs/contracts/audit-logs.md;
// docs/adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md quyết
// định 1–6, 14.
//
// LUẬT B12 — mọi đường đọc core.audit_log tự lọc tenant_id: hai đơn vị, dòng của đơn vị này KHÔNG BAO GIỜ ra ở danh sách hay chi tiết khi
// gọi từ phiên của đơn vị kia, kể cả khi bộ lọc `actor`, `actionCode` khớp cả hai bên. core.audit_log không có bộ lọc đơn vị toàn cục, nên
// đây là cổng DUY NHẤT giữ ranh giới đơn vị của hai endpoint — không test thì một lần bỏ điều kiện `tenant_id` không lỗi gì, chỉ rò.
//
// Dòng nhật ký được chèn THẲNG bằng SQL (giờ, người làm, mã, giá trị trước/sau do test chọn) — kiểm chứng độc lập với đường ghi. Khoảng
// thời gian cố định trong quá khứ của tháng 11/2026 để các dòng do chính việc tạo đơn vị ghi (giờ hiện tại) không lẫn vào.
// Danh tính đặt bằng header thử (X-Test-*); người gọi là tài khoản có thật (quản trị đơn vị có cờ bypass, hay người chỉ có core.user.read).
// Cần Docker daemon (PostgresFixture). Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class AuditLogsEndpointDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string ListPath = "/api/v1/core/audit-logs";
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private static readonly DateTimeOffset From = new(2026, 11, 1, 0, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset To = new(2026, 11, 10, 0, 0, 0, TimeSpan.Zero);

    private readonly B4DockerHost _host = new(db.ConnectionString, configure: ConfigureTestAuthentication);

    private TestTenant _a = null!;
    private TestTenant _b = null!;

    public async Task InitializeAsync()
    {
        await db.ResetAsync();
        _a = await _host.CreateTenantAsync("DV-A");
        _b = await _host.CreateTenantAsync("DV-B");
    }

    public async Task DisposeAsync() => await _host.DisposeAsync();

    // ---- Dựng --------------------------------------------------------------------------------------

    private HttpClient ClientFor(Guid userId, string userName, Guid tenantId, bool isOperator = false, Guid? working = null)
    {
        var client = _host.Factory.CreateHttpsClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });
        client.DefaultRequestHeaders.Add("X-Test-User", userId.ToString());
        client.DefaultRequestHeaders.Add("X-Test-UserName", userName);
        client.DefaultRequestHeaders.Add("X-Test-Tenant", tenantId.ToString());
        if (isOperator)
            client.DefaultRequestHeaders.Add("X-Test-Operator", bool.TrueString);
        if (working is { } w)
            client.DefaultRequestHeaders.Add("X-Test-WorkingTenant", w.ToString());
        return client;
    }

    private HttpClient AdminOf(TestTenant tenant) => ClientFor(tenant.AdminUserId, tenant.AdminUserName, tenant.Id);

    private static string Query(DateTimeOffset? from, DateTimeOffset? to, string? extra = null)
    {
        var parts = new List<string>();
        if (from is { } f)
            parts.Add("from=" + Uri.EscapeDataString(f.ToString("O")));
        if (to is { } t)
            parts.Add("to=" + Uri.EscapeDataString(t.ToString("O")));
        if (extra is not null)
            parts.Add(extra);
        return ListPath + "?" + string.Join('&', parts);
    }

    private async Task<Guid> InsertAsync(
        TestTenant tenant, DateTimeOffset at, string actor, string action, string targetType = "core.user", string targetId = "doi-tuong",
        string? targetDisplay = null, string? before = null, string? after = null, Guid? actorTenantId = null, string? ip = null, string? trace = null)
    {
        var id = Guid.CreateVersion7(at);
        (await db.QueryAsync(
            """
            INSERT INTO core.audit_log (id, tenant_id, occurred_at, actor_user_id, actor_tenant_id, actor_display, action_code, target_type, target_id, target_display, before_value, after_value, ip_address, trace_id)
            VALUES (@id, @tenant, @at, NULL, @actorTenant, @actor, @action, @targetType, @targetId, @targetDisplay, @before::jsonb, @after::jsonb, @ip::inet, @trace)
            RETURNING 1
            """,
            r => r.GetInt32(0),
            new NpgsqlParameter("id", id),
            new NpgsqlParameter("tenant", tenant.Id),
            new NpgsqlParameter("at", at),
            new NpgsqlParameter("actorTenant", NpgsqlDbType.Uuid) { Value = (object?)actorTenantId ?? DBNull.Value },
            new NpgsqlParameter("actor", actor),
            new NpgsqlParameter("action", action),
            new NpgsqlParameter("targetType", targetType),
            new NpgsqlParameter("targetId", targetId),
            new NpgsqlParameter("targetDisplay", NpgsqlDbType.Text) { Value = (object?)targetDisplay ?? DBNull.Value },
            new NpgsqlParameter("before", NpgsqlDbType.Text) { Value = (object?)before ?? DBNull.Value },
            new NpgsqlParameter("after", NpgsqlDbType.Text) { Value = (object?)after ?? DBNull.Value },
            new NpgsqlParameter("ip", NpgsqlDbType.Text) { Value = (object?)ip ?? DBNull.Value },
            new NpgsqlParameter("trace", NpgsqlDbType.Text) { Value = (object?)trace ?? DBNull.Value })).ShouldHaveSingleItem();
        return id;
    }

    private static async Task<JsonElement> DataOf(HttpResponseMessage response)
    {
        var body = await response.Content.ReadAsStringAsync();
        response.StatusCode.ShouldBe(HttpStatusCode.OK, body);
        return JsonSerializer.Deserialize<JsonElement>(body, Json).GetProperty("data");
    }

    private static IReadOnlyList<Guid> IdsOf(JsonElement data) => data.GetProperty("items").EnumerateArray().Select(i => i.GetProperty("id").GetGuid()).ToList();

    private static async Task<string?> ErrorCode(HttpResponseMessage response)
    {
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(Json);
        return body.GetProperty("error").GetProperty("code").GetString();
    }

    // ---- Luật B12: hai đơn vị -----------------------------------------------------------------------

    [Fact]
    public async Task List_NeverReturnsTheOtherTenantsRows_EvenWhenActorAndActionCodeMatchBothSides()
    {
        var at = From.AddDays(1);
        var a1 = await InsertAsync(_a, at, "an.nv", "core.user.lock");
        var a2 = await InsertAsync(_a, at.AddMinutes(1), "an.nv", "core.user.lock");
        var b1 = await InsertAsync(_b, at.AddMinutes(2), "an.nv", "core.user.lock");
        var b2 = await InsertAsync(_b, at.AddMinutes(3), "binh.tt", "core.user.unlock");

        using var asA = AdminOf(_a);
        using var asB = AdminOf(_b);

        var dataA = await DataOf(await asA.GetAsync(Query(From, To)));
        IdsOf(dataA).ShouldBe([a1, a2]);
        dataA.GetProperty("totalCount").GetInt32().ShouldBe(2, "phép đếm cũng chỉ đếm đơn vị của ngữ cảnh");

        // Bộ lọc khớp CẢ HAI bên vẫn không kéo dòng của đơn vị kia sang.
        var filtered = await DataOf(await asA.GetAsync(Query(From, To, "actor=an.nv&actionCode=core.user.lock")));
        IdsOf(filtered).ShouldBe([a1, a2]);
        filtered.GetProperty("totalCount").GetInt32().ShouldBe(2);

        // Đối xứng: từ phiên của B chỉ thấy dòng của B.
        IdsOf(await DataOf(await asB.GetAsync(Query(From, To)))).ShouldBe([b1, b2]);
        IdsOf(dataA).ShouldNotContain(b1);
        IdsOf(dataA).ShouldNotContain(b2);
    }

    [Fact]
    public async Task Detail_OfAnotherTenantsRow_Is404NotFound_TheSameAsAnUnknownId()
    {
        var mine = await InsertAsync(_a, From.AddDays(1), "an.nv", "core.user.lock");
        var theirs = await InsertAsync(_b, From.AddDays(1), "an.nv", "core.user.lock");
        using var asA = AdminOf(_a);

        (await DataOf(await asA.GetAsync($"{ListPath}/{mine}"))).GetProperty("id").GetGuid().ShouldBe(mine, "chống test rỗng: dòng của mình đọc được");

        foreach (var id in new[] { theirs, Guid.NewGuid() })
        {
            using var response = await asA.GetAsync($"{ListPath}/{id}");

            response.StatusCode.ShouldBe(HttpStatusCode.NotFound);
            (await ErrorCode(response)).ShouldBe("CORE.AUDIT_LOG.NOT_FOUND", "một mã cho hai ca — không lộ dòng của đơn vị khác có tồn tại");
        }
    }

    // Tài khoản vận hành đang làm việc trong một đơn vị đọc nhật ký của ĐƠN VỊ ĐÓ — ITenantContext đã trả đơn vị đang làm việc (ADR-0161
    // quyết định 3); không mã riêng. Dòng của đơn vị khác, kể cả đơn vị hệ thống gốc của nó, không lẫn vào.
    [Fact]
    public async Task AnOperatorWorkingInATenant_ReadsThatTenantsLog_AndNothingElse()
    {
        var inA = await InsertAsync(_a, From.AddDays(1), "an.nv", "core.user.lock");
        await InsertAsync(_b, From.AddDays(1), "an.nv", "core.user.lock");
        var system = await CreateSystemTenantAsync();
        await InsertAsync(system, From.AddDays(1), "van.hanh", "core.tenant.enter");
        using var client = ClientFor(system.AdminUserId, system.AdminUserName, system.Id, isOperator: true, working: _a.Id);

        var data = await DataOf(await client.GetAsync(Query(From, To)));

        IdsOf(data).ShouldBe([inA]);
    }

    // ---- Khoảng thời gian, thứ tự, phân trang --------------------------------------------------------

    // from ≤ occurredAt < to: đầu dưới gồm, đầu trên loại.
    [Fact]
    public async Task TheWindowIsHalfOpen_FromIncluded_ToExcluded()
    {
        var atFrom = await InsertAsync(_a, From, "an.nv", "core.user.lock");
        var inside = await InsertAsync(_a, From.AddDays(2), "an.nv", "core.user.lock");
        var justBeforeTo = await InsertAsync(_a, To.AddTicks(-10), "an.nv", "core.user.lock");
        await InsertAsync(_a, To, "an.nv", "core.user.lock");
        await InsertAsync(_a, From.AddTicks(-10), "an.nv", "core.user.lock");
        using var client = AdminOf(_a);

        var data = await DataOf(await client.GetAsync(Query(From, To)));

        IdsOf(data).ShouldBe([atFrom, inside, justBeforeTo]);
        data.GetProperty("totalCount").GetInt32().ShouldBe(3);
    }

    // ---- Khoảng thời gian mang múi giờ khác UTC (audit-logs.md §1) --------------------------------------------
    //
    // FE gửi `from=2026-11-12T00:00:00+07:00` (dấu `+` mã hoá thành %2B — `Query` đã mã hoá bằng Uri.EscapeDataString). Các test phía trên chỉ
    // gửi độ lệch +00:00, nên không test nào chạm lỗi 500 khi Npgsql nhận DateTimeOffset độ lệch ≠ 0 cho timestamptz.
    //
    // Mốc chọn để PHÂN BIỆT "đọc đúng +07:00" với "đọc nhầm +07:00 thành UTC": cửa sổ +07:00 là [11-11 17:00Z, 11-12 17:00Z).
    // Nếu bỏ độ lệch và hiểu nhầm là [11-12 00:00Z, 11-13 00:00Z) thì dòng `early` (11-11 18:00Z) bị loại sai, dòng `afterTo` (11-12 18:00Z)
    // lọt vào sai — hai chiều lệch đều làm test đỏ.
    private static readonly TimeSpan Plus7 = TimeSpan.FromHours(7);

    private static DateTimeOffset Utc(int month, int day, int hour, int minute = 0, int second = 0)
        => new(2026, month, day, hour, minute, second, TimeSpan.Zero);

    [Fact]
    public async Task AWindowWithPlus07Offset_Returns200_AndIsReadAsThoseInstants_NotAsUtcWallClock()
    {
        var early = await InsertAsync(_a, Utc(11, 11, 18), "an.nv", "core.user.lock");         // 11-12 01:00 +07 — trong cửa sổ
        var late = await InsertAsync(_a, Utc(11, 12, 16), "an.nv", "core.user.lock");          // 11-12 23:00 +07 — trong cửa sổ
        await InsertAsync(_a, Utc(11, 12, 18), "an.nv", "core.user.lock");                     // 11-13 01:00 +07 — NGOÀI (trong nếu đọc nhầm UTC)
        await InsertAsync(_a, Utc(11, 11, 16), "an.nv", "core.user.lock");                     // 11-11 23:00 +07 — NGOÀI
        using var client = AdminOf(_a);
        var from = new DateTimeOffset(2026, 11, 12, 0, 0, 0, Plus7);
        var to = new DateTimeOffset(2026, 11, 13, 0, 0, 0, Plus7);

        using var response = await client.GetAsync(Query(from, to));

        var data = await DataOf(response);
        IdsOf(data).ShouldBe([early, late]);
        data.GetProperty("totalCount").GetInt32().ShouldBe(2);
    }

    // Nửa mở trên thời điểm tuyệt đối: đầu dưới gồm, đầu trên loại — kể cả khi hai đầu viết bằng +07:00.
    [Fact]
    public async Task AWindowWithPlus07Offset_IsHalfOpenAtTheAbsoluteInstants_FromIncluded_ToExcluded()
    {
        var atFrom = await InsertAsync(_a, Utc(11, 11, 17), "an.nv", "core.user.lock");        // đúng 11-12 00:00 +07
        var justBeforeTo = await InsertAsync(_a, Utc(11, 12, 16, 59, 59), "an.nv", "core.user.lock");
        await InsertAsync(_a, Utc(11, 12, 17), "an.nv", "core.user.lock");                     // đúng 11-13 00:00 +07 — loại
        await InsertAsync(_a, Utc(11, 11, 16, 59, 59), "an.nv", "core.user.lock");            // 1 giây trước đầu dưới — loại
        using var client = AdminOf(_a);
        var from = new DateTimeOffset(2026, 11, 12, 0, 0, 0, Plus7);
        var to = new DateTimeOffset(2026, 11, 13, 0, 0, 0, Plus7);

        var data = await DataOf(await client.GetAsync(Query(from, to)));

        IdsOf(data).ShouldBe([atFrom, justBeforeTo]);
    }

    // Hai đầu mang hai độ lệch khác nhau: mỗi đầu đổi riêng. from +07:00 = 11-11 17:00Z; to 11-13 00:00Z.
    [Fact]
    public async Task AWindowWhoseEndsCarryDifferentOffsets_ConvertsEachEndOnItsOwn()
    {
        var early = await InsertAsync(_a, Utc(11, 11, 18), "an.nv", "core.user.lock");
        var late = await InsertAsync(_a, Utc(11, 12, 23), "an.nv", "core.user.lock");
        await InsertAsync(_a, Utc(11, 11, 16), "an.nv", "core.user.lock");                     // trước from (+07)
        await InsertAsync(_a, Utc(11, 13, 1), "an.nv", "core.user.lock");                      // sau to (Z)
        using var client = AdminOf(_a);
        var from = new DateTimeOffset(2026, 11, 12, 0, 0, 0, Plus7);
        var to = new DateTimeOffset(2026, 11, 13, 0, 0, 0, TimeSpan.Zero);

        var data = await DataOf(await client.GetAsync(Query(from, to)));

        IdsOf(data).ShouldBe([early, late]);
    }

    // Độ lệch ÂM — cùng đường chuyển đổi, nhưng dấu `-` không cần mã hoá, nên đáng kiểm riêng một lần.
    [Fact]
    public async Task AWindowWithANegativeOffset_Returns200_AndIsReadAsThoseInstants()
    {
        var minus5 = TimeSpan.FromHours(-5);
        var inside = await InsertAsync(_a, Utc(11, 12, 6), "an.nv", "core.user.lock");         // 11-12 01:00 -05 — trong cửa sổ
        await InsertAsync(_a, Utc(11, 12, 4), "an.nv", "core.user.lock");                      // 11-11 23:00 -05 — NGOÀI (trong nếu đọc nhầm UTC)
        using var client = AdminOf(_a);
        var from = new DateTimeOffset(2026, 11, 12, 0, 0, 0, minus5);                          // = 11-12 05:00Z
        var to = new DateTimeOffset(2026, 11, 13, 0, 0, 0, minus5);                            // = 11-13 05:00Z

        var data = await DataOf(await client.GetAsync(Query(from, to)));

        IdsOf(data).ShouldBe([inside]);
    }

    [Fact]
    public async Task SortByOccurredAt_AscendingByDefault_DescendingOnRequest()
    {
        var first = await InsertAsync(_a, From.AddDays(1), "an.nv", "core.user.lock");
        var second = await InsertAsync(_a, From.AddDays(2), "an.nv", "core.user.lock");
        var third = await InsertAsync(_a, From.AddDays(3), "an.nv", "core.user.lock");
        using var client = AdminOf(_a);

        IdsOf(await DataOf(await client.GetAsync(Query(From, To)))).ShouldBe([first, second, third]);
        IdsOf(await DataOf(await client.GetAsync(Query(From, To, "sortDescending=true")))).ShouldBe([third, second, first]);
        IdsOf(await DataOf(await client.GetAsync(Query(From, To, "sortBy=occurredAt&sortDescending=true")))).ShouldBe([third, second, first]);
    }

    [Fact]
    public async Task Paging_SlicesTheOrderedWindow_AndTotalCountIsTheWholeWindow()
    {
        var ids = new List<Guid>();
        for (var day = 1; day <= 5; day++)
            ids.Add(await InsertAsync(_a, From.AddDays(day), "an.nv", "core.user.lock"));
        using var client = AdminOf(_a);

        var page2 = await DataOf(await client.GetAsync(Query(From, To, "page=2&pageSize=2")));

        IdsOf(page2).ShouldBe([ids[2], ids[3]]);
        page2.GetProperty("page").GetInt32().ShouldBe(2);
        page2.GetProperty("pageSize").GetInt32().ShouldBe(2);
        page2.GetProperty("totalCount").GetInt32().ShouldBe(5);
    }

    // ---- Bộ lọc `actor`, `actionCode` ------------------------------------------------------------------

    [Fact]
    public async Task Actor_MatchesAPartOfTheLoginName_IgnoringCase_AndPercentIsLiteral()
    {
        var an = await InsertAsync(_a, From.AddDays(1), "an.nv", "core.user.lock");
        var tran = await InsertAsync(_a, From.AddDays(2), "TRAN.AN", "core.user.lock");
        await InsertAsync(_a, From.AddDays(3), "binh.tt", "core.user.lock");
        using var client = AdminOf(_a);

        IdsOf(await DataOf(await client.GetAsync(Query(From, To, "actor=AN")))).ShouldBe([an, tran], "khớp một phần, không phân biệt hoa thường");
        IdsOf(await DataOf(await client.GetAsync(Query(From, To, "actor=" + Uri.EscapeDataString("%"))))).ShouldBeEmpty("% là ký tự nghĩa đen, không phải ký tự đại diện");
        IdsOf(await DataOf(await client.GetAsync(Query(From, To, "actor=khong-co")))).ShouldBeEmpty();
    }

    [Fact]
    public async Task ActionCode_MatchesExactly_NotAsASubstring()
    {
        var lockRow = await InsertAsync(_a, From.AddDays(1), "an.nv", "core.user.lock");
        await InsertAsync(_a, From.AddDays(2), "an.nv", "core.user.unlock");
        await InsertAsync(_a, From.AddDays(3), "an.nv", "core.user.lock_extra");
        using var client = AdminOf(_a);

        IdsOf(await DataOf(await client.GetAsync(Query(From, To, "actionCode=core.user.lock")))).ShouldBe([lockRow]);
    }

    // ---- Hình dạng dòng ---------------------------------------------------------------------------------

    [Fact]
    public async Task ListItem_HasTheDocumentedFields_AndNoActorUserIdNorActorTenantId()
    {
        await InsertAsync(_a, From.AddDays(1), "an.nv", "core.user.lock", "core.user", "abc", "Trần Thị Bình", actorTenantId: _b.Id);
        using var client = AdminOf(_a);

        var item = (await DataOf(await client.GetAsync(Query(From, To)))).GetProperty("items")[0];

        item.EnumerateObject().Select(p => p.Name).Order(StringComparer.Ordinal).ShouldBe(
            ["actionCode", "actorDisplay", "id", "isCrossTenant", "occurredAt", "targetDisplay", "targetId", "targetType"]);
        item.GetProperty("isCrossTenant").GetBoolean().ShouldBeTrue("actor_tenant_id khác null ⇒ người làm thuộc đơn vị khác");
        item.GetProperty("actorDisplay").GetString().ShouldBe("an.nv");
        item.GetProperty("targetDisplay").GetString().ShouldBe("Trần Thị Bình");
    }

    [Fact]
    public async Task Detail_ReturnsBeforeAndAfterAsJsonObjects_NotStrings_PlusIpAndTrace()
    {
        var id = await InsertAsync(_a, From.AddDays(1), "an.nv", "core.user.update", "core.user", "abc", "Trần Thị Bình",
            before: """{"email":"cu@vd.vn","fullName":"Tên cũ"}""", after: """{"email":"moi@vd.vn","fullName":"Tên mới"}""",
            ip: "203.0.113.9", trace: "9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e");
        using var client = AdminOf(_a);

        var detail = await DataOf(await client.GetAsync($"{ListPath}/{id}"));

        detail.GetProperty("beforeValue").ValueKind.ShouldBe(JsonValueKind.Object, "đối tượng JSON, không phải chuỗi chứa JSON");
        detail.GetProperty("beforeValue").GetProperty("email").GetString().ShouldBe("cu@vd.vn");
        detail.GetProperty("afterValue").GetProperty("fullName").GetString().ShouldBe("Tên mới");
        detail.GetProperty("ipAddress").GetString().ShouldBe("203.0.113.9");
        detail.GetProperty("traceId").GetString().ShouldBe("9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e");
        detail.TryGetProperty("actorUserId", out _).ShouldBeFalse();
        detail.TryGetProperty("actorTenantId", out _).ShouldBeFalse();
    }

    [Fact]
    public async Task Detail_WithoutBeforeAfterIpOrTrace_ReturnsNulls()
    {
        var id = await InsertAsync(_a, From.AddDays(1), "an.nv", "core.user.lock");
        using var client = AdminOf(_a);

        var detail = await DataOf(await client.GetAsync($"{ListPath}/{id}"));

        foreach (var name in new[] { "beforeValue", "afterValue", "ipAddress", "traceId", "targetDisplay" })
            detail.GetProperty(name).ValueKind.ShouldBe(JsonValueKind.Null, name);
    }

    // ---- Kiểm tham số (luật B40) --------------------------------------------------------------------------

    [Fact]
    public async Task MissingFromAndTo_Is400_RequiredOnBothFields()
    {
        using var client = AdminOf(_a);

        using var response = await client.GetAsync(ListPath);

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        var fieldErrors = (await response.Content.ReadFromJsonAsync<JsonElement>(Json)).GetProperty("error").GetProperty("fieldErrors");
        fieldErrors.GetProperty("From")[0].GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.REQUIRED");
        fieldErrors.GetProperty("To")[0].GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.REQUIRED");
    }

    [Fact]
    public async Task ARangeOver366Days_Is400_DateRangeTooLong_WithMaxDays_AndExactly366IsAccepted()
    {
        using var client = AdminOf(_a);

        using var tooLong = await client.GetAsync(Query(From, From.AddDays(366).AddSeconds(1)));
        tooLong.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        var error = (await tooLong.Content.ReadFromJsonAsync<JsonElement>(Json)).GetProperty("error").GetProperty("fieldErrors").GetProperty("To")[0];
        error.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.DATE_RANGE_TOO_LONG");
        error.GetProperty("messageParams").GetProperty("MaxDays").GetString().ShouldBe("366");

        using var atTheCap = await client.GetAsync(Query(From, From.AddDays(366)));
        atTheCap.StatusCode.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task ToNotAfterFrom_Is400_DateRangeInvalid()
    {
        using var client = AdminOf(_a);

        using var response = await client.GetAsync(Query(From, From));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        (await response.Content.ReadFromJsonAsync<JsonElement>(Json)).GetProperty("error").GetProperty("fieldErrors").GetProperty("To")[0]
            .GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.DATE_RANGE_INVALID");
    }

    // ---- Quyền ---------------------------------------------------------------------------------------------

    // Vai trò seed của B4DockerHost chỉ có core.user.read — không có core.audit.read.
    [Fact]
    public async Task WithoutTheAuditReadPermission_BothEndpointsAre403Forbidden()
    {
        var id = await InsertAsync(_a, From.AddDays(1), "an.nv", "core.user.lock");
        var seedRole = await _host.SeedRoleIdAsync(_a);
        var created = await _host.AsAsync(_a, sp => sp.GetRequiredService<MediatR.ISender>().Send(
            new CoreAndSkill.Core.Application.Users.CreateUserCommand("chi.doc", "chi.doc@vd.vn", "Chỉ đọc", B4DockerHost.Password, [seedRole])));
        created.IsSuccess.ShouldBeTrue(created.Error?.Code);
        using var client = ClientFor(created.Value.Id, "chi.doc", _a.Id);

        foreach (var url in new[] { Query(From, To), $"{ListPath}/{id}" })
        {
            using var response = await client.GetAsync(url);

            response.StatusCode.ShouldBe(HttpStatusCode.Forbidden, url);
            (await ErrorCode(response)).ShouldBe("CORE.AUTH.FORBIDDEN", url);
        }
    }

    [Fact]
    public async Task Anonymous_Is401()
    {
        using var client = _host.Factory.CreateHttpsClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

        using var response = await client.GetAsync(Query(From, To));

        response.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
    }

    // ---- Đọc nhật ký không ghi nhật ký (ADR-0161 quyết định 14) ---------------------------------------------

    [Fact]
    public async Task ReadingTheLog_WritesNoAuditRow()
    {
        var id = await InsertAsync(_a, From.AddDays(1), "an.nv", "core.user.lock");
        using var client = AdminOf(_a);
        var before = await db.CountAsync("SELECT count(*) FROM core.audit_log");

        (await client.GetAsync(Query(From, To))).StatusCode.ShouldBe(HttpStatusCode.OK);
        (await client.GetAsync($"{ListPath}/{id}")).StatusCode.ShouldBe(HttpStatusCode.OK);

        (await db.CountAsync("SELECT count(*) FROM core.audit_log")).ShouldBe(before);
    }

    // ---- Dựng thêm ------------------------------------------------------------------------------------------

    private async Task<TestTenant> CreateSystemTenantAsync()
    {
        using var scope = _host.Services.CreateScope();
        var result = await ProvisioningInTransaction.RunAsync(
            scope.ServiceProvider,
            (s, ct) => s.CreateTenantAsync(
                new CreateTenantInput(
                    Code: "SYSTEM", Name: "Hệ thống", IsSystem: true, AdminUserName: "van.hanh", AdminPassword: B4DockerHost.Password,
                    AdminHasPermissionBypass: false, AdminIsSystemOperator: true,
                    AdminEmail: "van.hanh@system.example.com", AdminFullName: "Vận hành hệ thống"),
                ct));
        result.IsSuccess.ShouldBeTrue(result.Error?.Code);

        return new TestTenant(result.Value.TenantId, result.Value.AdminUserId, "van.hanh");
    }
}
