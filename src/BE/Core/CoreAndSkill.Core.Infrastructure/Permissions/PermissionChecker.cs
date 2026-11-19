using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Infrastructure.Identity;
using CoreAndSkill.Core.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Core.Infrastructure.Permissions;

// docs/quy-uoc/be-api-controller.md §4.2, §4.3. Cờ has_permission_bypass là nhánh DUY NHẤT bỏ qua
// ma trận — đọc ở ĐÚNG MỘT CHỖ trong toàn hệ (docs/adr/0021-hai-co-dac-quyen-la-hai-cot-loai-tru.md).
// Tập quyền hiệu lực RỖNG là dữ liệu trung thực, không phải lỗi: tài khoản không giữ vai trò nào.
//
// Khoá ĐẶC QUYỀN (PrivilegedPermissions, luật S33): nhánh bypass trả toàn danh mục TRỪ chúng; nhánh vai trò bỏ qua chúng dù có
// dòng role_permission; chỉ tài khoản vận hành có đúng core.tenant.manage — cờ vận hành không phải một quyền trong ma trận, và
// tài khoản đó không mang vai trò (M9).
//
// Tài khoản vận hành ĐANG LÀM VIỆC trong một đơn vị (ADR-0159 quyết định 19, tenants.md §7) có TOÀN DANH MỤC, kể cả khoá đặc quyền —
// để vẫn thấy mục Đơn vị. Quyết định từ phiên (IOperatorWorkSession, đọc claim đã kiểm cờ vận hành), KHÔNG từ dòng tài khoản: tài
// khoản vận hành không có dòng ở đơn vị đang làm việc nên truy vấn theo đơn vị hiện hành không thấy nó. Chỉ áp cho CHÍNH người đang gọi
// (userId trùng ICurrentUser.UserId): khi luật 5, 6 hỏi tập quyền của đích thì đích vẫn tính theo dữ liệu.
internal sealed class PermissionChecker(
    CoreDbContext db, IOperatorWorkSession? workSession = null, ICurrentUser? currentUser = null) : IPermissionChecker
{
    public async Task<bool> HasPermissionAsync(Guid userId, string permissionKey, CancellationToken ct)
    {
        var effective = await GetEffectivePermissionsAsync(userId, ct);
        return effective.Contains(permissionKey);
    }

    public async Task<IReadOnlySet<string>> GetEffectivePermissionsAsync(Guid userId, CancellationToken ct)
    {
        if (workSession?.Current is not null && currentUser?.UserId == userId)
        {
            var everything = await db.Permissions.Select(p => p.Code).ToListAsync(ct);
            return everything.ToHashSet(StringComparer.Ordinal);
        }

        var flags = await db.Users
            .Where(u => u.Id == userId)
            .Select(u => new { u.HasPermissionBypass, u.IsSystemOperator })
            .SingleOrDefaultAsync(ct);

        if (flags is { HasPermissionBypass: true })
        {
            var all = await db.Permissions.Select(p => p.Code).ToListAsync(ct);
            return all.Where(code => !PrivilegedPermissions.IsPrivileged(code)).ToHashSet(StringComparer.Ordinal);
        }

        // Khu Đơn vị là việc DUY NHẤT của tài khoản vận hành ngoài chế độ làm việc (ADR-0159 quyết định 19) — nó không giữ vai trò.
        if (flags is { IsSystemOperator: true })
            return new HashSet<string>([CorePermissions.TenantManage], StringComparer.Ordinal);

        var roleIds = await db.UserRoles
            .Where(ur => ur.UserId == userId)
            .Select(ur => ur.RoleId)
            .ToListAsync(ct);

        if (roleIds.Count == 0)
            return new HashSet<string>(StringComparer.Ordinal);

        var codes = await (
            from rp in db.RolePermissions
            where roleIds.Contains(rp.RoleId)
            join p in db.Permissions on rp.PermissionId equals p.Id
            select p.Code)
            .Distinct()
            .ToListAsync(ct);

        return codes.Where(code => !PrivilegedPermissions.IsPrivileged(code)).ToHashSet(StringComparer.Ordinal);
    }

    // MỘT câu cho cả danh sách — số câu SQL không tăng theo số vai trò (PermissionSetQueryCountTests). Khoá đặc quyền bị bỏ qua
    // ở đây như ở nhánh vai trò của GetEffectivePermissionsAsync: luật chống leo thang so tập này với tập của người gọi.
    public async Task<IReadOnlyDictionary<Guid, IReadOnlySet<string>>> GetPermissionsForRolesAsync(
        IReadOnlyCollection<Guid> roleIds, CancellationToken ct)
    {
        var ids = roleIds.Distinct().ToList();
        if (ids.Count == 0)
            return new Dictionary<Guid, IReadOnlySet<string>>();

        var rows = await (
            from rp in db.RolePermissions
            where ids.Contains(rp.RoleId)
            join p in db.Permissions on rp.PermissionId equals p.Id
            select new { rp.RoleId, p.Code })
            .Distinct()
            .ToListAsync(ct);

        var byRole = rows
            .Where(r => !PrivilegedPermissions.IsPrivileged(r.Code))
            .ToLookup(r => r.RoleId, r => r.Code);
        return ids.ToDictionary(id => id, IReadOnlySet<string> (id) => byRole[id].ToHashSet(StringComparer.Ordinal));
    }
}
