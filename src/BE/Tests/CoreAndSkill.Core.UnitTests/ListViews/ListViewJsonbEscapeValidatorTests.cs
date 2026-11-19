using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.ListViews;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.ListViews;

// Lượt L3 pha 5. jsonb của PostgreSQL từ chối NUL và surrogate lẻ dù văn bản JSON hợp lệ; validator chặn chúng ở FORMAT để người gọi
// nhận 400 thay vì 500 ở INSERT. Ca thật trên PostgreSQL (khẳng định jsonb đúng là từ chối, và request không ra 500):
// IntegrationTests/ListViews/ListViewsEndpointDatabaseTests.cs.
//
// Chuỗi thoát dựng bằng Esc(...) thay vì gõ thẳng: để tệp nguồn mang ĐÚNG sáu ký tự gạch chéo ngược + u + bốn chữ số hex, không phụ
// thuộc công cụ soạn có tự giải mã chúng thành ký tự thật hay không.
public class ListViewJsonbEscapeValidatorTests
{
    private readonly SaveUserListViewCommandValidator _validator = new();

    // Sáu ký tự: gạch chéo ngược, `u`, bốn chữ số hex — văn bản JSON của một chuỗi thoát Unicode.
    private static string Esc(string hex4) => "\\" + "u" + hex4;

    private static string Doc(string stringValue) => "{\"a\":\"" + stringValue + "\"}";

    private static JsonElement Parse(string json)
    {
        using var document = JsonDocument.Parse(json);
        return document.RootElement.Clone();
    }

    private bool IsValid(string json) => _validator.Validate(new SaveUserListViewCommand("core.users", Parse(json))).IsValid;

    public static TheoryData<string> Rejected => new()
    {
        Doc("x" + Esc("0000") + "y"),                          // NUL trong giá trị
        "{\"a" + Esc("0000") + "\":1}",                        // NUL trong tên thuộc tính
        "{\"a\":[\"ok\",{\"b\":\"" + Esc("0000") + "\"}]}",    // lồng sâu
        Doc("\\\\" + Esc("0000")),                             // gạch chéo ngược thật, rồi MỘT NUL thật
        Doc(Esc("d800")),                                      // surrogate cao đứng một mình
        Doc(Esc("d800") + "x"),                                // surrogate cao không kèm surrogate thấp
        Doc(Esc("dc00")),                                      // surrogate thấp đứng một mình
        Doc(Esc("d800") + Esc("d800")),                        // hai surrogate cao liền
        Doc(Esc("d83d") + Esc("0041")),                        // surrogate cao rồi ký tự thường
        Doc(Esc("D800")),                                      // chữ hoa
    };

    [Theory]
    [MemberData(nameof(Rejected))]
    public void AnEscapeThatJsonbCannotStore_IsRejected_WithFormat(string json)
    {
        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse(json)));

        result.IsValid.ShouldBeFalse();
        result.Errors.ShouldHaveSingleItem().PropertyName.ShouldBe("Document");
        result.Errors[0].ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    public static TheoryData<string> Accepted => new()
    {
        Doc("\\\\" + "u0000"),                                // gạch chéo ngược thật + chữ "u0000": văn bản thường, jsonb nhận
        Doc("\\\\\\\\" + "u0000"),                             // hai gạch chéo ngược thật + "u0000"
        Doc(Esc("0001") + Esc("001f") + Esc("00e9") + Esc("1ebf")), // ký tự điều khiển khác NUL và ký tự thường
        Doc(Esc("d83d") + Esc("de00")),                        // cặp surrogate hợp lệ
        Doc(Esc("D83D") + Esc("DE00")),                        // chữ hoa
        Doc("\\\"\\n\\t\\/"),                                  // các chuỗi thoát một ký tự
        "{\"views\":[],\"defaultId\":null}",
    };

    [Theory]
    [MemberData(nameof(Accepted))]
    public void AnEscapeThatJsonbCanStore_IsAccepted(string json)
        => IsValid(json).ShouldBeTrue();

    // Mã FORMAT chỉ gắn khi các phép trước đã qua: tài liệu không phải đối tượng báo FORMAT một lần, không hai.
    [Fact]
    public void ANonObjectDocument_ReportsFormatOnce_NotAlsoForTheEscapeRule()
    {
        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse("[\"" + Esc("0000") + "\"]")));

        result.Errors.ShouldHaveSingleItem().ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }
}
