using System.Text;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.ListViews;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.ListViews;

// Ca biên của miền số trong `document` mà ListViewNumberValidatorTests chưa ghim — docs/contracts/list-views.md §2, đoạn *Số trong
// `document`*: biên 32 ký tự tính cả dấu `-`, mũ ba chữ số quanh 324, mũ 0 mọi dạng, mantissa 0 vẫn bị luật mũ chi phối, chữ trông như
// số nằm sau chuỗi thoát, và tài liệu lồng sâu hơn 64 tầng (độ sâu mặc định của JsonDocument/Utf8JsonReader) tới gần trần 65.536 ký tự — nay bị trần độ sâu 16 từ chối
// bằng FORMAT, nhưng bộ đọc số vẫn không được ném. Ca ghim riêng trần độ sâu: ListViewDepthValidatorTests.
//
// JSON có phần mũ rỗng (`1e`, `1E+`) không có ca ở đây: JsonElement không dựng được từ văn bản đó, nên validator không bao giờ nhìn thấy
// nó; ca đó ở ListViewsEndpointTests (qua HTTP, nơi bộ đọc thân từ chối).
public class ListViewNumberEdgeCaseValidatorTests
{
    private readonly SaveUserListViewCommandValidator _validator = new();

    private static JsonElement Parse(string json, int maxDepth = 64)
    {
        using var document = JsonDocument.Parse(json, new JsonDocumentOptions { MaxDepth = maxDepth });
        return document.RootElement.Clone();
    }

    private static string Doc(string number) => "{\"a\":" + number + "}";

    private static string Checked(string number, int length)
    {
        number.Length.ShouldBe(length, "chống ca đúng trần sai trần");
        return number;
    }

    private static string Zeros(int count) => new('0', count);

    private static string Nines(int count) => new('9', count);

    private bool IsValid(string json, int maxDepth = 64)
        => _validator.Validate(new SaveUserListViewCommand("core.users", Parse(json, maxDepth))).IsValid;

    // ---- Biên 32 ký tự, mũ -----------------------------------------------------------------------

    public static TheoryData<string> Accepted => new()
    {
        Checked("-" + Nines(31), 32),                           // dấu `-` tính vào 32 ký tự
        Checked(Nines(32), 32),                                 // số nguyên 32 chữ số
        Checked("0." + Zeros(30), 32),                          // `0.000…` dài đúng trần
        Checked("-0." + Zeros(29), 32),
        Checked("1e" + Zeros(30), 32),                          // mũ toàn số 0 sau khi bỏ số 0 đầu là rỗng — mũ 0
        Checked("1e+" + Zeros(29), 32),
        Checked("1e-" + Zeros(29), 32),
        Checked("0e" + Zeros(30), 32),
        "0e0", "-0e0", "0E+0", "0e-0", "-0", "-0.0", "0.0e0",
        "1e+324", "1e-324", "1e0324", "1e+0324", "1e-0324", "-1.5E-0324", "1E+00324",
        "0e324", "-0e-324",                                     // mantissa 0 mà mũ đúng trần
        "1e1", "1e99", "1e100", "1e323", "9.9e-323",
    };

    [Theory]
    [MemberData(nameof(Accepted))]
    public void ANumberAtTheEdgeOfTheRange_IsAccepted(string number)
        => IsValid(Doc(number)).ShouldBeTrue();

    public static TheoryData<string> Rejected => new()
    {
        Checked("-" + Nines(32), 33),                           // 33 ký tự vì dấu `-`
        Checked(Nines(33), 33),
        Checked("0." + Zeros(31), 33),
        Checked("1e" + Zeros(31), 33),                          // mũ 0 nhưng văn bản quá trần: luật 1 độc lập với luật 2
        "1e+325", "-1e+325", "1e-0325", "1e00325", "1E-00325", "1e+0000325",
        "1e999", "1e0999", "1e-999", "1e1000", "1e-1000", "1e9999",
        "0e325", "-0e-325", "0e999999",                         // mantissa 0 không miễn luật mũ (luật 2 viết cho phần mũ, không cho trị)
        "0.0e325",
        Checked("1e" + Zeros(27) + "325", 32),                  // mũ 325 sau 27 số 0 đầu
        Checked("1e-" + Zeros(26) + "325", 32),
        Checked("1e+" + Zeros(26) + "999", 32),
    };

