using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.ListViews;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Domain.ListViews;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.ListViews;

// docs/contracts/list-views.md §1, §2, ADR-0134, luật S32: handler chỉ tra theo người dùng của PHIÊN, trần 100 khoá chỉ áp cho khoá mới,
// ghi đè không chạm trần, hai lần ghi đầu cùng lúc ra CONFLICT.
public class ListViewHandlerTests
{
    private const string Key = "core.users";
    private const string Json = """{"views":[{"id":"v-01"}],"defaultId":"v-01"}""";

    private static readonly Guid Caller = Guid.NewGuid();

    private readonly ICurrentUser _currentUser = Substitute.For<ICurrentUser>();
    private readonly IUserListViewRepository _views = Substitute.For<IUserListViewRepository>();

    public ListViewHandlerTests()
    {
        _currentUser.UserId.Returns(Caller);
        _views.AddNewAsync(Arg.Any<UserListView>(), Arg.Any<CancellationToken>()).Returns(Result.Success());
    }

    private static JsonElement Parse(string json)
    {
        using var document = JsonDocument.Parse(json);
        return document.RootElement.Clone();
    }

    private SaveUserListViewCommandHandler SaveHandler() => new(_currentUser, _views);

    private GetUserListViewQueryHandler GetHandler() => new(_currentUser, _views);

    // ---- GET ----------------------------------------------------------------------------------

