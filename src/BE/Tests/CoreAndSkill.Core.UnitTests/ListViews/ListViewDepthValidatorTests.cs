using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.ListViews;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.ListViews;

// Độ sâu của `document` — docs/contracts/list-views.md §2, đoạn *Độ sâu của `document`*: số đối tượng và mảng lồng nhau trên nhánh sâu
// nhất, tính cả chính `document`; chuỗi, số, true, false, null không tính; tối đa 16 (ListViewLimits.MaxDocumentDepth). Quá trần ⇒ FORMAT,
// không messageParams. Ca qua HTTP: IntegrationTests/ListViews/ListViewsEndpointTests.cs; ca trên PostgreSQL thật:
// ListViewsEndpointDatabaseTests.cs.
public class ListViewDepthValidatorTests
{
    private readonly SaveUserListViewCommandValidator _validator = new();

    private static JsonElement Parse(string json)
    {
        using var document = JsonDocument.Parse(json, new JsonDocumentOptions { MaxDepth = 256 });
        return document.RootElement.Clone();
    }

    // Độ sâu `levels` kiểu mảng: `{"a":` + (levels − 1) × '[' + 1 + (levels − 1) × ']' + `}`.
    private static string ArrayShaped(int levels)
        => "{\"a\":" + new string('[', levels - 1) + "1" + new string(']', levels - 1) + "}";

    // Độ sâu `levels` kiểu đối tượng: levels × `{"k":` + 1 + levels × '}'.
    private static string ObjectShaped(int levels)
        => string.Concat(Enumerable.Repeat("{\"k\":", levels)) + "1" + new string('}', levels);

    private bool IsValid(string json) => _validator.Validate(new SaveUserListViewCommand("core.users", Parse(json))).IsValid;

    // ---- Hàm đếm --------------------------------------------------------------------------------------

    [Theory]
    [InlineData("{}", 1)]
    [InlineData("[]", 1)]
    [InlineData("{\"a\":1,\"b\":\"x\",\"c\":true,\"d\":false,\"e\":null}", 1)]       // chuỗi, số, true, false, null không tính
    [InlineData("{\"a\":[1,{\"b\":\"x\"}]}", 3)]                                     // ví dụ ở card
    [InlineData("{\"a\":[]}", 2)]
    [InlineData("{\"a\":{}}", 2)]
    [InlineData("{\"a\":[[[]]]}", 4)]
    [InlineData("{\"a\":{\"b\":[{\"c\":[1]}]}}", 5)]                                  // đối tượng và mảng xen kẽ
    [InlineData("[[{\"a\":[{}]}]]", 5)]
    public void MeasureDepth_CountsObjectsAndArraysOnTheDeepestBranch(string json, int expected)
        => SaveUserListViewCommandValidator.MeasureDepth(json).ShouldBe(expected);

    // Nhánh sâu nhất không phải nhánh đầu: bộ đếm phải giữ max chứ không lấy độ sâu ở token cuối hay nhánh đầu tiên.
    [Theory]
    [InlineData("{\"a\":1,\"b\":{\"c\":{\"d\":{}}}}", 4)]                              // nhánh sâu nhất là khoá cuối
    [InlineData("{\"a\":{\"b\":{\"c\":{}}},\"d\":1}", 4)]                              // nhánh sâu nhất là khoá đầu, đuôi nông
    [InlineData("{\"a\":[[[[]]]],\"b\":[[]],\"c\":{}}", 5)]                            // sâu ở nhánh đầu, hai nhánh sau nông hơn
    [InlineData("{\"a\":{},\"b\":[[[[[]]]]],\"c\":[[]]}", 6)]                          // sâu ở nhánh giữa
    [InlineData("{\"a\":[{\"x\":[1]},{\"y\":{\"z\":[{}]}}]}", 6)]                      // hai phần tử mảng, phần tử sau sâu hơn
    public void MeasureDepth_KeepsTheMaximum_NotTheDepthOfTheFirstOrLastBranch(string json, int expected)
        => SaveUserListViewCommandValidator.MeasureDepth(json).ShouldBe(expected);

    // Dấu ngoặc nằm trong chuỗi hay tên thuộc tính không phải token cấu trúc.
    [Theory]
    [InlineData("{\"a\":\"[[[[[[[[[[[[[[[[[[[[\"}", 1)]
    [InlineData("{\"{{{{{{{{{{{{{{{{{{{{\":1}", 1)]
    [InlineData("{\"a\":\"\\\"[[[[[[[[[[[[[[[[[[[[[\\\\\",\"b\":[1]}", 2)]               // chuỗi có \" và \\ thoát, rồi một mảng thật
    public void MeasureDepth_IgnoresBracketsInsideStringsAndNames(string json, int expected)
        => SaveUserListViewCommandValidator.MeasureDepth(json).ShouldBe(expected);

