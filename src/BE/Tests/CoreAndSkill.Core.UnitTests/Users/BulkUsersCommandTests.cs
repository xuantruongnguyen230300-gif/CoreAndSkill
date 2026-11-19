using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Bulk;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.Domain.Common;
using FluentValidation;
using FluentValidation.Results;
using MediatR;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.Users;

// Hành động hàng loạt người dùng — docs/contracts/users.md §13, ADR-0147 quyết định 1–3, ADR-0154 quyết định 7. Phần điều phối:
// mỗi mục là ĐÚNG lệnh đơn lẻ, tuần tự theo thứ tự gửi, mục hỏng không dừng lô, lỗi của mục là lỗi lệnh đơn lẻ trả nguyên. Phần
// "mỗi mục một transaction" và luật thật trên database: UsersBulkEndpointDatabaseTests (RequiresDocker).
public class BulkUsersCommandTests
{
    private readonly ISender _sender = Substitute.For<ISender>();
    private readonly List<IRequest<Result>> _sent = [];

    // Người gửi giả: ghi lại lệnh đơn lẻ đã gửi, trả lỗi đặt sẵn cho id nằm trong `failing`.
    private void ArrangeSender(IReadOnlyDictionary<Guid, Error>? failing = null)
        => _sender.Send(Arg.Any<IRequest<Result>>(), Arg.Any<CancellationToken>())
            .Returns(call =>
            {
                var request = call.Arg<IRequest<Result>>();
                _sent.Add(request);
                var id = request switch
                {
                    LockUserCommand c => c.UserId,
                    UnlockUserCommand c => c.UserId,
                    DeleteUserCommand c => c.UserId,
                    _ => throw new InvalidOperationException($"lệnh không mong đợi {request.GetType().Name}"),
                };
                return Task.FromResult(failing is not null && failing.TryGetValue(id, out var error) ? Result.Failure(error) : Result.Success());
            });

    private static List<BulkItem> Items(int count) => [.. Enumerable.Range(0, count).Select(i => new BulkItem(Guid.NewGuid(), $"v{i}"))];

    // ---- Điều phối ---------------------------------------------------------------------------------

    [Fact]
    public async Task BulkLock_SendsOneLockCommandPerItem_InTheOrderSent_WithEachItemsVersion()
    {
        ArrangeSender();
        var items = Items(3);

        var result = await new BulkLockUsersCommandHandler(_sender).Handle(new BulkLockUsersCommand(items), CancellationToken.None);

        _sent.ShouldBe(items.Select(i => (IRequest<Result>)new LockUserCommand(i.Id, i.Version)).ToList());
        result.Value.Succeeded.ShouldBe(3);
        result.Value.FailedCount.ShouldBe(0);
        result.Value.Items.Select(i => i.Id).ShouldBe(items.Select(i => i.Id));
        result.Value.Items.ShouldAllBe(i => i.Error == null);
    }

    [Fact]
    public async Task BulkUnlock_SendsTheUnlockCommand()
    {
        ArrangeSender();
        var items = Items(2);

        await new BulkUnlockUsersCommandHandler(_sender).Handle(new BulkUnlockUsersCommand(items), CancellationToken.None);

        _sent.ShouldBe(items.Select(i => (IRequest<Result>)new UnlockUserCommand(i.Id, i.Version)).ToList());
    }

    [Fact]
    public async Task BulkDelete_SendsTheDeleteCommand_AndIgnoresAnyVersion()
    {
        ArrangeSender();
        var items = Items(2);

        await new BulkDeleteUsersCommandHandler(_sender).Handle(new BulkDeleteUsersCommand(items), CancellationToken.None);

        _sent.ShouldBe(items.Select(i => (IRequest<Result>)new DeleteUserCommand(i.Id)).ToList());
    }

    // Mục hỏng giữa lô không huỷ mục sau; lỗi của mục là ĐÚNG lỗi lệnh đơn lẻ trả, ở đúng vị trí.
    [Fact]
    public async Task AFailingMiddleItem_DoesNotStopTheRest_AndCarriesTheSingleCommandsError_InPlace()
    {
        var items = Items(3);
        ArrangeSender(new Dictionary<Guid, Error> { [items[1].Id] = UserErrors.CannotLockSelf });

        var result = await new BulkLockUsersCommandHandler(_sender).Handle(new BulkLockUsersCommand(items), CancellationToken.None);

        _sent.Count.ShouldBe(3, "mục thứ ba vẫn chạy sau mục hỏng");
        result.IsSuccess.ShouldBeTrue("200 kể cả khi có mục hỏng — ADR-0147 quyết định 3");
        result.Value.Succeeded.ShouldBe(2);
        result.Value.FailedCount.ShouldBe(1);
        result.Value.Items[0].Error.ShouldBeNull();
        result.Value.Items[1].Error.ShouldBe(UserErrors.CannotLockSelf);
        result.Value.Items[2].Error.ShouldBeNull();
    }

