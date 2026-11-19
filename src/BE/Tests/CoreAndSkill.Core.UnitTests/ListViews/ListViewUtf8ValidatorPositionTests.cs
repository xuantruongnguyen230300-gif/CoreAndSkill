using System.Text;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.ListViews;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.ListViews;

// Bổ sung cho ListViewUtf8ValidatorTests, chỉ phủ chỗ nó chưa phủ: byte hỏng ở TÊN thuộc tính, trong mảng lồng, sau chuỗi thoát, trong tài liệu
// vừa quá trần độ dài; `document` không phải đối tượng mà mang byte hỏng; và điểm mã hợp lệ-nhưng-hiếm ở biên dải UTF-8. Cùng nguồn ca với
// IntegrationTests/ListViews/ListViewsRawBodyEndpointTests.cs (qua HTTP). Mỗi ca vị trí có thêm một "tiền đề": GetRawText() của chính phần tử
// đó NÉM — nghĩa là thiếu rule UTF-8 thì ca sẽ ra 500, nên ca kiểm được cái nó nhắm tới (test không rỗng).
public class ListViewUtf8ValidatorPositionTests
{
    private readonly SaveUserListViewCommandValidator _validator = new();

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

    private static JsonElement Parse(byte[] json)
    {
        using var document = JsonDocument.Parse(json);
        return document.RootElement.Clone();
    }

    private FluentValidation.Results.ValidationResult Validate(JsonElement document)
        => _validator.Validate(new SaveUserListViewCommand("core.users", document));

    public static TheoryData<string, byte[]> InvalidAtPosition => new()
    {
        { "in a property name", Bytes("{\"a", (byte)0xFF, "b\":1}") },
        { "in an overlong-NUL property name", Bytes("{\"a", (byte)0xC0, (byte)0x80, "b\":1}") },
        { "in the name of a nested object", Bytes("{\"ok\":{\"x", (byte)0xFF, "\":{}}}") },
        { "in the name of a property inside an array element", Bytes("{\"a\":[{\"k", (byte)0x80, "\":1}]}") },
        { "inside arrays nested seven deep", Bytes("{\"a\":[[[[[[{\"b\":[\"", (byte)0xFF, "\"]}]]]]]]}") },
        { "in the last element of a long array", Bytes("{\"a\":[", string.Join(',', Enumerable.Range(0, 50).Select(i => $"\"v{i}\"")), ",\"z", (byte)0xFF, "\"]}") },
        { "in the first of two sibling properties, valid second", Bytes("{\"a\":\"", (byte)0xFF, "\",\"b\":\"fine\"}") },
        { "in the second of two sibling properties, valid first", Bytes("{\"a\":\"fine\",\"b\":\"", (byte)0xFF, "\"}") },
        { "right after a complete \\u escape", Bytes("{\"a\":\"\\u00e9", (byte)0xFF, "\"}") },
        { "right after a simple escape", Bytes("{\"a\":\"\\n", (byte)0xFF, "\"}") },
        { "right after an escaped backslash", Bytes("{\"a\":\"\\\\", (byte)0xFF, "\"}") },
        { "right after a surrogate pair written as escapes", Bytes("{\"a\":\"\\ud83d\\ude00", (byte)0xFF, "\"}") },
        { "right after a valid 4-byte character", Bytes("{\"a\":\"😀", (byte)0xFF, "\"}") },
        { "as a 3-byte sequence cut after two bytes", Bytes("{\"a\":\"", (byte)0xE2, (byte)0x82, "\"}") },
        { "as a 4-byte sequence cut after three bytes", Bytes("{\"a\":\"", (byte)0xF0, (byte)0x9F, (byte)0x98, "\"}") },
        { "as an overlong 3-byte encoding of '/'", Bytes("{\"a\":\"", (byte)0xE0, (byte)0x80, (byte)0xAF, "\"}") },
        { "as an overlong 4-byte encoding", Bytes("{\"a\":\"", (byte)0xF0, (byte)0x80, (byte)0x80, (byte)0x80, "\"}") },
        { "as 0xF5, a lead byte above the Unicode range", Bytes("{\"a\":\"", (byte)0xF5, (byte)0x80, (byte)0x80, (byte)0x80, "\"}") },
        { "as 0xFE", Bytes("{\"a\":\"", (byte)0xFE, "\"}") },
        { "as the UTF-16 BOM read as UTF-8 (0xFF 0xFE)", Bytes("{\"a\":\"", (byte)0xFF, (byte)0xFE, "\"}") },
    };

