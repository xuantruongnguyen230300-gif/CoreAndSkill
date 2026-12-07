using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Tests.Shared;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.AspNetCore.Mvc.Testing;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;

// Một lượt phản hồi HTTP của module nong-nghiep: trạng thái, thân thô, envelope đọc lười.
internal sealed class ApiReply(HttpStatusCode status, byte[] bytes, HttpResponseMessage? response = null)
{
    private JsonDocument? _document;

    public HttpStatusCode Status { get; } = status;

    public byte[] Bytes => bytes;

    public HttpResponseMessage? Response => response;

    public string Text => System.Text.Encoding.UTF8.GetString(bytes);

    public JsonElement Envelope => (_document ??= JsonDocument.Parse(bytes)).RootElement;

    public JsonElement Data => Envelope.GetProperty("data");

    public Guid CreatedId => Guid.Parse(Data.GetProperty("id").GetString()!);

    public string? ErrorCode
        => Envelope.TryGetProperty("error", out var error) && error.ValueKind == JsonValueKind.Object
            ? error.GetProperty("code").GetString()
            : null;

    public string Describe() => $"HTTP {(int)Status} — {(Text.Length > 600 ? Text[..600] + "…" : Text)}";
}

// Client đã đăng nhập THẬT (cookie phiên + token CSRF) vào một đơn vị; gọi module qua /api/v1/nong-nghiep.
internal sealed class NongNghiepApi(CookieBrowser browser, string csrf)
{
    public const string Root = "/api/v1/nong-nghiep/";

    public Task<ApiReply> GetAsync(string path) => SendAsync(HttpMethod.Get, path, null);

    public Task<ApiReply> PostAsync(string path, object? body = null) => SendAsync(HttpMethod.Post, path, body ?? new { });

    public Task<ApiReply> PutAsync(string path, object body) => SendAsync(HttpMethod.Put, path, body);

    public Task<ApiReply> DeleteAsync(string path) => SendAsync(HttpMethod.Delete, path, null);

    // Nhập tệp: multipart/form-data — phần `file` và phần tuỳ chọn `presentation` (chuỗi JSON), đúng khuôn docs/contracts/exports.md §2.2.
    public async Task<ApiReply> PostFileAsync(string path, byte[] file, string fileName = "tep.csv", string? presentationJson = null)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, Root + path);
        request.Headers.Add("X-XSRF-TOKEN", csrf);

        var form = new MultipartFormDataContent();
        if (presentationJson is not null)
            form.Add(new StringContent(presentationJson, System.Text.Encoding.UTF8), "presentation");

        var content = new ByteArrayContent(file);
        content.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("application/octet-stream");
        form.Add(content, "file", fileName);
        request.Content = form;

        var response = await browser.SendRawAsync(request);
        return new ApiReply(response.StatusCode, await response.Content.ReadAsByteArrayAsync(), response);
    }

    // Tệp đính kèm đi qua cơ chế tệp của Core (docs/contracts/files.md), ngoài tiền tố của module: tải lên multipart `file` + `purpose`, tải về theo id.
    public async Task<ApiReply> UploadFileAsync(byte[] content, string fileName, string purpose)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/core/files");
        request.Headers.Add("X-XSRF-TOKEN", csrf);

        var form = new MultipartFormDataContent { { new StringContent(purpose), "purpose" } };
        var part = new ByteArrayContent(content);
        part.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("application/octet-stream");
        form.Add(part, "file", fileName);
        request.Content = form;

        var response = await browser.SendRawAsync(request);
        return new ApiReply(response.StatusCode, await response.Content.ReadAsByteArrayAsync(), response);
    }

    public Task<ApiReply> DownloadFileAsync(Guid fileId) => SendFileAsync(HttpMethod.Get, fileId);

    // Gỡ tệp thẳng ở Core (`DELETE /api/v1/core/files/{id}`) — quyền ghi của checker bản ghi chủ.
    public Task<ApiReply> DeleteFileAsync(Guid fileId) => SendFileAsync(HttpMethod.Delete, fileId);

    private async Task<ApiReply> SendFileAsync(HttpMethod method, Guid fileId)
    {
        using var request = new HttpRequestMessage(method, $"/api/v1/core/files/{fileId}");
        request.Headers.Add("X-XSRF-TOKEN", csrf);

        var response = await browser.SendRawAsync(request);
        return new ApiReply(response.StatusCode, await response.Content.ReadAsByteArrayAsync(), response);
    }

    // Phần trình bày dựng sẵn trong test: `labels` = nhãn tiếng Việt FE gửi, `dateFormat`, `errorColumn`.
    public static string Presentation(IReadOnlyDictionary<string, string>? labels, string errorColumn = "Lỗi")
        => JsonSerializer.Serialize(new { labels, dateFormat = "dd/MM/yyyy", errorColumn });

    // Token CSRF gửi ở MỌI request: method ghi và GET xuất tệp ([RequireAntiforgery]) đòi nó, GET thường bỏ qua.
    private async Task<ApiReply> SendAsync(HttpMethod method, string path, object? body)
    {
        using var request = new HttpRequestMessage(method, Root + path);
        request.Headers.Add("X-XSRF-TOKEN", csrf);
        if (body is not null)
            request.Content = JsonContent.Create(body);

        var response = await browser.SendRawAsync(request);
        return new ApiReply(response.StatusCode, await response.Content.ReadAsByteArrayAsync(), response);
    }
}