    [Fact]
    public async Task EveryItemFailing_IsStillASuccessfulResult_WithAllFailed()
    {
        var items = Items(2);
        ArrangeSender(items.ToDictionary(i => i.Id, _ => CommonErrors.ConcurrencyConflict));

        var result = await new BulkDeleteUsersCommandHandler(_sender).Handle(new BulkDeleteUsersCommand(items), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue();
        result.Value.Succeeded.ShouldBe(0);
        result.Value.FailedCount.ShouldBe(2);
    }

    // Request hàng loạt KHÔNG mang ICommandBase — TransactionBehavior không bọc cả lô (ADR-0147 quyết định 2).
    [Theory]
    [InlineData(typeof(BulkLockUsersCommand))]
    [InlineData(typeof(BulkUnlockUsersCommand))]
    [InlineData(typeof(BulkDeleteUsersCommand))]
    public void TheBulkRequest_IsNotACommandBase_SoNoTransactionWrapsTheWholeBatch(Type request)
    {
        typeof(ICommandBase).IsAssignableFrom(request).ShouldBeFalse();
        typeof(IBulkCommand<BulkOutcome>).IsAssignableFrom(request).ShouldBeTrue();
    }

    // ---- Lỗi của request (validator) --------------------------------------------------------------

    public static TheoryData<string, Func<IReadOnlyList<BulkItem>, ValidationResult>> Validators => new()
    {
        { "bulk-lock", items => new BulkLockUsersCommandValidator().Validate(new BulkLockUsersCommand(items)) },
        { "bulk-unlock", items => new BulkUnlockUsersCommandValidator().Validate(new BulkUnlockUsersCommand(items)) },
        { "bulk-delete", items => new BulkDeleteUsersCommandValidator().Validate(new BulkDeleteUsersCommand(items)) },
    };

    [Theory]
    [MemberData(nameof(Validators))]
    public void ExactlyOneHundredItems_IsValid(string name, Func<IReadOnlyList<BulkItem>, ValidationResult> validate)
        => validate(Items(100)).IsValid.ShouldBeTrue(name);

    [Theory]
    [MemberData(nameof(Validators))]
    public void OneHundredAndOneItems_IsMaxItems_OnItems_WithTheCapAsParam(string name, Func<IReadOnlyList<BulkItem>, ValidationResult> validate)
    {
        var failure = validate(Items(101)).Errors.ShouldHaveSingleItem(name);

        failure.PropertyName.ShouldBe("Items");
        failure.ErrorCode.ShouldBe(CommonErrors.MaxItems.Code);
        MessageParamPolicy.Filter(failure.FormattedMessagePlaceholderValues).ShouldContainKeyAndValue("MaxItems", "100");
    }

    [Theory]
    [MemberData(nameof(Validators))]
    public void EmptyItems_IsRequired_OnItems(string name, Func<IReadOnlyList<BulkItem>, ValidationResult> validate)
    {
        var failure = validate([]).Errors.ShouldHaveSingleItem(name);

        failure.PropertyName.ShouldBe("Items");
        failure.ErrorCode.ShouldBe(CommonErrors.Required.Code);
    }

    // Hai mục cùng id, khác version, vẫn là trùng — phép so theo id, không theo cả mục.
    [Theory]
    [MemberData(nameof(Validators))]
    public void TheSameIdTwice_EvenWithDifferentVersions_IsDuplicateItems_OnItems(string name, Func<IReadOnlyList<BulkItem>, ValidationResult> validate)
    {
        var id = Guid.NewGuid();

        var failure = validate([new BulkItem(id, "v1"), new BulkItem(Guid.NewGuid(), "v2"), new BulkItem(id, "v3")]).Errors.ShouldHaveSingleItem(name);

        failure.PropertyName.ShouldBe("Items");
        failure.ErrorCode.ShouldBe("CORE.VALIDATION.DUPLICATE_ITEMS");
        MessageParamPolicy.Filter(failure.FormattedMessagePlaceholderValues).ShouldBeEmpty();
    }

    [Theory]
    [MemberData(nameof(Validators))]
    public void ANullItem_IsFormat_OnItems(string name, Func<IReadOnlyList<BulkItem>, ValidationResult> validate)
    {
        var failure = validate([new BulkItem(Guid.NewGuid(), "v1"), null!]).Errors.ShouldHaveSingleItem(name);

        failure.PropertyName.ShouldBe("Items");
        failure.ErrorCode.ShouldBe(CommonErrors.Format.Code);
    }

    // Thiếu version ở một mục KHÔNG là lỗi request — mục đó hỏng 409 như lệnh đơn lẻ (users.md §13).
    [Fact]
    public void AMissingVersion_IsNotARequestError()
        => new BulkLockUsersCommandValidator().Validate(new BulkLockUsersCommand([new BulkItem(Guid.NewGuid(), null)])).IsValid.ShouldBeTrue();

    [Fact]
    public void TheCap_IsOneHundred_LikeTheListsMaxPageSize()
        => BulkLimits.MaxItems.ShouldBe(100);
}
