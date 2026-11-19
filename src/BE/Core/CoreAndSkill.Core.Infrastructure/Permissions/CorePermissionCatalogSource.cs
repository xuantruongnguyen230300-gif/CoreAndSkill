using CoreAndSkill.Core.Application.Permissions;

namespace CoreAndSkill.Core.Infrastructure.Permissions;

// Danh mục khoá quyền của CHÍNH Core — nguồn C# đối chiếu hai chiều với dòng seed trong migration
// (luật B7, cổng: src/BE/Tests/CoreAndSkill.ArchTests/PermissionSeedParityTests.cs). Danh mục đầy
// đủ, nguồn duy nhất: docs/database/schema-core.md §5.2. File này KHÔNG phải bản sao — nó là hiện
// thực C# của đúng danh mục đó.
//
// Một tài nguyên là MỘT MÀN HÌNH, một khoá là một thao tác của màn (ADR-0159, quyết định 1–3). display_order của khoá giữ
// nguyên giá trị đã seed ở database cho khoá giữ nguyên mã (read 10, lock 30, delete 35, reset-password 40, export 50) —
// API trả thao tác chuẩn trước, theo thứ tự chuẩn, rồi thao tác riêng theo display_order, nên số này chỉ phân xử trong mỗi nhóm.
internal sealed class CorePermissionCatalogSource : IPermissionCatalogSource
{
    public IReadOnlyCollection<PermissionResourceDefinition> GetResources() =>
    [
        new(CoreResourceKeys.User, "resource.core.user", ModuleKey: null, DisplayOrder: 10),
        new(CoreResourceKeys.Role, "resource.core.role", ModuleKey: null, DisplayOrder: 30),
        new(CoreResourceKeys.Audit, "resource.core.audit", ModuleKey: null, DisplayOrder: 40),
        // Tài nguyên của khoá đặc quyền — không có hàng trong bảng quyền của vai trò (S33).
        new(CoreResourceKeys.Tenant, "resource.core.tenant", ModuleKey: null, DisplayOrder: 100),
    ];

    public IReadOnlyCollection<PermissionDefinition> GetPermissions() =>
    [
        new(CorePermissions.UserRead, CoreResourceKeys.User, StandardPermissionActions.Read, "permission.core.user.read", 10),
        new(CorePermissions.UserCreate, CoreResourceKeys.User, StandardPermissionActions.Create, "permission.core.user.create", 20),
        new(CorePermissions.UserUpdate, CoreResourceKeys.User, StandardPermissionActions.Update, "permission.core.user.update", 25),
        new(CorePermissions.UserLock, CoreResourceKeys.User, "lock", "permission.core.user.lock", 30),
        new(CorePermissions.UserDelete, CoreResourceKeys.User, StandardPermissionActions.Delete, "permission.core.user.delete", 35),
        new(CorePermissions.UserResetPassword, CoreResourceKeys.User, "reset-password", "permission.core.user.reset-password", 40),
        new(CorePermissions.UserExport, CoreResourceKeys.User, StandardPermissionActions.Export, "permission.core.user.export", 50),
        new(CorePermissions.UserAssignRole, CoreResourceKeys.User, "assign-role", "permission.core.user.assign-role", 60),
        new(CorePermissions.RoleRead, CoreResourceKeys.Role, StandardPermissionActions.Read, "permission.core.role.read", 10),
        new(CorePermissions.RoleCreate, CoreResourceKeys.Role, StandardPermissionActions.Create, "permission.core.role.create", 20),
        new(CorePermissions.RoleUpdate, CoreResourceKeys.Role, StandardPermissionActions.Update, "permission.core.role.update", 30),
        new(CorePermissions.RoleDelete, CoreResourceKeys.Role, StandardPermissionActions.Delete, "permission.core.role.delete", 40),
        new(CorePermissions.RoleGrant, CoreResourceKeys.Role, "grant", "permission.core.role.grant", 50),
        new(CorePermissions.AuditRead, CoreResourceKeys.Audit, StandardPermissionActions.Read, "permission.core.audit.read", 10),
        new(CorePermissions.TenantManage, CoreResourceKeys.Tenant, "manage", "permission.core.tenant.manage", 10),
    ];
}
