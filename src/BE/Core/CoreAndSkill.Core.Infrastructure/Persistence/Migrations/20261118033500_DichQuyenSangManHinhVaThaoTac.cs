using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Core.Infrastructure.Persistence.Migrations
{
    // Migration DỮ LIỆU — dịch phân quyền sang MÀN HÌNH × THAO TÁC. Quyết định và bảng dịch:
    // docs/adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md
    // quyết định 3 (bảng dịch), 8, 9 (di trú). Một transaction: seed khoá và tài nguyên mới → dịch dòng cấp còn hiệu lực của khoá bị
    // đổi sang khoá mới → xoá mềm dòng cấp cũ → xoá mềm mục menu `quan-tri-phan-quyen` → gắn khoá đặc quyền cho mục `he-thong-don-vi`
    // đang có → xoá mềm khoá cũ và ba tài nguyên cũ.
    //
    // NGOẠI LỆ CÓ TÊN của luật "migration chỉ seed danh mục" (migration-policy.md §4.1 điều kiện 4 vẫn giữ): migration này ghi dữ
    // liệu đơn vị (core.role_permission, core.menu_item). Chấp nhận vì phép dịch là hàm trên MÃ QUYỀN, không trên tên vai trò —
    // chạy trên database không có vai trò nào thì không làm gì và không sai; tách sang tệp bù thì có một khoảng mọi vai trò mất
    // quyền ở khoá đổi. Migration KHÔNG ghi nhật ký kiểm toán (ADR-0159 quyết định 9).
    //
    // Phần seed (INSERT … VALUES có danh sách cột) lấy giá trị từ đúng PermissionDefinition ở CorePermissionCatalogSource — cổng B7
    // (PermissionSeedParityTests) đối chiếu hai chiều, đọc SQL dưới đây từ UpOperations. Hai câu xoá mềm khoá cũ và tài nguyên cũ
    // viết đúng hình dạng mà ArchTests/Support/PermissionRetirementScanner nhận ("khoá bị bỏ có chủ đích") và danh sách khoá bỏ
    // khai MỘT chỗ ở đó (RetiredPermissionCatalog) — phép so hai chiều không bị nới: tập seed trừ tập bỏ phải bằng danh mục C#.
    /// <inheritdoc />
    public partial class DichQuyenSangManHinhVaThaoTac : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Hai tài nguyên mới. unique ĐẦY ĐỦ trên key (uq_permission_resource_key) — schema-core.md §3.3.
            migrationBuilder.Sql("""
                INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('8f1e0000-0000-7000-8000-000000000006', 'core.audit',  'resource.core.audit',  NULL, 40,  false, now(), 'system', now(), 'system'),
                    ('8f1e0000-0000-7000-8000-000000000007', 'core.tenant', 'resource.core.tenant', NULL, 100, false, now(), 'system', now(), 'system')
                ON CONFLICT (key) DO NOTHING;
                """);

            // Chín khoá mới — nối tiếp dãy id 8f1e0001-… (điều kiện 2 của §4.1: id cố định). Vị từ WHERE của index một phần lặp
            // nguyên văn trong ON CONFLICT (điều kiện 1).
            migrationBuilder.Sql("""
                INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('8f1e0001-0000-7000-8000-00000000000e', 'core.user.create',      'core.user',   'create',      'permission.core.user.create',      true, 20, false, now(), 'system', now(), 'system'),
                    ('8f1e0001-0000-7000-8000-00000000000f', 'core.user.update',      'core.user',   'update',      'permission.core.user.update',      true, 25, false, now(), 'system', now(), 'system'),
                    ('8f1e0001-0000-7000-8000-000000000010', 'core.user.assign-role', 'core.user',   'assign-role', 'permission.core.user.assign-role', true, 60, false, now(), 'system', now(), 'system'),
                    ('8f1e0001-0000-7000-8000-000000000011', 'core.role.create',      'core.role',   'create',      'permission.core.role.create',      true, 20, false, now(), 'system', now(), 'system'),
                    ('8f1e0001-0000-7000-8000-000000000012', 'core.role.update',      'core.role',   'update',      'permission.core.role.update',      true, 30, false, now(), 'system', now(), 'system'),
                    ('8f1e0001-0000-7000-8000-000000000013', 'core.role.delete',      'core.role',   'delete',      'permission.core.role.delete',      true, 40, false, now(), 'system', now(), 'system'),
                    ('8f1e0001-0000-7000-8000-000000000014', 'core.role.grant',       'core.role',   'grant',       'permission.core.role.grant',       true, 50, false, now(), 'system', now(), 'system'),
                    ('8f1e0001-0000-7000-8000-000000000015', 'core.audit.read',       'core.audit',  'read',        'permission.core.audit.read',       true, 10, false, now(), 'system', now(), 'system'),
                    ('8f1e0001-0000-7000-8000-000000000016', 'core.tenant.manage',    'core.tenant', 'manage',      'permission.core.tenant.manage',    true, 10, false, now(), 'system', now(), 'system')
                ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
                """);

            // Dịch dòng cấp CÒN HIỆU LỰC của khoá bị đổi sang khoá mới theo bảng quyết định 3, bỏ qua dòng đã có. core.menu.* bỏ: không
            // endpoint nào hỏi. id sinh bằng gen_random_uuid() — migration không có bộ sinh UUID v7 của ứng dụng; cột id không mang
            // ngữ nghĩa thứ tự ngoài việc cải thiện cục bộ chỉ mục.
            migrationBuilder.Sql("""
                INSERT INTO core.role_permission (id, tenant_id, role_id, permission_id, is_deleted, created_at, created_by, updated_at, updated_by)
                SELECT gen_random_uuid(), rp.tenant_id, rp.role_id, newp.id, false, now(), 'system', now(), 'system'
                FROM core.role_permission rp
                JOIN core.permission oldp ON oldp.id = rp.permission_id AND oldp.is_deleted = false
                JOIN (VALUES
                        ('core.user.write',       'core.user.create'),
                        ('core.user.write',       'core.user.update'),
                        ('core.user.role.assign', 'core.user.assign-role'),
                        ('core.role.write',       'core.role.create'),
                        ('core.role.write',       'core.role.update'),
                        ('core.role.write',       'core.role.delete'),
                        ('core.permission.read',  'core.role.read'),
                        ('core.permission.write', 'core.role.grant')
                     ) AS m (old_code, new_code) ON m.old_code = oldp.code
                JOIN core.permission newp ON newp.code = m.new_code AND newp.is_deleted = false
                WHERE rp.is_deleted = false
                  AND NOT EXISTS (
                      SELECT 1 FROM core.role_permission ex
                      WHERE ex.tenant_id = rp.tenant_id AND ex.role_id = rp.role_id
                        AND ex.permission_id = newp.id AND ex.is_deleted = false);
                """);

            // Xoá mềm dòng cấp của khoá cũ (S18: ô chỉ đổi bằng thêm dòng và xoá mềm).
            migrationBuilder.Sql("""
                UPDATE core.role_permission rp
                SET is_deleted = true, updated_at = now(), updated_by = 'system'
                FROM core.permission p
                WHERE p.id = rp.permission_id AND rp.is_deleted = false
                  AND p.code IN ('core.user.write', 'core.user.role.assign', 'core.role.write',
                                 'core.permission.read', 'core.permission.write', 'core.menu.read', 'core.menu.write');
                """);

            // Màn Phân quyền chung bỏ — mục menu xoá mềm ở mọi đơn vị. Mục khu Đơn vị của đơn vị hệ thống đang có nhận khoá đặc
            // quyền; đơn vị nghiệp vụ nhận mục này khi người vận hành chạy `core seed-tenant-defaults`.
            migrationBuilder.Sql("""
                UPDATE core.menu_item
                SET is_deleted = true, updated_at = now(), updated_by = 'system'
                WHERE code = 'quan-tri-phan-quyen' AND is_deleted = false;
                """);

            migrationBuilder.Sql("""
                UPDATE core.menu_item
                SET required_permission_id = (SELECT id FROM core.permission WHERE code = 'core.tenant.manage' AND is_deleted = false),
                    updated_at = now(), updated_by = 'system'
                WHERE code = 'he-thong-don-vi' AND is_deleted = false;
                """);

            // KHOÁ BỊ BỎ CÓ CHỦ ĐÍCH (bước có chủ đích của điều kiện 3 ở §4.1) — hình dạng cố định để cổng B7 nhận ra; danh sách khoá
            // phải bằng RetiredPermissionCatalog ở ArchTests/Support.
            migrationBuilder.Sql("""
                UPDATE core.permission SET is_deleted = true, updated_at = now(), updated_by = 'system' WHERE code IN ('core.user.write', 'core.user.role.assign', 'core.role.write', 'core.permission.read', 'core.permission.write', 'core.menu.read', 'core.menu.write') AND is_deleted = false;
                """);

            migrationBuilder.Sql("""
                UPDATE core.permission_resource SET is_deleted = true, updated_at = now(), updated_by = 'system' WHERE key IN ('core.user.role', 'core.permission', 'core.menu') AND is_deleted = false;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Chính sách xuôi-chỉ (docs/database/migration-policy.md §6) — Down() giữ cho máy dev dựng lại nhanh, KHÔNG phải kế
            // hoạch khôi phục production. Rút lui thật: một migration dịch ngược theo bảng quyết định 3 (ADR-0159, mục Rút lui).
            migrationBuilder.Sql("""
                UPDATE core.permission_resource SET is_deleted = false WHERE key IN ('core.user.role', 'core.permission', 'core.menu');
                """);

            migrationBuilder.Sql("""
                UPDATE core.permission SET is_deleted = false WHERE code IN ('core.user.write', 'core.user.role.assign', 'core.role.write', 'core.permission.read', 'core.permission.write', 'core.menu.read', 'core.menu.write');
                """);

            migrationBuilder.Sql("""
                UPDATE core.menu_item SET required_permission_id = NULL WHERE code = 'he-thong-don-vi';
                """);

            migrationBuilder.Sql("""
                UPDATE core.menu_item SET is_deleted = false WHERE code = 'quan-tri-phan-quyen';
                """);

            // Dòng cấp của khoá mới đi theo khoá (ON DELETE CASCADE trên fk_role_permission_permission_id).
            migrationBuilder.Sql("""
                DELETE FROM core.role_permission WHERE permission_id IN (
                    SELECT id FROM core.permission WHERE id IN (
                        '8f1e0001-0000-7000-8000-00000000000e', '8f1e0001-0000-7000-8000-00000000000f',
                        '8f1e0001-0000-7000-8000-000000000010', '8f1e0001-0000-7000-8000-000000000011',
                        '8f1e0001-0000-7000-8000-000000000012', '8f1e0001-0000-7000-8000-000000000013',
                        '8f1e0001-0000-7000-8000-000000000014', '8f1e0001-0000-7000-8000-000000000015',
                        '8f1e0001-0000-7000-8000-000000000016'));
                """);

            migrationBuilder.Sql("""
                DELETE FROM core.permission WHERE id IN (
                    '8f1e0001-0000-7000-8000-00000000000e', '8f1e0001-0000-7000-8000-00000000000f',
                    '8f1e0001-0000-7000-8000-000000000010', '8f1e0001-0000-7000-8000-000000000011',
                    '8f1e0001-0000-7000-8000-000000000012', '8f1e0001-0000-7000-8000-000000000013',
                    '8f1e0001-0000-7000-8000-000000000014', '8f1e0001-0000-7000-8000-000000000015',
                    '8f1e0001-0000-7000-8000-000000000016');
                """);

            migrationBuilder.Sql("""
                DELETE FROM core.permission_resource WHERE id IN (
                    '8f1e0000-0000-7000-8000-000000000006', '8f1e0000-0000-7000-8000-000000000007');
                """);
        }
    }
}
