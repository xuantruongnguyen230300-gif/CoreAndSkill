using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using FluentValidation.Results;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.Audit;

// Luật B40 — danh sách nhật ký bắt buộc khoảng `from`, `to`, tối đa 366 ngày (docs/contracts/audit-logs.md §1;
// docs/adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md
// quyết định 1, 6). Hàng rào KỸ THUẬT: giữ phép lọc và phép đếm trên bảng lớn nhất hệ trong một đoạn có hạn của chỉ mục.
public class GetAuditLogsListQueryValidatorTests
{
    private static readonly DateTimeOffset From = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);

    private static ValidationResult Validate(GetAuditLogsListQuery query) => new GetAuditLogsListQueryValidator().Validate(query);

    private static GetAuditLogsListQuery WithRange(DateTimeOffset? from, DateTimeOffset? to) => new(From: from, To: to);

    [Fact]
    public void ARangeOfSevenDays_IsValid()
        => Validate(WithRange(From, From.AddDays(7))).IsValid.ShouldBeTrue();

    // Trần là "không quá 366 ngày" — đúng 366 hợp lệ.
    [Fact]
    public void ExactlyTheCap_IsValid()
        => Validate(WithRange(From, From.AddDays(366))).IsValid.ShouldBeTrue("trần là 'tối đa', không phải 'ít hơn'");

    [Fact]
    public void OneTickOverTheCap_FailsOnTo_WithDateRangeTooLong_AndTheCapAsParam()
    {
        var result = Validate(WithRange(From, From.AddDays(366).AddTicks(1)));

        var failure = result.Errors.ShouldHaveSingleItem();
        failure.PropertyName.ShouldBe("To");
        failure.ErrorCode.ShouldBe(CommonErrors.DateRangeTooLong.Code);

        // Đúng thứ ValidationBehavior đưa lên dây: chỉ khoá trong allowlist, giá trị là chuỗi.
        var wire = MessageParamPolicy.Filter(failure.FormattedMessagePlaceholderValues);
        wire.ShouldContainKeyAndValue("MaxDays", "366");
        wire.ShouldNotContainKey("PropertyValue");
    }

    [Fact]
    public void MissingFrom_IsRequired_OnFrom_AndOnlyThere()
    {
        var failure = Validate(WithRange(null, From.AddDays(1))).Errors.ShouldHaveSingleItem();

        failure.PropertyName.ShouldBe("From");
        failure.ErrorCode.ShouldBe(CommonErrors.Required.Code);
    }

    [Fact]
    public void MissingTo_IsRequired_OnTo_AndOnlyThere()
    {
        var failure = Validate(WithRange(From, null)).Errors.ShouldHaveSingleItem();

        failure.PropertyName.ShouldBe("To");
        failure.ErrorCode.ShouldBe(CommonErrors.Required.Code);
    }

    [Fact]
    public void MissingBoth_IsRequiredOnBoth()
    {
        var result = Validate(WithRange(null, null));

        result.Errors.Select(e => (e.PropertyName, e.ErrorCode)).ShouldBe(
            [("From", CommonErrors.Required.Code), ("To", CommonErrors.Required.Code)], ignoreOrder: true);
    }

    // `to` không sau `from` — kể cả bằng nhau (khoảng nửa mở from ≤ x < to rỗng).
    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(-400)]
    public void ToNotAfterFrom_FailsOnTo_WithDateRangeInvalid_NotTooLong(int daysAfterFrom)
    {
        var failure = Validate(WithRange(From, From.AddDays(daysAfterFrom))).Errors.ShouldHaveSingleItem();

        failure.PropertyName.ShouldBe("To");
        failure.ErrorCode.ShouldBe(CommonErrors.DateRangeInvalid.Code);
    }

    [Fact]
    public void ActorAndActionCode_AtTheCap_AreValid_OneOverFailWithMaxLength()
    {
        var atCap = new string('a', 100);
        var over = new string('a', 101);

        Validate(new GetAuditLogsListQuery(From: From, To: From.AddDays(1), Actor: atCap, ActionCode: atCap)).IsValid.ShouldBeTrue();

        var result = Validate(new GetAuditLogsListQuery(From: From, To: From.AddDays(1), Actor: over, ActionCode: over));
        result.Errors.Select(e => (e.PropertyName, e.ErrorCode)).ShouldBe(
            [("Actor", CommonErrors.MaxLength.Code), ("ActionCode", CommonErrors.MaxLength.Code)], ignoreOrder: true);
        MessageParamPolicy.Filter(result.Errors.First().FormattedMessagePlaceholderValues).ShouldContainKeyAndValue("MaxLength", "100");
    }

    // Chỉ sắp theo occurredAt (luật B3: SortBy có rule allowlist trên chính property đó).
    [Theory]
    [InlineData("occurredAt", true)]
    [InlineData(null, true)]
    [InlineData("actorDisplay", false)]
    [InlineData("OCCURREDAT", false)]
    public void SortBy_OnlyOccurredAt(string? sortBy, bool valid)
    {
        var result = Validate(new GetAuditLogsListQuery(SortBy: sortBy, From: From, To: From.AddDays(1)));

        result.IsValid.ShouldBe(valid);
        if (!valid)
        {
            var failure = result.Errors.ShouldHaveSingleItem();
            failure.PropertyName.ShouldBe("SortBy");
            failure.ErrorCode.ShouldBe(CommonErrors.Format.Code);
        }
    }

    [Theory]
    [InlineData(0, 20)]
    [InlineData(1, 0)]
    [InlineData(1, 201)]
    public void PageAndPageSize_OutOfRange_AreFormatErrors(int page, int pageSize)
        => Validate(new GetAuditLogsListQuery(Page: page, PageSize: pageSize, From: From, To: From.AddDays(1))).IsValid.ShouldBeFalse();
}
