using System.Text.Json;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Infrastructure.Audit;
using CoreAndSkill.Core.Infrastructure.Identity;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Core.Infrastructure.Persistence.Interceptors;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Identity;

// ADR-0161 quyết định 12, 13 — dòng core.user.update (sửa email, họ tên, điện thoại, kèm giá trị trước và sau) và dòng
// core.user.permission_bypass_renounce, do AuditLogInterceptor sinh từ CHÍNH thay đổi cột (docs/adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md;
// docs/contracts/users.md §6 "Ghi chú — nhật ký kiểm toán", docs/contracts/profile.md §2, §3). Cùng harness với UserAuditOnIdentityUpdateTests:
// UserManager + UserStore + ChangeTracker thật, không database — lượt SaveChanges bị chặn sau khi interceptor đã dàn dựng dòng.
//
// Mã nhật ký viết bằng CHUỖI của hợp đồng, không qua hằng của code: đổi chữ ở code mà quên hợp đồng thì test đỏ.
public sealed class UserProfileAuditOnIdentityUpdateTests
{
    private readonly Guid _tenantId = Guid.NewGuid();
    private readonly SaveCapture _capture = new();
    private readonly PasswordRehashScope _rehashScope = new();

    private (CoreDbContext Db, UserManager<AppUser> Users) Build()
    {
        var currentUser = Substitute.For<ICurrentUser>();
        var clientAddress = Substitute.For<IClientAddressAccessor>();
        var auditLog = new AuditLogInterceptor(TimeProvider.System, currentUser, clientAddress, _rehashScope, new CrossTenantActorScope());

        var db = OfflineCoreDbContext.Create(_tenantId, auditLog, _capture);
        var store = new UserStore<AppUser, AppRole, CoreDbContext, Guid, AppUserClaim, AppUserRole, AppUserLogin, AppUserToken, AppRoleClaim>(db);
        var users = new UserManager<AppUser>(
            store, Options.Create(new IdentityOptions()), new PasswordHasher<AppUser>(),
            [], [], new UpperInvariantLookupNormalizer(), new IdentityErrorDescriber(),
            null!, NullLogger<UserManager<AppUser>>.Instance);

        return (db, users);
    }

    // Người dùng như vừa đọc lên từ database: đang được theo dõi, Unchanged, giá trị gốc là giá trị truyền vào.
    private AppUser TrackedUser(
        CoreDbContext db, string? email = "cu@vd.vn", string fullName = "Tên cũ", string? phone = "0900000000", bool bypass = false, bool deleted = false)
    {
        var user = new AppUser
        {
            TenantId = _tenantId,
            UserName = "an.nv",
            NormalizedUserName = "AN.NV",
            Email = email,
            NormalizedEmail = email?.ToUpperInvariant(),
            PhoneNumber = phone,
            SecurityStamp = Guid.NewGuid().ToString("N"),
            ConcurrencyStamp = Guid.NewGuid().ToString(),
            LockoutEnabled = true,
        };
        user.ChangeFullName(fullName);

        // Hai cờ chỉ có setter riêng (luật M12, E24) — dựng trạng thái "đã đọc từ database" bằng phản chiếu, đúng như EF làm.
        if (bypass)
            typeof(AppUser).GetProperty(nameof(AppUser.HasPermissionBypass))!.SetValue(user, true);
        if (deleted)
            typeof(AppUser).GetProperty(nameof(AppUser.IsDeleted))!.SetValue(user, true);

        db.Attach(user);
        return user;
    }

    private IEnumerable<string> ActionCodes => _capture.AuditRows.Select(r => r.ActionCode);

    private static IReadOnlyDictionary<string, string?> Parse(string? json)
        => JsonSerializer.Deserialize<Dictionary<string, string?>>(json!)!;

    // ---- core.user.update ---------------------------------------------------------------------------------

