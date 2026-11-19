using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.IntegrationTests.Support;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Web;

// Pha B4, tầng HTTP — docs/contracts/exports.md. Cùng giới hạn chứng minh với B4FilesEndpointTests. Đặc biệt: việc tệp
// xuất khớp với bộ lọc của danh sách (cùng một chỗ dựng truy vấn) KHÔNG được chứng minh ở đây — repository trong bộ nhớ
// không lọc; đó là ExportUsersDatabaseTests (RequiresDocker).
public sealed class B4ExportEndpointTests(InMemoryHostFixture fixture) : B4EndpointTestBase(fixture), IClassFixture<InMemoryHostFixture>
{
    // ---- Xuất dữ liệu -----------------------------------------------------------------------

    private static UserListItemDto NewUser(string userName, string fullName, string? email = null)
        => new(Guid.NewGuid(), userName, email, fullName, [new UserRoleSummaryDto(Guid.NewGuid(), "Quản trị", false)],
            false, null, false, false, new DateTimeOffset(2026, 9, 21, 1, 0, 0, TimeSpan.Zero), "v1");

    private HttpClient ExporterClient(Guid? id = null)
    {
        var exporter = id ?? Guid.NewGuid();
        _host.Permissions.Grant(exporter, CorePermissions.UserExport);
        return _host.CreateClient(exporter, "xuat.du.lieu");
    }

    [Fact]
    public async Task Export_Unauthenticated_Returns401()
    {
        using var client = _host.CreateClient(userId: null);

        (await client.GetAsync("/api/v1/core/users/export?format=csv")).StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
    }

    // ---- ADR-0062 / luật S20: GET xuất kiểm X-XSRF-TOKEN như lệnh ghi --------------------------
    //
    // Xuất là một GET có tác dụng phụ (một dòng nhật ký kiểm toán mang tên người gọi). Cookie SameSite=Lax vẫn đi theo điều
    // hướng cấp cao nhất xuyên site, và trình duyệt không gắn Origin cho điều hướng GET — nên một trang lạ dẫn người dùng
    // tới URL này là tạo được một dòng audit giả. Action mang [RequireAntiforgery]; AntiforgeryValidationMiddleware đọc dấu
    // đó trên endpoint (không đọc đường dẫn) và kiểm token bằng ValidateRequestAsync — IsRequestValidAsync trả true cho
    // mọi GET theo hợp đồng của chính nó, dùng nó ở đây là một cổng luôn xanh.

    [Fact]
    public async Task Export_WithoutCsrfToken_Returns403_CsrfRejected_AndAuditsNothing()
    {
        var exporter = Guid.NewGuid();
        _host.Permissions.Grant(exporter, CorePermissions.UserExport);
        _host.Users.Items.Add(NewUser("an.nv", "Nguyễn An"));
        using var client = _host.CreateClient(exporter, withCsrf: false);

        var response = await client.GetAsync("/api/v1/core/users/export?format=csv");

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
        (await ReadEnvelope(response)).Error!.Code.ShouldBe("CORE.AUTH.CSRF_REJECTED");
        response.Content.Headers.ContentDisposition.ShouldBeNull();
        _host.Audit.Entries.ShouldBeEmpty("request bị chặn trước khi vào handler — không có dòng nhật ký nào mang tên nạn nhân");
    }

    [Fact]
    public async Task Export_WithAWrongCsrfToken_Returns403_CsrfRejected()
    {
        using var client = ExporterClient();
        client.DefaultRequestHeaders.Remove("X-XSRF-TOKEN");
        client.DefaultRequestHeaders.Add("X-XSRF-TOKEN", "khong-phai-token");

        var response = await client.GetAsync("/api/v1/core/users/export?format=csv");

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
        (await ReadEnvelope(response)).Error!.Code.ShouldBe("CORE.AUTH.CSRF_REJECTED");
        _host.Audit.Entries.ShouldBeEmpty();
    }

    // Lớp 1 của §7.2 cũng áp: Origin ngoài allowlist bị chặn dù token đúng.
    [Fact]
    public async Task Export_WithAValidToken_ButAForeignOrigin_Returns403_OriginRejected()
    {
        using var client = ExporterClient();
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/v1/core/users/export?format=csv");
        request.Headers.Add("Origin", "https://evil.example.com");

        var response = await client.SendAsync(request);

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
        (await ReadEnvelope(response)).Error!.Code.ShouldBe("CORE.AUTH.ORIGIN_REJECTED");
    }

