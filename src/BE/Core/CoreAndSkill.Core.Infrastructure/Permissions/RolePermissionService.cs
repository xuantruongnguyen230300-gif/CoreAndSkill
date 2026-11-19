using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Domain.Permissions;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Core.Infrastructure.Roles;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Core.Infrastructure.Permissions;

// Hiện thực IRolePermissionService — docs/contracts/permissions.md §4, §6; ADR-0159 quyết định 10. Mọi phép kiểm ở §6 chạy
// TRƯỚC bất kỳ lệnh ghi role_permission nào (§6 "Ghi chú": mã lỗi trả về mà bảng vẫn đổi là vô nghĩa).
internal sealed class RolePermissionService(CoreDbContext db, TimeProvider timeProvider, ICurrentUser currentUser)
    : IRolePermissionService
{
    public async Task<RolePermissionsDto?> GetAsync(Guid roleId, CancellationToken ct)
    {
        var role = await db.Roles
            .Where(r => r.Id == roleId)
            .Select(r => new { r.Id, r.ConcurrencyStamp })
            .SingleOrDefaultAsync(ct);
        if (role is null)
            return null;

        var catalog = await GetGrantableCatalogAsync(ct);

        var grantedIds = (await db.RolePermissions
                .Where(rp => rp.RoleId == roleId)
                .Select(rp => rp.PermissionId)
                .ToListAsync(ct))
            .ToHashSet();

        var screens = catalog
            .GroupBy(p => new { p.ResourceKey, p.ResourceNameKey, p.ModuleKey, p.ResourceDisplayOrder })
            .OrderBy(g => g.Key.ModuleKey is null ? 0 : 1)
            .ThenBy(g => g.Key.ModuleKey, StringComparer.Ordinal)
            .ThenBy(g => g.Key.ResourceDisplayOrder)
            .ThenBy(g => g.Key.ResourceKey, StringComparer.Ordinal)
            .Select(g => new RolePermissionScreenDto(
                g.Key.ResourceKey, g.Key.ResourceNameKey, g.Key.ModuleKey, g.Key.ResourceDisplayOrder,
                g.OrderBy(p => StandardPermissionActions.OrderOf(p.Action))
                    .ThenBy(p => p.DisplayOrder)
                    .ThenBy(p => p.Code, StringComparer.Ordinal)
                    .Select(p => new RolePermissionActionDto(
                        p.Id, p.Code, p.Action, p.NameKey, StandardPermissionActions.IsStandard(p.Action), grantedIds.Contains(p.Id)))
                    .ToList()))
            .ToList();

        return new RolePermissionsDto(role.Id, role.ConcurrencyStamp ?? string.Empty, screens);
    }

    public async Task<Result<string>> ReplaceAsync(
        Guid roleId, string? expectedVersion, IReadOnlyDictionary<Guid, bool> entries, CancellationToken ct)
    {
        // Ngoài transaction, khoá dòng nhả ngay sau câu lệnh và token đã đổi dù phần ghi sau đó hỏng. Lỗi lập trình: command
        // luôn chạy trong TransactionBehavior.
        if (db.Database.CurrentTransaction is null)
            throw new InvalidOperationException(
                "RolePermissionService.ReplaceAsync phải chạy trong transaction của người gọi (TransactionBehavior).");

        // Khoá dòng vai trò (FOR KEY SHARE) TRƯỚC mọi câu đọc — nợ E17, cặp khoá với lượt xoá vai trò (RoleRowLocks). Vai trò
        // bị xoá trước khoá thì không có trong tập ⇒ 404; lượt xoá tới sau khoá thì chờ lượt này commit. Hai lượt lưu cùng
        // vai trò không chờ nhau ở đây (FOR KEY SHARE không xung đột nhau): chúng xếp hàng ở câu so-và-đổi token bên dưới.
        var locked = await RoleRowLocks.LockForAssignAsync(db, [roleId], ct);
        if (!locked.Contains(roleId))
            return Result.Failure<string>(RoleErrors.NotFound);

        var catalog = await GetGrantableCatalogAsync(ct);
        var catalogIds = catalog.Select(p => p.Id).ToHashSet();

        // Khoá không tồn tại HOẶC là khoá đặc quyền (không có trong catalog cấp được) — cùng một mã, luật S33.
        foreach (var permissionId in entries.Keys)
        {
            if (!catalogIds.Contains(permissionId))
                return Result.Failure<string>(PermissionErrors.NotFound.WithParams(("PermissionId", permissionId)));
        }

        if (catalogIds.Except(entries.Keys).Any())
            return Result.Failure<string>(PermissionErrors.EntriesIncomplete);

        // So-và-đổi token của VAI TRÒ bằng MỘT câu UPDATE có điều kiện, trước mọi thay đổi role_permission (permissions.md §3
        // luật 2). Câu UPDATE giữ khoá dòng vai trò tới hết transaction: lượt thứ hai chờ ở chính nó, rồi PostgreSQL đánh giá lại
        // WHERE trên bản dòng vừa commit — token đã đổi ⇒ 0 dòng ⇒ 409. Thời hạn chờ đã đặt ở RoleRowLocks.LockForAssignAsync
        // (cùng transaction), TRƯỚC câu này. null không bao giờ khớp — và EF dịch "== null" thành IS NULL nên phải chặn trước.
        if (expectedVersion is null)
            return Result.Failure<string>(CommonErrors.ConcurrencyConflict);

        var newStamp = Guid.NewGuid().ToString();
        var now = timeProvider.GetUtcNow();
        var actor = currentUser.UserName ?? SystemActor.UserName;

        var claimed = await db.Roles
            .Where(r => r.Id == roleId && r.ConcurrencyStamp == expectedVersion)
            .ExecuteUpdateAsync(s => s
                .SetProperty(r => r.ConcurrencyStamp, newStamp)
                .SetProperty(r => r.UpdatedAt, (DateTimeOffset?)now)
                .SetProperty(r => r.UpdatedBy, actor), ct);
        if (claimed != 1)
            return Result.Failure<string>(CommonErrors.ConcurrencyConflict);

        var currentGrants = await db.RolePermissions.Where(rp => rp.RoleId == roleId).ToListAsync(ct);

        // Bất biến đường sửa: vai trò hệ thống không mất khoá gốc core.role.grant (ADR-0051).
        var grantId = catalog.Where(p => p.Code == CorePermissions.RoleGrant).Select(p => p.Id).SingleOrDefault();
        if (grantId != Guid.Empty
            && entries.TryGetValue(grantId, out var grantWanted) && !grantWanted
            && currentGrants.Any(rp => rp.PermissionId == grantId)
            && await db.Roles.Where(r => r.Id == roleId).Select(r => r.IsSystem).SingleAsync(ct))
        {
            return Result.Failure<string>(PermissionErrors.SystemRoleCannotLoseGrant);
        }

        // Mọi phép kiểm đã qua — TỪ ĐÂY mới chạm role_permission. Chỉ xét khoá CẤP ĐƯỢC: một dòng cấp khoá đặc quyền chèn bằng
        // SQL tay không bị thu hồi ở đây (vô hại — bộ kiểm quyền bỏ qua nó) và không được tính vào token.
        var currentIds = currentGrants.Where(rp => catalogIds.Contains(rp.PermissionId)).ToList();
        var currentIdSet = currentIds.Select(rp => rp.PermissionId).ToHashSet();
        var desiredIds = entries.Where(e => e.Value).Select(e => e.Key).ToHashSet();

        // Ô chỉ đổi bằng thêm dòng (cấp) và xoá mềm (thu) — luật S18, ADR-0054.
        foreach (var row in currentIds.Where(rp => !desiredIds.Contains(rp.PermissionId)))
            row.IsDeleted = true;

        foreach (var permissionId in desiredIds.Where(id => !currentIdSet.Contains(id)))
            db.RolePermissions.Add(RolePermission.Create(roleId, permissionId).Value);

        return Result.Success(newStamp);
    }

    private sealed record CatalogRow(
        Guid Id, string Code, string ResourceKey, string ResourceNameKey, string NameKey, string Action,
        string? ModuleKey, int ResourceDisplayOrder, int DisplayOrder);

    // Mọi khoá CẤP ĐƯỢC qua vai trò, dựng từ DANH MỤC (không từ bảng cấp quyền, không từ menu — permissions.md §2 điểm 2).
    // Khoá đặc quyền bị loại ở đây: một chỗ cho cả GET lẫn PUT.
    private async Task<List<CatalogRow>> GetGrantableCatalogAsync(CancellationToken ct)
    {
        var rows = await (
            from p in db.Permissions
            join res in db.PermissionResources on p.ResourceKey equals res.Key
            select new CatalogRow(
                p.Id, p.Code, p.ResourceKey, res.NameKey, p.NameKey, p.Action, res.ModuleKey, res.DisplayOrder, p.DisplayOrder))
            .ToListAsync(ct);

        return rows.Where(r => !PrivilegedPermissions.IsPrivileged(r.Code)).ToList();
    }
}
