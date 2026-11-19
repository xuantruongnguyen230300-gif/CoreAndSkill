using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Auth;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.Domain.Common;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.Auth;

// docs/contracts/auth.md §4; docs/adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md
// quyết định 2. Handler chỉ điều phối: xoay stamp của CHÍNH người gọi qua IIdentityService.RevokeSessionsAsync rồi ghi dòng
// core.user.logout. Việc xoá cookie là của controller (kiểm bằng integration test ở S35).
public class LogoutCommandHandlerTests
{
    private readonly ICurrentUser _currentUser = Substitute.For<ICurrentUser>();
    private readonly IIdentityService _identityService = Substitute.For<IIdentityService>();
    private readonly IUserLookupService _userLookup = Substitute.For<IUserLookupService>();
    private readonly IAuditTrail _auditTrail = Substitute.For<IAuditTrail>();
    private readonly Guid _callerId = Guid.NewGuid();

    public LogoutCommandHandlerTests()
    {
        _currentUser.UserId.Returns(_callerId);
        _userLookup.FindByIdAsync(_callerId, Arg.Any<CancellationToken>())
            .Returns(new UserSummaryDto(_callerId, "an.nv", "Nguyễn Văn An", "an@vd.vn", false, false, false, "vi"));
    }

    private LogoutCommandHandler CreateHandler() => new(_currentUser, _identityService, _userLookup, _auditTrail);

    [Fact]
    public async Task Handle_RevokesTheCallersOwnSessions_AndRecordsOneLogoutRow()
    {
        _identityService.RevokeSessionsAsync(_callerId, Arg.Any<CancellationToken>()).Returns(Result.Success());

        var result = await CreateHandler().Handle(new LogoutCommand(), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue();
        await _identityService.Received(1).RevokeSessionsAsync(_callerId, Arg.Any<CancellationToken>());
        _auditTrail.Received(1).Record(Arg.Is<AuditEntry>(e =>
            e.ActionCode == AuditActions.UserLogout
            && e.TargetType == "core.user"
            && e.TargetId == _callerId.ToString()
            && e.TargetDisplay == "Nguyễn Văn An"));
    }

    // Phép xoay trượt (xung đột còn lại sau lần thử lại duy nhất): trả đúng lỗi đó, KHÔNG ghi dòng nhật ký — TransactionBehavior
    // không commit; cookie vẫn bị controller xoá.
    [Fact]
    public async Task Handle_RevokeFails_ReturnsThatError_AndRecordsNothing()
    {
        _identityService.RevokeSessionsAsync(_callerId, Arg.Any<CancellationToken>())
            .Returns(Result.Failure(CommonErrors.ConcurrencyConflict));

        var result = await CreateHandler().Handle(new LogoutCommand(), CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        _auditTrail.DidNotReceiveWithAnyArgs().Record(default!);
    }

    // Tài khoản không thấy (vd. tra sai đơn vị) — đóng, không im lặng: trả NOT_FOUND, không dòng nhật ký.
    [Fact]
    public async Task Handle_AccountNotVisible_ReturnsNotFound_AndRecordsNothing()
    {
        _identityService.RevokeSessionsAsync(_callerId, Arg.Any<CancellationToken>()).Returns(Result.Failure(UserErrors.NotFound));

        var result = await CreateHandler().Handle(new LogoutCommand(), CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.NotFound.Code);
        _auditTrail.DidNotReceiveWithAnyArgs().Record(default!);
    }

    [Fact]
    public async Task Handle_Unauthenticated_Throws()
    {
        _currentUser.UserId.Returns((Guid?)null);

        await Should.ThrowAsync<InvalidOperationException>(() => CreateHandler().Handle(new LogoutCommand(), CancellationToken.None));
    }
}
