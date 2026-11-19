namespace CoreAndSkill.Core.Application.Permissions;

// Hằng số CHUỖI của khoá quyền do chính Core khai — docs/quy-uoc/be-api-controller.md §4.3.
// Mỗi hằng số ở đây PHẢI khớp đúng chuỗi một dòng core.permission.code — danh mục đầy đủ, nguồn
// duy nhất: docs/database/schema-core.md §5.2. File này không phải bản sao — nó là hiện thực C#
// của đúng danh mục đó. Cổng đối chiếu hai chiều với dòng seed trong migration (luật B7):
// src/BE/Tests/CoreAndSkill.ArchTests/PermissionSeedParityTests.cs.
//
// Mỗi tài nguyên là MỘT MÀN HÌNH; mã là <màn>.<thao tác> — docs/adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md quyết định 1–3.
public static class CoreResourceKeys
{
    public const string User = "core.user";
    public const string Role = "core.role";
    public const string Audit = "core.audit";
    public const string Tenant = "core.tenant";
}

public static class CorePermissions
{
    public const string UserRead = "core.user.read";
    public const string UserCreate = "core.user.create";
    public const string UserUpdate = "core.user.update";

    // Tách khỏi core.user.update — xoá phá hoại hơn sửa email (ADR-0154 quyết định 4, schema-core.md §5.2 ràng buộc 3).
    public const string UserDelete = "core.user.delete";
    public const string UserExport = "core.user.export";
    public const string UserLock = "core.user.lock";
    public const string UserResetPassword = "core.user.reset-password";

    // Thao tác riêng của màn Người dùng — tách khỏi core.user.update vì sức phá hoại (gán vai trò quản trị là leo thang).
    public const string UserAssignRole = "core.user.assign-role";

    public const string RoleRead = "core.role.read";
    public const string RoleCreate = "core.role.create";
    public const string RoleUpdate = "core.role.update";
    public const string RoleDelete = "core.role.delete";

    // Khoá gốc của đơn vị (ADR-0051): ghi bảng quyền của một vai trò — tương đương toàn quyền trong đơn vị.
    public const string RoleGrant = "core.role.grant";

    // Màn Nhật ký hoạt động — API đọc do một ADR riêng chốt; ở đây chỉ khai khoá (ADR-0159 quyết định 3).
    public const string AuditRead = "core.audit.read";

    // KHOÁ ĐẶC QUYỀN — không cấp được qua vai trò, xem PrivilegedPermissions (luật S33).
    public const string TenantManage = "core.tenant.manage";
}