    [Fact]
    public async Task ChangingEmailAndPhone_WritesOneUpdateRow_WhoseBeforeAndAfterHoldExactlyThoseColumns()
    {
        var (db, users) = Build();
        await using var _ = db;
        var user = TrackedUser(db);

        user.Email = "moi@vd.vn";
        user.PhoneNumber = "0911222333";
        (await users.UpdateAsync(user)).Succeeded.ShouldBeTrue();

        ActionCodes.ShouldBe(["core.user.update"]);
        var row = _capture.AuditRows.Single();
        row.TargetType.ShouldBe("core.user");
        row.TargetId.ShouldBe(user.Id.ToString());
        row.TargetDisplay.ShouldBe("Tên cũ", "họ tên tại thời điểm ghi, như mọi dòng core.user.*");
        var before = Parse(row.BeforeValue);
        var after = Parse(row.AfterValue);
        before.Keys.Order().ShouldBe(new[] { "email", "phoneNumber" }); // chỉ cột ĐÃ ĐỔI — họ tên không có mặt
        after.Keys.Order().ShouldBe(["email", "phoneNumber"]);
        before["email"].ShouldBe("cu@vd.vn");
        before["phoneNumber"].ShouldBe("0900000000");
        after["email"].ShouldBe("moi@vd.vn");
        after["phoneNumber"].ShouldBe("0911222333");
    }

    [Fact]
    public async Task ChangingTheFullName_WritesOneUpdateRow_WithTheFullNameOnly()
    {
        var (db, users) = Build();
        await using var _ = db;
        var user = TrackedUser(db);

        user.ChangeFullName("Tên mới");
        (await users.UpdateAsync(user)).Succeeded.ShouldBeTrue();

        var row = _capture.AuditRows.Single();
        row.ActionCode.ShouldBe("core.user.update");
        var before = Parse(row.BeforeValue);
        var after = Parse(row.AfterValue);
        before.Keys.ShouldBe(["fullName"]);
        after.Keys.ShouldBe(["fullName"]);
        before["fullName"].ShouldBe("Tên cũ");
        after["fullName"].ShouldBe("Tên mới");
    }

    // Điện thoại chưa đặt → có giá trị, và ngược lại: null là giá trị hợp lệ của before/after, không phải "vắng khoá".
    [Fact]
    public async Task PhoneFromNullToAValue_AndBack_AreBothAudited_WithNullAsAValue()
    {
        var (db, users) = Build();
        await using var _ = db;
        var user = TrackedUser(db, phone: null);

        user.PhoneNumber = "0911222333";
        (await users.UpdateAsync(user)).Succeeded.ShouldBeTrue();
        user.PhoneNumber = null;
        (await users.UpdateAsync(user)).Succeeded.ShouldBeTrue();

        _capture.AuditRows.Count.ShouldBe(2);
        Parse(_capture.AuditRows[0].BeforeValue).ShouldContainKeyAndValue("phoneNumber", null);
        Parse(_capture.AuditRows[0].AfterValue).ShouldContainKeyAndValue("phoneNumber", "0911222333");
        Parse(_capture.AuditRows[1].BeforeValue).ShouldContainKeyAndValue("phoneNumber", "0911222333");
        Parse(_capture.AuditRows[1].AfterValue).ShouldContainKeyAndValue("phoneNumber", null);
    }

    // Sở thích hiển thị, không phải dữ liệu định danh — không ghi (quyết định 12).
    [Fact]
    public async Task ChangingOnlyThePreferredLanguage_WritesNoRow()
    {
        var (db, users) = Build();
        await using var _ = db;
        var user = TrackedUser(db);

        user.UpdateProfile("Tên cũ", "en");
        (await users.UpdateAsync(user)).Succeeded.ShouldBeTrue();

        user.PreferredLanguage.ShouldBe("en", "chống test rỗng: lượt lưu phải thật sự chạy");
        ActionCodes.ShouldBeEmpty();
    }