    [Theory]
    [MemberData(nameof(InvalidAtPosition))]
    public void InvalidUtf8AtThatPosition_IsRejected_WithAloneFormat_NoParams_AndDoesNotThrow(string where, byte[] json)
    {
        var element = Parse(json);

        var result = Should.NotThrow(() => Validate(element), where);

        var error = result.Errors.ShouldHaveSingleItem(where);
        error.PropertyName.ShouldBe("Document");
        error.ErrorCode.ShouldBe(CommonErrors.Format.Code);
        error.FormattedMessagePlaceholderValues.ShouldNotContainKey("MaxLength");
    }

    // Tiền đề của ca trên: không có rule UTF-8, GetRawText() ở các rule sau sẽ ném chính ở phần tử này.
    [Theory]
    [MemberData(nameof(InvalidAtPosition))]
    public void Premise_GetRawTextOnThatElementThrows_SoWithoutTheRuleTheRequestWouldBeA500(string where, byte[] json)
    {
        var element = Parse(json);

        Should.Throw<InvalidOperationException>(() => element.GetRawText(), where);
        SaveUserListViewCommandValidator.IsValidUtf8(element).ShouldBeFalse(where);
    }

    // Luật "không phải đối tượng" đứng TRƯỚC rule UTF-8 và `.Cascade(Stop)`: chuỗi hay mảng mang byte hỏng ra FORMAT một lần, không ném.
    [Theory]
    [InlineData("a string", new byte[] { 0x22, 0xFF, 0x22 })]
    [InlineData("an array holding a broken string", new byte[] { 0x5B, 0x22, 0xFF, 0x22, 0x5D })]
    [InlineData("an object-looking string", new byte[] { 0x22, 0x7B, 0xFF, 0x7D, 0x22 })]
    public void ANonObjectDocumentWithInvalidBytes_IsRejectedOnceAsFormat_AndDoesNotThrow(string shape, byte[] json)
    {
        var result = Should.NotThrow(() => Validate(Parse(json)), shape);

        var error = result.Errors.ShouldHaveSingleItem(shape);
        error.ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    // Thứ tự rule: byte hỏng thắng MAX_LENGTH. Tài liệu hỏng vừa quá trần độ dài mà ra MAX_LENGTH nghĩa là GetRawText() đã chạy trên
    // byte hỏng (ném). Phải ra đúng MỘT lỗi FORMAT, không messageParams.
    [Fact]
    public void ADocumentThatIsBothOverTheLengthCapAndInvalidUtf8_IsRejectedAsFormat_NotAsMaxLength()
    {
        var element = Parse(Bytes("{\"a\":\"", new string('x', ListViewLimits.MaxDocumentLength + 10), (byte)0xFF, "\"}"));

        var result = Should.NotThrow(() => Validate(element));

        var error = result.Errors.ShouldHaveSingleItem();
        error.ErrorCode.ShouldBe(CommonErrors.Format.Code);
        error.FormattedMessagePlaceholderValues.ShouldNotContainKey("MaxLength");
    }

    // Cùng ý, các rule sau: byte hỏng cạnh chuỗi thoát jsonb không lưu được, cạnh số ngoài miền, cạnh tài liệu quá sâu — vẫn MỘT lỗi FORMAT.
    [Theory]
    [InlineData("a \\u0000 escape", "{\"a\":\"\\u0000\u00ff\"}")]
    [InlineData("a number out of range", "{\"n\":1e999999,\"a\":\"\u00ff\"}")]
    [InlineData("a lone surrogate escape", "{\"a\":\"\\ud800\u00ff\"}")]
    public void InvalidUtf8NextToAnotherViolation_IsStillASingleFormatError(string other, string template)
    {
        // `\u00ff` trong mẫu là ký tự ÿ — thay bằng byte 0xFF thô sau khi mã hoá để dựng byte hỏng thật.
        var encoded = Encoding.UTF8.GetBytes(template);
        var index = encoded.AsSpan().IndexOf(new byte[] { 0xC3, 0xBF });
        index.ShouldBeGreaterThan(0, "chống test rỗng: mẫu phải chứa ký tự cần thay");
        byte[] json = [.. encoded[..index], 0xFF, .. encoded[(index + 2)..]];

        var result = Should.NotThrow(() => Validate(Parse(json)), other);

        result.Errors.ShouldHaveSingleItem(other).ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    [Fact]
    public void ADocumentOneLevelOverTheDepthCap_WithInvalidUtf8AtTheBottom_IsRejectedAsASingleFormatError()
    {
        var element = Parse(Bytes("{\"a\":", new string('[', 16), "\"", (byte)0xFF, "\"", new string(']', 16), "}"));

        var result = Should.NotThrow(() => Validate(element));

        result.Errors.ShouldHaveSingleItem().ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    // Điểm mã hợp lệ nhưng hiếm — Utf8.IsValid phải nhận hết, cả ở tên thuộc tính lẫn giá trị.
    [Theory]
    [InlineData("U+0080, the first 2-byte code point", new byte[] { 0xC2, 0x80 })]
    [InlineData("U+07FF, the last 2-byte code point", new byte[] { 0xDF, 0xBF })]
    [InlineData("U+0800, the first 3-byte code point", new byte[] { 0xE0, 0xA0, 0x80 })]
    [InlineData("U+D7FF, just below the surrogates", new byte[] { 0xED, 0x9F, 0xBF })]
    [InlineData("U+E000, just above the surrogates", new byte[] { 0xEE, 0x80, 0x80 })]
    [InlineData("U+FEFF, the byte order mark inside a string", new byte[] { 0xEF, 0xBB, 0xBF })]
    [InlineData("U+FFFD, the replacement character itself", new byte[] { 0xEF, 0xBF, 0xBD })]
    [InlineData("U+FFFE, a noncharacter", new byte[] { 0xEF, 0xBF, 0xBE })]
    [InlineData("U+FFFF, a noncharacter", new byte[] { 0xEF, 0xBF, 0xBF })]
    [InlineData("U+10000, the first 4-byte code point", new byte[] { 0xF0, 0x90, 0x80, 0x80 })]
    [InlineData("U+10FFFF, the highest code point", new byte[] { 0xF4, 0x8F, 0xBF, 0xBF })]
    public void ValidButUnusualCodePoint_InANameAndAValue_IsAccepted(string codePoint, byte[] encoded)
    {
        var element = Parse(Bytes("{\"", encoded, "\":\"", encoded, "\"}"));

        SaveUserListViewCommandValidator.IsValidUtf8(element).ShouldBeTrue(codePoint);
        Validate(element).IsValid.ShouldBeTrue(codePoint);
    }

    // `document` bằng đúng trần độ dài bằng ký tự 3 byte, kèm một byte hỏng ở cuối: hỏng thì FORMAT, không MAX_LENGTH, không ném.
    [Fact]
    public void ADocumentOfExactlyTheLengthCapInThreeByteCharacters_IsAccepted_AndTheSameWithABrokenLastByteIsFormat()
    {
        var filler = new string('ế', ListViewLimits.MaxDocumentLength - 8);

        Validate(Parse(Bytes("{\"a\":\"", filler, "\"}"))).IsValid.ShouldBeTrue();

        var broken = Parse(Bytes("{\"a\":\"", filler, (byte)0xE1, (byte)0xBA, "\"}"));
        Should.NotThrow(() => Validate(broken)).Errors.ShouldHaveSingleItem().ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }
}
