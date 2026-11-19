using System.Net;
using System.Text;
using System.Text.Json;
using CoreAndSkill.Core.IntegrationTests.Support;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.ListViews;

// Ca biên của UTF-8 trong `document` (docs/contracts/list-views.md §2): ListViewsEndpointTests chỉ thử hai chuỗi hỏng (`0xFF`, `0xC0 0x80`) ở
// MỘT chỗ — giá trị chuỗi nông. Ở đây: vị trí của byte hỏng (tên thuộc tính, mảng lồng sâu, ngay sau chuỗi thoát, cuối thân, sau cả trần độ
// dài), thân mà bộ đọc từ chối TRƯỚC validator, `charset` khai khác, BOM UTF-8, và byte hỏng NGOÀI `document`.
// Mọi thân dựng bằng BYTE — string sẽ thay byte hỏng bằng U+FFFD. Kho trong bộ nhớ, nên không chứng minh jsonb (ListViewsEndpointDatabaseTests).
public sealed class ListViewsRawBodyEndpointTests : IClassFixture<ListViewsHostFixture>
{
    private const string Key = "core.users";
    private const string ValidDocument = """{"views":[],"defaultId":null}""";

    private readonly ListViewsHostFixture _fixture;

    public ListViewsRawBodyEndpointTests(ListViewsHostFixture fixture)
    {
        _fixture = fixture;
        fixture.Host.Reset();
        fixture.Store.Clear();
    }

    private static string Url(string key) => $"/api/v1/core/list-views/{key}";

    // Ghép một thân từ các mảnh: string → UTF-8, byte → một byte thô, byte[] → nguyên dãy.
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

    private async Task<HttpResponseMessage> PutAsync(byte[] body, string contentType = "application/json", Guid? userId = null)
    {
        using var client = _fixture.Host.CreateClient(userId ?? Guid.NewGuid());
        using var content = new ByteArrayContent(body);
        content.Headers.TryAddWithoutValidation("Content-Type", contentType);
        return await client.PutAsync(Url(Key), content);
    }

    private static async Task<JsonElement> ReadAsync(HttpResponseMessage response)
    {
        var text = await response.Content.ReadAsStringAsync();
        using var parsed = JsonDocument.Parse(text);
        return parsed.RootElement.Clone();
    }

    private static string ErrorCode(JsonElement envelope) => envelope.GetProperty("error").GetProperty("code").GetString()!;

