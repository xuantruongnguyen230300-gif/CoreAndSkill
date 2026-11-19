using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.ListViews;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.ListViews;

// Miền của số trong `document` — docs/contracts/list-views.md §2, đoạn *Số trong `document`*: văn bản số tối đa 32 ký tự, trị tuyệt đối
// phần mũ tối đa 324, số 0 đầu phần mũ không tính, phép so không tràn kiểu, mọi độ sâu. Ca qua HTTP: IntegrationTests/ListViews/
// ListViewsEndpointTests.cs; ca trên PostgreSQL thật: ListViewsEndpointDatabaseTests.cs.
public class ListViewNumberValidatorTests
{
    private readonly SaveUserListViewCommandValidator _validator = new();

    private static JsonElement Parse(string json)
    {
        using var document = JsonDocument.Parse(json);
        return document.RootElement.Clone();
    }

    private static string Doc(string number) => "{\"a\":" + number + "}";

    private bool IsValid(string json) => _validator.Validate(new SaveUserListViewCommand("core.users", Parse(json))).IsValid;

    public static TheoryData<string> Accepted => new()
    {
        "1e324", "-1E-324", "1e+0324", "1E-0000324", "1e0", "1e-0",
        "5e-324", "-1.7976931348623157e+308", "-0.0000012345678901234567",
        "0.123456789012345678901234567890",                    // 32 ký tự
        "1e000000000000000000000000000324",                    // 32 ký tự, mũ 324 sau số 0 đầu
        "0", "-0", "123456789012345678901234567890e0",
    };

    [Theory]
    [MemberData(nameof(Accepted))]
    public void ANumberInTheRange_IsAccepted(string number)
        => IsValid(Doc(number)).ShouldBeTrue();

    public static TheoryData<string> Rejected => new()
    {
        "1e325", "-1e-325", "1E+325", "1e1000", "1e-1000",
        "0.1234567890123456789012345678901",                   // 33 ký tự
        "1e000000000000000000000000000325",                    // 32 ký tự, mũ 325
        "1e999999999999999999999999999999",                    // mũ 30 chữ số — không được tràn long
        "1e-999999999999999999999999999999",
        "1e-99999",                                            // qua double đọc ra 0
        "1e999999",
    };

    [Theory]
    [MemberData(nameof(Rejected))]
    public void ANumberOutOfTheRange_IsRejected_WithFormat_AndNoParams(string number)
    {
        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse(Doc(number))));

        result.IsValid.ShouldBeFalse();
        var error = result.Errors.ShouldHaveSingleItem();
        error.PropertyName.ShouldBe("Document");
        error.ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    [Theory]
    [InlineData("{\"a\":[1,{\"b\":1e999999}]}")]
    [InlineData("{\"1e325\":1,\"a\":{\"b\":[[[[[[[[2e325]]]]]]]]}}")]
    [InlineData("[1e325]")]                                    // không phải đối tượng: vẫn một lỗi FORMAT, không hai
    public void ANumberDeepInside_IsFound_AndReportsFormatOnce(string json)
    {
        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse(json)));

        result.Errors.ShouldHaveSingleItem().ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    // Chữ trông như số nhưng nằm trong chuỗi hay tên thuộc tính thì không phải số.
    [Theory]
    [InlineData("{\"a\":\"1e999999\"}")]
    [InlineData("{\"1e999999\":true,\"b\":null}")]
    [InlineData("{\"a\":\"x\",\"views\":[],\"defaultId\":null}")]
    public void TextThatLooksLikeANumber_ButIsNotOne_IsAccepted(string json)
        => IsValid(json).ShouldBeTrue();
}
