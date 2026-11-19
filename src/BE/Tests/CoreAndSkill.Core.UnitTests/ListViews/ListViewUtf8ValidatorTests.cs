using System.Text;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.ListViews;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.ListViews;

// `document` mang byte không phải UTF-8 hợp lệ — docs/contracts/list-views.md §2, mục *Lỗi*: bộ đọc thân request vẫn bind được một
// JsonElement Object, nhưng GetRawText() ném InvalidOperationException ⇒ 500. Rule UTF-8 đứng ngay sau rule "là đối tượng" và trước mọi
// GetRawText(); sai ⇒ FORMAT, không messageParams. Ca qua HTTP: IntegrationTests/ListViews/ListViewsEndpointTests.cs.
public class ListViewUtf8ValidatorTests
{
    private readonly SaveUserListViewCommandValidator _validator = new();

    // Văn bản JSON đúng cú pháp, chuỗi giá trị mang `payload` — dựng bằng byte, không qua string để byte hỏng không bị thay bằng U+FFFD.
    private static JsonElement Parse(params byte[] payload)
    {
        byte[] bytes = [.. "{\"a\":\""u8.ToArray(), .. payload, .. "\"}"u8.ToArray()];
        using var document = JsonDocument.Parse(bytes);
        return document.RootElement.Clone();
    }

    private FluentValidation.Results.ValidationResult Validate(JsonElement document)
        => _validator.Validate(new SaveUserListViewCommand("core.users", document));

    public static TheoryData<byte[]> InvalidPayloads => new()
    {
        new byte[] { 0xFF },                      // byte không bao giờ xuất hiện trong UTF-8
        new byte[] { 0xC0, 0x80 },                // NUL viết dài (overlong)
        new byte[] { 0xC3 },                      // byte dẫn đầu cụt, rồi tới dấu nháy đóng
        new byte[] { 0xED, 0xA0, 0x80 },          // surrogate mã hoá thẳng vào UTF-8
        new byte[] { 0xF4, 0x90, 0x80, 0x80 },    // quá U+10FFFF
        new byte[] { (byte)'x', 0x80, (byte)'y' },// byte tiếp nối đứng một mình
    };

    [Theory]
    [MemberData(nameof(InvalidPayloads))]
    public void ABytePayloadThatIsNotValidUtf8_IsRejected_WithFormat_AndNoParams_AndDoesNotThrow(byte[] payload)
    {
        var result = Should.NotThrow(() => Validate(Parse(payload)));

        result.IsValid.ShouldBeFalse();
        var error = result.Errors.ShouldHaveSingleItem();
        error.PropertyName.ShouldBe("Document");
        error.ErrorCode.ShouldBe(CommonErrors.Format.Code);
        error.FormattedMessagePlaceholderValues.ShouldNotContainKey("MaxLength");
    }

    [Theory]
    [InlineData("héllo")]
    [InlineData("tiếng Việt")]
    [InlineData("日本語")]
    [InlineData("😀")]
    public void ValidMultiByteUtf8_IsAccepted(string value)
        => Validate(Parse(Encoding.UTF8.GetBytes(value))).IsValid.ShouldBeTrue();

    [Fact]
    public void IsValidUtf8_TellsTheTwoCases()
    {
        SaveUserListViewCommandValidator.IsValidUtf8(Parse((byte)'x')).ShouldBeTrue();
        SaveUserListViewCommandValidator.IsValidUtf8(Parse(0xFF)).ShouldBeFalse();
    }
}
