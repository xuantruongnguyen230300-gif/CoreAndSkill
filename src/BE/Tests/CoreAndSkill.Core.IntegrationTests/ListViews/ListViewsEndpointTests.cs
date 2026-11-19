using System.Collections.Concurrent;
using System.Net;
using System.Text;
using System.Text.Json;
using CoreAndSkill.Core.Application.ListViews;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Domain.ListViews;
using CoreAndSkill.Core.IntegrationTests.Support;
using CoreAndSkill.Core.Web.Controllers;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Abstractions;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.ListViews;

// Lượt L3 pha 5 — hợp đồng HTTP của docs/contracts/list-views.md qua pipeline thật của Core (định tuyến, xác thực, antiforgery, phân
// quyền, binding, validator, envelope), kho thay bằng bản trong bộ nhớ (luật T8). KHÔNG chứng minh: SQL, jsonb, bộ lọc đơn vị, chỉ mục duy
// nhất — việc của ListViewsEndpointDatabaseTests (RequiresDocker). Kho trong bộ nhớ tra theo (người dùng, khoá) và bỏ qua đơn vị, nên
// ca "đơn vị khác" nằm ở lớp PostgreSQL.
public sealed class ListViewsHostFixture : IAsyncLifetime
{
    internal InMemoryListViewStore Store { get; } = new();

    internal InMemoryCoreHost Host { get; }

    public ListViewsHostFixture()
    {
        var store = Store;
        Host = new InMemoryCoreHost(configure: services =>
        {
            foreach (var descriptor in services.Where(d => d.ServiceType == typeof(IUserListViewRepository)).ToList())
                services.Remove(descriptor);
            services.AddSingleton<IUserListViewRepository>(store);
        });
    }

    public Task InitializeAsync() => Task.CompletedTask;

    public async Task DisposeAsync() => await Host.DisposeAsync();
}

internal sealed class InMemoryListViewStore : IUserListViewRepository
{
    private readonly ConcurrentDictionary<(Guid User, string Key), UserListView> _rows = new();

    public int Count => _rows.Count;

    public void Clear() => _rows.Clear();

    public Task<string?> FindDocumentAsync(Guid userId, string listKey, CancellationToken ct)
        => Task.FromResult(_rows.TryGetValue((userId, listKey), out var row) ? row.Document : null);

    public Task<UserListView?> FindForUpdateAsync(Guid userId, string listKey, CancellationToken ct)
        => Task.FromResult(_rows.GetValueOrDefault((userId, listKey)));

    public Task<int> CountAsync(Guid userId, CancellationToken ct) => Task.FromResult(_rows.Keys.Count(k => k.User == userId));

    public Task<Result> AddNewAsync(UserListView view, CancellationToken ct)
    {
        _rows[(view.UserId, view.ListKey)] = view;
        return Task.FromResult(Result.Success());
    }
}

public sealed class ListViewsEndpointTests : IClassFixture<ListViewsHostFixture>
{
    private const string Key = "core.users";
    private const string Document = """{"views":[{"id":"v-01","name":"Tài khoản đã khoá","state":{"filters":{"status":"locked"}}}],"defaultId":"v-01"}""";

    private readonly ListViewsHostFixture _fixture;

    public ListViewsEndpointTests(ListViewsHostFixture fixture)
    {
        _fixture = fixture;
        fixture.Host.Reset();
        fixture.Store.Clear();
    }

    private InMemoryCoreHost Host => _fixture.Host;

    private static string Url(string key) => $"/api/v1/core/list-views/{key}";

    private static StringContent Body(string json) => new(json, Encoding.UTF8, "application/json");

    private static string PutBody(string documentJson) => "{\"document\":" + documentJson + "}";

    private static async Task<JsonElement> ReadAsync(HttpResponseMessage response)
    {
        using var parsed = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        return parsed.RootElement.Clone();
    }

    private static string ErrorCode(JsonElement envelope) => envelope.GetProperty("error").GetProperty("code").GetString()!;

    private static JsonElement FieldError(JsonElement envelope, string field)
        => envelope.GetProperty("error").GetProperty("fieldErrors").GetProperty(field).EnumerateArray().ShouldHaveSingleItem();

    // ---- Đăng nhập, CSRF, origin --------------------------------------------------------------

    [Fact]
    public async Task Get_Unauthenticated_Is401()
    {
        using var client = Host.CreateClient(userId: null);

        var response = await client.GetAsync(Url(Key));

        response.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
        ErrorCode(await ReadAsync(response)).ShouldBe("CORE.AUTH.NOT_AUTHENTICATED");
    }

    [Fact]
    public async Task Put_Unauthenticated_Is401_AndWritesNothing()
    {
        using var client = Host.CreateClient(userId: null);

        var response = await client.PutAsync(Url(Key), Body(PutBody(Document)));

        response.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
        _fixture.Store.Count.ShouldBe(0);
    }