    // 400 `CORE.VALIDATION.FAILED` kèm đúng MỘT lỗi trường `Document` mã FORMAT, không messageParams — hình lỗi của card §2.
    private static async Task ShouldBeDocumentFormatError(HttpResponseMessage response)
    {
        var text = await response.Content.ReadAsStringAsync();
        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, text);
        using var parsed = JsonDocument.Parse(text);
        var envelope = parsed.RootElement;
        envelope.GetProperty("success").GetBoolean().ShouldBeFalse();
        ErrorCode(envelope).ShouldBe("CORE.VALIDATION.FAILED");
        var field = envelope.GetProperty("error").GetProperty("fieldErrors").GetProperty("Document").EnumerateArray().ShouldHaveSingleItem();
        field.GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FORMAT");
        if (field.TryGetProperty("messageParams", out var messageParams))
            messageParams.ValueKind.ShouldBe(JsonValueKind.Null);
    }

    // ---- Byte hỏng ở các vị trí trong `document` --------------------------------------------------

    public static TheoryData<string, byte[]> InvalidUtf8InsideTheDocument => new()
    {
        { "in a property NAME", Bytes("{\"document\":{\"a", (byte)0xFF, "b\":1}}") },
        { "in a property name as an overlong NUL", Bytes("{\"document\":{\"a", (byte)0xC0, (byte)0x80, "b\":1}}") },
        { "in the name of a nested object", Bytes("{\"document\":{\"ok\":{\"x", (byte)0xFF, "\":{}}}}") },
        { "inside arrays nested seven deep", Bytes("{\"document\":{\"a\":[[[[[[{\"b\":[\"", (byte)0xFF, "\"]}]]]]]]}}") },
        { "in the LAST element of a long array", Bytes("{\"document\":{\"a\":[", string.Join(',', Enumerable.Range(0, 50).Select(i => $"\"v{i}\"")), ",\"z", (byte)0xFF, "\"]}}") },
        { "as a 3-byte sequence cut after two bytes", Bytes("{\"document\":{\"a\":\"", (byte)0xE2, (byte)0x82, "\"}}") },
        { "as a 4-byte sequence cut after three bytes", Bytes("{\"document\":{\"a\":\"", (byte)0xF0, (byte)0x9F, (byte)0x98, "\"}}") },
        { "as a lone continuation byte at the start of the string", Bytes("{\"document\":{\"a\":\"", (byte)0x80, "x\"}}") },
        { "as a surrogate encoded straight into UTF-8", Bytes("{\"document\":{\"a\":\"", (byte)0xED, (byte)0xA0, (byte)0x80, "\"}}") },
        { "as a code point above U+10FFFF", Bytes("{\"document\":{\"a\":\"", (byte)0xF4, (byte)0x90, (byte)0x80, (byte)0x80, "\"}}") },
        { "right after a complete \\u escape", Bytes("{\"document\":{\"a\":\"\\u00e9", (byte)0xFF, "\"}}") },
        { "right after a simple escape", Bytes("{\"document\":{\"a\":\"\\n", (byte)0xFF, "\"}}") },
        { "right after a surrogate pair written as escapes", Bytes("{\"document\":{\"a\":\"\\ud83d\\ude00", (byte)0xFF, "\"}}") },
        { "right after a valid multi-byte character", Bytes("{\"document\":{\"a\":\"tiếng Việt", (byte)0xFF, "\"}}") },
        { "in the last string before the end of the body", Bytes("{\"document\":{\"z\":1,\"a\":\"x", (byte)0xFF, "\"}}") },
        { "with whitespace after the end of the body", Bytes("{\"document\":{\"a\":\"x", (byte)0xFF, "\"}}\r\n  \n") },
        { "next to an escape jsonb cannot store", Bytes("{\"document\":{\"a\":\"\\u0000", (byte)0xFF, "\"}}") },
        { "in a document that is also over the length cap", Bytes("{\"document\":{\"a\":\"", new string('x', 70_000), (byte)0xFF, "\"}}") },
        { "at the end of a document of 65,000 characters", Bytes("{\"document\":{\"a\":\"", new string('x', 65_000), (byte)0xFF, "\"}}") },
        { "in a document one level over the depth cap", Bytes("{\"document\":{\"a\":", new string('[', 16), "\"", (byte)0xFF, "\"", new string(']', 16), "}}") },
        { "in a number-heavy document with a number out of range", Bytes("{\"document\":{\"n\":1e999999,\"a\":\"", (byte)0xFF, "\"}}") },
    };

    [Theory]
    [MemberData(nameof(InvalidUtf8InsideTheDocument))]
    public async Task Put_InvalidUtf8InsideTheDocument_Is400_DocumentFormat_AndWritesNothing(string where, byte[] body)
    {
        where.ShouldNotBeNullOrEmpty();

        var response = await PutAsync(body);

        await ShouldBeDocumentFormatError(response);
        _fixture.Store.Count.ShouldBe(0, where);
    }

    // Byte hỏng mà bộ đọc thân từ chối TRƯỚC khi validator chạy: 400 `CORE.VALIDATION.FAILED` (hình lỗi của "thân không đọc được"),
    // không bao giờ 500 và không ghi gì.
    public static TheoryData<string, byte[]> BodiesTheBodyReaderRejects => new()
    {
        { "invalid byte right after a backslash-u", Bytes("{\"document\":{\"a\":\"\\u", (byte)0xFF, "\"}}") },
        { "invalid byte inside the four hex digits of an escape", Bytes("{\"document\":{\"a\":\"\\u00", (byte)0xFF, "9\"}}") },
        { "invalid byte where a value should start", Bytes("{\"document\":{\"a\":", (byte)0xFF, "}}") },
        { "invalid byte straight after the closing brace of the body", Bytes("{\"document\":{\"a\":1}}", (byte)0xFF) },
        { "invalid byte as the whole body", Bytes((byte)0xFF) },
        { "invalid byte inside a literal", Bytes("{\"document\":{\"a\":tr", (byte)0xFF, "e}}") },
        { "invalid byte with nesting far over the reader's own cap", Bytes("{\"document\":", string.Concat(Enumerable.Repeat("{\"a\":", 100)), "\"", (byte)0xFF, "\"", new string('}', 100), "}") },
        { "body cut in the middle of a multi-byte character", Bytes("{\"document\":{\"a\":\"", (byte)0xE1, (byte)0xBA) },
    };

    [Theory]
    [MemberData(nameof(BodiesTheBodyReaderRejects))]
    public async Task Put_InvalidBytesTheBodyReaderRejectsFirst_Is400_NotA500_AndWritesNothing(string where, byte[] body)
    {
        var response = await PutAsync(body);

        var text = await response.Content.ReadAsStringAsync();
        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, $"{where}: {text}");
        ErrorCode(await ReadAsync(response)).ShouldBe("CORE.VALIDATION.FAILED");
        _fixture.Store.Count.ShouldBe(0, where);
    }

    // `document` không phải đối tượng nhưng mang byte hỏng: luật "là đối tượng" đứng trước, nên FORMAT — không ném khi đọc chuỗi.
    [Theory]
    [InlineData("a string value", new byte[] { 0x22, 0xFF, 0x22 })]
    [InlineData("an array holding a broken string", new byte[] { 0x5B, 0x22, 0xFF, 0x22, 0x5D })]
    public async Task Put_ANonObjectDocumentWithInvalidBytes_Is400_DocumentFormat_AndWritesNothing(string shape, byte[] document)
    {
        var response = await PutAsync(Bytes("{\"document\":", document, "}"));

        await ShouldBeDocumentFormatError(response);
        _fixture.Store.Count.ShouldBe(0, shape);
    }

    // ---- Byte hỏng NGOÀI `document` ------------------------------------------------------------------

    // Spec (card §2) chỉ nói về byte hỏng TRONG `document`; trường thừa "bị bỏ qua, không bị đọc" (ListViewsController). Test ghim điều
    // chắc chắn: không 5xx, và nếu nhận (2xx) thì `document` đã ghi đúng là `document` đã gửi.
    public static TheoryData<string, byte[]> InvalidUtf8OutsideTheDocument => new()
    {
        { "in the value of an unknown extra property", Bytes("{\"document\":", ValidDocument, ",\"extra\":\"", (byte)0xFF, "\"}") },
        { "in the name of an unknown extra property", Bytes("{\"document\":", ValidDocument, ",\"ex", (byte)0xFF, "tra\":1}") },
        { "in an extra property that comes BEFORE the document", Bytes("{\"extra\":\"", (byte)0xFF, "\",\"document\":", ValidDocument, "}") },
        { "in a userId property trying to name another user", Bytes("{\"userId\":\"", (byte)0xFF, "\",\"document\":", ValidDocument, "}") },
        { "in a nested object of an unknown extra property", Bytes("{\"document\":", ValidDocument, ",\"extra\":{\"deep\":[\"", (byte)0xFF, "\"]}}") },
    };

    [Theory]
    [MemberData(nameof(InvalidUtf8OutsideTheDocument))]
    public async Task Put_InvalidUtf8OutsideTheDocument_IsNeverA5xx_AndWhatIsStoredIsTheDocumentSent(string where, byte[] body)
    {
        var user = Guid.NewGuid();

        var response = await PutAsync(body, userId: user);

        var text = await response.Content.ReadAsStringAsync();
        ((int)response.StatusCode).ShouldBeLessThan(500, $"{where}: {text}");
        if (response.IsSuccessStatusCode)
        {
            var stored = await _fixture.Store.FindDocumentAsync(user, Key, CancellationToken.None);
            stored.ShouldNotBeNull(where);
            JsonDocument.Parse(stored!).RootElement.GetRawText().ShouldBe(ValidDocument);
        }
        else
        {
            ErrorCode(await ReadAsync(response)).ShouldBe("CORE.VALIDATION.FAILED");
            _fixture.Store.Count.ShouldBe(0, where);
        }
    }

    // ---- BOM UTF-8 ------------------------------------------------------------------------------------

    private static readonly byte[] Bom = [0xEF, 0xBB, 0xBF];

    // Spec không nói về BOM. Ghim điều chắc chắn: không 5xx; nhận (2xx) thì ghi đúng tài liệu; từ chối thì đúng hình lỗi.
    [Fact]
    public async Task Put_ABodyThatStartsWithAUtf8Bom_IsNeverA5xx_AndWhatIsStoredIsTheDocumentSent()
    {
        var user = Guid.NewGuid();

        var response = await PutAsync(Bytes(Bom, "{\"document\":", ValidDocument, "}"), "application/json; charset=utf-8", user);

        var text = await response.Content.ReadAsStringAsync();
        ((int)response.StatusCode).ShouldBeLessThan(500, text);
        if (response.IsSuccessStatusCode)
            JsonDocument.Parse((await _fixture.Store.FindDocumentAsync(user, Key, CancellationToken.None))!).RootElement.GetRawText().ShouldBe(ValidDocument);
        else
            ErrorCode(await ReadAsync(response)).ShouldBe("CORE.VALIDATION.FAILED");
    }

    [Fact]
    public async Task Put_ABomFollowedByInvalidUtf8InTheDocument_Is400_DocumentFormat_AndWritesNothing()
    {
        var response = await PutAsync(Bytes(Bom, "{\"document\":{\"a\":\"", (byte)0xFF, "\"}}"), "application/json; charset=utf-8");

        await ShouldBeDocumentFormatError(response);
        _fixture.Store.Count.ShouldBe(0);
    }

    [Fact]
    public async Task Put_TwoBomsInARow_Is400_NotA500_AndWritesNothing()
    {
        var response = await PutAsync(Bytes(Bom, Bom, "{\"document\":", ValidDocument, "}"));

        var text = await response.Content.ReadAsStringAsync();
        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, text);
        _fixture.Store.Count.ShouldBe(0);
    }

    // BOM là U+FEFF hợp lệ khi nằm GIỮA một chuỗi: không phải byte hỏng, phải nhận và trả lại nguyên.
    [Fact]
    public async Task Put_AU_FEFFInsideAString_IsAccepted_AndComesBackWhole()
    {
        var user = Guid.NewGuid();

        var response = await PutAsync(Bytes("{\"document\":{\"a\":\"x", Bom, "y\"}}"), userId: user);

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        (await ReadAsync(response)).GetProperty("data").GetProperty("document").GetProperty("a").GetString().ShouldBe("x﻿y");
    }

    // Điểm mã hợp lệ nhưng hiếm: biên của dải UTF-8, noncharacter, ngay quanh dải surrogate. Utf8.IsValid phải nhận hết.
    [Theory]
    [InlineData("U+10FFFF, the highest code point", new byte[] { 0xF4, 0x8F, 0xBF, 0xBF })]
    [InlineData("U+D7FF, just below the surrogates", new byte[] { 0xED, 0x9F, 0xBF })]
    [InlineData("U+E000, just above the surrogates", new byte[] { 0xEE, 0x80, 0x80 })]
    [InlineData("U+FFFE, a noncharacter", new byte[] { 0xEF, 0xBF, 0xBE })]
    [InlineData("U+FFFD, the replacement character itself", new byte[] { 0xEF, 0xBF, 0xBD })]
    [InlineData("U+0080, the first 2-byte code point", new byte[] { 0xC2, 0x80 })]
    [InlineData("U+10000, the first 4-byte code point", new byte[] { 0xF0, 0x90, 0x80, 0x80 })]
    public async Task Put_ValidButUnusualCodePoints_AreAccepted(string codePoint, byte[] encoded)
    {
        var response = await PutAsync(Bytes("{\"document\":{\"", encoded, "\":\"", encoded, "\"}}"));

        response.StatusCode.ShouldBe(HttpStatusCode.OK, $"{codePoint}: {await response.Content.ReadAsStringAsync()}");
        _fixture.Store.Count.ShouldBe(1);
    }

    // ---- `charset` khai khác --------------------------------------------------------------------------

    // UTF-16 khai đúng: bộ đọc chuyển mã, `document` tới validator là UTF-8 hợp lệ — nhận và trả lại nguyên.
    [Fact]
    public async Task Put_ADocumentSentAsUtf16_WithTheMatchingCharset_IsAccepted_AndComesBackWhole()
    {
        var user = Guid.NewGuid();
        var body = Encoding.Unicode.GetBytes("{\"document\":{\"a\":\"tiếng Việt 😀\"}}");

        var response = await PutAsync(body, "application/json; charset=utf-16", user);

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        (await ReadAsync(response)).GetProperty("data").GetProperty("document").GetProperty("a").GetString().ShouldBe("tiếng Việt 😀");
    }

    // Bộ đọc thân của MVC chuyển mã UTF-16 bằng bộ giải mã NÉM khi gặp dãy hỏng (DecoderFallbackException trong TranscodingStream, ở bước
    // model binding, trước validator). CoreExceptionHandler ánh xạ nó: thân không đọc được ⇒ 400 CORE.VALIDATION.FAILED (card §2, mục Lỗi),
    // áp cho MỌI endpoint nhận JSON — ModelBindingEndpointTests ghim thêm ở roles/login.
    public static TheoryData<string, byte[]> MalformedUtf16Bodies => new()
    {
        { "a lone high surrogate inside a string", [.. Encoding.Unicode.GetBytes("{\"document\":{\"a\":\""), 0x00, 0xD8, .. Encoding.Unicode.GetBytes("\"}}")] },
        { "a lone low surrogate inside a string", [.. Encoding.Unicode.GetBytes("{\"document\":{\"a\":\""), 0x00, 0xDC, .. Encoding.Unicode.GetBytes("\"}}")] },
        { "a high surrogate as the last code unit of the body", [.. Encoding.Unicode.GetBytes("{\"document\":{\"a\":\""), 0x00, 0xD8] },
        { "an odd number of bytes", [.. Encoding.Unicode.GetBytes("{\"document\":{\"a\":1}}"), 0x41] },
    };

    [Theory]
    [MemberData(nameof(MalformedUtf16Bodies))]
    public async Task Put_MalformedUtf16Body_WithTheMatchingCharset_Is400_NotA500_AndWritesNothing(string what, byte[] body)
    {
        var response = await PutAsync(body, "application/json; charset=utf-16");

        var text = await response.Content.ReadAsStringAsync();
        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, $"{what}: {text}");
        ErrorCode(await ReadAsync(response)).ShouldBe("CORE.VALIDATION.FAILED");
        _fixture.Store.Count.ShouldBe(0, what);
    }

    // UTF-16 có BOM little-endian ở đầu: BOM không phải byte hỏng — nhận hoặc từ chối đều được, không 5xx, nhận thì ghi đúng.
    [Fact]
    public async Task Put_Utf16WithItsOwnBom_IsNeverA5xx_AndWhatIsStoredIsTheDocumentSent()
    {
        var user = Guid.NewGuid();
        byte[] body = [0xFF, 0xFE, .. Encoding.Unicode.GetBytes("{\"document\":" + ValidDocument + "}")];

        var response = await PutAsync(body, "application/json; charset=utf-16", user);

        var text = await response.Content.ReadAsStringAsync();
        ((int)response.StatusCode).ShouldBeLessThan(500, text);
        if (response.IsSuccessStatusCode)
            JsonDocument.Parse((await _fixture.Store.FindDocumentAsync(user, Key, CancellationToken.None))!).RootElement.GetRawText().ShouldBe(ValidDocument);
    }

    // Khai utf-16 mà thân là UTF-8: nội dung thành rác sau chuyển mã — phải 400, không 500.
    [Fact]
    public async Task Put_Utf8BytesDeclaredAsUtf16_Is400_NotA500_AndWritesNothing()
    {
        var response = await PutAsync(Bytes("{\"document\":", ValidDocument, "}"), "application/json; charset=utf-16");

        var text = await response.Content.ReadAsStringAsync();
        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, text);
        ErrorCode(await ReadAsync(response)).ShouldBe("CORE.VALIDATION.FAILED");
        _fixture.Store.Count.ShouldBe(0);
    }

    // Khai utf-8 mà thân là UTF-16: NUL xen kẽ, không phải JSON — 400, không 500.
    [Fact]
    public async Task Put_Utf16BytesDeclaredAsUtf8_Is400_NotA500_AndWritesNothing()
    {
        var response = await PutAsync(Encoding.Unicode.GetBytes("{\"document\":" + ValidDocument + "}"), "application/json; charset=utf-8");

        var text = await response.Content.ReadAsStringAsync();
        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, text);
        _fixture.Store.Count.ShouldBe(0);
    }

    // Charset mà bộ đọc không hỗ trợ (latin1, ascii, utf-32, tên bịa), và Content-Type không phải JSON: thân mang byte 0xE9 (é của latin1,
    // không phải UTF-8 hợp lệ). Hai điều chắc chắn: 4xx và không ghi gì — ca này XANH ở hai vế đó.
    [Theory]
    [InlineData("application/json; charset=latin1")]
    [InlineData("application/json; charset=iso-8859-1")]
    [InlineData("application/json; charset=us-ascii")]
    [InlineData("application/json; charset=utf-32")]
    [InlineData("application/json; charset=windows-1252")]
    [InlineData("application/json; charset=no-such-charset")]
    [InlineData("text/plain")]
    [InlineData("application/xml")]
    public async Task Put_ADeclaredCharsetOrMediaTypeTheBodyReaderDoesNotSupport_IsA4xx_AndWritesNothing(string contentType)
    {
        var response = await PutAsync(Bytes("{\"document\":{\"a\":\"caf", (byte)0xE9, "\"}}"), contentType);

        var text = await response.Content.ReadAsStringAsync();
        ((int)response.StatusCode).ShouldBeInRange(400, 499, $"{contentType}: {text}");
        _fixture.Store.Count.ShouldBe(0, contentType);
    }

    // Cùng các ca trên, nhưng soi HÌNH LỖI: MVC mặc định trả 415 `application/problem+json` (ProblemDetails của framework, có `type: https://
    // tools.ietf.org/…`). Core gỡ UnsupportedContentTypeFilter nên ra envelope 400 `CORE.VALIDATION.FAILED` — cùng mã mà
    // B4FilesEndpointTests.Upload_ABodyThatIsNotMultipart_… nhận cho thân sai loại — không fieldErrors, có traceId, không mang `tools.ietf.org`.
    [Theory]
    [InlineData("application/json; charset=latin1")]
    [InlineData("application/json; charset=utf-32")]
    [InlineData("application/json; charset=no-such-charset")]
    [InlineData("text/plain")]
    [InlineData("application/xml")]
    public async Task Put_ADeclaredCharsetOrMediaTypeTheBodyReaderDoesNotSupport_ReturnsTheEnvelope_NotAFrameworkProblemDocument(string contentType)
    {
        var response = await PutAsync(Bytes("{\"document\":{\"a\":\"caf", (byte)0xE9, "\"}}"), contentType);

        var text = await response.Content.ReadAsStringAsync();
        response.Content.Headers.ContentType!.MediaType.ShouldBe("application/json", $"{contentType}: {text}");
        text.ShouldNotContain("tools.ietf.org");
        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest, $"{contentType}: {text}");
        var envelope = JsonDocument.Parse(text).RootElement;
        envelope.GetProperty("success").GetBoolean().ShouldBeFalse();
        envelope.GetProperty("error").GetProperty("code").GetString().ShouldBe("CORE.VALIDATION.FAILED");
        envelope.GetProperty("error").GetProperty("fieldErrors").ValueKind.ShouldBe(JsonValueKind.Null);
        envelope.GetProperty("traceId").GetString().ShouldNotBeNullOrEmpty();
    }

    // Cùng charset lạ nhưng thân toàn ASCII: không có byte nào để hiểu sai, nên kết quả phải GIỐNG khi khai utf-8 (nhận) hoặc bị từ chối
    // đồng nhất — ghim điều chắc chắn: không 5xx, và nếu nhận thì ghi đúng tài liệu đã gửi.
    [Theory]
    [InlineData("latin1")]
    [InlineData("us-ascii")]
    [InlineData("no-such-charset")]
    public async Task Put_AnAsciiOnlyBodyUnderAnUnsupportedCharset_IsNeverA5xx_AndWhatIsStoredIsTheDocumentSent(string charset)
    {
        var user = Guid.NewGuid();

        var response = await PutAsync(Bytes("{\"document\":", ValidDocument, "}"), $"application/json; charset={charset}", user);

        var text = await response.Content.ReadAsStringAsync();
        ((int)response.StatusCode).ShouldBeLessThan(500, $"charset={charset}: {text}");
        if (response.IsSuccessStatusCode)
            JsonDocument.Parse((await _fixture.Store.FindDocumentAsync(user, Key, CancellationToken.None))!).RootElement.GetRawText().ShouldBe(ValidDocument);
        else
            _fixture.Store.Count.ShouldBe(0, $"charset={charset}");
    }
}
