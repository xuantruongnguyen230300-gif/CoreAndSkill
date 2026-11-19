using System.Net;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Import;

// Hai khoá quyền của hai endpoint nhập — docs/contracts/exports.md §2, ADR-0158 quyết định 13, 31. Pipeline HTTP thật (định tuyến,
// xác thực thử, antiforgery, RequirePermissionFilter, [UploadSizeLimit], envelope), kho trong bộ nhớ; controller là controller
// CHỈ Ở TEST (RoleImportTestKit), khoá nhập là khoá chỉ-ở-test.
//
// Thứ nó chứng minh: thiếu MỘT trong hai khoá ⇒ 403 ở cả hai endpoint và KHÔNG việc nào được tạo, KHÔNG dòng nhật ký nào; không
// đăng nhập ⇒ 401; POST nên đòi token như mọi lệnh ghi. Thứ KHÔNG chứng minh: đường ghi thật — ImportEndpointDatabaseTests.
public sealed class ImportEndpointPermissionTests(ImportPermissionHostFixture fixture) : IClassFixture<ImportPermissionHostFixture>
{
    private readonly InMemoryCoreHost _host = fixture.Reset();

    private const string Template = RoleImportTestController.Route + "/import/template";
    private const string Start = RoleImportTestController.Route + "/import";

    private static MultipartFormDataContent File()
    {
        var form = new MultipartFormDataContent();
        var file = new ByteArrayContent(Encoding.UTF8.GetBytes("name\nimp-1\n"));
        file.Headers.ContentType = new MediaTypeHeaderValue("text/csv");
        form.Add(file, "file", "vai-tro.csv");
        return form;
    }

    private Task<HttpResponseMessage> CallAsync(HttpClient client, string endpoint)
        => endpoint == Template ? client.PostAsync(Template, new StringContent("{}", Encoding.UTF8, "application/json")) : client.PostAsync(endpoint, File());

    private HttpClient ClientWith(params string[] keys)
    {
        var user = Guid.NewGuid();
        foreach (var key in keys)
            _host.Permissions.Grant(user, key);

        return _host.CreateClient(user);
    }

    private async Task AssertForbiddenAndNothingCreated(HttpResponseMessage response)
    {
        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
        var body = await response.Content.ReadFromJsonElementAsync();
        body.GetProperty("error").GetProperty("code").GetString().ShouldBe("CORE.AUTH.FORBIDDEN");
        _host.Jobs.Items.ShouldBeEmpty("thiếu quyền thì không việc nào được tạo");
        _host.Audit.Entries.ShouldBeEmpty("thiếu quyền thì không dòng nhật ký nào");
    }

    public static TheoryData<string> Endpoints => new() { Template, Start };

    [Theory]
    [MemberData(nameof(Endpoints))]
    public async Task WithNeitherKey_Is403(string endpoint)
    {
        using var client = ClientWith();

        await AssertForbiddenAndNothingCreated(await CallAsync(client, endpoint));
    }

    [Theory]
    [MemberData(nameof(Endpoints))]
    public async Task WithOnlyTheImportKey_Is403_BecauseImportMustNeverDoMoreThanCreate(string endpoint)
    {
        using var client = ClientWith(RoleImportTestController.ImportPermission);

        await AssertForbiddenAndNothingCreated(await CallAsync(client, endpoint));
    }

    [Theory]
    [MemberData(nameof(Endpoints))]
    public async Task WithOnlyTheCreateKey_Is403(string endpoint)
    {
        using var client = ClientWith(CorePermissions.RoleCreate);

        await AssertForbiddenAndNothingCreated(await CallAsync(client, endpoint));
    }

    [Theory]
    [MemberData(nameof(Endpoints))]
    public async Task NotSignedIn_Is401(string endpoint)
    {
        using var client = _host.CreateClient();

        (await CallAsync(client, endpoint)).StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
    }

    // Đối chứng: đủ hai khoá thì tệp mẫu ra — phép từ chối ở trên là của KHOÁ, không phải của một lỗi dựng host.
    [Fact]
    public async Task WithBothKeys_TheTemplateIsServed_AsAnAttachment_WithTheThreeFileHeaders()
    {
        using var client = ClientWith(RoleImportTestController.ImportPermission, CorePermissions.RoleCreate);

        var response = await client.PostAsync(Template, new StringContent("{}", Encoding.UTF8, "application/json"));

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        response.Content.Headers.ContentDisposition!.DispositionType.ShouldBe("attachment");
        response.Content.Headers.ContentDisposition.FileName.ShouldBe("vai-tro-thu-mau-nhap.xlsx");
        response.Headers.GetValues("X-Content-Type-Options").ShouldContain("nosniff");
        response.Headers.CacheControl!.NoStore.ShouldBeTrue();
        _host.Audit.Entries.ShouldBeEmpty("tệp mẫu không ghi nhật ký: không dữ liệu nào rời hệ thống");
    }

    [Fact]
    public async Task TheTemplate_WithoutTheAntiforgeryToken_Is403_CsrfRejected()
    {
        var user = Guid.NewGuid();
        _host.Permissions.Grant(user, RoleImportTestController.ImportPermission);
        _host.Permissions.Grant(user, CorePermissions.RoleCreate);
        using var client = _host.CreateClient(user, withCsrf: false);

        var response = await client.PostAsync(Template, new StringContent("{}", Encoding.UTF8, "application/json"));

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
        (await response.Content.ReadFromJsonElementAsync()).GetProperty("error").GetProperty("code").GetString()
            .ShouldBe("CORE.AUTH.CSRF_REJECTED");
    }
}

internal static class HttpContentJsonExtensions
{
    public static async Task<JsonElement> ReadFromJsonElementAsync(this HttpContent content)
        => JsonSerializer.Deserialize<JsonElement>(await content.ReadAsStringAsync(), new JsonSerializerOptions(JsonSerializerDefaults.Web));
}

// Một host cho cả lớp — khởi động host thật tốn vài giây (cùng khuôn RolesHostFixture).
public sealed class ImportPermissionHostFixture : IAsyncLifetime
{
    internal InMemoryCoreHost Host { get; }

    public ImportPermissionHostFixture()
    {
        Host = new InMemoryCoreHost(configure: services =>
        {
            services.AddControllers().AddApplicationPart(typeof(RoleImportTestController).Assembly);
            services.AddSingleton(new RoleImportBehavior());
            services.AddScoped<IImportDefinition, RoleImportTestDefinition>();
        });
    }

    internal InMemoryCoreHost Reset()
    {
        Host.Reset();
        return Host;
    }

    public Task InitializeAsync() => Task.CompletedTask;

    public async Task DisposeAsync() => await Host.DisposeAsync();
}
