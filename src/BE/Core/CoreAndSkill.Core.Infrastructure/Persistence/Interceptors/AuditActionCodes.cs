namespace CoreAndSkill.Core.Infrastructure.Persistence.Interceptors;

// Mã hành động của nhật ký kiểm toán — khuôn "<tài nguyên>.<hành động>", docs/database/schema-core.md
// §9.4, docs/wiki-core/be/10-data-retention.md §5.2. KHÔNG phải catalog Error (không đi ra HTTP,
// không cần ErrorType) — khai một chỗ để AuditLogInterceptor và ITenantProvisioningService dùng
// chung, tránh chuỗi literal rải rác.
internal static class AuditActionCodes
{
    public const string UserCreate = "core.user.create";

    // Sửa hồ sơ người dùng (họ tên, email) — docs/contracts/users.md §7 mục "Nhật ký kiểm toán": sửa có đổi vai trò sinh hai dòng,
    // core.user.update và core.user.role_assign (ADR-0159 quyết định 12). Ba đoạn như mọi mã audit; KHÔNG phải khoá quyền
    // core.user.update dù cùng chuỗi — hai danh mục khác nhau (mã nhật ký ↔ khoá phân quyền), như core.user.lock và core.user.delete.
    public const string UserUpdate = "core.user.update";
    public const string UserLock = "core.user.lock";
    public const string UserUnlock = "core.user.unlock";
    public const string UserPasswordChange = "core.user.password_change";

    // Tự bỏ cờ has_permission_bypass — ADR-0161 quyết định 13; docs/contracts/profile.md §3. Mã nhật ký, không phải khoá quyền.
    public const string UserPermissionBypassRenounce = "core.user.permission_bypass_renounce";

    // Xoá mềm tài khoản — ADR-0154 quyết định 2. Ba đoạn, KHÔNG phải khoá quyền core.user.delete dù cùng chuỗi: hai danh
    // mục khác nhau (mã nhật ký ↔ khoá phân quyền), như core.user.lock và core.user.export.
    public const string UserDelete = "core.user.delete";

    // Gán / gỡ vai trò của người dùng — docs/adr/0083-doi-vai-tro-nguoi-dung-luon-vao-nhat-ky-kiem-toan.md. Ba đoạn như mọi
    // mã audit; KHÔNG trùng khoá quyền core.user.role.assign (bốn đoạn).
    public const string UserRoleAssign = "core.user.role_assign";

    public const string RoleCreate = "core.role.create";
    public const string RoleRename = "core.role.rename";
    public const string RoleDelete = "core.role.delete";

    public const string PermissionMatrixUpdate = "core.permission.matrix_update";

    public const string TenantCreate = "core.tenant.create";
    public const string TenantActivate = "core.tenant.activate";
    public const string TenantDeactivate = "core.tenant.deactivate";
    public const string TenantAdminRecoveryReset = "core.tenant.admin_recovery_reset";
    public const string TenantAdminCreate = "core.tenant.admin_create";

    // Tài khoản vận hành vào / ra chế độ làm việc trong một đơn vị — ADR-0159 quyết định 19, docs/contracts/tenants.md §7. Hai dòng
    // mỗi lần (§5): ở đơn vị hệ thống của người gọi và ở đơn vị đích, dòng sau đánh dấu xuyên đơn vị.
    public const string TenantEnter = "core.tenant.enter";
    public const string TenantLeave = "core.tenant.leave";

    // `core seed-tenant-defaults` thêm dòng cho một đơn vị đã có — ADR-0157 quyết định 16. Một dòng cho mỗi đơn vị có dòng
    // thêm; after_value mang ba con số (vai trò, ánh xạ quyền, mục menu).
    public const string TenantSeedDefaults = "core.tenant.seed_defaults";
}
