using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Infrastructure.Identity;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Users;

// Vai trò ban đầu của tài khoản vừa tạo — docs/contracts/users.md §5, UserAdminService.GrantInitialRolesAsync trên CoreDbContext
// THẬT, không database (OfflineCoreDbContext + SqlRecorder). Phép so-và-đổi token của PUT /users/{id} mang vai trò
// (ADR-0159 quyết định 12) chứng minh ở UserConcurrencyTokenTests (không database) và UserUpdateWithRolesDatabaseTests
// (RequiresDocker); tệp này giữ đúng nhánh KHÔNG token.
public sealed class UserRoleAssignmentVersionTests
{

    private readonly Guid _tenantId = Guid.NewGuid();
    private readonly Guid _userId = Guid.NewGuid();

    private static UserAdminService Service(CoreDbContext db)
    {
        var currentUser = Substitute.For<ICurrentUser>();
        currentUser.UserName.Returns("quantri");
        var store = new UserStore<AppUser, AppRole, CoreDbContext, Guid, AppUserClaim, AppUserRole, AppUserLogin, AppUserToken, AppRoleClaim>(db);
        var manager = new UserManager<AppUser>(
            store, Options.Create(new IdentityOptions()), new PasswordHasher<AppUser>(), [], [], new UpperInvariantLookupNormalizer(),
            new IdentityErrorDescriber(), null!, NullLogger<UserManager<AppUser>>.Instance);

        return new UserAdminService(manager, db);
    }

    // Đường của POST /users (§5): tài khoản do CreateAsync của CHÍNH service này tạo — không token, một dòng cho mỗi vai trò
    // khác nhau. SaveCapture chặn lượt SaveChanges của UserStore.CreateAsync trước database và chấp nhận thay đổi, như một
    // lượt lưu thành công: tài khoản vừa tạo nằm lại trong bộ theo dõi ở trạng thái Unchanged. Câu SQL duy nhất là phần khoá
    // dòng vai trò (nợ E17 — UserRoleAssignmentLockOrderTests); không có câu so-và-đổi token nào trên core.app_user.
    [Fact]
    public async Task GrantInitialRoles_ForAnAccountCreatedByThisService_StagesOneRowPerDistinctRole_WithoutATokenClaim()
    {
        var roleId = Guid.NewGuid();
        var lockedRoles = new System.Data.DataTable();
        lockedRoles.Columns.Add("Value", typeof(Guid));
        lockedRoles.Rows.Add(roleId);
        var recorder = new SqlRecorder(readers: [lockedRoles]);
        await using var db = OfflineCoreDbContext.Create(_tenantId, [.. recorder.Interceptors, new SaveCapture()]);
        await using var transaction = await db.Database.BeginTransactionAsync();
        var service = Service(db);
        var created = await service.CreateAsync(NewAccountInput("an", "an@dv.vn"), CancellationToken.None);
        created.IsSuccess.ShouldBeTrue(created.Error?.Code);

        var result = await service.GrantInitialRolesAsync(created.Value, [roleId, roleId], CancellationToken.None);

        result.IsSuccess.ShouldBeTrue();
        db.ChangeTracker.Entries<AppUserRole>().ShouldHaveSingleItem().State.ShouldBe(EntityState.Added);
        recorder.Executed.ShouldNotContain(sql => sql.StartsWith("UPDATE core.app_user ", StringComparison.Ordinal));
        recorder.Executed.ShouldAllBe(sql => !sql.Contains("core.app_user_role", StringComparison.Ordinal));
    }

    // Tài khoản cũ vừa được đọc CÓ theo dõi (FindByIdAsync) nằm trong ChangeTracker ở trạng thái Unchanged — đúng trạng thái
    // của một tài khoản vừa tạo sau SaveChanges, nên "có trong bộ theo dõi" không phân biệt được hai ca. Service đã tạo một
    // tài khoản KHÁC trong phạm vi này: phép chặn phải theo đúng Id, không theo "đã từng tạo gì đó". Ném, không dàn dựng gì —
    // đổi vai trò của tài khoản đã có đi qua UpdateAsync và phép so token (ADR-0082).
    [Fact]
    public async Task GrantInitialRoles_ForAnExistingAccountTrackedInThisScope_Throws_AndStagesNothing()
    {
        await using var db = OfflineCoreDbContext.Create(_tenantId, [.. new SqlRecorder().Interceptors, new SaveCapture()]);
        var service = Service(db);
        var created = await service.CreateAsync(NewAccountInput("an", "an@dv.vn"), CancellationToken.None);
        created.IsSuccess.ShouldBeTrue(created.Error?.Code);
        var existing = AppUser.NewAccount("binh", "binh@dv.vn", "Trần Văn Bình");
        db.Attach(existing); // như sau userManager.FindByIdAsync: đọc có theo dõi, trạng thái Unchanged
        db.Entry(existing).State.ShouldBe(EntityState.Unchanged);

        await Should.ThrowAsync<InvalidOperationException>(
            () => service.GrantInitialRolesAsync(existing.Id, [Guid.NewGuid()], CancellationToken.None));

        db.ChangeTracker.Entries<AppUserRole>().ShouldBeEmpty();
    }

    // Không phải đường vòng qua phép so token: tài khoản không do phạm vi này tạo thì ném, không dàn dựng gì.
    [Fact]
    public async Task GrantInitialRoles_ForAnAccountNotCreatedInThisScope_Throws_AndStagesNothing()
    {
        await using var db = OfflineCoreDbContext.Create(_tenantId, new SqlRecorder().Interceptors);

        await Should.ThrowAsync<InvalidOperationException>(
            () => Service(db).GrantInitialRolesAsync(_userId, [Guid.NewGuid()], CancellationToken.None));

        db.ChangeTracker.Entries<AppUserRole>().ShouldBeEmpty();
    }

    private static CreateUserInput NewAccountInput(string userName, string email)
        => new(userName, email, "Nguyễn Văn An", "MatKhauTam!2026");
}