    [Theory]
    [InlineData(1)]
    [InlineData(15)]
    [InlineData(16)]
    [InlineData(17)]
    [InlineData(100)]
    public void MeasureDepth_OfTheTwoShapes_IsTheNumberOfLevels(int levels)
    {
        SaveUserListViewCommandValidator.MeasureDepth(ArrayShaped(levels)).ShouldBe(levels);
        SaveUserListViewCommandValidator.MeasureDepth(ObjectShaped(levels)).ShouldBe(levels);
    }

    // Tài liệu dài tối đa và sâu tối đa (2N + 8 = 65.536, N = 32.764): bộ đếm lặp, không ném, không tràn ngăn xếp.
    [Fact]
    public void MeasureDepth_OfTheDeepestDocumentTheLengthCapAllows_DoesNotThrow()
    {
        var json = "{\"a\":" + new string('[', 32_764) + "10" + new string(']', 32_764) + "}";
        json.Length.ShouldBe(ListViewLimits.MaxDocumentLength, "chống ca đúng trần sai trần");

        SaveUserListViewCommandValidator.MeasureDepth(json).ShouldBe(32_765);
    }

    // ---- Biên 16 / 17 qua validator -------------------------------------------------------------------

    [Fact]
    public void TheCap_IsSixteen()
        => ListViewLimits.MaxDocumentDepth.ShouldBe(16);

    [Theory]
    [InlineData("arrays")]
    [InlineData("objects")]
    public void ADocumentAtTheDepthCap_IsAccepted(string shape)
        => IsValid(shape == "arrays" ? ArrayShaped(16) : ObjectShaped(16)).ShouldBeTrue();

    [Theory]
    [InlineData("arrays")]
    [InlineData("objects")]
    public void ADocumentOneLevelOverTheDepthCap_IsRejected_WithFormat_AndNoParams(string shape)
    {
        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse(shape == "arrays" ? ArrayShaped(17) : ObjectShaped(17))));

        var error = result.Errors.ShouldHaveSingleItem();
        error.PropertyName.ShouldBe("Document");
        error.ErrorCode.ShouldBe(CommonErrors.Format.Code);
        error.FormattedMessagePlaceholderValues.ShouldNotContainKey("MaxLength");
    }

    // Hai dòng của bảng ví dụ ở card.
    [Theory]
    [InlineData("{\"a\":[[[[[[[[[[[[[[[1]]]]]]]]]]]]]]]}", true)]                      // 15 dấu `[` — độ sâu 16
    [InlineData("{\"a\":[[[[[[[[[[[[[[[[1]]]]]]]]]]]]]]]]}", false)]                   // 16 dấu `[` — độ sâu 17
    public void TheCardExamplesAtTheCap_AreAcceptedAndRejectedAsDocumented(string json, bool accepted)
        => IsValid(json).ShouldBe(accepted);

    // Nhánh sâu nhất không phải nhánh đầu: quá trần ở nhánh sau thì cả tài liệu bị từ chối; nhánh nông đứng trước không che.
    [Fact]
    public void ADeepBranchAfterAShallowOne_RejectsTheWholeDocument()
    {
        // Bọc trong `last` ⇒ cộng một tầng: ArrayShaped(16) thành 17, ArrayShaped(15) thành 16.
        IsValid("{\"first\":1,\"second\":{\"x\":[]},\"last\":" + ArrayShaped(16) + "}").ShouldBeFalse();
        IsValid("{\"first\":1,\"second\":{\"x\":[]},\"last\":" + ArrayShaped(15) + "}").ShouldBeTrue();
    }

    // Độ sâu quá trần và số xấu cùng lúc: vẫn đúng MỘT lỗi FORMAT — cascade dừng ở luật đầu tiên thất bại.
    [Fact]
    public void ADocumentTooDeepAndWithABadNumber_ReportsFormatOnce()
    {
        var json = "{\"a\":" + new string('[', 20) + "1e999999" + new string(']', 20) + "}";

        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse(json)));

        result.Errors.ShouldHaveSingleItem().ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    // Không phải đối tượng ở gốc: một lỗi FORMAT, luật độ sâu không chạy thêm.
    [Fact]
    public void ARootThatIsNotAnObject_ButTooDeep_ReportsFormatOnce()
    {
        var json = new string('[', 20) + new string(']', 20);

        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse(json)));

        result.Errors.ShouldHaveSingleItem().ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }
}
