using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Identity;

// IdentityService.RevokeSessionsAsync — vòng "xoay stamp, xung đột thì đọc lại và thử đúng MỘT lần nữa" (docs/adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md
// quyết định 2). Không database: kho giả đóng vai Identity trả ConcurrencyFailure — mã thật của IdentityResult khi
// UserStore.UpdateAsync bắt DbUpdateConcurrencyException (IdentityConcurrency). Phần bộ theo dõi thật (gỡ bản cũ để lần đọc lại
// thật sự đọc bản mới) chỉ database thật chứng minh được: SessionRevocationDatabaseTests.
public sealed class IdentityServiceRevokeSessionsTests
{
    private readonly IUserPasswordStore<AppUser> _store =
        Substitute.For<IUserPasswordStore<AppUser>, IUserSecurityStampStore<AppUser>>();

    private readonly AppUser _user = new() { UserName = "an.nv", NormalizedUserName = "AN.NV" };

    private IdentityService Build()
    {
        var users = new UserManager<AppUser>(
            _store, Options.Create(new IdentityOptions()), new PasswordHasher<AppUser>(),
            [], [], new UpperInvariantLookupNormalizer(), new IdentityErrorDescriber(),
            null!, NullLogger<UserManager<AppUser>>.Instance);

        _store.FindByIdAsync(_user.Id.ToString(), Arg.Any<CancellationToken>()).Returns(_user);
        ((IUserSecurityStampStore<AppUser>)_store).GetSecurityStampAsync(_user, Arg.Any<CancellationToken>()).Returns("stamp");

        return new IdentityService(users, new PasswordRehashScope());
    }

    private static IdentityResult Conflict() => IdentityResult.Failed(new IdentityErrorDescriber().ConcurrencyFailure());

    [Fact]
    public async Task OnFirstTry_RotatesTheStampOnce_AndReadsOnce()
    {
        _store.UpdateAsync(_user, Arg.Any<CancellationToken>()).Returns(IdentityResult.Success);

        var result = await Build().RevokeSessionsAsync(_user.Id, CancellationToken.None);

        result.IsSuccess.ShouldBeTrue();
        await ((IUserSecurityStampStore<AppUser>)_store).Received(1).SetSecurityStampAsync(_user, Arg.Any<string>(), Arg.Any<CancellationToken>());
        await _store.Received(1).UpdateAsync(_user, Arg.Any<CancellationToken>());
        await _store.Received(1).FindByIdAsync(_user.Id.ToString(), Arg.Any<CancellationToken>());
    }

    // Xung đột lần đầu, lần hai qua: đọc lại tài khoản (lần đọc thứ hai) rồi xoay lần nữa — thành công, không lỗi.
    [Fact]
    public async Task ConflictOnTheFirstTry_ReadsAgain_AndSucceedsOnTheSecond()
    {
        _store.UpdateAsync(_user, Arg.Any<CancellationToken>()).Returns(Conflict(), IdentityResult.Success);

        var result = await Build().RevokeSessionsAsync(_user.Id, CancellationToken.None);

        result.IsSuccess.ShouldBeTrue();
        await _store.Received(2).FindByIdAsync(_user.Id.ToString(), Arg.Any<CancellationToken>());
        await _store.Received(2).UpdateAsync(_user, Arg.Any<CancellationToken>());
    }

    // Vẫn trượt sau lần thử lại duy nhất: CORE.CONCURRENCY.CONFLICT, và KHÔNG thử lần thứ ba.
    [Fact]
    public async Task ConflictOnBothTries_ReturnsConflict_AfterExactlyTwoRotations()
    {
        _store.UpdateAsync(_user, Arg.Any<CancellationToken>()).Returns(Conflict());

        var result = await Build().RevokeSessionsAsync(_user.Id, CancellationToken.None);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        await _store.Received(2).UpdateAsync(_user, Arg.Any<CancellationToken>());
    }

    // Tài khoản không thấy (không có, đã xoá, hoặc ngoài đơn vị của ngữ cảnh): NOT_FOUND, không xoay gì.
    [Fact]
    public async Task AccountNotVisible_ReturnsNotFound_AndRotatesNothing()
    {
        var identity = Build();
        _store.FindByIdAsync(_user.Id.ToString(), Arg.Any<CancellationToken>()).Returns((AppUser?)null);

        var result = await identity.RevokeSessionsAsync(_user.Id, CancellationToken.None);

        result.Error!.Code.ShouldBe(UserErrors.NotFound.Code);
        await _store.DidNotReceiveWithAnyArgs().UpdateAsync(default!, default);
    }

    // Lỗi ngoài xung đột là điều không ai lường — ném (thành 500), không nuốt thành thành công hay thành xung đột (luật E20).
    [Fact]
    public async Task AFailureThatIsNotAConflict_Throws_NeitherSwallowedNorRetried()
    {
        _store.UpdateAsync(_user, Arg.Any<CancellationToken>())
            .Returns(IdentityResult.Failed(new IdentityError { Code = "SomethingElse", Description = "x" }));

        await Should.ThrowAsync<InvalidOperationException>(() => Build().RevokeSessionsAsync(_user.Id, CancellationToken.None));

        await _store.Received(1).UpdateAsync(_user, Arg.Any<CancellationToken>());
    }
}
