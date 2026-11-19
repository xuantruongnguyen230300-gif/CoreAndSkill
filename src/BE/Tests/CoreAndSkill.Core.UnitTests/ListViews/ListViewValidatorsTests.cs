using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.ListViews;
using FluentValidation.Results;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.ListViews;

// docs/contracts/list-views.md §1 (listKey), §2 (document): khuôn khoá, trần độ dài khoá và tài liệu — đúng giá trị biên.
public class ListViewValidatorsTests
{
    private static readonly JsonElement ValidDocument = Parse("""{"views":[],"defaultId":null}""");

    private readonly SaveUserListViewCommandValidator _save = new();
    private readonly GetUserListViewQueryValidator _get = new();

    // Văn bản `{"a":"…"}` dài đúng `totalLength` ký tự: tiền tố `{"a":"` (6) và hậu tố `"}` (2) cộng phần đệm.
    private static JsonElement DocumentOfLength(int totalLength, char filler = 'x')
        => Parse("{\"a\":\"" + new string(filler, totalLength - 8) + "\"}");

    private static JsonElement Parse(string json)
    {
        using var document = JsonDocument.Parse(json);
        return document.RootElement.Clone();
    }

    private static ValidationFailure Single(ValidationResult result, string property)
        => result.Errors.Where(e => e.PropertyName == property).ShouldHaveSingleItem();

    // ---- listKey ------------------------------------------------------------------------------

    [Theory]
    [InlineData("core.users")]
    [InlineData("core-users")]
    [InlineData("a")]
    [InlineData("core.users.v2")]
    [InlineData("a1.b2-c3")]
    public void ListKey_WellFormed_IsValid(string key)
    {
        _save.Validate(new SaveUserListViewCommand(key, ValidDocument)).IsValid.ShouldBeTrue();
        _get.Validate(new GetUserListViewQuery(key)).IsValid.ShouldBeTrue();
    }

    [Fact]
    public void ListKey_Of100Characters_IsValid_AtTheBoundary()
    {
        var key = new string('a', ListViewLimits.MaxListKeyLength);

        _save.Validate(new SaveUserListViewCommand(key, ValidDocument)).IsValid.ShouldBeTrue();
        _get.Validate(new GetUserListViewQuery(key)).IsValid.ShouldBeTrue();
    }

    [Fact]
    public void ListKey_Of101Characters_FailsWithMaxLength_AndCarriesTheLimit()
    {
        var key = new string('a', ListViewLimits.MaxListKeyLength + 1);

        foreach (var result in new[]
                 {
                     _save.Validate(new SaveUserListViewCommand(key, ValidDocument)),
                     _get.Validate(new GetUserListViewQuery(key)),
                 })
        {
            var error = Single(result, "ListKey");
            error.ErrorCode.ShouldBe(CommonErrors.MaxLength.Code);
            error.FormattedMessagePlaceholderValues["MaxLength"].ShouldBe(ListViewLimits.MaxListKeyLength);
        }
    }

    // Khoá dài quá và sai khuôn: chỉ báo MAX_LENGTH — không chạy phép so khuôn trên chuỗi dài.
    [Fact]
    public void ListKey_TooLongAndMalformed_ReportsOnlyMaxLength()
    {
        var result = _get.Validate(new GetUserListViewQuery(new string('A', 5_000)));

        Single(result, "ListKey").ErrorCode.ShouldBe(CommonErrors.MaxLength.Code);
    }

