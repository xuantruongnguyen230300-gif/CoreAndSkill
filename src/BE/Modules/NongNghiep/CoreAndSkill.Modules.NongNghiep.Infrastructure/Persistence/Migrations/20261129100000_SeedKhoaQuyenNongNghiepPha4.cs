using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    // Migration đầu của PHA 4 (luồng C) — ghi khoá quyền của MỌI màn trong spec pha 4 (ADR-0176 quyết định 2.3, "khoá quyền theo pha"; ADR-0177 quyết định 4.1, lượt nền): bốn tài nguyên, mười sáu khoá,
    // thao tác lấy ở mục *Quyền* của từng spec/nong-nghiep/<menu>/business-rules.md (kế hoạch thu mua, thu hoạch, phiếu thu mua, phiếu yêu cầu bán hàng). Thu hoạch CHỈ có `read` — bản đầu chỉ xem (P4-Q07). Thao tác riêng:
    // `confirm` (chốt, hoàn thành kế hoạch thu mua; xác nhận, từ chối yêu cầu bán hàng), `complete` (hoàn thành phiếu thu mua). Model chưa đổi nên migration không tạo bảng nào; bảng ở migration kế tiếp
    // (ThemBangThuMuaThuHoach). Script database/scripts/modules/nong-nghiep/0021__nong-nghiep__seed-khoa-quyen-pha-4.sql ghi khoá.
    //
    // NGOẠI LỆ CÓ TÊN của luật E6 (docs/database/migration-policy.md §1) — cùng khuôn và cùng năm điều kiện của §4.1 như SeedKhoaQuyenNongNghiepPha2: chỉ `INSERT … ON CONFLICT … DO NOTHING` vào
    // core.permission_resource, core.permission cho khoá module khai qua IPermissionCatalogSource (NongNghiepPermissionCatalogSource); id cố định dãy 6e6e0000-… (tài nguyên, từ 0x400),
    // 6e6e0001-… (khoá, từ 0x400) — dải 0x400 của luồng C, không đụng 0x301… (pha 3) và 0x6a0… (pha 6); không UPDATE, DELETE, TRUNCATE. KHÔNG gán quyền cho vai trò nào. Đối chiếu hai chiều (luật B9): NongNghiepPermissionCatalogTests.
    /// <inheritdoc />
    public partial class SeedKhoaQuyenNongNghiepPha4 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Bốn tài nguyên. unique ĐẦY ĐỦ trên key (uq_permission_resource_key) nên ON CONFLICT (key) không cần vị từ.
            migrationBuilder.Sql("""
                INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('6e6e0000-0000-7000-8000-000000000400', 'nong-nghiep.procurement-plans', 'resource.nong-nghiep.procurement-plans', 'nong-nghiep', 600, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000401', 'nong-nghiep.harvests', 'resource.nong-nghiep.harvests', 'nong-nghiep', 610, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000402', 'nong-nghiep.purchase-orders', 'resource.nong-nghiep.purchase-orders', 'nong-nghiep', 620, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000403', 'nong-nghiep.sale-requests', 'resource.nong-nghiep.sale-requests', 'nong-nghiep', 630, false, now(), 'system', now(), 'system')
                ON CONFLICT (key) DO NOTHING;
                """);

            // Mười sáu khoá. Vị từ WHERE của index một phần lặp nguyên văn trong ON CONFLICT (điều kiện 1 của §4.1).
            migrationBuilder.Sql("""
                INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('6e6e0001-0000-7000-8000-000000000400', 'nong-nghiep.procurement-plans.read', 'nong-nghiep.procurement-plans', 'read', 'permission.nong-nghiep.procurement-plans.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000401', 'nong-nghiep.procurement-plans.create', 'nong-nghiep.procurement-plans', 'create', 'permission.nong-nghiep.procurement-plans.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000402', 'nong-nghiep.procurement-plans.update', 'nong-nghiep.procurement-plans', 'update', 'permission.nong-nghiep.procurement-plans.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000403', 'nong-nghiep.procurement-plans.delete', 'nong-nghiep.procurement-plans', 'delete', 'permission.nong-nghiep.procurement-plans.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000404', 'nong-nghiep.procurement-plans.export', 'nong-nghiep.procurement-plans', 'export', 'permission.nong-nghiep.procurement-plans.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000405', 'nong-nghiep.procurement-plans.confirm', 'nong-nghiep.procurement-plans', 'confirm', 'permission.nong-nghiep.procurement-plans.confirm', true, 190, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000406', 'nong-nghiep.harvests.read', 'nong-nghiep.harvests', 'read', 'permission.nong-nghiep.harvests.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000407', 'nong-nghiep.purchase-orders.read', 'nong-nghiep.purchase-orders', 'read', 'permission.nong-nghiep.purchase-orders.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000408', 'nong-nghiep.purchase-orders.create', 'nong-nghiep.purchase-orders', 'create', 'permission.nong-nghiep.purchase-orders.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000409', 'nong-nghiep.purchase-orders.update', 'nong-nghiep.purchase-orders', 'update', 'permission.nong-nghiep.purchase-orders.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000040a', 'nong-nghiep.purchase-orders.delete', 'nong-nghiep.purchase-orders', 'delete', 'permission.nong-nghiep.purchase-orders.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000040b', 'nong-nghiep.purchase-orders.export', 'nong-nghiep.purchase-orders', 'export', 'permission.nong-nghiep.purchase-orders.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000040c', 'nong-nghiep.purchase-orders.complete', 'nong-nghiep.purchase-orders', 'complete', 'permission.nong-nghiep.purchase-orders.complete', true, 200, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000040d', 'nong-nghiep.sale-requests.read', 'nong-nghiep.sale-requests', 'read', 'permission.nong-nghiep.sale-requests.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000040e', 'nong-nghiep.sale-requests.create', 'nong-nghiep.sale-requests', 'create', 'permission.nong-nghiep.sale-requests.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000040f', 'nong-nghiep.sale-requests.confirm', 'nong-nghiep.sale-requests', 'confirm', 'permission.nong-nghiep.sale-requests.confirm', true, 190, false, now(), 'system', now(), 'system')
                ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Chính sách xuôi-chỉ (docs/database/migration-policy.md §6) — Down() giữ cho máy dev dựng lại nhanh, KHÔNG phải kế hoạch khôi phục production. Xoá theo id cố định của CHÍNH
            // (khoá của pha khác không bị chạm).
            migrationBuilder.Sql("""
                DELETE FROM core.permission WHERE id IN ('6e6e0001-0000-7000-8000-000000000400', '6e6e0001-0000-7000-8000-000000000401', '6e6e0001-0000-7000-8000-000000000402', '6e6e0001-0000-7000-8000-000000000403', '6e6e0001-0000-7000-8000-000000000404', '6e6e0001-0000-7000-8000-000000000405', '6e6e0001-0000-7000-8000-000000000406', '6e6e0001-0000-7000-8000-000000000407', '6e6e0001-0000-7000-8000-000000000408', '6e6e0001-0000-7000-8000-000000000409', '6e6e0001-0000-7000-8000-00000000040a', '6e6e0001-0000-7000-8000-00000000040b', '6e6e0001-0000-7000-8000-00000000040c', '6e6e0001-0000-7000-8000-00000000040d', '6e6e0001-0000-7000-8000-00000000040e', '6e6e0001-0000-7000-8000-00000000040f');
                DELETE FROM core.permission_resource WHERE id IN ('6e6e0000-0000-7000-8000-000000000400', '6e6e0000-0000-7000-8000-000000000401', '6e6e0000-0000-7000-8000-000000000402', '6e6e0000-0000-7000-8000-000000000403');
                """);
        }
    }
}
