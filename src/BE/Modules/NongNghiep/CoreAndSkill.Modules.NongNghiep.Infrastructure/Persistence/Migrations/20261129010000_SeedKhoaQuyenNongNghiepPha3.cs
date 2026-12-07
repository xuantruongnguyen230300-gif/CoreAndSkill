using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    // Migration đầu của PHA 3 (kho vật tư) — ghi khoá quyền của MỌI màn trong spec pha 3 (ADR-0176 quyết định 2.3, "khoá quyền theo pha"; ADR-0177 quyết định 4.1, lượt nền): tám tài nguyên, ba mươi lăm khoá,
    // thao tác lấy ở mục *Quyền* của từng spec/nong-nghiep/vat-tu-*/business-rules.md (cấu hình kho, kho, tồn đầu kỳ, phiếu nhập, phiếu xuất, điều chuyển, kiểm kê, yêu cầu cấp phát); thao tác riêng: post, close, carry-forward, approve.
    // Model chưa đổi nên migration không tạo bảng nào; bảng của lõi chứng từ kho ở migration kế tiếp (ThemBangKhoVatTu). Script
    // database/scripts/modules/nong-nghiep/0011__nong-nghiep__seed-khoa-quyen-pha-3.sql ghi khoá.
    //
    // NGOẠI LỆ CÓ TÊN của luật E6 (docs/database/migration-policy.md §1) — cùng khuôn và cùng năm điều kiện của §4.1 như SeedKhoaQuyenNongNghiepPha2: chỉ `INSERT … ON CONFLICT … DO NOTHING` vào
    // core.permission_resource, core.permission cho khoá module khai qua IPermissionCatalogSource (NongNghiepPermissionCatalogSource); id cố định dãy 6e6e0000-… (tài nguyên, 0x301–0x308),
    // 6e6e0001-… (khoá, 0x301–0x323) — dải của lượt kho vật tư, tách khỏi dải pha 1–2 và dải luồng khác; không UPDATE, DELETE, TRUNCATE. KHÔNG gán quyền cho vai trò nào. Đối chiếu hai chiều (luật B9): NongNghiepPermissionCatalogTests.
    /// <inheritdoc />
    public partial class SeedKhoaQuyenNongNghiepPha3 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Tám tài nguyên. unique ĐẦY ĐỦ trên key (uq_permission_resource_key) nên ON CONFLICT (key) không cần vị từ.
            migrationBuilder.Sql("""
                INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('6e6e0000-0000-7000-8000-000000000301', 'nong-nghiep.material-warehouse-config', 'resource.nong-nghiep.material-warehouse-config', 'nong-nghiep', 800, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000302', 'nong-nghiep.material-warehouses', 'resource.nong-nghiep.material-warehouses', 'nong-nghiep', 810, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000303', 'nong-nghiep.material-opening-stocks', 'resource.nong-nghiep.material-opening-stocks', 'nong-nghiep', 820, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000304', 'nong-nghiep.material-receipts', 'resource.nong-nghiep.material-receipts', 'nong-nghiep', 830, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000305', 'nong-nghiep.material-issues', 'resource.nong-nghiep.material-issues', 'nong-nghiep', 840, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000306', 'nong-nghiep.material-transfers', 'resource.nong-nghiep.material-transfers', 'nong-nghiep', 850, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000307', 'nong-nghiep.material-stocktakes', 'resource.nong-nghiep.material-stocktakes', 'nong-nghiep', 860, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000308', 'nong-nghiep.material-requisitions', 'resource.nong-nghiep.material-requisitions', 'nong-nghiep', 870, false, now(), 'system', now(), 'system')
                ON CONFLICT (key) DO NOTHING;
                """);

            // Ba mươi lăm khoá. Vị từ WHERE của index một phần lặp nguyên văn trong ON CONFLICT (điều kiện 1 của §4.1).
            migrationBuilder.Sql("""
                INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('6e6e0001-0000-7000-8000-000000000301', 'nong-nghiep.material-warehouse-config.read', 'nong-nghiep.material-warehouse-config', 'read', 'permission.nong-nghiep.material-warehouse-config.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000302', 'nong-nghiep.material-warehouse-config.update', 'nong-nghiep.material-warehouse-config', 'update', 'permission.nong-nghiep.material-warehouse-config.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000303', 'nong-nghiep.material-warehouses.read', 'nong-nghiep.material-warehouses', 'read', 'permission.nong-nghiep.material-warehouses.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000304', 'nong-nghiep.material-warehouses.create', 'nong-nghiep.material-warehouses', 'create', 'permission.nong-nghiep.material-warehouses.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000305', 'nong-nghiep.material-warehouses.update', 'nong-nghiep.material-warehouses', 'update', 'permission.nong-nghiep.material-warehouses.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000306', 'nong-nghiep.material-warehouses.delete', 'nong-nghiep.material-warehouses', 'delete', 'permission.nong-nghiep.material-warehouses.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000307', 'nong-nghiep.material-opening-stocks.read', 'nong-nghiep.material-opening-stocks', 'read', 'permission.nong-nghiep.material-opening-stocks.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000308', 'nong-nghiep.material-opening-stocks.create', 'nong-nghiep.material-opening-stocks', 'create', 'permission.nong-nghiep.material-opening-stocks.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000309', 'nong-nghiep.material-opening-stocks.update', 'nong-nghiep.material-opening-stocks', 'update', 'permission.nong-nghiep.material-opening-stocks.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000030a', 'nong-nghiep.material-opening-stocks.delete', 'nong-nghiep.material-opening-stocks', 'delete', 'permission.nong-nghiep.material-opening-stocks.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000030b', 'nong-nghiep.material-opening-stocks.close', 'nong-nghiep.material-opening-stocks', 'close', 'permission.nong-nghiep.material-opening-stocks.close', true, 140, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000030c', 'nong-nghiep.material-opening-stocks.carry-forward', 'nong-nghiep.material-opening-stocks', 'carry-forward', 'permission.nong-nghiep.material-opening-stocks.carry-forward', true, 150, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000030d', 'nong-nghiep.material-receipts.read', 'nong-nghiep.material-receipts', 'read', 'permission.nong-nghiep.material-receipts.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000030e', 'nong-nghiep.material-receipts.create', 'nong-nghiep.material-receipts', 'create', 'permission.nong-nghiep.material-receipts.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000030f', 'nong-nghiep.material-receipts.update', 'nong-nghiep.material-receipts', 'update', 'permission.nong-nghiep.material-receipts.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000310', 'nong-nghiep.material-receipts.delete', 'nong-nghiep.material-receipts', 'delete', 'permission.nong-nghiep.material-receipts.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000311', 'nong-nghiep.material-receipts.post', 'nong-nghiep.material-receipts', 'post', 'permission.nong-nghiep.material-receipts.post', true, 160, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000312', 'nong-nghiep.material-issues.read', 'nong-nghiep.material-issues', 'read', 'permission.nong-nghiep.material-issues.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000313', 'nong-nghiep.material-issues.create', 'nong-nghiep.material-issues', 'create', 'permission.nong-nghiep.material-issues.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000314', 'nong-nghiep.material-issues.update', 'nong-nghiep.material-issues', 'update', 'permission.nong-nghiep.material-issues.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000315', 'nong-nghiep.material-issues.delete', 'nong-nghiep.material-issues', 'delete', 'permission.nong-nghiep.material-issues.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000316', 'nong-nghiep.material-issues.post', 'nong-nghiep.material-issues', 'post', 'permission.nong-nghiep.material-issues.post', true, 160, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000317', 'nong-nghiep.material-transfers.read', 'nong-nghiep.material-transfers', 'read', 'permission.nong-nghiep.material-transfers.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000318', 'nong-nghiep.material-transfers.create', 'nong-nghiep.material-transfers', 'create', 'permission.nong-nghiep.material-transfers.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000319', 'nong-nghiep.material-transfers.update', 'nong-nghiep.material-transfers', 'update', 'permission.nong-nghiep.material-transfers.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000031a', 'nong-nghiep.material-transfers.delete', 'nong-nghiep.material-transfers', 'delete', 'permission.nong-nghiep.material-transfers.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000031b', 'nong-nghiep.material-transfers.post', 'nong-nghiep.material-transfers', 'post', 'permission.nong-nghiep.material-transfers.post', true, 160, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000031c', 'nong-nghiep.material-stocktakes.read', 'nong-nghiep.material-stocktakes', 'read', 'permission.nong-nghiep.material-stocktakes.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000031d', 'nong-nghiep.material-stocktakes.create', 'nong-nghiep.material-stocktakes', 'create', 'permission.nong-nghiep.material-stocktakes.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000031e', 'nong-nghiep.material-stocktakes.update', 'nong-nghiep.material-stocktakes', 'update', 'permission.nong-nghiep.material-stocktakes.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000031f', 'nong-nghiep.material-stocktakes.delete', 'nong-nghiep.material-stocktakes', 'delete', 'permission.nong-nghiep.material-stocktakes.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000320', 'nong-nghiep.material-stocktakes.post', 'nong-nghiep.material-stocktakes', 'post', 'permission.nong-nghiep.material-stocktakes.post', true, 160, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000321', 'nong-nghiep.material-requisitions.read', 'nong-nghiep.material-requisitions', 'read', 'permission.nong-nghiep.material-requisitions.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000322', 'nong-nghiep.material-requisitions.create', 'nong-nghiep.material-requisitions', 'create', 'permission.nong-nghiep.material-requisitions.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000323', 'nong-nghiep.material-requisitions.approve', 'nong-nghiep.material-requisitions', 'approve', 'permission.nong-nghiep.material-requisitions.approve', true, 130, false, now(), 'system', now(), 'system')
                ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Chính sách xuôi-chỉ (docs/database/migration-policy.md §6) — Down() giữ cho máy dev dựng lại nhanh, KHÔNG phải kế hoạch khôi phục production. Xoá theo id cố định
            // (khoá của pha 1, 2 không bị chạm).
            migrationBuilder.Sql("""
                DELETE FROM core.permission WHERE id IN ('6e6e0001-0000-7000-8000-000000000301', '6e6e0001-0000-7000-8000-000000000302', '6e6e0001-0000-7000-8000-000000000303', '6e6e0001-0000-7000-8000-000000000304', '6e6e0001-0000-7000-8000-000000000305', '6e6e0001-0000-7000-8000-000000000306', '6e6e0001-0000-7000-8000-000000000307', '6e6e0001-0000-7000-8000-000000000308', '6e6e0001-0000-7000-8000-000000000309', '6e6e0001-0000-7000-8000-00000000030a', '6e6e0001-0000-7000-8000-00000000030b', '6e6e0001-0000-7000-8000-00000000030c', '6e6e0001-0000-7000-8000-00000000030d', '6e6e0001-0000-7000-8000-00000000030e', '6e6e0001-0000-7000-8000-00000000030f', '6e6e0001-0000-7000-8000-000000000310', '6e6e0001-0000-7000-8000-000000000311', '6e6e0001-0000-7000-8000-000000000312', '6e6e0001-0000-7000-8000-000000000313', '6e6e0001-0000-7000-8000-000000000314', '6e6e0001-0000-7000-8000-000000000315', '6e6e0001-0000-7000-8000-000000000316', '6e6e0001-0000-7000-8000-000000000317', '6e6e0001-0000-7000-8000-000000000318', '6e6e0001-0000-7000-8000-000000000319', '6e6e0001-0000-7000-8000-00000000031a', '6e6e0001-0000-7000-8000-00000000031b', '6e6e0001-0000-7000-8000-00000000031c', '6e6e0001-0000-7000-8000-00000000031d', '6e6e0001-0000-7000-8000-00000000031e', '6e6e0001-0000-7000-8000-00000000031f', '6e6e0001-0000-7000-8000-000000000320', '6e6e0001-0000-7000-8000-000000000321', '6e6e0001-0000-7000-8000-000000000322', '6e6e0001-0000-7000-8000-000000000323');
                DELETE FROM core.permission_resource WHERE id IN ('6e6e0000-0000-7000-8000-000000000301', '6e6e0000-0000-7000-8000-000000000302', '6e6e0000-0000-7000-8000-000000000303', '6e6e0000-0000-7000-8000-000000000304', '6e6e0000-0000-7000-8000-000000000305', '6e6e0000-0000-7000-8000-000000000306', '6e6e0000-0000-7000-8000-000000000307', '6e6e0000-0000-7000-8000-000000000308');
                """);
        }
    }
}
