using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Core.Infrastructure.Roles;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Core.Infrastructure.Identity;

// Hiện thực IUserAdminService — docs/contracts/users.md. Luật nghiệp vụ phụ thuộc dữ liệu chéo
// (leo thang đặc quyền, tự khoá mình…) đã được UserPrivilegeGuard duyệt Ở HANDLER trước khi tới
// đây (docs/contracts/users.md §2) — service này chỉ còn: trùng unique cấp DỮ LIỆU (email khi sửa),
// vai trò được gán đã bị xoá đồng thời (kiểm lại dưới khoá dòng — RoleRowLocks), thao tác ghi qua UserManager, và dịch
// lỗi Identity.
internal sealed class UserAdminService(
    UserManager<AppUser> userManager,
    CoreDbContext db)
    : IUserAdminService
{
    // Id các tài khoản CreateAsync của chính instance này đã tạo thành công — căn cứ duy nhất của GrantInitialRolesAsync.
    // Service là Scoped (một instance cho một request), nên tập này sống đúng bằng đơn vị công việc. Không dựa vào
    // ChangeTracker: sau SaveChanges của UserStore.CreateAsync, tài khoản vừa tạo nằm ở trạng thái Unchanged — y hệt một
    // tài khoản cũ vừa được đọc có theo dõi (FindByIdAsync), nên "có trong bộ theo dõi" không phân biệt được hai ca.
    private readonly HashSet<Guid> _createdByThisService = [];

    public async Task<Result<Guid>> CreateAsync(CreateUserInput input, CancellationToken ct)
    {
        var user = AppUser.NewAccount(input.UserName, input.Email, input.FullName);

        var identityResult = await userManager.CreateAsync(user, input.TempPassword);
        if (!identityResult.Succeeded)
            return Result.Failure<Guid>(MapFailure(identityResult.Errors, user, UserErrors.CreateFailed));

        _createdByThisService.Add(user.Id);
        return Result.Success(user.Id);
    }

    // Phép so-và-đổi token (ADR-0082) là câu UPDATE có điều kiện của UserManager.UpdateAsync: WHERE concurrency_stamp = <stamp vừa
    // đọc> và đặt stamp mới trong CÙNG câu. Nó là câu GHI đầu tiên của thao tác — chỉ câu đặt thời hạn chờ khoá (LockTimeout)
    // đứng trước — và chạy trước mọi thay đổi app_user_role, kể cả khi tập vai trò đích bằng tập hiện có. Câu UPDATE giữ khoá dòng
    // tài khoản tới hết transaction: lượt sửa thứ hai chờ ở chính câu đó, tối đa bằng thời hạn LockTimeout, rồi PostgreSQL đánh
    // giá lại WHERE trên bản dòng vừa commit — stamp đã đổi ⇒ 0 dòng ⇒ ConcurrencyFailure ⇒ 409. Lượt sau không bao giờ tới được
    // lệnh INSERT vào khoá chính (user_id, role_id), nên không còn 500. Đọc tập vai trò hiện có SAU câu đó thấy đúng tập lượt
    // trước vừa commit.
    //
    // Vai trò được THÊM bị khoá dòng (FOR KEY SHARE) SAU phép so-và-đổi và TRƯỚC khi thêm dòng — nợ E17, cặp khoá với đường xoá
    // vai trò ở RoleRowLocks: vai trò vừa bị xoá ⇒ 422 ROLE_NOT_FOUND, không phải 23503 ⇒ 500. Vai trò bị GỠ không cần khoá: lượt
    // xoá đếm người mang dưới khoá của nó, thấy dòng còn đó ⇒ IN_USE, không cascade.
    //
    // Thay đổi vai trò đi qua ChangeTracker (luật S21): TransactionBehavior lưu chúng ở cuối lệnh, và AuditLogInterceptor sinh dòng
    // core.user.role_assign — bên cạnh dòng core.user.update của lượt lưu hồ sơ (users.md §7 mục "Nhật ký kiểm toán").
    public async Task<Result> UpdateAsync(Guid userId, UpdateUserInput input, CancellationToken ct)
    {
        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null)
            return Result.Failure(UserErrors.NotFound);

        var normalizedEmail = input.Email.Trim().ToUpperInvariant();
        var emailTakenByAnother = await db.Users
            .AnyAsync(u => u.Id != userId && u.NormalizedEmail == normalizedEmail, ct);
        if (emailTakenByAnother)
            return Result.Failure(UserErrors.EmailDuplicated.WithParams(("Email", input.Email)));

        if (!IdentityConcurrency.VersionMatches(user, input.Version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        user.Email = input.Email;
        user.ChangeFullName(input.FullName);

        // Thời hạn chờ phải có TRƯỚC câu UPDATE giữ khoá đầu tiên (06-concurrency-control.md §7 quy tắc 3). Command luôn chạy trong
        // TransactionBehavior; thiếu transaction thì khoá dòng nhả ngay sau câu lệnh — phần đổi vai trò bên dưới từ chối chạy
        // (RoleRowLocks) thay vì ghi dở.
        if (db.Database.CurrentTransaction is not null)
            await LockTimeout.SetForCurrentTransactionAsync(db, ct);

        var identityResult = await userManager.UpdateAsync(user);
        if (!identityResult.Succeeded)
        {
            var conflict = IdentityConcurrency.DetectConflict(identityResult);
            return conflict is not null
                ? Result.Failure(conflict)
                : Result.Failure(MapFailure(identityResult.Errors, user, UserErrors.UpdateFailed));
        }

        var currentRoleIds = await db.UserRoles
            .Where(ur => ur.UserId == userId)
            .Select(ur => ur.RoleId)
            .ToListAsync(ct);

        var desired = input.RoleIds.ToHashSet();
        var current = currentRoleIds.ToHashSet();

        var toRemove = current.Except(desired).ToList();
        // Theo thứ tự payload — vai trò vắng mặt ĐẦU TIÊN quyết định messageParams, như phép kiểm của handler.
        var toAdd = input.RoleIds.Distinct().Where(id => !current.Contains(id)).ToList();

        var missing = await FirstMissingRoleAsync(toAdd, ct);
        if (missing is { } missingRoleId)
            return Result.Failure(UserErrors.RoleNotFound.WithParams(("RoleId", missingRoleId)));

        if (toRemove.Count > 0)
        {
            var rowsToRemove = await db.UserRoles
                .Where(ur => ur.UserId == userId && toRemove.Contains(ur.RoleId))
                .ToListAsync(ct);
            db.UserRoles.RemoveRange(rowsToRemove);
        }

        // TenantId gán bằng interceptor lúc Added (docs/quy-uoc/be-entity-domain.md §5.1) — không gán tay ở đây.
        foreach (var roleId in toAdd)
            db.UserRoles.Add(new AppUserRole { UserId = userId, RoleId = roleId });

        return Result.Success();
    }

    public Task<Result> LockAsync(Guid userId, string? version, CancellationToken ct)
        => SetLockoutAsync(userId, version, locked: true, ct);

    public Task<Result> UnlockAsync(Guid userId, string? version, CancellationToken ct)
        => SetLockoutAsync(userId, version, locked: false, ct);

    public async Task<Result> ResetPasswordAsync(Guid userId, string tempPassword, string? version, CancellationToken ct)
    {
        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null)
            return Result.Failure(UserErrors.NotFound);

        if (!IdentityConcurrency.VersionMatches(user, version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        user.RequirePasswordChange();

        var removeResult = await userManager.RemovePasswordAsync(user);
        if (!removeResult.Succeeded)
        {
            var conflict = IdentityConcurrency.DetectConflict(removeResult);
            return Result.Failure(conflict ?? UserErrors.ResetPasswordFailed);
        }

        var addResult = await userManager.AddPasswordAsync(user, tempPassword);
        if (!addResult.Succeeded)
            return Result.Failure(MapFailure(addResult.Errors, user, UserErrors.ResetPasswordFailed));

        // Mọi phiên đang mở của tài khoản đích bị chấm dứt ở request kế tiếp — docs/contracts/users.md §9. Hỏng thì trả thất
        // bại: trả thành công thì TransactionBehavior lưu tiếp sau một lượt lưu hỏng (ADR-0092 điều kiện a).
        var stampResult = await userManager.UpdateSecurityStampAsync(user);
        if (!stampResult.Succeeded)
            return Result.Failure(IdentityConcurrency.DetectConflict(stampResult) ?? UserErrors.ResetPasswordFailed);

        return Result.Success();
    }

    // Xoá mềm — docs/contracts/users.md §10 mục "Ghi chú — xoá làm gì", ADR-0154 quyết định 2. Luật 6 đã duyệt ở handler.
    // Tài khoản đã xoá vắng ở FindByIdAsync (bộ lọc SoftDeleteKey) ⇒ NOT_FOUND, như tài khoản không có.
    public async Task<Result> DeleteAsync(Guid userId, CancellationToken ct)
    {
        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null)
            return Result.Failure(UserErrors.NotFound);

        // Gỡ mọi vai trò QUA ChangeTracker — luật S21: AuditLogInterceptor sinh đúng một dòng core.user.role_assign (revoked là
        // các vai trò vừa gỡ) trong cùng lượt lưu của lệnh ghi Identity bên dưới. ExecuteDelete thì interceptor không thấy
        // (users.md §7 mục "Nhật ký kiểm toán" điểm 3). Vai trò còn gắn thì tài khoản đã xoá vẫn bị đếm ở CORE.ROLE.IN_USE.
        var roleRows = await db.UserRoles.Where(ur => ur.UserId == userId).ToListAsync(ct);
        db.UserRoles.RemoveRange(roleRows);

        user.MarkDeleted();

        // MỘT lệnh ghi Identity mang ba thay đổi đầu — is_deleted, vai trò gỡ, security stamp mới: UserStore.UpdateAsync lưu mọi
        // thứ đang theo dõi, và câu UPDATE so concurrency_stamp đọc lúc FindByIdAsync — lượt ghi khác chen giữa ⇒
        // ConcurrencyFailure ⇒ 409, transaction không commit. Stamp mới ⇒ phiên đang mở của tài khoản trả 401 ở request kế tiếp.
        // Hỏng thì dừng ngay, không ghi gì thêm (luật E20).
        var stampResult = await userManager.UpdateSecurityStampAsync(user);
        if (!stampResult.Succeeded)
            return Result.Failure(IdentityConcurrency.DetectConflict(stampResult) ?? UserErrors.DeleteFailed);

        // Giải phóng email cho tài khoản tạo lại — ADR-0154 quyết định 3. SAU lệnh ghi Identity, không qua UserManager: bộ kiểm
        // người dùng (RequireUniqueEmail) từ chối email rỗng. Thay đổi nằm trong bộ theo dõi; TransactionBehavior lưu nó ở cuối
        // lệnh, cùng transaction. Lượt lưu đó không xung đột được: câu UPDATE ở trên giữ khoá dòng tài khoản tới hết transaction.
        user.Email = null;
        user.NormalizedEmail = null;

        return Result.Success();
    }

    public async Task<Result> GrantInitialRolesAsync(Guid newUserId, IReadOnlyCollection<Guid> roleIds, CancellationToken ct)
    {
        // Chỉ tài khoản do CreateAsync của chính instance này tạo. Mọi tài khoản khác — kể cả một tài khoản cũ đang nằm trong
        // bộ theo dõi — là tài khoản đã tồn tại: đường đó PHẢI đi qua UpdateAsync và phép so token (ADR-0082, "Dấu hiệu
        // quyết định này bắt đầu sai").
        if (!_createdByThisService.Contains(newUserId))
            throw new InvalidOperationException(
                $"GrantInitialRolesAsync chỉ dành cho tài khoản vừa tạo bằng CreateAsync trong cùng đơn vị công việc; {newUserId} " +
                "không phải — đổi vai trò của tài khoản đã có đi qua UpdateAsync.");

        var toAdd = roleIds.Distinct().ToList();

        // Cùng khoá với UpdateAsync, cùng lý do (nợ E17): mọi vai trò của tài khoản mới đều là vai trò được THÊM.
        var missing = await FirstMissingRoleAsync(toAdd, ct);
        if (missing is { } missingRoleId)
            return Result.Failure(UserErrors.RoleNotFound.WithParams(("RoleId", missingRoleId)));

        foreach (var roleId in toAdd)
            db.UserRoles.Add(new AppUserRole { UserId = newUserId, RoleId = roleId });

        return Result.Success();
    }

    // Khoá dòng các vai trò sắp được thêm (RoleRowLocks.LockForAssignAsync — theo thứ tự id) rồi trả vai trò ĐẦU TIÊN theo
    // thứ tự của danh sách truyền vào mà không còn tồn tại; null nếu đủ cả. Danh sách rỗng thì không khoá, không SQL.
    private async Task<Guid?> FirstMissingRoleAsync(IReadOnlyList<Guid> toAdd, CancellationToken ct)
    {
        if (toAdd.Count == 0)
            return null;

        var existing = await RoleRowLocks.LockForAssignAsync(db, toAdd, ct);
        foreach (var roleId in toAdd)
        {
            if (!existing.Contains(roleId))
                return roleId;
        }

        return null;
    }

    private async Task<Result> SetLockoutAsync(Guid userId, string? version, bool locked, CancellationToken ct)
    {
        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null)
            return Result.Failure(UserErrors.NotFound);

        if (!IdentityConcurrency.VersionMatches(user, version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        if (locked)
            user.MarkLockedByAdmin();
        else
            user.ClearAdminLock();

        var lockoutEnd = locked ? DateTimeOffset.MaxValue : (DateTimeOffset?)null;
        var identityResult = await userManager.SetLockoutEndDateAsync(user, lockoutEnd);
        if (!identityResult.Succeeded)
        {
            var conflict = IdentityConcurrency.DetectConflict(identityResult);
            return Result.Failure(conflict ?? UserErrors.LockFailed);
        }

        // Đổi security stamp tường minh CHỈ khi khoá — mở khoá KHÔNG đổi stamp
        // (docs/contracts/users.md §8 "Ghi chú"). Hỏng thì trả thất bại, như ResetPasswordAsync.
        if (locked)
        {
            var stampResult = await userManager.UpdateSecurityStampAsync(user);
            if (!stampResult.Succeeded)
                return Result.Failure(IdentityConcurrency.DetectConflict(stampResult) ?? UserErrors.LockFailed);
        }

        return Result.Success();
    }

    // Ánh xạ mã Identity thô → catalog qua IdentityErrorMapper (docs/contracts/auth.md §6 "Ghi chú"). Khoá dự phòng
    // "$record" cho mã không quy được cho một ô nhập của card users.md. rejectedUser: tài khoản vừa đưa vào UserManager —
    // nguồn tham số UserName/Email của nhánh trùng lặp (hai người tạo/sửa cùng lúc lọt qua phép kiểm trước của handler).
    private Error MapFailure(IEnumerable<IdentityError> errors, AppUser rejectedUser, Error rootError)
        => rootError.WithFieldErrors(IdentityErrorMapper.ToFieldErrors(
            errors, rejectedUser, userManager.Options.Password, subject => subject switch
            {
                IdentityErrorMapper.Subject.UserName => "UserName",
                IdentityErrorMapper.Subject.Email => "Email",
                IdentityErrorMapper.Subject.NewPassword => "TempPassword",
                _ => "$record",
            }));
}
