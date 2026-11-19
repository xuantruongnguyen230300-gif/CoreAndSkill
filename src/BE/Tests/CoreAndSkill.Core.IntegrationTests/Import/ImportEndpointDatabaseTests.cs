using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Application.Jobs;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Application.Tabular;
using CoreAndSkill.Core.Infrastructure.Tabular;
using CoreAndSkill.Core.IntegrationTests.Support;
using MediatR;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Import;

// Hai endpoint nhập QUA HTTP tới PostgreSQL thật — docs/contracts/exports.md §2.1–§2.3, ADR-0158 quyết định 4, 6, 8, 11, 31.
// Controller và định nghĩa là của project test (RoleImportTestKit): ánh xạ mỗi dòng sang CreateRoleCommand thật.
//
// Thứ nó chứng minh: tệp mẫu đọc lại bằng chính bộ đọc ra đúng tiêu đề, không dòng dữ liệu; lỗi cả tệp về ngay request và KHÔNG GHI GÌ (số bản
// ghi, việc, tệp tạm, dòng nhật ký, dòng outbox trước và sau bằng nhau); lỗi validator quy về đúng khoá cột; tiêu đề thiếu/lặp là COLUMNS_MISMATCH ngay request; nhập tạo việc, ghi một dòng nhật ký, ra tệp dòng lỗi tải được.
// Danh tính: scheme thử của InMemoryCoreHost, người gọi là quản trị đơn vị có thật (cờ bypass — đủ mọi quyền); thiếu quyền —
// ImportEndpointPermissionTests.
// Cần Docker daemon (PostgresFixture). Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class ImportEndpointDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string Base = RoleImportTestController.Route;
    private const string Type = RoleImportTestDefinition.ImportType;

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    private static readonly string TooLong = "imp-" + new string('x', 300);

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
        services.AddControllers().AddApplicationPart(typeof(RoleImportTestController).Assembly);
        services.AddSingleton(new RoleImportBehavior());
        services.AddScoped<IImportDefinition, RoleImportTestDefinition>();
        services.RemoveAll<IPermissionChecker>();
        services.AddScoped<IPermissionChecker, TestImportPermissionChecker>();
    });

    private TestTenant _tenant = null!;

    public async Task InitializeAsync()
    {
        await db.ResetAsync();
        _tenant = await _host.CreateTenantAsync("DV-NHAP");
    }

    public async Task DisposeAsync() => await _host.DisposeAsync();

    private HttpClient AdminClient()
    {
        var client = _host.Factory.CreateHttpsClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });
        client.DefaultRequestHeaders.Add("X-Test-User", _tenant.AdminUserId.ToString());
        client.DefaultRequestHeaders.Add("X-Test-UserName", _tenant.AdminUserName);
        client.DefaultRequestHeaders.Add("X-Test-Tenant", _tenant.Id.ToString());

        var token = client.GetFromJsonAsync<JsonElement>("/api/v1/core/antiforgery/token", Json).GetAwaiter().GetResult()
            .GetProperty("data").GetProperty("token").GetString()!;
        client.DefaultRequestHeaders.Add("X-XSRF-TOKEN", token);
        return client;
    }

    private static MultipartFormDataContent Form(byte[] bytes, string fileName = "vai-tro.csv", string? presentation = null)
    {
        var form = new MultipartFormDataContent();
        if (presentation is not null)
            form.Add(new StringContent(presentation, Encoding.UTF8), "presentation");

        var file = new ByteArrayContent(bytes);
        file.Headers.ContentType = new MediaTypeHeaderValue("application/octet-stream");
        form.Add(file, "file", fileName);
        return form;
    }

    private static byte[] Csv(params string[] lines) => Encoding.UTF8.GetBytes(string.Join("\n", lines) + "\n");

    private static async Task<JsonElement> ReadAsync(HttpResponseMessage response)
        => await response.Content.ReadFromJsonAsync<JsonElement>(Json);

    private async Task CreateRoleAsync(string name)
        => await _host.AsAsync(_tenant, async sp =>
        {
            var created = await sp.GetRequiredService<ISender>().Send(new CreateRoleCommand(name));
            created.IsSuccess.ShouldBeTrue(created.Error?.Code);
        });

    // Ảnh chụp MỌI nơi một lần ghi có thể để lại dấu: bản ghi, việc, tệp, nhật ký, outbox, và tệp vật lý (kể cả tệp tạm).
    private async Task<IReadOnlyList<long>> SnapshotAsync()
        =>
        [
            await db.CountAsync("SELECT count(*) FROM core.app_role"),
            await db.CountAsync("SELECT count(*) FROM core.job"),
            await db.CountAsync("SELECT count(*) FROM core.file"),
            await db.CountAsync("SELECT count(*) FROM core.audit_log"),
            await db.CountAsync("SELECT count(*) FROM core.outbox_message"),
            Directory.EnumerateFiles(_host.Factory.FileRootPath, "*", SearchOption.AllDirectories).Count(),
        ];

    // ---- Tệp mẫu (§2.1) ----------------------------------------------------------------------

    [Fact]
    public async Task Template_ReadBackByTheRealReader_GivesTheColumnKeysAsHeaders_AndNoDataRow()
    {
        using var client = AdminClient();
        var before = await SnapshotAsync();

        var response = await client.PostAsync($"{Base}/import/template", JsonContent.Create(new { }));

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        var bytes = await response.Content.ReadAsByteArrayAsync();
        await using var source = await new TabularReader().OpenAsync(new MemoryStream(bytes), default);
        source.Headers.ShouldBe(["name"]);
        var rows = new List<TabularRow>();
        await foreach (var row in source.ReadRowsAsync(default))
            rows.Add(row);
        rows.ShouldBeEmpty("tệp mẫu có đúng một dòng — dòng tiêu đề —, không dòng ví dụ");
        (await SnapshotAsync()).ShouldBe(before, "tệp mẫu không ghi gì");
    }

    [Fact]
    public async Task Template_WithAPresentation_HasTheLabelAsTheHeader_AndTheNameFromThePrefix()
    {
        using var client = AdminClient();

        var response = await client.PostAsync(
            $"{Base}/import/template", JsonContent.Create(new { presentation = new { labels = new { name = "Tên vai trò" } } }));

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        response.Content.Headers.ContentDisposition!.FileName.ShouldBe("vai-tro-thu-mau-nhap.xlsx");
        await using var source = await new TabularReader().OpenAsync(new MemoryStream(await response.Content.ReadAsByteArrayAsync()), default);
        source.Headers.ShouldBe(["Tên vai trò"]);
    }

    // ---- Nhập (§2.2): lỗi cả tệp về ngay request, không việc, không tệp tạm ----------------------

    [Theory]
    [InlineData("ten\nimp-1", "MissingColumns", "name")]
    [InlineData("name,NAME\nimp-1,imp-2", "DuplicateColumns", "name")]
    public async Task ABadHeader_IsColumnsMismatch_AtTheRequest_AndCreatesNothing(string csv, string param, string expected)
    {
        using var client = AdminClient();
        var before = await SnapshotAsync();

        var response = await client.PostAsync($"{Base}/import", Form(Encoding.UTF8.GetBytes(csv + "\n")));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        var error = (await ReadAsync(response)).GetProperty("error");
        error.GetProperty("code").GetString().ShouldBe("CORE.IMPORT.COLUMNS_MISMATCH");
        error.GetProperty("messageParams").GetProperty(param).GetString().ShouldBe(expected);
        (await SnapshotAsync()).ShouldBe(before, "không việc, không tệp tạm, không nhật ký");
    }

    [Theory]
    [InlineData("{ không phải json")]
    [InlineData("""{"labels":{"khongCo":"X"}}""")]
    [InlineData("""{"dateFormat":"yyyy/MM/dd"}""")]
    [InlineData("""{"errorColumn":"name"}""")]
    public async Task ABadPresentation_IsAValidationErrorOnPresentation_AtTheRequest_AndCreatesNothing(string presentation)
    {
        using var client = AdminClient();
        var before = await SnapshotAsync();

        var response = await client.PostAsync($"{Base}/import", Form(Csv("name", "imp-1"), presentation: presentation));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        var error = (await ReadAsync(response)).GetProperty("error");
        error.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FAILED");
        error.GetProperty("fieldErrors").GetProperty("Presentation").EnumerateArray().ShouldHaveSingleItem();
        (await SnapshotAsync()).ShouldBe(before);
    }

    [Fact]
    public async Task ACsvWithBytesThatAreNotUtf8_IsAValidationErrorOnFile_AtTheRequest_NotReadAsGarbledText()
    {
        using var client = AdminClient();
        var before = await SnapshotAsync();
        var latin1 = new byte[] { (byte)'n', (byte)'a', (byte)'m', (byte)'e', 10, (byte)'i', (byte)'m', (byte)'p', (byte)'-', 0xE9, 0xFF, 10 };

        var response = await client.PostAsync($"{Base}/import", Form(latin1));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        var error = (await ReadAsync(response)).GetProperty("error");
        error.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FAILED");
        error.GetProperty("fieldErrors").GetProperty("File").EnumerateArray().ShouldHaveSingleItem();
        (await SnapshotAsync()).ShouldBe(before);
    }

    [Fact]
    public async Task ARowCapExceeded_Is422_AtTheRequest_AndCreatesNothing()
    {
        using var client = AdminClient();
        var rows = new[] { "name" }.Concat(Enumerable.Range(0, 50_001).Select(i => $"imp-{i}")).ToArray();
        var before = await SnapshotAsync();

        var response = await client.PostAsync($"{Base}/import", Form(Csv(rows)));

        response.StatusCode.ShouldBe((HttpStatusCode)422);
        (await ReadAsync(response)).GetProperty("error").GetProperty("code").GetString().ShouldBe("CORE.IMPORT.TOO_MANY_ROWS");
        (await SnapshotAsync()).ShouldBe(before);
    }

    // ---- Thực hiện (§2.2) --------------------------------------------------------------------

    [Fact]
    public async Task Start_ReturnsTheJobId_WritesOneAuditRow_TheRunCreatesTheRoles_AndTheFailureFileCanBeDownloaded()
    {
        await CreateRoleAsync("imp-exists");
        using var client = AdminClient();

        var response = await client.PostAsync(
            $"{Base}/import",
            Form(Csv("Tên vai trò,Khối", "imp-alpha,10", TooLong + ",10", "imp-exists,11", "imp-beta,12"), presentation: """{"labels":{"name":"Tên vai trò"}}"""));

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        var jobId = (await ReadAsync(response)).GetProperty("data").GetProperty("jobId").GetGuid();
        (await db.CountAsync("SELECT count(*) FROM core.job WHERE id = @id", new NpgsqlParameter("id", jobId))).ShouldBe(1);
        (await db.CountAsync("SELECT count(*) FROM core.audit_log WHERE action_code = @a", new NpgsqlParameter("a", Type))).ShouldBe(1);

        var input = (await db.QueryAsync(
            "SELECT payload ->> 'input' FROM core.outbox_message WHERE event_type = 'core.job.queued.v1' AND payload ->> 'jobId' = @id",
            r => r.GetString(0), new NpgsqlParameter("id", jobId.ToString()))).Single();
        await _host.AsAsync(_tenant, sp => sp.GetRequiredService<JobRunner>().RunAsync(jobId, input, CancellationToken.None));

        (await db.QueryAsync("SELECT name FROM core.app_role WHERE name LIKE 'imp-%' ORDER BY name", r => r.GetString(0)))
            .ShouldBe(["imp-alpha", "imp-beta", "imp-exists"]);

        var job = (await db.QueryAsync(
            "SELECT result::text, result_file_id FROM core.job WHERE id = @id",
            r => (r.GetString(0), r.GetGuid(1)), new NpgsqlParameter("id", jobId))).Single();
        using var result = JsonDocument.Parse(job.Item1);
        result.RootElement.EnumerateObject().Select(p => p.Name).ShouldBe(["totalRows", "succeeded", "failedCount", "ignoredColumns"], ignoreOrder: true); // cột jsonb không giữ thứ tự khoá — chỉ còn bốn khoá này
        result.RootElement.GetProperty("failedCount").GetInt32().ShouldBe(2);
        result.RootElement.GetProperty("ignoredColumns").EnumerateArray().Select(c => c.GetString()).ShouldBe(["Khối"]);

        // Người dùng tự bấm tải tệp dòng lỗi — chỉ người khởi tạo việc tải được, qua endpoint tệp.
        var download = await client.GetAsync($"/api/v1/core/files/{job.Item2}");
        download.StatusCode.ShouldBe(HttpStatusCode.OK);
        download.Content.Headers.ContentDisposition!.FileName.ShouldStartWith("vai-tro-thu-dong-loi-");
        await using var source = await new TabularReader().OpenAsync(new MemoryStream(await download.Content.ReadAsByteArrayAsync()), default);
        source.Headers.ShouldBe(["Tên vai trò", "errors"], "tiêu đề là nhãn của phần trình bày, cột lỗi mang nhãn mặc định");
        var failed = new List<TabularRow>();
        await foreach (var row in source.ReadRowsAsync(default))
            failed.Add(row);

        failed.Select(f => f.Values["Tên vai trò"]).ShouldBe([TooLong, "imp-exists"], "giá trị gốc, theo thứ tự tệp, không cột số dòng");
        failed[0].Values["errors"].ShouldBe("Tên vai trò: Tối đa 256 ký tự.");
        failed[1].Values["errors"].ShouldBe("Dòng trùng khoá với bản ghi đã có hoặc với một dòng trước trong tệp.");
    }
}