    [Fact]
    public async Task Put_WithoutTheCsrfToken_Is403_CsrfRejected_AndWritesNothing()
    {
        using var client = Host.CreateClient(Guid.NewGuid(), withCsrf: false);

        var response = await client.PutAsync(Url(Key), Body(PutBody(Document)));

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
        ErrorCode(await ReadAsync(response)).ShouldBe("CORE.AUTH.CSRF_REJECTED");
        _fixture.Store.Count.ShouldBe(0);
    }

    [Fact]
    public async Task Put_WithAForeignOrigin_Is403_OriginRejected_AndWritesNothing()
    {
        using var client = Host.CreateClient(Guid.NewGuid());
        using var request = new HttpRequestMessage(HttpMethod.Put, Url(Key)) { Content = Body(PutBody(Document)) };
        request.Headers.Add("Origin", "https://evil.example.com");

        var response = await client.SendAsync(request);

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
        ErrorCode(await ReadAsync(response)).ShouldBe("CORE.AUTH.ORIGIN_REJECTED");
        _fixture.Store.Count.ShouldBe(0);
    }

    // GET đọc không có tác dụng phụ nên không đòi token (be-api-controller.md §7.2).
    [Fact]
    public async Task Get_WithoutTheCsrfToken_Is200()
    {
        using var client = Host.CreateClient(Guid.NewGuid(), withCsrf: false);

        (await client.GetAsync(Url(Key))).StatusCode.ShouldBe(HttpStatusCode.OK);
    }

    // ---- Đọc, ghi, hình dạng response ---------------------------------------------------------

    // Điểm 3 của L2: `document: null` PHẢI có mặt trong thân khi chưa lưu — adapter FE phân biệt "chưa lưu" bằng null, không bằng
    // vắng khoá. Soi cả văn bản thô: bộ phân tích JSON không phân biệt khoá vắng với null ở mọi cấu hình.
    [Fact]
    public async Task Get_BeforeAnySave_Is200_WithTheDocumentKeyPresentAndNull()
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var response = await client.GetAsync(Url(Key));

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var raw = await response.Content.ReadAsStringAsync();
        raw.ShouldContain("\"document\":null");