    [Fact]
    public async Task Get_NothingSaved_Returns200WithNullDocument_NotNotFound()
    {
        _views.FindDocumentAsync(Caller, Key, Arg.Any<CancellationToken>()).Returns((string?)null);

        var result = await GetHandler().Handle(new GetUserListViewQuery(Key), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue();
        result.Value.ListKey.ShouldBe(Key);
        result.Value.Document.ShouldBeNull();
    }

    [Fact]
    public async Task Get_Saved_ReturnsTheStoredDocument()
    {
        _views.FindDocumentAsync(Caller, Key, Arg.Any<CancellationToken>()).Returns(Json);

        var result = await GetHandler().Handle(new GetUserListViewQuery(Key), CancellationToken.None);

        result.Value.Document!.Value.GetProperty("defaultId").GetString().ShouldBe("v-01");
    }

    // Luật S32: người dùng đi vào kho là người của phiên — query không có chỗ nào khác để nhận người dùng.
    [Fact]
    public async Task Get_LooksUpTheSessionUserOnly()
    {
        var other = Guid.NewGuid();
        _views.FindDocumentAsync(Caller, Key, Arg.Any<CancellationToken>()).Returns((string?)null);
        _views.FindDocumentAsync(other, Key, Arg.Any<CancellationToken>()).Returns(Json);

        var result = await GetHandler().Handle(new GetUserListViewQuery(Key), CancellationToken.None);

        result.Value.Document.ShouldBeNull();
        await _views.DidNotReceive().FindDocumentAsync(other, Arg.Any<string>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Get_WithoutASessionUser_IsAProgrammingError_NotAnEmptyResult()
    {
        _currentUser.UserId.Returns((Guid?)null);

        await Should.ThrowAsync<InvalidOperationException>(() => GetHandler().Handle(new GetUserListViewQuery(Key), CancellationToken.None));

        await _views.DidNotReceiveWithAnyArgs().FindDocumentAsync(default, default!, default);
    }

    // ---- PUT: khoá mới ------------------------------------------------------------------------

    [Fact]
    public async Task Save_NewKey_BelowTheCap_CreatesTheRowForTheSessionUser_AndEchoesTheDocument()
    {
        _views.FindForUpdateAsync(Caller, Key, Arg.Any<CancellationToken>()).Returns((UserListView?)null);
        _views.CountAsync(Caller, Arg.Any<CancellationToken>()).Returns(ListViewLimits.MaxListsPerUser - 1);

        var result = await SaveHandler().Handle(new SaveUserListViewCommand(Key, Parse(Json)), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue();
        result.Value.ListKey.ShouldBe(Key);
        result.Value.Document!.Value.GetProperty("defaultId").GetString().ShouldBe("v-01");
        await _views.Received(1).AddNewAsync(
            Arg.Is<UserListView>(v => v.UserId == Caller && v.ListKey == Key && v.Document == Json), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Save_NewKey_WhenTheUserAlreadyHas100Keys_IsRejected_WithMaxLists_AndWritesNothing()
    {
        _views.FindForUpdateAsync(Caller, Key, Arg.Any<CancellationToken>()).Returns((UserListView?)null);
        _views.CountAsync(Caller, Arg.Any<CancellationToken>()).Returns(ListViewLimits.MaxListsPerUser);

        var result = await SaveHandler().Handle(new SaveUserListViewCommand(Key, Parse(Json)), CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(ListViewErrors.LimitReached.Code);
        result.Error.Type.ShouldBe(ErrorType.BusinessRule);
        result.Error.Params.ShouldContainKeyAndValue("MaxLists", "100");
        await _views.DidNotReceiveWithAnyArgs().AddNewAsync(default!, default);
    }

    // ---- PUT: khoá đã có ----------------------------------------------------------------------

    [Fact]
    public async Task Save_ExistingKey_ReplacesTheWholeDocument_WithoutCountingOrAdding()
    {
        var existing = UserListView.Create(Caller, Key, """{"old":true}""").Value;
        _views.FindForUpdateAsync(Caller, Key, Arg.Any<CancellationToken>()).Returns(existing);

        var result = await SaveHandler().Handle(new SaveUserListViewCommand(Key, Parse(Json)), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue();
        existing.Document.ShouldBe(Json);
        await _views.DidNotReceiveWithAnyArgs().CountAsync(default, default);
        await _views.DidNotReceiveWithAnyArgs().AddNewAsync(default!, default);
    }

    // Người đã đủ 100 khoá vẫn ghi đè được khoá của mình — mã LIMIT_REACHED chỉ dành cho khoá mới.
    [Fact]
    public async Task Save_ExistingKey_WhenTheUserHas100Keys_StillSucceeds()
    {
        var existing = UserListView.Create(Caller, Key, "{}").Value;
        _views.FindForUpdateAsync(Caller, Key, Arg.Any<CancellationToken>()).Returns(existing);
        _views.CountAsync(Caller, Arg.Any<CancellationToken>()).Returns(ListViewLimits.MaxListsPerUser);

        var result = await SaveHandler().Handle(new SaveUserListViewCommand(Key, Parse(Json)), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue();
        existing.Document.ShouldBe(Json);
    }

    // ---- PUT: hai lần ghi đầu tiên cùng lúc ---------------------------------------------------

    [Fact]
    public async Task Save_WhenTheRepositoryReportsTheFirstWriteRace_ReturnsConflict_AndNothingElse()
    {
        _views.FindForUpdateAsync(Caller, Key, Arg.Any<CancellationToken>()).Returns((UserListView?)null);
        _views.CountAsync(Caller, Arg.Any<CancellationToken>()).Returns(0);
        _views.AddNewAsync(Arg.Any<UserListView>(), Arg.Any<CancellationToken>()).Returns(Result.Failure(CommonErrors.ConcurrencyConflict));

        var result = await SaveHandler().Handle(new SaveUserListViewCommand(Key, Parse(Json)), CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        result.Error.Type.ShouldBe(ErrorType.Conflict);
    }

    // ---- S32 ----------------------------------------------------------------------------------

    [Fact]
    public async Task Save_TouchesOnlyTheSessionUsersRows()
    {
        var other = Guid.NewGuid();
        _views.FindForUpdateAsync(Caller, Key, Arg.Any<CancellationToken>()).Returns((UserListView?)null);
        _views.CountAsync(Caller, Arg.Any<CancellationToken>()).Returns(0);

        await SaveHandler().Handle(new SaveUserListViewCommand(Key, Parse(Json)), CancellationToken.None);

        await _views.DidNotReceive().FindForUpdateAsync(other, Arg.Any<string>(), Arg.Any<CancellationToken>());
        await _views.DidNotReceive().CountAsync(other, Arg.Any<CancellationToken>());
        await _views.DidNotReceive().AddNewAsync(Arg.Is<UserListView>(v => v.UserId != Caller), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Save_WithoutASessionUser_IsAProgrammingError_AndWritesNothing()
    {
        _currentUser.UserId.Returns((Guid?)null);

        await Should.ThrowAsync<InvalidOperationException>(() => SaveHandler().Handle(new SaveUserListViewCommand(Key, Parse(Json)), CancellationToken.None));

        await _views.DidNotReceiveWithAnyArgs().AddNewAsync(default!, default);
    }
}
