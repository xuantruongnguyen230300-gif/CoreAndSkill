using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.ListViews;

// UTF-8 và điểm mã hiếm của `document` qua HTTP tới PostgreSQL THẬT — phần ListViewsRawBodyEndpointTests (kho trong bộ nhớ) không chứng minh được:
//  - điểm mã hợp lệ-nhưng-hiếm mà validator nhận (noncharacter, biên dải surrogate, BOM giữa chuỗi, U+10FFFF) thì jsonb phải lưu và trả lại được,
//    nếu không PUT ra 500 dù validator đã cho qua;
//  - thân bị validator từ chối vì byte hỏng thì KHÔNG dòng nào được ghi vào core.user_list_view;
//  - byte hỏng NGOÀI `document` (trường thừa): spec chưa nói gì, test chỉ ghim "không 5xx, và nếu 2xx thì dòng ghi là `document` đã gửi".
// Cần Docker daemon (PostgresFixture); máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class ListViewsUtf8DatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string Key = "core.users";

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

    public Task InitializeAsync() => db.ResetAsync();

    public async Task DisposeAsync() => await _host.DisposeAsync();

    private static string Url(string key) => $"/api/v1/core/list-views/{key}";

    private static byte[] Bytes(params object[] parts)
    {
        var result = new List<byte>();
        foreach (var part in parts)
        {
            switch (part)
            {
                case string text: result.AddRange(Encoding.UTF8.GetBytes(text)); break;
                case byte single: result.Add(single); break;
                case byte[] raw: result.AddRange(raw); break;
                default: throw new ArgumentException($"mảnh không hỗ trợ: {part.GetType()}");
            }
        }

        return [.. result];
    }

    private static async Task<HttpResponseMessage> PutBytesAsync(HttpClient client, byte[] body)
    {
        using var content = new ByteArrayContent(body);
        content.Headers.TryAddWithoutValidation("Content-Type", "application/json");
        return await client.PutAsync(Url(Key), content);
    }

    private HttpClient ClientFor(Guid tenantId, Guid userId)
    {
        var client = _host.Factory.CreateHttpsClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });
        client.DefaultRequestHeaders.Add("X-Test-User", userId.ToString());
        client.DefaultRequestHeaders.Add("X-Test-UserName", "an.nv");
        client.DefaultRequestHeaders.Add("X-Test-Tenant", tenantId.ToString());
        var token = client.GetFromJsonAsync<JsonElement>("/api/v1/core/antiforgery/token", Json).GetAwaiter().GetResult()
            .GetProperty("data").GetProperty("token").GetString()!;
        client.DefaultRequestHeaders.Add("X-XSRF-TOKEN", token);
        return client;
    }

    // ---- Điểm mã hợp lệ nhưng hiếm: validator nhận thì jsonb phải lưu được ------------------------

    public static TheoryData<string, byte[]> UnusualButValidCodePoints => new()
    {
        { "U+FFFE, a noncharacter", [0xEF, 0xBF, 0xBE] },
        { "U+FFFF, a noncharacter", [0xEF, 0xBF, 0xBF] },
        { "U+10FFFF, the highest code point", [0xF4, 0x8F, 0xBF, 0xBF] },
        { "U+D7FF, just below the surrogates", [0xED, 0x9F, 0xBF] },
        { "U+E000, just above the surrogates", [0xEE, 0x80, 0x80] },
        { "U+FEFF, the byte order mark inside a string", [0xEF, 0xBB, 0xBF] },
        { "U+FFFD, the replacement character", [0xEF, 0xBF, 0xBD] },
        { "U+0080, the first 2-byte code point", [0xC2, 0x80] },
        { "U+2028, the line separator", [0xE2, 0x80, 0xA8] },
    };

    [Theory]
    [MemberData(nameof(UnusualButValidCodePoints))]
    public async Task Put_AValidButUnusualCodePoint_InANameAndAValue_IsStoredByJsonb_AndReadsBackEquivalent(string codePoint, byte[] encoded)
    {
        var tenant = await _host.CreateTenantAsync("DV-LVU-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid());
        var expected = Encoding.UTF8.GetString(encoded);

        var put = await PutBytesAsync(client, Bytes("{\"document\":{\"k", encoded, "\":\"v", encoded, "\"}}"));
        var get = await client.GetAsync(Url(Key));

        put.StatusCode.ShouldBe(HttpStatusCode.OK, $"{codePoint}: {await put.Content.ReadAsStringAsync()}");
        get.StatusCode.ShouldBe(HttpStatusCode.OK, $"{codePoint}: {await get.Content.ReadAsStringAsync()}");
        using var stored = JsonDocument.Parse(await get.Content.ReadAsStringAsync());
        var document = stored.RootElement.GetProperty("data").GetProperty("document");
        document.GetProperty("k" + expected).GetString().ShouldBe("v" + expected);
    }

    // Cùng điểm mã nhưng viết bằng chuỗi thoát `\uXXXX` (không phải surrogate, không phải NUL): validator nhận, jsonb phải lưu. Dựng từ mã
    // hex, không gõ thẳng `\u` trong mã nguồn, để trình soạn không biến chuỗi thoát thành ký tự thật.
    private static string Escapes(params string[] hexUnits) => string.Concat(hexUnits.Select(h => "\\u" + h));

    public static TheoryData<string, string> ValidEscapedDocuments => new()
    {
        { "noncharacters, BOM, line separator and DEL as escaped values", "{\"a\":\"" + Escapes("fffe", "ffff", "d7ff", "e000", "feff", "fffd", "2028", "007f") + "\"}" },
        { "noncharacters as escaped property names", "{\"" + Escapes("fffe") + "\":1,\"" + Escapes("ffff") + "\":2,\"" + Escapes("e000") + "\":3}" },
        { "valid surrogate pairs, the last one U+10FFFF", "{\"a\":\"" + Escapes("d83d", "de00", "dbff", "dfff") + "\"}" },
    };

    [Theory]
    [MemberData(nameof(ValidEscapedDocuments))]
    public async Task Put_ValidEscapesOfUnusualCodePoints_AreStoredByJsonb(string what, string documentJson)
    {
        var tenant = await _host.CreateTenantAsync("DV-LVU-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid());

        var put = await PutBytesAsync(client, Bytes("{\"document\":", documentJson, "}"));
        var get = await client.GetAsync(Url(Key));

        put.StatusCode.ShouldBe(HttpStatusCode.OK, $"{what}: {await put.Content.ReadAsStringAsync()}");
        get.StatusCode.ShouldBe(HttpStatusCode.OK, $"{what}: {await get.Content.ReadAsStringAsync()}");
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(1);
    }

    // ---- Byte hỏng bị từ chối thì không dòng nào được ghi ---------------------------------------

    public static TheoryData<string, byte[]> InvalidUtf8Bodies => new()
    {
        { "in a property name", Bytes("{\"document\":{\"a", (byte)0xFF, "b\":1}}") },
        { "inside nested arrays", Bytes("{\"document\":{\"a\":[[[{\"b\":[\"", (byte)0xFF, "\"]}]]]}}") },
        { "right after a \\u escape", Bytes("{\"document\":{\"a\":\"\\u00e9", (byte)0xFF, "\"}}") },
        { "as an overlong NUL", Bytes("{\"document\":{\"a\":\"", (byte)0xC0, (byte)0x80, "\"}}") },
        { "a 3-byte sequence cut short at the end of the string", Bytes("{\"document\":{\"a\":\"", (byte)0xE1, (byte)0xBA, "\"}}") },
    };

    [Theory]
    [MemberData(nameof(InvalidUtf8Bodies))]
    public async Task Put_InvalidUtf8InTheDocument_Is400_Format_AndNoRowIsWritten(string where, byte[] body)
    {
        var tenant = await _host.CreateTenantAsync("DV-LVU-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid());

        var response = await PutBytesAsync(client, body);

        var text = await response.Content.ReadAsStringAsync();
        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, $"{where}: {text}");
        using var envelope = JsonDocument.Parse(text);
        envelope.RootElement.GetProperty("error").GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FAILED");
        envelope.RootElement.GetProperty("error").GetProperty("fieldErrors").GetProperty("Document").EnumerateArray()
            .ShouldHaveSingleItem().GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FORMAT");
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(0, where);
    }

    // Ghi đè một tài liệu đã có bằng một tài liệu hỏng byte: bị từ chối thì tài liệu cũ còn NGUYÊN, không bị ghi dở.
    [Fact]
    public async Task Put_InvalidUtf8OverAnExistingDocument_Is400_AndTheOldDocumentIsUntouched()
    {
        var tenant = await _host.CreateTenantAsync("DV-LVU-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid());
        (await PutBytesAsync(client, Bytes("{\"document\":{\"keep\":\"me\"}}"))).StatusCode.ShouldBe(HttpStatusCode.OK);

        var response = await PutBytesAsync(client, Bytes("{\"document\":{\"keep\":\"", (byte)0xFF, "\"}}"));
        var get = await client.GetAsync(Url(Key));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, await response.Content.ReadAsStringAsync());
        using var stored = JsonDocument.Parse(await get.Content.ReadAsStringAsync());
        stored.RootElement.GetProperty("data").GetProperty("document").GetProperty("keep").GetString().ShouldBe("me");
    }

    // ---- Byte hỏng NGOÀI document -----------------------------------------------------------------

    [Fact]
    public async Task Put_InvalidUtf8InAnExtraPropertyOutsideTheDocument_IsNeverA5xx_AndTheRowHoldsTheDocumentSent()
    {
        var tenant = await _host.CreateTenantAsync("DV-LVU-A");
        using var client = ClientFor(tenant.Id, Guid.NewGuid());

        var response = await PutBytesAsync(client, Bytes("{\"document\":{\"a\":1},\"extra\":\"", (byte)0xFF, "\"}"));

        var text = await response.Content.ReadAsStringAsync();
        ((int)response.StatusCode).ShouldBeLessThan(500, text);
        if (response.IsSuccessStatusCode)
        {
            var rows = await db.QueryAsync("SELECT document::text FROM core.user_list_view", r => r.GetString(0));
            rows.ShouldHaveSingleItem().ShouldBe("""{"a": 1}""");
        }
        else
        {
            (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(0);
        }
    }
}