        var envelope = JsonDocument.Parse(raw).RootElement;
        envelope.GetProperty("success").GetBoolean().ShouldBeTrue();
        envelope.GetProperty("error").ValueKind.ShouldBe(JsonValueKind.Null);
        envelope.GetProperty("traceId").GetString().ShouldNotBeNullOrEmpty();
        var data = envelope.GetProperty("data");
        data.GetProperty("listKey").GetString().ShouldBe(Key);
        data.TryGetProperty("document", out var document).ShouldBeTrue();
        document.ValueKind.ShouldBe(JsonValueKind.Null);
    }

    [Fact]
    public async Task Put_ThenGet_ReturnsTheDocumentVerbatim_InBothResponses()
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var put = await client.PutAsync(Url(Key), Body(PutBody(Document)));
        var get = await client.GetAsync(Url(Key));

        put.StatusCode.ShouldBe(HttpStatusCode.OK);
        get.StatusCode.ShouldBe(HttpStatusCode.OK);
        foreach (var response in new[] { put, get })
        {
            var data = (await ReadAsync(response)).GetProperty("data");
            data.GetProperty("listKey").GetString().ShouldBe(Key);
            data.GetProperty("document").GetRawText().ShouldBe(Document, "BE trả nguyên văn, không đổi tên khoá, thứ tự, dấu tiếng Việt");
        }
    }

    [Fact]
    public async Task Put_OnAnExistingKey_ReplacesTheWholeDocument_AndKeepsOneRow()
    {
        var user = Guid.NewGuid();
        using var client = Host.CreateClient(user);
        await client.PutAsync(Url(Key), Body(PutBody("""{"old":true,"views":[]}""")));

        var put = await client.PutAsync(Url(Key), Body(PutBody("""{"views":[],"defaultId":null}""")));
        var get = await ReadAsync(await client.GetAsync(Url(Key)));

        put.StatusCode.ShouldBe(HttpStatusCode.OK);
        get.GetProperty("data").GetProperty("document").GetRawText().ShouldBe("""{"views":[],"defaultId":null}""");
        _fixture.Store.Count.ShouldBe(1);
    }

    // ---- S32: chỉ tài liệu của CHÍNH người gọi ------------------------------------------------

    [Fact]
    public async Task TwoUsers_SameKey_EachSeesOnlyTheirOwnDocument_AndNeitherOverwritesTheOther()
    {
        var an = Guid.NewGuid();
        var binh = Guid.NewGuid();
        using var anClient = Host.CreateClient(an, "an.nv");
        using var binhClient = Host.CreateClient(binh, "binh.tv");

        await anClient.PutAsync(Url(Key), Body(PutBody("""{"owner":"an"}""")));

        // Bình chưa lưu gì: null, không thấy tài liệu của An.
        var binhBefore = await ReadAsync(await binhClient.GetAsync(Url(Key)));
        binhBefore.GetProperty("data").GetProperty("document").ValueKind.ShouldBe(JsonValueKind.Null);

        // Bình ghi cùng khoá: tạo tài liệu của CHÍNH Bình, không đè tài liệu của An.
        var binhPut = await binhClient.PutAsync(Url(Key), Body(PutBody("""{"owner":"binh"}""")));
        binhPut.StatusCode.ShouldBe(HttpStatusCode.OK);

        var anAfter = await ReadAsync(await anClient.GetAsync(Url(Key)));
        var binhAfter = await ReadAsync(await binhClient.GetAsync(Url(Key)));
        anAfter.GetProperty("data").GetProperty("document").GetProperty("owner").GetString().ShouldBe("an");
        binhAfter.GetProperty("data").GetProperty("document").GetProperty("owner").GetString().ShouldBe("binh");
        _fixture.Store.Count.ShouldBe(2);
    }

    // Không đường nào chỉ định người dùng khác: query string và trường thừa trong thân đều bị bỏ qua. Người gọi mang cờ vận hành hệ
    // thống — cờ đặc quyền duy nhất mà tầng HTTP đọc từ claim — cũng không mở được tài liệu của người khác.
    [Fact]
    public async Task NoQueryStringBodyFieldOrPrivilegeFlag_OpensAnotherUsersDocument()
    {
        var owner = Guid.NewGuid();
        var attacker = Guid.NewGuid();
        using var ownerClient = Host.CreateClient(owner, "an.nv");
        await ownerClient.PutAsync(Url(Key), Body(PutBody("""{"owner":"an"}""")));

        using var attackerClient = Host.CreateClient(attacker, "ke.tan.cong");
        attackerClient.DefaultRequestHeaders.Add("X-Test-Operator", bool.TrueString);
        // Token antiforgery gắn với danh tính lúc phát — danh tính đã đổi (thêm cờ vận hành) nên xin token mới.
        var token = (await ReadAsync(await attackerClient.GetAsync("/api/v1/core/antiforgery/token"))).GetProperty("data").GetProperty("token").GetString()!;
        attackerClient.DefaultRequestHeaders.Remove("X-XSRF-TOKEN");
        attackerClient.DefaultRequestHeaders.Add("X-XSRF-TOKEN", token);

        foreach (var url in new[] { Url(Key), Url(Key) + $"?userId={owner}", Url(Key) + $"?UserId={owner}&ownerId={owner}" })
        {
            var get = await ReadAsync(await attackerClient.GetAsync(url));
            get.GetProperty("data").GetProperty("document").ValueKind.ShouldBe(JsonValueKind.Null, url);
        }

        var put = await attackerClient.PutAsync(
            Url(Key) + $"?userId={owner}",
            Body("{\"userId\":\"" + owner + "\",\"ownerId\":\"" + owner + "\",\"document\":{\"owner\":\"ke-tan-cong\"}}"));

        put.StatusCode.ShouldBe(HttpStatusCode.OK);
        var ownerAfter = await ReadAsync(await ownerClient.GetAsync(Url(Key)));
        ownerAfter.GetProperty("data").GetProperty("document").GetProperty("owner").GetString().ShouldBe("an");
        _fixture.Store.Count.ShouldBe(2, "kẻ tấn công chỉ tạo được dòng của chính mình");
    }

    // ---- listKey ------------------------------------------------------------------------------

    [Theory]
    [InlineData("Core.Users")]
    [InlineData("core_users")]
    [InlineData("core..users")]
    [InlineData("core.")]
    [InlineData("l%C3%B5i.ng%C6%B0%E1%BB%9Di")]
    public async Task AMalformedListKey_Is400_FieldErrorFormat_ForGetAndPut(string key)
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        foreach (var response in new[] { await client.GetAsync(Url(key)), await client.PutAsync(Url(key), Body(PutBody(Document))) })
        {
            response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
            var envelope = await ReadAsync(response);
            ErrorCode(envelope).ShouldBe("CORE.VALIDATION.FAILED");
            FieldError(envelope, "ListKey").GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FORMAT");
        }

        _fixture.Store.Count.ShouldBe(0);
    }

    [Fact]
    public async Task AListKeyOf101Characters_Is400_MaxLength_WithTheLimit_AndOf100IsAccepted()
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var tooLong = await client.GetAsync(Url(new string('k', 101)));
        var exact = await client.PutAsync(Url(new string('k', 100)), Body(PutBody(Document)));

        tooLong.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        var field = FieldError(await ReadAsync(tooLong), "ListKey");
        field.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.MAX_LENGTH");
        field.GetProperty("messageParams").GetProperty("MaxLength").GetString().ShouldBe("100");
        exact.StatusCode.ShouldBe(HttpStatusCode.OK);
    }

    // ---- document -----------------------------------------------------------------------------

    [Theory]
    [InlineData("{}")]                                  // thiếu khoá `document`
    [InlineData("""{"document":null}""")]               // JSON null
    public async Task Put_AMissingOrNullDocument_Is400_FieldErrorRequired(string body)
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var response = await client.PutAsync(Url(Key), Body(body));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        var envelope = await ReadAsync(response);
        ErrorCode(envelope).ShouldBe("CORE.VALIDATION.FAILED");
        FieldError(envelope, "Document").GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.REQUIRED");
        _fixture.Store.Count.ShouldBe(0);
    }

    [Theory]
    [InlineData("[]")]
    [InlineData("\"chuỗi\"")]
    [InlineData("7")]
    [InlineData("true")]
    public async Task Put_ADocumentThatIsNotAnObject_Is400_FieldErrorFormat(string documentJson)
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var response = await client.PutAsync(Url(Key), Body(PutBody(documentJson)));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        FieldError(await ReadAsync(response), "Document").GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FORMAT");
        _fixture.Store.Count.ShouldBe(0);
    }

    [Fact]
    public async Task Put_ADocumentOf65537Characters_Is400_MaxLength_WithTheLimit()
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var response = await client.PutAsync(Url(Key), Body(PutBody("{\"a\":\"" + new string('x', ListViewLimits.MaxDocumentLength - 7) + "\"}")));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        var field = FieldError(await ReadAsync(response), "Document");
        field.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.MAX_LENGTH");
        field.GetProperty("messageParams").GetProperty("MaxLength").GetString().ShouldBe("65536");
        _fixture.Store.Count.ShouldBe(0);
    }

    // Trường hợp nặng nhất của trần thân request: đủ 65.536 ký tự, mỗi ký tự 3 byte UTF-8. Phải qua cả trần thân lẫn validator.
    [Fact]
    public async Task Put_ADocumentOfExactly65536ThreeByteCharacters_Is200_AndComesBackWhole()
    {
        using var client = Host.CreateClient(Guid.NewGuid());
        var filler = new string('ế', ListViewLimits.MaxDocumentLength - 8);
        var document = "{\"a\":\"" + filler + "\"}";
        document.Length.ShouldBe(65_536, "chống test rỗng");
        var body = PutBody(document);
        Encoding.UTF8.GetByteCount(body).ShouldBeLessThanOrEqualTo((int)ListViewsController.MaxRequestBodyBytes);

        var put = await client.PutAsync(Url(Key), Body(body));
        var get = await ReadAsync(await client.GetAsync(Url(Key)));

        put.StatusCode.ShouldBe(HttpStatusCode.OK);
        get.GetProperty("data").GetProperty("document").GetProperty("a").GetString().ShouldBe(filler);
    }

    // Điểm 4 của L2: NUL không lưu được vào jsonb. Request phải ra 400 FORMAT, không chạm tới kho (không 500). Việc jsonb có thật sự
    // từ chối: ListViewsEndpointDatabaseTests.
    [Theory]
    [InlineData("""{"a":"x\u0000y"}""")]
    [InlineData("""{"a\u0000":1}""")]
    [InlineData("""{"a":"\ud800"}""")]
    public async Task Put_AnEscapeThatJsonbCannotStore_Is400_FieldErrorFormat_AndWritesNothing(string documentJson)
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var response = await client.PutAsync(Url(Key), Body(PutBody(documentJson)));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        FieldError(await ReadAsync(response), "Document").GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FORMAT");
        _fixture.Store.Count.ShouldBe(0);
    }

    // Byte không phải UTF-8 hợp lệ trong chuỗi của `document`: bộ đọc thân vẫn bind được JsonElement Object, GetRawText() ném ⇒ 500 nếu
    // không có rule UTF-8 đứng trước. Thân dựng bằng BYTE (ByteArrayContent), không qua string — string sẽ thay byte hỏng bằng U+FFFD.
    [Theory]
    [InlineData(new byte[] { 0xFF })]
    [InlineData(new byte[] { 0xC0, 0x80 })]
    public async Task Put_ADocumentWithBytesThatAreNotValidUtf8_Is400_FieldErrorFormat_WithoutMessageParams_AndWritesNothing(byte[] payload)
    {
        using var client = Host.CreateClient(Guid.NewGuid());
        byte[] body = [.. "{\"document\":{\"a\":\""u8.ToArray(), .. payload, .. "\"}}"u8.ToArray()];
        using var content = new ByteArrayContent(body);
        content.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("application/json");

        var response = await client.PutAsync(Url(Key), content);

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await response.Content.ReadAsStringAsync());
        var envelope = await ReadAsync(response);
        ErrorCode(envelope).ShouldBe("CORE.VALIDATION.FAILED");
        var field = FieldError(envelope, "Document");
        field.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FORMAT");
        if (field.TryGetProperty("messageParams", out var messageParams))
            messageParams.ValueKind.ShouldBe(JsonValueKind.Null);
        _fixture.Store.Count.ShouldBe(0);
    }

    // ---- Số trong document --------------------------------------------------------------------

    // Bảng ví dụ của đoạn *Số trong `document`* ở docs/contracts/list-views.md §2 — mỗi số trong bảng một ca — cộng ca `double` đọc ra 0
    // (`1e-99999`) và ca số nằm sâu. Văn bản dài đúng trần dựng từ hằng, độ dài được khẳng định lúc dựng: gõ thừa/thiếu một ký tự thì
    // ca "đúng trần" thành ca khác mà vẫn xanh.
    private const string Text32 = "0.123456789012345678901234567890";
    private const string Text33 = "0.1234567890123456789012345678901";
    private const string Exponent325With32Characters = "1e000000000000000000000000000325";
    private const string Exponent30Digits = "1e999999999999999999999999999999";

    private static string Checked(string number, int length)
    {
        number.Length.ShouldBe(length, "chống ca đúng trần sai trần");
        return number;
    }

    public static TheoryData<string> NumbersInTheRange => new()
    {
        "{\"a\":1e324}",
        "{\"a\":-1E-324}",
        "{\"a\":1e+0324}",
        "{\"a\":5e-324}",
        "{\"a\":-1.7976931348623157e+308}",
        "{\"a\":-0.0000012345678901234567}",
        "{\"a\":" + Checked(Text32, 32) + "}",
        "{\"a\":[0,-0,1.5,{\"b\":[1e-324]}],\"c\":{\"d\":12345}}",
    };

    public static TheoryData<string> NumbersOutOfTheRange => new()
    {
        "{\"a\":1e325}",
        "{\"a\":-1e-325}",
        "{\"a\":" + Checked(Text33, 33) + "}",
        "{\"a\":" + Checked(Exponent325With32Characters, 32) + "}",
        "{\"a\":" + Checked(Exponent30Digits, 32) + "}",
        "{\"a\":[1,{\"b\":1e999999}]}",
        "{\"a\":1e-99999}",                                  // double đọc ra 0 — phải bị chặn theo văn bản
        "{\"a\":1E+0325}",
        "{\"a\":[[[[[[[[1e999999]]]]]]]]}",
    };

    [Theory]
    [MemberData(nameof(NumbersInTheRange))]
    public async Task Put_ANumberInTheRange_Is200_AndIsWritten(string documentJson)
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var response = await client.PutAsync(Url(Key), Body(PutBody(documentJson)));

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        _fixture.Store.Count.ShouldBe(1);
    }

    [Theory]
    [MemberData(nameof(NumbersOutOfTheRange))]
    public async Task Put_ANumberOutOfTheRange_Is400_FieldErrorFormat_WithoutMessageParams_AndWritesNothing(string documentJson)
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var response = await client.PutAsync(Url(Key), Body(PutBody(documentJson)));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        var envelope = await ReadAsync(response);
        ErrorCode(envelope).ShouldBe("CORE.VALIDATION.FAILED");
        var field = FieldError(envelope, "Document");
        field.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FORMAT");
        if (field.TryGetProperty("messageParams", out var messageParams))
            messageParams.ValueKind.ShouldBe(JsonValueKind.Null);
        _fixture.Store.Count.ShouldBe(0);
    }

    [Theory]
    [InlineData("")]
    [InlineData("{")]
    [InlineData("không-phải-json")]
    public async Task Put_ABodyThatIsNotJson_Is400_ValidationFailed_NotA500(string body)
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var response = await client.PutAsync(Url(Key), Body(body));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        ErrorCode(await ReadAsync(response)).ShouldBe("CORE.VALIDATION.FAILED");
        _fixture.Store.Count.ShouldBe(0);
    }

    // Phần mũ rỗng / số sai khuôn JSON: JsonElement không dựng được, nên rule số không bao giờ thấy chúng — bộ đọc thân từ chối trước
    // validator. Kỳ vọng ở đây chỉ là: 400 CORE.VALIDATION.FAILED (lỗi của người gọi), không 500, không ghi gì. Không khẳng định
    // fieldErrors: hợp đồng không nói.
    [Theory]
    [InlineData("{\"a\":1e}")]
    [InlineData("{\"a\":1E}")]
    [InlineData("{\"a\":1e+}")]
    [InlineData("{\"a\":1e-}")]
    [InlineData("{\"a\":1.e5}")]
    [InlineData("{\"a\":.5}")]
    [InlineData("{\"a\":01}")]
    [InlineData("{\"a\":+1}")]
    [InlineData("{\"a\":-}")]
    [InlineData("{\"a\":1e5.5}")]
    [InlineData("{\"a\":0x10}")]
    [InlineData("{\"a\":NaN}")]
    [InlineData("{\"a\":Infinity}")]
    [InlineData("{\"a\":[1,{\"b\":1e}]}")]
    public async Task Put_ANumberThatIsNotValidJson_Is400_ValidationFailed_NotA500_AndWritesNothing(string documentJson)
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var response = await client.PutAsync(Url(Key), Body(PutBody(documentJson)));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await response.Content.ReadAsStringAsync());
        ErrorCode(await ReadAsync(response)).ShouldBe("CORE.VALIDATION.FAILED");
        _fixture.Store.Count.ShouldBe(0);
    }

    // Số xấu nằm ngoài `document` (trường thừa của thân) cũng không đưa tới 500.
    [Fact]
    public async Task Put_AMalformedExponentInAnExtraBodyField_Is400_NotA500()
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var response = await client.PutAsync(Url(Key), Body("{\"document\":{\"a\":1},\"extra\":1e}"));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await response.Content.ReadAsStringAsync());
        _fixture.Store.Count.ShouldBe(0);
    }

    // Số ngoài miền ở trường thừa của thân: không thuộc `document`, nên không bị rule số kiểm, và không được ghi.
    [Fact]
    public async Task Put_AnOutOfRangeNumberInAnExtraBodyField_IsIgnored_Is200()
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var response = await client.PutAsync(Url(Key), Body("{\"document\":{\"a\":1},\"extra\":1e999999}"));

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        _fixture.Store.Count.ShouldBe(1);
    }

    private static string NestedArrays(int levels, string number)
        => "{\"a\":" + new string('[', levels) + number + new string(']', levels) + "}";

    // Tài liệu lồng sâu: card §2, đoạn *Độ sâu của `document`* — tối đa 16 tầng; sâu hơn ⇒ 400 FORMAT (hoặc 400 không fieldErrors khi chính
    // bộ đọc thân request của MVC từ chối trước validator). Test này ghim phần chung của mọi độ sâu: KHÔNG BAO GIỜ 5xx, dù sâu bao nhiêu,
    // dù số ở đáy tốt hay xấu, và số xấu thì không ghi gì. Độ sâu đúng trần và trần cộng một có ca riêng ở dưới.
    [Theory]
    [InlineData(10, "1")]
    [InlineData(10, "1e999999")]
    [InlineData(60, "1")]
    [InlineData(60, "1e999999")]
    [InlineData(63, "1e999999")]
    [InlineData(64, "1")]
    [InlineData(64, "1e999999")]
    [InlineData(65, "1")]
    [InlineData(65, "1e999999")]
    [InlineData(200, "1e999999")]
    [InlineData(5_000, "1")]
    [InlineData(5_000, "1e999999")]
    [InlineData(30_000, "1")]
    [InlineData(30_000, "1e999999")]
    public async Task Put_ADeeplyNestedDocument_NeverEndsInA5xx_AndNeverWritesWhenTheNumberAtTheBottomIsBad(int levels, string number)
    {
        using var client = Host.CreateClient(Guid.NewGuid());

        var response = await client.PutAsync(Url(Key), Body(PutBody(NestedArrays(levels, number))));

        var text = await response.Content.ReadAsStringAsync();
        ((int)response.StatusCode).ShouldBeLessThan(500, text);
        if (number == "1e999999")
        {
            response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, text);
            _fixture.Store.Count.ShouldBe(0);
        }
    }

    private static string NestedObjects(int levels, string number)
        => string.Concat(Enumerable.Repeat("{\"k\":", levels)) + number + new string('}', levels);

    // Sát giới hạn của bộ đọc thân request (mảng 30 tầng, đối tượng 31 tầng): bộ đọc nhận tài liệu tới đó, nhưng bộ ghi response bọc thêm
    // hai tầng (envelope → data) nên một tài liệu sâu như vậy mà được ghi thì PUT trả 500 sau khi đã ghi và GET 500 mãi. Trần độ sâu 16
    // của validator (ListViewLimits.MaxDocumentDepth) chặn từ trước: các độ sâu này ra 400 FORMAT, không ghi gì. Kết quả hợp lệ chỉ là
    // 200 hoặc 400, không bao giờ 5xx — khẳng định này giữ nguyên để nó canh cả khi ai đó nâng trần hay đổi MaxDepth của JSON MVC.
    [Theory]
    [InlineData("arrays", 28)]
    [InlineData("arrays", 29)]
    [InlineData("arrays", 30)]
    [InlineData("arrays", 31)]
    [InlineData("arrays", 32)]
    [InlineData("objects", 29)]
    [InlineData("objects", 30)]
    [InlineData("objects", 31)]
    [InlineData("objects", 32)]
    public async Task Put_ADocumentNestedNearTheBodyReadersDepthLimit_Is200Or400_NeverA5xx(string shape, int levels)
    {
        using var client = Host.CreateClient(Guid.NewGuid());
        var document = shape == "arrays" ? NestedArrays(levels, "1") : NestedObjects(levels, "1");

        var response = await client.PutAsync(Url(Key), Body(PutBody(document)));

        ((int)response.StatusCode).ShouldBeLessThan(500, $"{shape} {levels} tầng: {await response.Content.ReadAsStringAsync()}");
    }

    // Mặt thứ hai: một tài liệu đã được GHI thì phải ĐỌC lại được (card §2, ghi chú "Tài liệu đã ghi luôn đọc lại được"). Trước khi có trần
    // độ sâu, PUT 500 mà dòng đã ghi (giao dịch commit trước khi ghi response) và GET sau đó 500 mãi. Giờ các độ sâu này bị từ chối trước
    // khi ghi nên điều kiện `Count == 1` không thoả; khẳng định giữ nguyên và canh bất biến nếu trần bị nâng. Ca ghi thật ở đúng trần:
    // Put_ADocumentAtTheDepthCap_Is200_AndReadsBackWith200.
    [Theory]
    [InlineData("arrays", 30)]
    [InlineData("objects", 31)]
    public async Task Put_ADocumentThatWasWritten_CanBeReadBackWith200(string shape, int levels)
    {
        using var client = Host.CreateClient(Guid.NewGuid());
        var document = shape == "arrays" ? NestedArrays(levels, "1") : NestedObjects(levels, "1");

        await client.PutAsync(Url(Key), Body(PutBody(document)));
        var get = await client.GetAsync(Url(Key));

        if (_fixture.Store.Count == 1)
            get.StatusCode.ShouldBe(HttpStatusCode.OK, $"{shape} {levels} tầng đã ghi nhưng GET: {await get.Content.ReadAsStringAsync()}");
    }

    // Phần chắc chắn của phía chấp nhận: lồng vừa phải, số ở đáy trong miền ⇒ 200 và đọc lại nguyên văn.
    [Fact]
    public async Task Put_AModeratelyNestedDocument_WithAGoodNumber_Is200_AndComesBackVerbatim()
    {
        using var client = Host.CreateClient(Guid.NewGuid());
        // 15 tầng mảng + chính `document` = độ sâu 16, đúng trần (card §2). Hạ từ 20 có chủ ý theo hợp đồng độ sâu: 20 tầng mảng là độ sâu 21 và
        // nay ra 400. Ca vẫn ghim đúng ý cũ — số ở đáy sát biên miền đi hết đường và đọc lại nguyên văn.
        var document = NestedArrays(15, "1e324");

        var put = await client.PutAsync(Url(Key), Body(PutBody(document)));
        var get = await ReadAsync(await client.GetAsync(Url(Key)));

        put.StatusCode.ShouldBe(HttpStatusCode.OK, await put.Content.ReadAsStringAsync());
        get.GetProperty("data").GetProperty("document").GetRawText().ShouldBe(document);
    }

    // ---- Độ sâu của `document` — card §2, đoạn *Độ sâu của `document`* -------------------------------

    // Độ sâu 16 (đúng trần): mảng — 15 tầng + chính `document`; đối tượng — 16 tầng. PUT 200 rồi GET 200 trả tài liệu tương đương (kho trong
    // bộ nhớ giữ nguyên văn bản nên so thẳng văn bản).
    [Theory]
    [InlineData("arrays", 15)]
    [InlineData("objects", 16)]
    public async Task Put_ADocumentAtTheDepthCap_Is200_AndReadsBackWith200(string shape, int levels)
    {
        using var client = Host.CreateClient(Guid.NewGuid());
        var document = shape == "arrays" ? NestedArrays(levels, "1") : NestedObjects(levels, "1");

        var put = await client.PutAsync(Url(Key), Body(PutBody(document)));
        var get = await client.GetAsync(Url(Key));

        put.StatusCode.ShouldBe(HttpStatusCode.OK, $"PUT {shape} {levels} tầng: {await put.Content.ReadAsStringAsync()}");
        get.StatusCode.ShouldBe(HttpStatusCode.OK, $"GET {shape} {levels} tầng: {await get.Content.ReadAsStringAsync()}");
        (await ReadAsync(put)).GetProperty("data").GetProperty("document").GetRawText().ShouldBe(document);
        (await ReadAsync(get)).GetProperty("data").GetProperty("document").GetRawText().ShouldBe(document);
        _fixture.Store.Count.ShouldBe(1);
    }

    // Độ sâu 17 (trần cộng một): 400 CORE.VALIDATION.FAILED, fieldErrors["Document"] mã FORMAT, không messageParams, không ghi gì.
    [Theory]
    [InlineData("arrays", 16)]
    [InlineData("objects", 17)]
    public async Task Put_ADocumentOneLevelOverTheDepthCap_Is400_FieldErrorFormat_WithoutMessageParams_AndWritesNothing(string shape, int levels)
    {
        using var client = Host.CreateClient(Guid.NewGuid());
        var document = shape == "arrays" ? NestedArrays(levels, "1") : NestedObjects(levels, "1");

        var response = await client.PutAsync(Url(Key), Body(PutBody(document)));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await response.Content.ReadAsStringAsync());
        var envelope = await ReadAsync(response);
        ErrorCode(envelope).ShouldBe("CORE.VALIDATION.FAILED");
        var field = FieldError(envelope, "Document");
        field.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FORMAT");
        if (field.TryGetProperty("messageParams", out var messageParams))
            messageParams.ValueKind.ShouldBe(JsonValueKind.Null);
        _fixture.Store.Count.ShouldBe(0);
    }

    // Độ sâu 17 đè lên tài liệu đã có: bị từ chối, tài liệu cũ còn nguyên và đọc lại được.
    [Fact]
    public async Task Put_ADocumentOverTheDepthCap_OverAnExistingDocument_Is400_AndKeepsTheStoredOne()
    {
        using var client = Host.CreateClient(Guid.NewGuid());
        (await client.PutAsync(Url(Key), Body(PutBody(Document)))).StatusCode.ShouldBe(HttpStatusCode.OK);

        var rejected = await client.PutAsync(Url(Key), Body(PutBody(NestedArrays(16, "1"))));
        var get = await ReadAsync(await client.GetAsync(Url(Key)));

        rejected.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await rejected.Content.ReadAsStringAsync());
        get.GetProperty("data").GetProperty("document").GetRawText().ShouldBe(Document);
    }

    // ---- Trần thân request --------------------------------------------------------------------

    [Fact]
    public void PutDeclaresARequestSizeLimit_ThatFitsTheWorstCaseDocument_AndIsFarBelowKestrelsDefault()
    {
        var action = typeof(ListViewsController).GetMethod(nameof(ListViewsController.Save))!;

        var attribute = action.GetCustomAttributes(typeof(RequestSizeLimitAttribute), inherit: false).ShouldHaveSingleItem()
            .ShouldBeOfType<RequestSizeLimitAttribute>();

        // Bộ lọc thật mà attribute dựng ra phải đặt đúng trần lên tính năng của Kestrel — kiểm trực tiếp vì TestServer không ép trần thân.
        var services = Host.Factory.Services; // DI của host thật: MVC tự đăng ký RequestSizeLimitFilter
        var filter = attribute.CreateInstance(services).ShouldBeAssignableTo<IAuthorizationFilter>()!;
        var http = new DefaultHttpContext { RequestServices = services };
        var feature = new FakeBodySizeFeature();
        http.Features.Set<IHttpMaxRequestBodySizeFeature>(feature);

        filter.OnAuthorization(new AuthorizationFilterContext(
            new ActionContext(http, new RouteData(), new ActionDescriptor()), new List<IFilterMetadata>()));

        feature.MaxRequestBodySize.ShouldBe(ListViewsController.MaxRequestBodyBytes);
        feature.MaxRequestBodySize!.Value.ShouldBeGreaterThanOrEqualTo(ListViewLimits.MaxDocumentLength * 3L + "{\"document\":}".Length);
        feature.MaxRequestBodySize!.Value.ShouldBeLessThan(1024 * 1024, "mặc định của Kestrel là ~30 MB — trần này phải nhỏ hơn nhiều");
    }

    [Fact]
    public void OnlyPutCarriesTheBodyLimit_GetHasNoBody()
        => typeof(ListViewsController).GetMethod(nameof(ListViewsController.Get))!
            .GetCustomAttributes(typeof(RequestSizeLimitAttribute), inherit: false).ShouldBeEmpty();

    private sealed class FakeBodySizeFeature : IHttpMaxRequestBodySizeFeature
    {
        public bool IsReadOnly => false;

        public long? MaxRequestBodySize { get; set; } = 30_000_000;
    }
}
