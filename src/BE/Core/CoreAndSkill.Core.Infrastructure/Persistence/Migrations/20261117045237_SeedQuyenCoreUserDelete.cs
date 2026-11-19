using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Core.Infrastructure.Persistence.Migrations
{
    // Migration DỮ LIỆU — một dòng khoá quyền core.user.delete (ADR-0154 quyết định 4, 6; docs/database/migration-policy.md §4.1).
    // Giá trị lấy từ đúng PermissionDefinition khai ở CorePermissionCatalogSource — cổng B7 (PermissionSeedParityTests) đối chiếu
    // hai chiều, đọc SQL dưới đây từ UpOperations. Cùng ba điều kiện với SeedCorePermissionCatalog: idempotent (ON CONFLICT lặp
    // nguyên văn vị từ của ux_permission_code_active), id cố định (nối tiếp dãy 8f1e0001-…), không xoá tự động.
    //
    // Core không seed ánh xạ vai trò → quyền: tới khi quản trị cấp qua ma trận, chỉ tài khoản mang has_permission_bypass có quyền này.
    /// <inheritdoc />
    public partial class SeedQuyenCoreUserDelete : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('8f1e0001-0000-7000-8000-00000000000d', 'core.user.delete', 'core.user', 'delete', 'permission.core.user.delete', true, 35, false, now(), 'system', now(), 'system')
                ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Chính sách xuôi-chỉ (docs/database/migration-policy.md §6) — Down() giữ cho máy dev dựng lại nhanh, KHÔNG phải kế
            // hoạch khôi phục production.
            migrationBuilder.Sql("""
                DELETE FROM core.permission WHERE id = '8f1e0001-0000-7000-8000-00000000000d';
                """);
        }
    }
}
