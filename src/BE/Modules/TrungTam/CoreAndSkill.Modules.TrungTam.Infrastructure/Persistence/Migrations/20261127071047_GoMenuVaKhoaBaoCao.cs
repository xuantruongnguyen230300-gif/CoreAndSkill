using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Migrations
{
    // Người dùng chốt 2026-11-27 (spec/trung-tam-day-them/README.md §8 mục J, Q-53, Q-67): BỎ menu Báo cáo nhanh, BỎ xuất báo cáo, và trang chủ doanh thu mở cho MỌI người dùng đã
    // xác thực trong đơn vị — không còn khoá quyền riêng cho màn này. Migration TIẾN gỡ toàn bộ phần đã seed của màn đã bỏ, chỉ ở nhánh dự án (ADR-0168):
    //   1. Mục menu `trung-tam-reports` của mọi đơn vị.
    //   2. Gán quyền vai trò của hai khoá `trung-tam.reports.read`, `trung-tam.reports.export`.
    //   3. Hai khoá đó.
    //   4. Tài nguyên `trung-tam.reports` (không còn khoá nào).
    // Không bảng nào đổi, nên không có thao tác bảng. Module không seed vai trò (TrungTamTenantSeedSource.GetRoles rỗng) nên không có phần cấp mặc định cho vai trò nào phải gỡ ngoài
    // những dòng gán quyền mà quản trị đơn vị đã tự cấp ở màn Vai trò — chúng mất cùng khoá, không thông báo (cái giá đã ghi ở ADR-0168).
    //
    // Đủ điều kiện migration-policy.md §1, đoạn *Gỡ dòng của chính module*: chỉ DELETE, xoá cứng, đúng bốn bảng core; mỗi câu hai vị từ (id cố định mà migration SeedKhoaQuyenTrungTam
    // đã seed + `resource_key` / `module_key` của module; `role_permission` theo đúng tập id khoá đang gỡ); thứ tự menu_item → role_permission → permission → permission_resource; không LIKE,
    // không câu con. Câu xoá core.menu_item, core.role_permission chạy trên MỌI đơn vị — ca toàn hệ có chủ đích của luật M6 (docs/wiki-core/be/17-multi-tenant.md §8). Khoá rời
    // TrungTamPermissionCatalogSource, mục rời TrungTamTenantSeedSource cùng lượt. Migration seed cũ và script của nó giữ nguyên (B9 tính tập ròng).
    // Nghiệm thu sau khi áp, đếm tay, cả ba phải ra 0: core.menu_item (code = 'trung-tam-reports' AND module_key = 'trung-tam'); core.permission (resource_key = 'trung-tam.reports');
    // core.permission_resource (key = 'trung-tam.reports').
    /// <inheritdoc />
    public partial class GoMenuVaKhoaBaoCao : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DELETE FROM core.menu_item WHERE code = 'trung-tam-reports' AND module_key = 'trung-tam';

                DELETE FROM core.role_permission WHERE permission_id IN (
                    '7c1a0001-0000-7000-8000-000000000029',
                    '7c1a0001-0000-7000-8000-00000000002a');

                DELETE FROM core.permission WHERE id IN (
                    '7c1a0001-0000-7000-8000-000000000029',
                    '7c1a0001-0000-7000-8000-00000000002a') AND resource_key = 'trung-tam.reports';

                DELETE FROM core.permission_resource WHERE id = '7c1a0000-0000-7000-8000-00000000000a' AND module_key = 'trung-tam';
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Chính sách xuôi-chỉ (migration-policy.md §6): Down chỉ dựng lại tài nguyên và khoá cho máy dev. Mục menu và gán quyền vai trò đã xoá KHÔNG được khôi phục
            // (không còn nguồn để biết đơn vị nào từng có).
            migrationBuilder.Sql("""
                INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('7c1a0000-0000-7000-8000-00000000000a', 'trung-tam.reports', 'resource.trung-tam.reports', 'trung-tam', 190, false, now(), 'system', now(), 'system')
                ON CONFLICT (key) DO NOTHING;

                INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('7c1a0001-0000-7000-8000-000000000029', 'trung-tam.reports.read', 'trung-tam.reports', 'read', 'permission.trung-tam.reports.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000002a', 'trung-tam.reports.export', 'trung-tam.reports', 'export', 'permission.trung-tam.reports.export', true, 50, false, now(), 'system', now(), 'system')
                ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
                """);
        }
    }
}
