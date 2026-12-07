using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    // Migration đầu của PHA 5 (kho nông sản) — ghi khoá quyền của MỌI màn trong spec pha 5 (ADR-0176 quyết định 2.3, "khoá quyền theo pha"; ADR-0177 quyết định 4.1, lượt nền): tám tài nguyên, 37 khoá —
    // bảy menu kho nông sản (cấu hình, kho, tồn đầu kỳ, phiếu nhập, phiếu xuất, điều chuyển, kiểm kê) và danh mục Phân loại sản phẩm (khoá `classification`, spec nong-san-cau-hinh-kho mục *Quyền*).
    // Thao tác riêng: `close` (chốt sổ tồn đầu kỳ), `carry-forward` (chốt sổ năm), `post` (ghi sổ, cân bằng kiểm kê, điều chuyển), `receive-approve` (kho nhận duyệt, từ chối phiếu nhập chờ duyệt).
    // Model chưa đổi ở bước này nên migration không tạo bảng nào; bảng và cột ở migration kế tiếp (ThemBangKhoNongSan). Script database/scripts/modules/nong-nghiep/0026__nong-nghiep__seed-khoa-quyen-pha-5.sql ghi khoá.
    //
    // NGOẠI LỆ CÓ TÊN của luật E6 (docs/database/migration-policy.md §1) — cùng khuôn và cùng năm điều kiện của §4.1 như SeedKhoaQuyenNongNghiepPha4: chỉ `INSERT … ON CONFLICT … DO NOTHING` vào
    // core.permission_resource, core.permission cho khoá module khai qua IPermissionCatalogSource (NongNghiepPermissionCatalogSource); id cố định dãy 6e6e0000-… (tài nguyên, từ 0x501),
    // 6e6e0001-… (khoá, từ 0x501) — dải 0x501–0x5FF của luồng kho nông sản, không đụng 0x301… (pha 3), 0x400… (pha 4) và 0x6a0… (pha 6); không UPDATE, DELETE, TRUNCATE. KHÔNG gán quyền cho vai trò nào.
    // Đối chiếu hai chiều (luật B9): NongNghiepPermissionCatalogTests.
    /// <inheritdoc />
    public partial class SeedKhoaQuyenNongNghiepPha5 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Tám tài nguyên. unique ĐẦY ĐỦ trên key (uq_permission_resource_key) nên ON CONFLICT (key) không cần vị từ.
            migrationBuilder.Sql("""
                INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('6e6e0000-0000-7000-8000-000000000501', 'nong-nghiep.produce-warehouse-config', 'resource.nong-nghiep.produce-warehouse-config', 'nong-nghiep', 900, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000502', 'nong-nghiep.produce-warehouses', 'resource.nong-nghiep.produce-warehouses', 'nong-nghiep', 910, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000503', 'nong-nghiep.produce-opening-stocks', 'resource.nong-nghiep.produce-opening-stocks', 'nong-nghiep', 920, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000504', 'nong-nghiep.produce-receipts', 'resource.nong-nghiep.produce-receipts', 'nong-nghiep', 930, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000505', 'nong-nghiep.produce-issues', 'resource.nong-nghiep.produce-issues', 'nong-nghiep', 940, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000506', 'nong-nghiep.produce-transfers', 'resource.nong-nghiep.produce-transfers', 'nong-nghiep', 950, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000507', 'nong-nghiep.produce-stocktakes', 'resource.nong-nghiep.produce-stocktakes', 'nong-nghiep', 960, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000508', 'nong-nghiep.classification', 'resource.nong-nghiep.classification', 'nong-nghiep', 970, false, now(), 'system', now(), 'system')
                ON CONFLICT (key) DO NOTHING;
                """);

            // 37 khoá. Vị từ WHERE của index một phần lặp nguyên văn trong ON CONFLICT (điều kiện 1 của §4.1).
            migrationBuilder.Sql("""
                INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('6e6e0001-0000-7000-8000-000000000501', 'nong-nghiep.produce-warehouse-config.read', 'nong-nghiep.produce-warehouse-config', 'read', 'permission.nong-nghiep.produce-warehouse-config.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000502', 'nong-nghiep.produce-warehouse-config.update', 'nong-nghiep.produce-warehouse-config', 'update', 'permission.nong-nghiep.produce-warehouse-config.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000503', 'nong-nghiep.produce-warehouses.read', 'nong-nghiep.produce-warehouses', 'read', 'permission.nong-nghiep.produce-warehouses.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000504', 'nong-nghiep.produce-warehouses.create', 'nong-nghiep.produce-warehouses', 'create', 'permission.nong-nghiep.produce-warehouses.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000505', 'nong-nghiep.produce-warehouses.update', 'nong-nghiep.produce-warehouses', 'update', 'permission.nong-nghiep.produce-warehouses.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000506', 'nong-nghiep.produce-warehouses.delete', 'nong-nghiep.produce-warehouses', 'delete', 'permission.nong-nghiep.produce-warehouses.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000507', 'nong-nghiep.produce-opening-stocks.read', 'nong-nghiep.produce-opening-stocks', 'read', 'permission.nong-nghiep.produce-opening-stocks.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000508', 'nong-nghiep.produce-opening-stocks.create', 'nong-nghiep.produce-opening-stocks', 'create', 'permission.nong-nghiep.produce-opening-stocks.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000509', 'nong-nghiep.produce-opening-stocks.update', 'nong-nghiep.produce-opening-stocks', 'update', 'permission.nong-nghiep.produce-opening-stocks.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000050a', 'nong-nghiep.produce-opening-stocks.delete', 'nong-nghiep.produce-opening-stocks', 'delete', 'permission.nong-nghiep.produce-opening-stocks.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000050b', 'nong-nghiep.produce-opening-stocks.close', 'nong-nghiep.produce-opening-stocks', 'close', 'permission.nong-nghiep.produce-opening-stocks.close', true, 140, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000050c', 'nong-nghiep.produce-opening-stocks.carry-forward', 'nong-nghiep.produce-opening-stocks', 'carry-forward', 'permission.nong-nghiep.produce-opening-stocks.carry-forward', true, 150, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000050d', 'nong-nghiep.produce-receipts.read', 'nong-nghiep.produce-receipts', 'read', 'permission.nong-nghiep.produce-receipts.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000050e', 'nong-nghiep.produce-receipts.create', 'nong-nghiep.produce-receipts', 'create', 'permission.nong-nghiep.produce-receipts.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000050f', 'nong-nghiep.produce-receipts.update', 'nong-nghiep.produce-receipts', 'update', 'permission.nong-nghiep.produce-receipts.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000510', 'nong-nghiep.produce-receipts.delete', 'nong-nghiep.produce-receipts', 'delete', 'permission.nong-nghiep.produce-receipts.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000511', 'nong-nghiep.produce-receipts.post', 'nong-nghiep.produce-receipts', 'post', 'permission.nong-nghiep.produce-receipts.post', true, 160, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000512', 'nong-nghiep.produce-receipts.receive-approve', 'nong-nghiep.produce-receipts', 'receive-approve', 'permission.nong-nghiep.produce-receipts.receive-approve', true, 190, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000513', 'nong-nghiep.produce-issues.read', 'nong-nghiep.produce-issues', 'read', 'permission.nong-nghiep.produce-issues.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000514', 'nong-nghiep.produce-issues.create', 'nong-nghiep.produce-issues', 'create', 'permission.nong-nghiep.produce-issues.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000515', 'nong-nghiep.produce-issues.update', 'nong-nghiep.produce-issues', 'update', 'permission.nong-nghiep.produce-issues.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000516', 'nong-nghiep.produce-issues.delete', 'nong-nghiep.produce-issues', 'delete', 'permission.nong-nghiep.produce-issues.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000517', 'nong-nghiep.produce-issues.post', 'nong-nghiep.produce-issues', 'post', 'permission.nong-nghiep.produce-issues.post', true, 160, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000518', 'nong-nghiep.produce-transfers.read', 'nong-nghiep.produce-transfers', 'read', 'permission.nong-nghiep.produce-transfers.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000519', 'nong-nghiep.produce-transfers.create', 'nong-nghiep.produce-transfers', 'create', 'permission.nong-nghiep.produce-transfers.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000051a', 'nong-nghiep.produce-transfers.update', 'nong-nghiep.produce-transfers', 'update', 'permission.nong-nghiep.produce-transfers.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000051b', 'nong-nghiep.produce-transfers.delete', 'nong-nghiep.produce-transfers', 'delete', 'permission.nong-nghiep.produce-transfers.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000051c', 'nong-nghiep.produce-transfers.post', 'nong-nghiep.produce-transfers', 'post', 'permission.nong-nghiep.produce-transfers.post', true, 160, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000051d', 'nong-nghiep.produce-stocktakes.read', 'nong-nghiep.produce-stocktakes', 'read', 'permission.nong-nghiep.produce-stocktakes.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000051e', 'nong-nghiep.produce-stocktakes.create', 'nong-nghiep.produce-stocktakes', 'create', 'permission.nong-nghiep.produce-stocktakes.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000051f', 'nong-nghiep.produce-stocktakes.update', 'nong-nghiep.produce-stocktakes', 'update', 'permission.nong-nghiep.produce-stocktakes.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000520', 'nong-nghiep.produce-stocktakes.delete', 'nong-nghiep.produce-stocktakes', 'delete', 'permission.nong-nghiep.produce-stocktakes.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000521', 'nong-nghiep.produce-stocktakes.post', 'nong-nghiep.produce-stocktakes', 'post', 'permission.nong-nghiep.produce-stocktakes.post', true, 160, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000522', 'nong-nghiep.classification.read', 'nong-nghiep.classification', 'read', 'permission.nong-nghiep.classification.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000523', 'nong-nghiep.classification.create', 'nong-nghiep.classification', 'create', 'permission.nong-nghiep.classification.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000524', 'nong-nghiep.classification.update', 'nong-nghiep.classification', 'update', 'permission.nong-nghiep.classification.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000525', 'nong-nghiep.classification.delete', 'nong-nghiep.classification', 'delete', 'permission.nong-nghiep.classification.delete', true, 40, false, now(), 'system', now(), 'system')
                ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Chính sách xuôi-chỉ (docs/database/migration-policy.md §6) — Down() giữ cho máy dev dựng lại nhanh, KHÔNG phải kế hoạch khôi phục production. Xoá theo id cố định của pha này
            // (khoá của pha khác không bị chạm).
            migrationBuilder.Sql("""
                DELETE FROM core.permission WHERE id IN ('6e6e0001-0000-7000-8000-000000000501', '6e6e0001-0000-7000-8000-000000000502', '6e6e0001-0000-7000-8000-000000000503', '6e6e0001-0000-7000-8000-000000000504', '6e6e0001-0000-7000-8000-000000000505', '6e6e0001-0000-7000-8000-000000000506', '6e6e0001-0000-7000-8000-000000000507', '6e6e0001-0000-7000-8000-000000000508', '6e6e0001-0000-7000-8000-000000000509', '6e6e0001-0000-7000-8000-00000000050a', '6e6e0001-0000-7000-8000-00000000050b', '6e6e0001-0000-7000-8000-00000000050c', '6e6e0001-0000-7000-8000-00000000050d', '6e6e0001-0000-7000-8000-00000000050e', '6e6e0001-0000-7000-8000-00000000050f', '6e6e0001-0000-7000-8000-000000000510', '6e6e0001-0000-7000-8000-000000000511', '6e6e0001-0000-7000-8000-000000000512', '6e6e0001-0000-7000-8000-000000000513', '6e6e0001-0000-7000-8000-000000000514', '6e6e0001-0000-7000-8000-000000000515', '6e6e0001-0000-7000-8000-000000000516', '6e6e0001-0000-7000-8000-000000000517', '6e6e0001-0000-7000-8000-000000000518', '6e6e0001-0000-7000-8000-000000000519', '6e6e0001-0000-7000-8000-00000000051a', '6e6e0001-0000-7000-8000-00000000051b', '6e6e0001-0000-7000-8000-00000000051c', '6e6e0001-0000-7000-8000-00000000051d', '6e6e0001-0000-7000-8000-00000000051e', '6e6e0001-0000-7000-8000-00000000051f', '6e6e0001-0000-7000-8000-000000000520', '6e6e0001-0000-7000-8000-000000000521', '6e6e0001-0000-7000-8000-000000000522', '6e6e0001-0000-7000-8000-000000000523', '6e6e0001-0000-7000-8000-000000000524', '6e6e0001-0000-7000-8000-000000000525');
                DELETE FROM core.permission_resource WHERE id IN ('6e6e0000-0000-7000-8000-000000000501', '6e6e0000-0000-7000-8000-000000000502', '6e6e0000-0000-7000-8000-000000000503', '6e6e0000-0000-7000-8000-000000000504', '6e6e0000-0000-7000-8000-000000000505', '6e6e0000-0000-7000-8000-000000000506', '6e6e0000-0000-7000-8000-000000000507', '6e6e0000-0000-7000-8000-000000000508');
                """);
        }
    }
}
