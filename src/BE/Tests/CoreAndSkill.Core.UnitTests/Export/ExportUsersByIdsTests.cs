using System.Text.Json;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Configuration;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.UnitTests.Support;
using Microsoft.Extensions.Options;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.Export;

// Xuất theo dòng đã chọn — tham số `ids`, ADR-0154 quyết định 10, docs/contracts/exports.md §1 mục "Xuất theo id",
// docs/contracts/users.md §12. Phần chỉ cần handler và validator; việc id đã xoá, của đơn vị khác bị bỏ qua và tệp theo thứ tự
// sắp xếp là việc của truy vấn thật — ExportUsersDatabaseTests (RequiresDocker).
public class ExportUsersByIdsTests
{
    private static readonly DateTimeOffset Now = new(2026, 11, 17, 3, 4, 5, TimeSpan.Zero);

    private readonly IUserQueryService _users = Substitute.For<IUserQueryService>();
    private readonly IRoleQueryService _roles = Substitute.For<IRoleQueryService>();
    private readonly IAuditTrail _audit = Substitute.For<IAuditTrail>();

    private ExportUsersCommandHandler Handler()
        => new(_users, _roles, new ExportExecutor(new CapturingWriterFactory(), _audit, Options.Create(new CoreExportOptions { MaxRows = 50_000 }),
            new FixedTimeProvider(Now)));

    private static List<Guid> Ids(int count) => [.. Enumerable.Range(0, count).Select(_ => Guid.NewGuid())];

    private UserSearchCriteria CountedCriteria()
        => (UserSearchCriteria)_users.ReceivedCalls().Single(c => c.GetMethodInfo().Name == nameof(IUserQueryService.CountAsync)).GetArguments()[0]!;

    // ---- Handler -------------------------------------------------------------------------------------

    [Fact]
    public async Task Handle_WithIds_PassesThemToTheSameQuery_AndKeepsSortAndColumns()
    {
        var ids = Ids(3);
        _users.CountAsync(default!, default).ReturnsForAnyArgs(3);

        var result = await Handler().Handle(
            new ExportUsersCommand(ExportFormats.Csv, "fullName", true, Columns: ["email", "userName"], Ids: ids), default);

        result.IsSuccess.ShouldBeTrue();
        var criteria = CountedCriteria();
        criteria.Ids.ShouldBe(ids);
        criteria.SortBy.ShouldBe("fullName");
        criteria.SortDescending.ShouldBeTrue();
        criteria.SearchText.ShouldBeNull();
        criteria.RoleId.ShouldBeNull();
        criteria.Status.ShouldBeNull();
    }

    [Fact]
    public async Task Handle_WithoutIds_OrWithAnEmptyList_ExportsByTheFilter_AsBefore()
    {
        _users.CountAsync(default!, default).ReturnsForAnyArgs(1);

        await Handler().Handle(new ExportUsersCommand(Ids: []), default);

        CountedCriteria().Ids.ShouldBeNull("danh sách rỗng là 'không chọn dòng nào' — xuất theo bộ lọc, không phải 'xuất không dòng nào'");
    }

    [Fact]
    public async Task Handle_NoIdMatchesAReadableUser_IsNoSelectedRows_WithoutParams_AndWithoutAnAuditRow()
    {
        _users.CountAsync(default!, default).ReturnsForAnyArgs(0);

        var result = await Handler().Handle(new ExportUsersCommand(Ids: Ids(2)), default);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe("CORE.EXPORT.NO_SELECTED_ROWS");
        result.Error.Type.ShouldBe(ErrorType.BusinessRule);
        result.Error.Params.ShouldBeEmpty("nêu id là để lộ bản ghi tồn tại");
        _audit.ReceivedCalls().ShouldBeEmpty("không có tệp thì không có dòng nhật ký 'đã xuất'");
    }

    // Không bộ lọc nào khớp vẫn là tệp rỗng như hôm nay — mã mới chỉ thuộc nhánh `ids`.
    [Fact]
    public async Task Handle_AFilterMatchingNothing_IsStillAnEmptyFile_NotNoSelectedRows()
    {
        _users.CountAsync(default!, default).ReturnsForAnyArgs(0);

        (await Handler().Handle(new ExportUsersCommand(SearchText: "khong-ai"), default)).IsSuccess.ShouldBeTrue();
    }