    [Fact]
    public async Task Export_WithTheCsrfToken_Returns200_AndExposesContentDispositionToTheBrowser()
    {
        _host.Users.Items.Add(NewUser("an.nv", "Nguyễn An"));
        using var client = ExporterClient();
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/v1/core/users/export?format=csv");
        request.Headers.Add("Origin", CoreWebApplicationFactory.TestAllowedOrigin); // nằm trong allowlist của host thử — FE thật gọi từ origin được phép

        var response = await client.SendAsync(request);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        response.Content.Headers.ContentDisposition!.DispositionType.ShouldBe("attachment");
        // FE tải blob qua HttpClient và đọc tên tệp từ Content-Disposition (ADR-0062 quyết định 4) — header phải được CORS
        // cho phép đọc, nếu không trình duyệt giấu nó khỏi script.
        response.Headers.GetValues("Access-Control-Expose-Headers").SelectMany(v => v.Split(','))
            .Select(h => h.Trim().ToLowerInvariant()).ShouldContain("content-disposition");
    }

    // Đối chứng cho cả nhóm: một GET ĐỌC không mang dấu vẫn đi qua không cần token — luật chung của §7.2 không đổi.
    [Fact]
    public async Task ListUsers_WithoutCsrfToken_StillReturns200()
    {
        var reader = Guid.NewGuid();
        _host.Permissions.Grant(reader, CorePermissions.UserRead);
        using var client = _host.CreateClient(reader, withCsrf: false);

        (await client.GetAsync("/api/v1/core/users")).StatusCode.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Export_WithoutTheExportPermission_Returns403_EvenWithTheReadPermission_AndAuditsNothing()
    {
        var user = Guid.NewGuid();
        _host.Permissions.Grant(user, CorePermissions.UserRead);
        _host.Users.Items.Add(NewUser("an.nv", "Nguyễn An"));
        using var client = _host.CreateClient(user);

        var response = await client.GetAsync("/api/v1/core/users/export?format=csv");

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
        (await ReadEnvelope(response)).Error!.Code.ShouldBe("CORE.AUTH.FORBIDDEN");
        _host.Audit.Entries.ShouldBeEmpty();
    }

    [Fact]
    public async Task Export_Csv_ReturnsTheFileItself_AsAnAttachment_WithNoEnvelope_AndNoCache()
    {
        _host.Users.Items.Clear();
        _host.Users.Items.Add(NewUser("an.nv", "Nguyễn An", "an@vd.vn"));
        using var client = ExporterClient();

        var response = await client.GetAsync("/api/v1/core/users/export?format=csv");
        var text = await response.Content.ReadAsStringAsync();

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        response.Content.Headers.ContentType!.MediaType.ShouldBe("text/csv");
        response.Content.Headers.ContentDisposition!.DispositionType.ShouldBe("attachment");
        response.Content.Headers.ContentDisposition.FileName.ShouldNotBeNull().ShouldStartWith("users-");
        response.Content.Headers.ContentDisposition.FileName.ShouldEndWith(".csv");
        response.Headers.GetValues("X-Content-Type-Options").ShouldContain("nosniff");
        response.Headers.CacheControl!.NoStore.ShouldBeTrue();
        text.ShouldContain("UserName");
        text.ShouldContain("an.nv");
        text.ShouldContain("Nguyễn An");
        text.ShouldNotContain("\"success\"", Case.Insensitive, "thân là tệp, không phải envelope");
    }

    [Fact]
    public async Task Export_Xlsx_ReturnsARealZipPackage_WithTheSpreadsheetContentType()
    {
        _host.Users.Items.Clear();
        _host.Users.Items.Add(NewUser("an.nv", "Nguyễn An"));
        using var client = ExporterClient();

        var response = await client.GetAsync("/api/v1/core/users/export?format=xlsx");
        var bytes = await response.Content.ReadAsByteArrayAsync();

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        response.Content.Headers.ContentType!.MediaType.ShouldBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        bytes.Take(4).ShouldBe(new byte[] { 0x50, 0x4B, 0x03, 0x04 });
        response.Content.Headers.ContentDisposition!.FileName.ShouldEndWith(".xlsx");
    }

    [Fact]
    public async Task Export_AFormulaLookingCell_IsNeutralizedInTheFile()
    {
        _host.Users.Items.Clear();
        _host.Users.Items.Add(NewUser("an.nv", "=HYPERLINK(\"http://evil\",\"bấm\")"));
        _host.Users.Items.Add(NewUser("binh.tt", "+cmd|' /C calc'!A0"));
        _host.Users.Items.Add(NewUser("chi.lm", "@SUM(1+1)"));
        using var client = ExporterClient();

        var text = await (await client.GetAsync("/api/v1/core/users/export?format=csv")).Content.ReadAsStringAsync();

        text.ShouldContain("'=HYPERLINK");
        text.ShouldContain("'+cmd");
        text.ShouldContain("'@SUM");
        text.ShouldNotContain(",=HYPERLINK");
        text.ShouldNotContain(",+cmd");
        text.ShouldNotContain(",@SUM");
    }

    [Fact]
    public async Task Export_UnsupportedFormat_Returns400_ValidationFailed_AndAuditsNothing()
    {
        using var client = ExporterClient();

        var response = await client.GetAsync("/api/v1/core/users/export?format=pdf");

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        (await ReadEnvelope(response)).Error!.Code.ShouldBe("CORE.VALIDATION.FAILED");
        _host.Audit.Entries.ShouldBeEmpty();
    }

    [Fact]
    public async Task Export_WritesOneAuditRow_WithFilterAndRowCount_AndNoPersonalData()
    {
        _host.Users.Items.Clear();
        _host.Users.Items.Add(NewUser("an.nv", "Nguyễn An", "an@vd.vn"));
        _host.Users.Items.Add(NewUser("binh.tt", "Trần Bình", "binh@vd.vn"));
        using var client = ExporterClient();

        var response = await client.GetAsync("/api/v1/core/users/export?format=csv&searchText=nguyen&status=active");

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var entry = _host.Audit.Entries.ShouldHaveSingleItem();
        entry.ActionCode.ShouldBe(AuditActions.UserExport);
        using var after = JsonDocument.Parse(entry.AfterValueJson!);
        after.RootElement.GetProperty("rowCount").GetInt32().ShouldBe(2);
        after.RootElement.GetProperty("searchText").GetString().ShouldBe("nguyen");
        after.RootElement.GetProperty("status").GetString().ShouldBe("active");
        after.RootElement.GetProperty("format").GetString().ShouldBe("csv");
        entry.AfterValueJson!.ShouldNotContain("an.nv");
        entry.AfterValueJson!.ShouldNotContain("an@vd.vn");
        entry.AfterValueJson!.ShouldNotContain("Nguyễn An");
    }

    // ---- `columns` (ADR-0135, luật B37) — binder lặp khoá, thứ tự, 400, nhật ký ----------------

    private static string[] FirstLine(string csv)
        => csv.Split('\n', StringSplitOptions.RemoveEmptyEntries)[0].TrimEnd('\r').Split(',');

    [Fact]
    public async Task Export_RepeatedColumnsKeys_AreBound_AndWrittenInTheOrderSent()
    {
        _host.Users.Items.Clear();
        _host.Users.Items.Add(NewUser("an.nv", "Nguyễn An", "an@vd.vn"));
        using var client = ExporterClient();

        var response = await client.GetAsync("/api/v1/core/users/export?format=csv&columns=email&columns=userName&columns=status");
        var text = await response.Content.ReadAsStringAsync();

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        FirstLine(text).ShouldBe(["Email", "UserName", "Status"]);
        text.ShouldContain("an@vd.vn,an.nv,active");
        text.ShouldNotContain("Nguyễn An", Case.Sensitive, "cột fullName không được yêu cầu nên không có trong tệp");
    }

    [Fact]
    public async Task Export_WithoutColumns_WritesAllSixColumns_AsBefore()
    {
        _host.Users.Items.Clear();
        _host.Users.Items.Add(NewUser("an.nv", "Nguyễn An", "an@vd.vn"));
        using var client = ExporterClient();

        var text = await (await client.GetAsync("/api/v1/core/users/export?format=csv")).Content.ReadAsStringAsync();

        FirstLine(text).ShouldBe(["UserName", "FullName", "Email", "Roles", "Status", "CreatedAt"]);
    }

    [Theory]
    [InlineData("columns=userName&columns=password")]
    [InlineData("columns=userName&columns=userName")]
    [InlineData("columns=")]
    [InlineData("columns=UserName")]
    public async Task Export_ABadColumnsKey_Returns400_ValidationFailed_FieldErrorOnColumns_AndAuditsNothing(string query)
    {
        _host.Users.Items.Add(NewUser("an.nv", "Nguyễn An"));
        using var client = ExporterClient();

        var response = await client.GetAsync($"/api/v1/core/users/export?format=csv&{query}");
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        error.Code.ShouldBe("CORE.VALIDATION.FAILED");
        error.FieldErrors!["Columns"].Single().Code.ShouldBe("CORE.VALIDATION.FORMAT");
        response.Content.Headers.ContentDisposition.ShouldBeNull();
        _host.Audit.Entries.ShouldBeEmpty("khoá sai không bị bỏ qua im lặng và cũng không để lại dòng 'đã xuất'");
    }

    [Fact]
    public async Task Export_TheAuditRow_ListsTheColumnsWritten_InFileOrder()
    {
        _host.Users.Items.Clear();
        _host.Users.Items.Add(NewUser("an.nv", "Nguyễn An", "an@vd.vn"));
        using var client = ExporterClient();

        (await client.GetAsync("/api/v1/core/users/export?format=csv&columns=fullName&columns=userName")).StatusCode.ShouldBe(HttpStatusCode.OK);

        using var after = JsonDocument.Parse(_host.Audit.Entries.ShouldHaveSingleItem().AfterValueJson!);
        after.RootElement.GetProperty("columns").EnumerateArray().Select(e => e.GetString()).ShouldBe(["fullName", "userName"]);
    }

    [Fact]
    public async Task Export_WithoutColumns_TheAuditRowListsTheDefaultColumns()
    {
        _host.Users.Items.Clear();
        _host.Users.Items.Add(NewUser("an.nv", "Nguyễn An"));
        using var client = ExporterClient();

        (await client.GetAsync("/api/v1/core/users/export?format=csv")).StatusCode.ShouldBe(HttpStatusCode.OK);

        using var after = JsonDocument.Parse(_host.Audit.Entries.ShouldHaveSingleItem().AfterValueJson!);
        after.RootElement.GetProperty("columns").EnumerateArray().Select(e => e.GetString())
            .ShouldBe(["userName", "fullName", "email", "roles", "status", "createdAt"]);
    }

    [Fact]
    public async Task Export_OverTheRowLimit_Returns422_NamingBothNumbers_WritesNoFile_AndAuditsNothing()
    {
        await using var host = new InMemoryCoreHost(new Dictionary<string, string?> { ["Core:Export:MaxRows"] = "2" });
        for (var i = 0; i < 3; i++)
            host.Users.Items.Add(NewUser($"u{i}", $"Người {i}"));
        var exporter = Guid.NewGuid();
        host.Permissions.Grant(exporter, CorePermissions.UserExport);
        using var client = host.CreateClient(exporter);

        var response = await client.GetAsync("/api/v1/core/users/export?format=csv");
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe((HttpStatusCode)422);
        error.Code.ShouldBe("CORE.EXPORT.TOO_MANY_ROWS");
        error.MessageParams!["RowCount"].ShouldBe("3");
        error.MessageParams["MaxRows"].ShouldBe("2");
        response.Content.Headers.ContentDisposition.ShouldBeNull();
        host.Audit.Entries.ShouldBeEmpty("lần xuất bị từ chối không đưa dữ liệu nào ra ngoài — không có gì để ghi là 'đã xuất'");
    }

    // ---- `ids` — xuất đúng các dòng đã chọn (ADR-0154 quyết định 10) ----------------------------
    // Ở đây: binder lặp khoá, mã 400 trên khoá "Ids", 422 không id nào khớp, dòng nhật ký. Id đã xoá, của đơn vị khác bị bỏ qua và
    // thứ tự theo sortBy chỉ chứng minh được trên truy vấn thật — ExportUsersDatabaseTests (RequiresDocker).

    private static string IdsQuery(IEnumerable<Guid> ids) => string.Join("&", ids.Select(id => $"ids={id}"));

    [Fact]
    public async Task Export_RepeatedIdsKeys_AreBound_AndOnlyThoseUsersAreWritten_AndTheAuditRowListsThem()
    {
        _host.Users.Items.Clear();
        var an = NewUser("an.nv", "Nguyễn An", "an@vd.vn");
        var binh = NewUser("binh.tt", "Trần Bình", "binh@vd.vn");
        var chi = NewUser("chi.lm", "Lê Chi", "chi@vd.vn");
        _host.Users.Items.AddRange([an, binh, chi]);
        using var client = ExporterClient();

        var response = await client.GetAsync($"/api/v1/core/users/export?format=csv&columns=userName&{IdsQuery([an.Id, chi.Id])}");
        var text = await response.Content.ReadAsStringAsync();

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        text.ShouldContain("an.nv");
        text.ShouldContain("chi.lm");
        text.ShouldNotContain("binh.tt", Case.Sensitive, "dòng không được chọn không vào tệp");
        using var after = JsonDocument.Parse(_host.Audit.Entries.ShouldHaveSingleItem().AfterValueJson!);
        after.RootElement.GetProperty("ids").EnumerateArray().Select(e => e.GetGuid()).ShouldBe([an.Id, chi.Id]);
        after.RootElement.GetProperty("rowCount").GetInt32().ShouldBe(2);
    }

    // `columns` vẫn áp cùng `ids` — thứ tự cột là thứ tự gửi (ADR-0154 quyết định 10 vế "columns vẫn áp").
    [Fact]
    public async Task Export_WithIds_KeepsTheColumnsInTheOrderSent()
    {
        _host.Users.Items.Clear();
        var an = NewUser("an.nv", "Nguyễn An", "an@vd.vn");
        _host.Users.Items.Add(an);
        using var client = ExporterClient();

        var text = await (await client.GetAsync($"/api/v1/core/users/export?format=csv&columns=email&columns=status&columns=userName&{IdsQuery([an.Id])}"))
            .Content.ReadAsStringAsync();

        FirstLine(text).ShouldBe(["Email", "Status", "UserName"]);
        text.ShouldContain("an@vd.vn,active,an.nv");
    }

    [Fact]
    public async Task Export_IdsOfWhichNoneMatches_Returns422_NoSelectedRows_WithoutParams_WritesNoFile_AndAuditsNothing()
    {
        _host.Users.Items.Clear();
        _host.Users.Items.Add(NewUser("an.nv", "Nguyễn An"));
        using var client = ExporterClient();

        var response = await client.GetAsync($"/api/v1/core/users/export?format=csv&{IdsQuery([Guid.NewGuid(), Guid.NewGuid()])}");
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe((HttpStatusCode)422);
        error.Code.ShouldBe("CORE.EXPORT.NO_SELECTED_ROWS");
        error.Type.ShouldBe("BusinessRule");
        error.MessageParams.ShouldBeNull();
        response.Content.Headers.ContentDisposition.ShouldBeNull();
        _host.Audit.Entries.ShouldBeEmpty();
    }

    public static TheoryData<string, string> BadIds => new()
    {
        { "ids=" + string.Join("&ids=", Enumerable.Range(0, 101).Select(_ => Guid.NewGuid())), "CORE.VALIDATION.MAX_ITEMS" },
        { "ids=0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234&ids=0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234", "CORE.VALIDATION.DUPLICATE_ITEMS" },
        { "ids=0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234&searchText=an", "CORE.VALIDATION.FORMAT" },
        { "ids=0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234&status=active", "CORE.VALIDATION.FORMAT" },
        { "ids=0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234&roleId=0192f3c2-1111-7000-8000-000000000001", "CORE.VALIDATION.FORMAT" },
        { "ids=khong-phai-uuid", "CORE.VALIDATION.FORMAT" },
    };

    [Theory]
    [MemberData(nameof(BadIds))]
    public async Task Export_BadIds_Returns400_ValidationFailed_WithTheCodeOnIds_AndAuditsNothing(string query, string expectedCode)
    {
        _host.Users.Items.Add(NewUser("an.nv", "Nguyễn An"));
        using var client = ExporterClient();

        var response = await client.GetAsync($"/api/v1/core/users/export?format=csv&{query}");
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        error.Code.ShouldBe("CORE.VALIDATION.FAILED");
        error.FieldErrors!["Ids"].Select(e => e.Code).ShouldContain(expectedCode);
        if (expectedCode == "CORE.VALIDATION.MAX_ITEMS")
            error.FieldErrors["Ids"].Single(e => e.Code == expectedCode).MessageParams!["MaxItems"].ShouldBe("100");
        response.Content.Headers.ContentDisposition.ShouldBeNull();
        _host.Audit.Entries.ShouldBeEmpty();
    }

    [Fact]
    public async Task Export_ExactlyOneHundredIds_IsAccepted()
    {
        _host.Users.Items.Clear();
        var user = NewUser("an.nv", "Nguyễn An");
        _host.Users.Items.Add(user);
        using var client = ExporterClient();
        var ids = Enumerable.Range(0, 99).Select(_ => Guid.NewGuid()).Append(user.Id).ToList();

        var response = await client.GetAsync($"/api/v1/core/users/export?format=csv&{IdsQuery(ids)}");

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Export_AtExactlyTheRowLimit_Succeeds()
    {
        await using var host = new InMemoryCoreHost(new Dictionary<string, string?> { ["Core:Export:MaxRows"] = "2" });
        host.Users.Items.Add(NewUser("a", "A"));
        host.Users.Items.Add(NewUser("b", "B"));
        var exporter = Guid.NewGuid();
        host.Permissions.Grant(exporter, CorePermissions.UserExport);
        using var client = host.CreateClient(exporter);

        var response = await client.GetAsync("/api/v1/core/users/export?format=csv");

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
    }
}
