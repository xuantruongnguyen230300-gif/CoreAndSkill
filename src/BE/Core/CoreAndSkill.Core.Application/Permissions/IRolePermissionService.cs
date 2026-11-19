using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Core.Application.Permissions;

// Seam của bảng quyền MỘT vai trò — docs/contracts/permissions.md §4, §6. Vượt ranh giới một entity đơn (đọc/ghi xuyên Permission
// + PermissionResource + RolePermission + AppRole), nên gói thành một service thay vì để handler tự dàn xếp nhiều repository —
// cùng khuôn ITenantProvisioningService / IUserProfileService. Thay ma trận chung (ADR-0159 quyết định 10).
public sealed record RolePermissionActionDto(
    Guid PermissionId, string Code, string Action, string NameKey, bool IsStandard, bool Granted);

public sealed record RolePermissionScreenDto(
    string ResourceKey, string NameKey, string? ModuleKey, int DisplayOrder, IReadOnlyList<RolePermissionActionDto> Actions);

// Version = concurrency_stamp của VAI TRÒ — cùng token với roles.md (permissions.md §3).
public sealed record RolePermissionsDto(Guid RoleId, string Version, IReadOnlyList<RolePermissionScreenDto> Screens);

public sealed record RolePermissionEntry(Guid PermissionId, bool Granted);

public sealed record UpdateRolePermissionsResultDto(string Version);

public interface IRolePermissionService
{
    // null ⇒ không có vai trò đó trong đơn vị hiện hành.
    Task<RolePermissionsDto?> GetAsync(Guid roleId, CancellationToken ct);

    // entries: permissionId → được cấp hay không. Đã qua kiểm "không trùng" ở HANDLER trước khi gọi. Phủ đủ danh mục, khoá đặc
    // quyền, phiên bản và bất biến vai trò hệ thống kiểm Ở ĐÂY — trước mọi lệnh ghi role_permission. Trả version MỚI.
    Task<Result<string>> ReplaceAsync(
        Guid roleId, string? expectedVersion, IReadOnlyDictionary<Guid, bool> entries, CancellationToken ct);
}