    [Fact]
    public async Task Handle_TheAuditRow_ListsTheIdsSent_InPlaceOfTheFilter_AndTheCountFound()
    {
        var ids = Ids(3);
        _users.CountAsync(default!, default).ReturnsForAnyArgs(2); // một id đã bị xoá giữa lúc chọn và lúc xuất

        await Handler().Handle(new ExportUsersCommand(Columns: ["userName"], Ids: ids), default);

        var entry = (AuditEntry)_audit.ReceivedCalls().Single().GetArguments()[0]!;
        entry.ActionCode.ShouldBe("core.user.export");
        using var after = JsonDocument.Parse(entry.AfterValueJson!);
        after.RootElement.GetProperty("ids").EnumerateArray().Select(e => e.GetGuid()).ShouldBe(ids);
        after.RootElement.GetProperty("rowCount").GetInt32().ShouldBe(2, "rowCount là số tài khoản tìm thấy, không phải số id đã gửi");
        after.RootElement.GetProperty("columns").EnumerateArray().Select(e => e.GetString()).ShouldBe(["userName"]);
        after.RootElement.TryGetProperty("searchText", out _).ShouldBeFalse("ids nằm ở chỗ của bộ lọc");
        after.RootElement.TryGetProperty("roleId", out _).ShouldBeFalse();
        after.RootElement.TryGetProperty("status", out _).ShouldBeFalse();
    }

    // ---- Validator -----------------------------------------------------------------------------------

    [Fact]
    public void Validator_ExactlyOneHundredIds_IsValid()
    {
        new ExportUsersCommandValidator().Validate(new ExportUsersCommand(Ids: Ids(100))).IsValid.ShouldBeTrue();
    }

    [Fact]
    public void Validator_OneHundredAndOneIds_IsMaxItems_OnIds_WithTheCapAsParam()
    {
        var failure = new ExportUsersCommandValidator().Validate(new ExportUsersCommand(Ids: Ids(101))).Errors.ShouldHaveSingleItem();

        failure.PropertyName.ShouldBe("Ids");
        failure.ErrorCode.ShouldBe(CommonErrors.MaxItems.Code);
        MessageParamPolicy.Filter(failure.FormattedMessagePlaceholderValues).ShouldContainKeyAndValue("MaxItems", "100");
    }

    [Fact]
    public void Validator_ARepeatedId_IsDuplicateItems_OnIds_WithoutParams()
    {
        var id = Guid.NewGuid();

        var failure = new ExportUsersCommandValidator().Validate(new ExportUsersCommand(Ids: [id, Guid.NewGuid(), id])).Errors.ShouldHaveSingleItem();

        failure.PropertyName.ShouldBe("Ids");
        failure.ErrorCode.ShouldBe("CORE.VALIDATION.DUPLICATE_ITEMS");
        MessageParamPolicy.Filter(failure.FormattedMessagePlaceholderValues).ShouldBeEmpty();
    }

    public static TheoryData<string, ExportUsersCommand> IdsWithAFilter => new()
    {
        { "searchText", new ExportUsersCommand(SearchText: "an", Ids: [Guid.NewGuid()]) },
        { "roleId", new ExportUsersCommand(RoleId: Guid.NewGuid(), Ids: [Guid.NewGuid()]) },
        { "status", new ExportUsersCommand(Status: "active", Ids: [Guid.NewGuid()]) },
    };

    [Theory]
    [MemberData(nameof(IdsWithAFilter))]
    public void Validator_IdsTogetherWithAListFilter_IsFormat_OnIds(string filter, ExportUsersCommand command)
    {
        var failure = new ExportUsersCommandValidator().Validate(command).Errors.ShouldHaveSingleItem(filter);

        failure.PropertyName.ShouldBe("Ids", filter);
        failure.ErrorCode.ShouldBe(CommonErrors.Format.Code, filter);
    }

    // sortBy, sortDescending, columns, format vẫn áp cùng ids — không phải "tham số lọc".
    [Fact]
    public void Validator_IdsWithSortColumnsAndFormat_IsValid()
    {
        new ExportUsersCommandValidator()
            .Validate(new ExportUsersCommand(ExportFormats.Xlsx, "email", true, Columns: ["status", "userName"], Ids: Ids(2)))
            .IsValid.ShouldBeTrue();
    }
}