// Host thật + PostgreSQL thật (PostgresFixture) cho module nong-nghiep. Một đơn vị, một quản trị đăng nhập thật cho cả lớp — hạn mức đăng nhập theo IP không
// bị tiêu hao bởi từng test.
[Trait("Category", "RequiresDocker")]
internal sealed class NongNghiepTestHost(PostgresFixture db) : IAsyncDisposable
{
    private static int _tenantSequence;

    private readonly B4DockerHost _host = new(
        db.ConnectionString,
        extraConfig: new Dictionary<string, string?>
        {
            ["Core:RateLimit:LoginPermitLimit"] = "100",
            ["Core:RateLimit:GlobalPermitLimit"] = "100000",
        });

    public PostgresFixture Db => db;

    public IServiceProvider Services => _host.Services;

    public TestTenant Tenant { get; private set; } = null!;

    public string TenantCode { get; private set; } = string.Empty;

    // Quản trị đơn vị — cờ toàn quyền, KHÔNG bị giới hạn nông hộ (không có dòng nông hộ liên kết).
    public NongNghiepApi Admin { get; private set; } = null!;

    public async Task InitializeAsync()
    {
        await db.ResetAsync();

        TenantCode = $"DV-NN{Interlocked.Increment(ref _tenantSequence)}";
        Tenant = await _host.CreateTenantAsync(TenantCode);

        // Quản trị đơn vị mới tạo còn cờ buộc đổi mật khẩu — chặn mọi endpoint ngoài bốn đường (docs/contracts/auth.md §1.2).
        (await db.QueryAsync(
            "UPDATE core.app_user SET must_change_password = false WHERE id = @id RETURNING 1",
            r => r.GetInt32(0), new NpgsqlParameter("id", Tenant.AdminUserId))).ShouldHaveSingleItem();

        Admin = await LoginAsync(TenantCode, Tenant.AdminUserName);
    }

    // Chạy việc trong phạm vi của một đơn vị (mặc định đơn vị chính) — gieo dữ liệu bằng ISender, đọc DI của host. Lối vào này KHÔNG qua controller của module nên tự nạp phạm vi
    // nông hộ trước truy vấn đầu tiên, đúng ADR-0179 quyết định 3.2 (lối vào không qua NongNghiepControllerBase phải gọi LoadAsync). Không có người dùng nên không giới hạn.
    public Task<T> InScopeAsync<T>(Func<IServiceProvider, Task<T>> action) => InScopeAsync(Tenant, action);

    public Task<T> InScopeAsync<T>(TestTenant tenant, Func<IServiceProvider, Task<T>> action)
        => _host.AsAsync(tenant, async sp =>
        {
            await sp.GetRequiredService<CoreAndSkill.Modules.NongNghiep.Application.Households.IHouseholdScope>().LoadAsync(CancellationToken.None);
            return await action(sp);
        });

    // Gửi một lệnh qua ISender trong phạm vi đơn vị chính và khẳng định nó thành công (gieo dữ liệu không đi HTTP).
    public async Task<T> SeedAsync<T>(IRequest<Result<T>> request, string what)
    {
        var result = await InScopeAsync(sp => sp.GetRequiredService<ISender>().Send(request));
        result.IsSuccess.ShouldBeTrue($"gieo '{what}' hỏng: {result.Error?.Code} {string.Join(';', result.Error?.FieldErrors.Keys ?? [])}");
        return result.Value;
    }

    // Bảng DỮ LIỆU của module (ngoài schema core có cột tenant_id) — cùng cách PostgresFixture dò.
    private const string ModuleTablesSql = """
        SELECT format('%I.%I', c.table_schema, c.table_name)
        FROM information_schema.columns c
        JOIN information_schema.tables t
          ON t.table_schema = c.table_schema AND t.table_name = c.table_name AND t.table_type = 'BASE TABLE'
        WHERE c.column_name = 'tenant_id'
          AND c.table_schema NOT IN ('core', 'public', 'information_schema', 'pg_catalog')
        ORDER BY 1
        """;