    [Theory]
    [MemberData(nameof(Rejected))]
    public void ANumberJustOutsideTheRange_IsRejected_WithFormatOnce(string number)
    {
        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse(Doc(number))));

        var error = result.Errors.ShouldHaveSingleItem();
        error.PropertyName.ShouldBe("Document");
        error.ErrorCode.ShouldBe(CommonErrors.Format.Code);
        error.FormattedMessagePlaceholderValues.ShouldNotContainKey("MaxLength", "số ngoài miền không mang messageParams của MAX_LENGTH");
    }

    // Số ngoài miền là một trong nhiều số: một số xấu là cả lần ghi bị từ chối, bất kể số tốt đứng trước hay sau.
    [Theory]
    [InlineData("{\"a\":1,\"b\":2,\"c\":1e325}")]
    [InlineData("{\"a\":1e325,\"b\":1,\"c\":2}")]
    [InlineData("{\"a\":[1,2,3,[4,5,[6e-325]]]}")]
    [InlineData("{\"a\":[1e1,1e2,1e3,1e4,1e5,1e6,1e325]}")]
    [InlineData("{\"a\":{\"b\":{\"c\":{\"d\":-0.1234567890123456789012345678901}}}}")]   // 33 ký tự ở tầng 4
    public void OneBadNumberAmongGoodOnes_RejectsTheWholeDocument(string json)
        => IsValid(json).ShouldBeFalse();

    // ---- Chữ trông như số nhưng không phải token số ------------------------------------------------

    public static TheoryData<string> NotNumbers => new()
    {
        "{\"a\":\"\\\"1e999999\\\"\"}",                         // chuỗi mà nội dung có dấu nháy thoát bao quanh một "số"
        "{\"a\\\"1e999999\":1}",                                // tên thuộc tính mang dấu nháy thoát rồi "số"
        "{\"a\":\"x\\\\\",\"b\":1}",                            // chuỗi kết thúc bằng gạch chéo ngược thoát; số 1 sau nó là số thường
        "{\"a\":[\"1e999999\",\"-1e-999999\",\"0.12345678901234567890123456789012345\"]}",
        "{\"1e325\":{\"2e999\":\"3e999\"},\"x\":[\"4e999\"]}",
        "{\"e\":1,\"E\":2,\"e5\":3,\"E+5\":4}",                  // chữ e hoa/thường trong tên thuộc tính
        "{\"a\":true,\"b\":false,\"c\":null,\"d\":\"\",\"e\":[],\"f\":{}}",
        "{\"a\":\"\\u0031e999999\"}",                           // `1e999999` viết bằng chuỗi thoát Unicode, vẫn là chuỗi
        "{\"digits\":\"" + "1234567890123456789012345678901234567890" + "\"}",
    };

    [Theory]
    [MemberData(nameof(NotNumbers))]
    public void TextThatIsInsideAStringOrAName_IsNeverCheckedAsANumber(string json)
        => IsValid(json).ShouldBeTrue();

    // Ngược lại: số thật đứng ngay sau chuỗi mà chuỗi có `\\` hay `\"` ở cuối vẫn bị kiểm.
    [Theory]
    [InlineData("{\"a\":\"x\\\\\",\"b\":1e325}")]
    [InlineData("{\"a\\\"\":1e325}")]
    [InlineData("{\"a\":\"\\\"\",\"b\":[1e325]}")]
    public void ARealNumberRightAfterAStringWithEscapes_IsStillChecked(string json)
        => IsValid(json).ShouldBeFalse();

    // ---- Độ sâu ---------------------------------------------------------------------------------------

    // `{"a":` + N × '[' + số + N × ']' + `}` — độ sâu N + 1. Trần độ sâu của `document` là 16 (card §2, đoạn *Độ sâu của `document`*), nên
    // phép đọc số phải đúng ở độ sâu 16 và — quan trọng hơn với bộ đọc — không được ném khi tài liệu sâu hơn hẳn 64 tầng mặc định của
    // Utf8JsonReader: tài liệu mà bộ đọc thân request đã nhận thì validator phải trả lỗi FORMAT chứ không ném.
    private static string Nested(int levels, string number)
        => "{\"a\":" + new string('[', levels) + number + new string(']', levels) + "}";

    // Độ sâu 16 = N 15: ở trần, số tốt được nhận.
    [Fact]
    public void ADocumentAtTheDepthCap_WithAGoodNumber_IsAccepted()
        => IsValid(Nested(ListViewLimits.MaxDocumentDepth - 1, "1e324")).ShouldBeTrue();

    // Ở trần, số xấu ở đáy vẫn bị bắt: luật số không bị luật độ sâu che.
    [Fact]
    public void ADocumentAtTheDepthCap_WithABadNumberAtTheBottom_IsRejected_WithFormatOnce()
    {
        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse(Nested(ListViewLimits.MaxDocumentDepth - 1, "1e325"))));

        result.Errors.ShouldHaveSingleItem().ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    // Sâu hơn trần — kể cả sâu hơn độ sâu 64 mặc định của bộ đọc, nơi Utf8JsonReader mặc định ném: bị từ chối bằng FORMAT, không ném.
    // (Trước khi có trần độ sâu, các ca này khẳng định "nhận"; hợp đồng mới đổi chiều có chủ đích.)
    [Theory]
    [InlineData(16)]                                            // độ sâu 17 — trần cộng một
    [InlineData(63)]                                            // sát độ sâu 64 mặc định của bộ đọc
    [InlineData(64)]
    [InlineData(65)]                                            // vượt mặc định: Utf8JsonReader mặc định ném, validator không được ném
    [InlineData(1_000)]
    public void ADocumentDeeperThanTheDepthCap_WithAGoodNumber_IsRejected_WithFormat_NotAnException(int levels)
    {
        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse(Nested(levels, "1e324"), levels + 2)));

        var error = result.Errors.ShouldHaveSingleItem();
        error.PropertyName.ShouldBe("Document");
        error.ErrorCode.ShouldBe(CommonErrors.Format.Code);
        error.FormattedMessagePlaceholderValues.ShouldNotContainKey("MaxLength", "độ sâu quá trần không mang messageParams");
    }

    [Theory]
    [InlineData(64)]
    [InlineData(65)]
    [InlineData(1_000)]
    public void ADocumentDeeperThanTheDefaultReaderDepth_WithABadNumberAtTheBottom_IsRejected_WithFormat_NotAnException(int levels)
    {
        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse(Nested(levels, "1e325"), levels + 2)));

        result.Errors.ShouldHaveSingleItem().ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    // Tài liệu dài đúng 65.536 ký tự (trần còn nhận) và lồng sâu nhất có thể: 2N + 8 = 65.536 với N = 32.764 tầng mảng. Độ sâu 32.765 —
    // quá trần 16 — nên bị từ chối bằng FORMAT; điều ghim là bộ đo độ sâu đi hết tài liệu dài tối đa mà không ném, không tràn ngăn xếp.
    [Fact]
    public void ADocumentOfExactlyTheLengthCap_NestedAsDeepAsTheCapAllows_WithAGoodNumber_IsRejected_WithFormat_NotAnException()
    {
        var json = Nested(32_764, "10");
        json.Length.ShouldBe(ListViewLimits.MaxDocumentLength, "chống ca đúng trần sai trần");

        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse(json, 40_000)));

        result.Errors.ShouldHaveSingleItem().ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    [Fact]
    public void ADocumentOfExactlyTheLengthCap_NestedAsDeepAsTheCapAllows_WithABadNumberAtTheBottom_IsRejected_NotAnException()
    {
        var json = Nested(32_762, "1e9999");   // 5 + 32.762 + 6 + 32.762 + 1
        json.Length.ShouldBe(ListViewLimits.MaxDocumentLength, "chống ca đúng trần sai trần");

        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse(json, 40_000)));

        result.Errors.ShouldHaveSingleItem().ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    // Một ký tự quá trần: chỉ MAX_LENGTH, kèm MaxLength — phép đo độ dài chạy trước và cascade dừng nên số xấu ở đáy không thêm lỗi thứ hai.
    [Fact]
    public void ADeepDocumentOneCharacterOverTheLengthCap_WithABadNumber_ReportsMaxLengthOnly()
    {
        var json = "{\"a\":" + new string('[', 32_763) + "1e9999" + new string(']', 32_763) + "}";
        json.Length.ShouldBe(ListViewLimits.MaxDocumentLength + 2, "chống ca sai trần");

        var result = _validator.Validate(new SaveUserListViewCommand("core.users", Parse(json, 40_000)));

        var error = result.Errors.ShouldHaveSingleItem();
        error.ErrorCode.ShouldBe(CommonErrors.MaxLength.Code);
        error.FormattedMessagePlaceholderValues["MaxLength"].ShouldBe(ListViewLimits.MaxDocumentLength);
    }

    // Số có dấu tiếng Việt, ký tự 3 byte UTF-8 ngay trước/sau số không làm lệch vị trí đọc — bộ đọc đọc byte, độ dài đo bằng ký tự.
    [Theory]
    [InlineData("{\"tên\":\"ế\",\"a\":1e324,\"b\":\"ếế\"}", true)]
    [InlineData("{\"tên\":\"ế\",\"a\":1e325,\"b\":\"ếế\"}", false)]
    [InlineData("{\"ế\":[\"ế\",1e-325]}", false)]
    public void MultiByteTextAroundANumber_DoesNotShiftTheCheck(string json, bool accepted)
        => IsValid(json).ShouldBe(accepted);

    // Khoảng trắng và xuống dòng giữa các token không thay đổi văn bản của số.
    [Fact]
    public void WhitespaceAroundANumber_IsNotCountedInItsLength()
    {
        var json = "{ \"a\" :\r\n\t   " + Checked(Nines(32), 32) + "   \r\n , \"b\" : [ 1e324 ]\n}";

        IsValid(json).ShouldBeTrue();
    }

    // Mã hoá: GetBytes(UTF-8) cho cặp thay thế (😀) — số liền sau vẫn được đọc.
    [Fact]
    public void ASurrogatePairBeforeANumber_DoesNotHideTheNumber()
        => IsValid(Encoding.UTF8.GetString(Encoding.UTF8.GetBytes("{\"😀\":\"😀\",\"a\":1e325}"))).ShouldBeFalse();
}