    // UserStore.UpdateAsync đánh dấu MỌI cột là đã sửa — lượt lưu không đổi giá trị nào không được sinh dòng sửa giả.
    [Fact]
    public async Task AnUpdateThatChangesNoProfileValue_WritesNoRow()
    {
        var (db, users) = Build();
        await using var _ = db;
        var user = TrackedUser(db);

        (await users.UpdateAsync(user)).Succeeded.ShouldBeTrue();
        (await users.UpdateSecurityStampAsync(user)).Succeeded.ShouldBeTrue();

        ActionCodes.ShouldBeEmpty();
    }

    // Ràng buộc thi công của quyết định 12: tài khoản đã xoá mềm bị bỏ qua. Xoá đặt email về null ở một lượt lưu SAU lượt đánh dấu
    // xoá — lượt đó không được sinh thêm dòng *sửa* sau dòng *xoá* (giải phóng email là một phần của dòng xoá, ADR-0154 quyết định 3).
    [Fact]
    public async Task TheDeleteFlow_WritesOneDeleteRow_AndNoUpdateRow_EvenWhenTheEmailIsClearedInALaterSave()
    {
        var (db, users) = Build();
        await using var _ = db;
        var user = TrackedUser(db);

        user.MarkDeleted();
        (await users.UpdateSecurityStampAsync(user)).Succeeded.ShouldBeTrue();
        user.Email = null;
        user.NormalizedEmail = null;
        await db.SaveChangesAsync();

        user.Email.ShouldBeNull("chống test rỗng: email thật sự đã đổi ở lượt lưu sau");
        ActionCodes.ShouldBe(["core.user.delete"]);
    }

    [Fact]
    public async Task EditingAnAccountThatIsAlreadyDeleted_WritesNoUpdateRow()
    {
        var (db, users) = Build();
        await using var _ = db;
        var user = TrackedUser(db, deleted: true);

        user.ChangeFullName("Tên khác");
        user.Email = "khac@vd.vn";
        (await users.UpdateAsync(user)).Succeeded.ShouldBeTrue();

        ActionCodes.ShouldBeEmpty();
    }

    // Đối chứng dương — nếu các test "không ghi" ở trên xanh vì interceptor không ghi gì cả, test này đỏ.
    [Fact]
    public async Task APlainAccount_IsAudited_WhereTheDeletedOneIsNot()
    {
        var (db, users) = Build();
        await using var _ = db;
        var user = TrackedUser(db, deleted: false);

        user.Email = "khac@vd.vn";
        (await users.UpdateAsync(user)).Succeeded.ShouldBeTrue();

        ActionCodes.ShouldBe(["core.user.update"]);
    }

    // ---- core.user.permission_bypass_renounce --------------------------------------------------------------

    [Fact]
    public async Task RenouncingThePermissionBypass_WritesOneRenounceRow_OnTheAccountItself()
    {
        var (db, users) = Build();
        await using var _ = db;
        var user = TrackedUser(db, bypass: true);

        user.RenouncePermissionBypass();
        (await users.UpdateAsync(user)).Succeeded.ShouldBeTrue();

        user.HasPermissionBypass.ShouldBeFalse("chống test rỗng");
        ActionCodes.ShouldBe(["core.user.permission_bypass_renounce"]);
        var row = _capture.AuditRows.Single();
        row.TargetType.ShouldBe("core.user");
        row.TargetId.ShouldBe(user.Id.ToString());
        row.TargetDisplay.ShouldBe("Tên cũ");
    }

    // Chỉ chiều true → false. Lưu một tài khoản VẪN mang cờ (đổi stamp, khoá…) không sinh dòng từ bỏ.
    [Fact]
    public async Task SavingAnAccountThatStillCarriesTheFlag_WritesNoRenounceRow()
    {
        var (db, users) = Build();
        await using var _ = db;
        var user = TrackedUser(db, bypass: true);

        (await users.UpdateSecurityStampAsync(user)).Succeeded.ShouldBeTrue();
        user.MarkLockedByAdmin();
        (await users.UpdateAsync(user)).Succeeded.ShouldBeTrue();

        ActionCodes.ShouldNotContain("core.user.permission_bypass_renounce");
        ActionCodes.ShouldContain("core.user.lock", "chống test rỗng: lượt lưu có sinh dòng của nó");
    }
}