    // Xoá DỮ LIỆU của module cùng việc, tệp, outbox, nhật ký — giữ đơn vị, quản trị và phiên đăng nhập, để một lớp nhiều test không đăng nhập lại (hạn mức đăng nhập theo IP).
    public async Task ResetDataAsync()
    {
        var moduleTables = await db.QueryAsync(ModuleTablesSql, r => r.GetString(0));
        moduleTables.ShouldNotBeEmpty("script của module phải đã tạo bảng — nếu không, phép xoá rỗng và dữ liệu cũ nằm lại");

        var tables = string.Join(", ", [.. moduleTables, "core.audit_log", "core.job", "core.outbox_message", "core.file", "core.notification_recipient", "core.notification"]);
        await using var connection = new NpgsqlConnection(db.ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand($"TRUNCATE TABLE {tables}", connection);
        await command.ExecuteNonQueryAsync();
    }

    private static int _userSequence;

    // Người dùng THẬT với một vai trò mới mang ĐÚNG các khoá quyền cho trước (và không gì khác), đăng nhập thật. Khoá ghi thẳng vào core.role_permission — cùng bảng mà bộ kiểm
    // quyền đọc; không đi vòng qua bypass của quản trị đơn vị.
    public async Task<NongNghiepApi> LoginWithPermissionsAsync(string namePrefix, params string[] permissionCodes)
        => (await LoginWithPermissionsAndIdAsync(namePrefix, permissionCodes)).Api;

    // Như trên nhưng trả cả id người dùng — để test liên kết người dùng đó với một nông hộ (ADR-0179) RỒI mới đăng nhập; phạm vi nạp lúc đăng nhập của request kế tiếp.
    public async Task<(NongNghiepApi Api, Guid UserId, string UserName)> LoginWithPermissionsAndIdAsync(string namePrefix, params string[] permissionCodes)
    {
        var userName = $"{namePrefix}.{Interlocked.Increment(ref _userSequence)}";
        var role = await SeedAsync(new CreateRoleCommand($"vai-tro-{userName}"), $"vai trò của {userName}");

        var granted = await db.QueryAsync(
            "INSERT INTO core.role_permission (id, tenant_id, role_id, permission_id, is_deleted) "
            + "SELECT gen_random_uuid(), @t, @r, p.id, false FROM core.permission p WHERE p.code = ANY(@codes) RETURNING 1",
            r => r.GetInt32(0),
            new NpgsqlParameter("t", Tenant.Id),
            new NpgsqlParameter("r", role.Id),
            new NpgsqlParameter("codes", permissionCodes));
        granted.Count.ShouldBe(permissionCodes.Length, "mọi khoá quyền phải có trong core.permission (seed bằng script của module)");

        var created = await SeedAsync(
            new CreateUserCommand(userName, $"{userName}@vd.vn", $"Người dùng {userName}", B4DockerHost.Password, [role.Id]), $"người dùng {userName}");
        (await db.QueryAsync(
            "UPDATE core.app_user SET must_change_password = false WHERE id = @id RETURNING 1",
            r => r.GetInt32(0), new NpgsqlParameter("id", created.Id))).ShouldHaveSingleItem();

        return (await LoginAsync(TenantCode, userName), created.Id, userName);
    }

    // Một đơn vị KHÁC trong cùng database — để kiểm bản ghi của đơn vị khác không lọt (CH-BR-01) và ra 404 chứ không 403 (luật M7).
    public Task<TestTenant> CreateOtherTenantAsync() => _host.CreateTenantAsync($"DV-NNK{Interlocked.Increment(ref _tenantSequence)}");

    public NongNghiepApi Anonymous()
        => new(new CookieBrowser(_host.Factory.CreateHttpsClient(
            new WebApplicationFactoryClientOptions { AllowAutoRedirect = false, HandleCookies = false })), "khong-dang-nhap");

    private async Task<NongNghiepApi> LoginAsync(string tenantCode, string userName)
    {
        var browser = new CookieBrowser(_host.Factory.CreateHttpsClient(
            new WebApplicationFactoryClientOptions { AllowAutoRedirect = false, HandleCookies = false }));
        var csrf = await browser.LoginAsync(tenantCode, userName, B4DockerHost.Password);
        browser.Holds(CookieBrowser.SessionCookie).ShouldBeTrue("chống test rỗng: đăng nhập phải phát cookie phiên");
        return new NongNghiepApi(browser, csrf);
    }

    public async ValueTask DisposeAsync() => await _host.DisposeAsync();
}