    [Theory]
    [InlineData("Core.Users")]      // chữ hoa
    [InlineData("core_users")]      // gạch dưới
    [InlineData(".core")]           // mở đầu bằng dấu phân cách
    [InlineData("core.")]           // kết thúc bằng dấu phân cách
    [InlineData("core..users")]     // hai dấu phân cách liền
    [InlineData("core.-users")]
    [InlineData("core users")]
    [InlineData("core/users")]
    [InlineData("lõi.người")]       // không phải ASCII
    [InlineData("core.users\n")]    // `$` của .NET khớp trước xuống dòng cuối — khuôn dùng \z nên chặn
    [InlineData("core.users ")]
    public void ListKey_Malformed_FailsWithFormat(string key)
    {
        Single(_save.Validate(new SaveUserListViewCommand(key, ValidDocument)), "ListKey").ErrorCode.ShouldBe(CommonErrors.Format.Code);
        Single(_get.Validate(new GetUserListViewQuery(key)), "ListKey").ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    [Fact]
    public void ListKey_Empty_FailsWithRequired()
        => Single(_get.Validate(new GetUserListViewQuery("")), "ListKey").ErrorCode.ShouldBe(CommonErrors.Required.Code);

    // ---- document -----------------------------------------------------------------------------

    [Fact]
    public void Document_Missing_FailsWithRequired()
        => Single(_save.Validate(new SaveUserListViewCommand("core.users", null)), "Document").ErrorCode.ShouldBe(CommonErrors.Required.Code);

    // Gửi JSON `null` được model binder đọc thành JsonElement? null — cùng mã REQUIRED với thân thiếu `document`.
    [Fact]
    public void Document_JsonNull_DeserializesToNull_AndFailsWithRequired()
    {
        var body = JsonSerializer.Deserialize<Body>("""{"document":null}""", new JsonSerializerOptions(JsonSerializerDefaults.Web))!;

        body.Document.ShouldBeNull();
        Single(_save.Validate(new SaveUserListViewCommand("core.users", body.Document)), "Document").ErrorCode.ShouldBe(CommonErrors.Required.Code);
    }

    [Theory]
    [InlineData("[]")]
    [InlineData("[{\"views\":[]}]")]
    [InlineData("\"văn bản\"")]
    [InlineData("42")]
    [InlineData("true")]
    [InlineData("null")]
    public void Document_NotAJsonObject_FailsWithFormat(string json)
        => Single(_save.Validate(new SaveUserListViewCommand("core.users", Parse(json))), "Document").ErrorCode.ShouldBe(CommonErrors.Format.Code);

    [Fact]
    public void Document_EmptyObject_IsValid()
        => _save.Validate(new SaveUserListViewCommand("core.users", Parse("{}"))).IsValid.ShouldBeTrue();

    [Fact]
    public void Document_OfExactly65536Characters_IsValid_AtTheBoundary()
    {
        var document = DocumentOfLength(ListViewLimits.MaxDocumentLength);

        document.GetRawText().Length.ShouldBe(65_536, "chống test rỗng: tài liệu phải dài đúng trần");
        _save.Validate(new SaveUserListViewCommand("core.users", document)).IsValid.ShouldBeTrue();
    }

    [Fact]
    public void Document_Of65537Characters_FailsWithMaxLength_AndCarriesTheLimit()
    {
        var document = DocumentOfLength(ListViewLimits.MaxDocumentLength + 1);

        document.GetRawText().Length.ShouldBe(65_537);
        var error = Single(_save.Validate(new SaveUserListViewCommand("core.users", document)), "Document");
        error.ErrorCode.ShouldBe(CommonErrors.MaxLength.Code);
        error.FormattedMessagePlaceholderValues["MaxLength"].ShouldBe(65_536);
    }

    // Trần tính bằng KÝ TỰ, không bằng byte: tài liệu toàn chữ có dấu tiếng Việt (3 byte UTF-8 mỗi ký tự) vẫn qua ở đúng 65.536 ký tự.
    [Fact]
    public void Document_Of65536MultiByteCharacters_IsValid_BecauseTheLimitCountsCharactersNotBytes()
    {
        var document = DocumentOfLength(ListViewLimits.MaxDocumentLength, filler: 'ế');

        document.GetRawText().Length.ShouldBe(65_536);
        System.Text.Encoding.UTF8.GetByteCount(document.GetRawText()).ShouldBeGreaterThan(65_536);
        _save.Validate(new SaveUserListViewCommand("core.users", document)).IsValid.ShouldBeTrue();
    }

    [Fact]
    public void Document_NotAnObject_ReportsFormatOnly_NotAlsoLength()
    {
        var longArray = Parse("[\"" + new string('x', 70_000) + "\"]");

        Single(_save.Validate(new SaveUserListViewCommand("core.users", longArray)), "Document").ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    private sealed record Body(JsonElement? Document);
}
