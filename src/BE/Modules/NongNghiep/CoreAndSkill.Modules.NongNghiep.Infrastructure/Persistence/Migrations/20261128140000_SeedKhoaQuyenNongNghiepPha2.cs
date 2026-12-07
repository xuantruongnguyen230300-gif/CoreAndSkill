using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    // Migration đầu của PHA 2 — ghi khoá quyền của MỌI màn trong spec pha 2 (ADR-0176 quyết định 2.3, "khoá quyền theo pha"; ADR-0177 quyết định 4.1, lượt nền): tám tài nguyên, ba mươi mốt khoá,
    // thao tác lấy ở mục *Quyền* của từng spec/nong-nghiep/<menu>/business-rules.md (quy trình sản xuất, quy định xử lý dịch bệnh, mùa vụ, kế hoạch sản xuất, kế hoạch chi phí, công việc, nhật ký dịch bệnh,
    // dự báo sản lượng). Model chưa đổi nên migration không tạo bảng nào; bảng của quy trình và quy định ở migration kế tiếp (ThemBangQuyTrinhVaQuyDinhDichBenh). Script
    // database/scripts/modules/nong-nghiep/0007__nong-nghiep__seed-khoa-quyen-pha-2.sql ghi khoá.
    //
    // NGOẠI LỆ CÓ TÊN của luật E6 (docs/database/migration-policy.md §1) — cùng khuôn và cùng năm điều kiện của §4.1 như SeedKhoaQuyenNongNghiepPha1: chỉ `INSERT … ON CONFLICT … DO NOTHING` vào
    // core.permission_resource, core.permission cho khoá module khai qua IPermissionCatalogSource (NongNghiepPermissionCatalogSource); id cố định dãy 6e6e0000-… (tài nguyên, nối tiếp từ 0x12),
    // 6e6e0001-… (khoá, nối tiếp từ 0x68); không UPDATE, DELETE, TRUNCATE. KHÔNG gán quyền cho vai trò nào. Đối chiếu hai chiều (luật B9): NongNghiepPermissionCatalogTests.
    /// <inheritdoc />
    public partial class SeedKhoaQuyenNongNghiepPha2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Tám tài nguyên. unique ĐẦY ĐỦ trên key (uq_permission_resource_key) nên ON CONFLICT (key) không cần vị từ.
            migrationBuilder.Sql("""
                INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('6e6e0000-0000-7000-8000-000000000012', 'nong-nghiep.production-processes', 'resource.nong-nghiep.production-processes', 'nong-nghiep', 470, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000013', 'nong-nghiep.disease-regulations', 'resource.nong-nghiep.disease-regulations', 'nong-nghiep', 480, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000014', 'nong-nghiep.seasons', 'resource.nong-nghiep.seasons', 'nong-nghiep', 490, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000015', 'nong-nghiep.production-plans', 'resource.nong-nghiep.production-plans', 'nong-nghiep', 500, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000016', 'nong-nghiep.cost-plans', 'resource.nong-nghiep.cost-plans', 'nong-nghiep', 510, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000017', 'nong-nghiep.tasks', 'resource.nong-nghiep.tasks', 'nong-nghiep', 520, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000018', 'nong-nghiep.disease-diaries', 'resource.nong-nghiep.disease-diaries', 'nong-nghiep', 530, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000019', 'nong-nghiep.yield-forecasts', 'resource.nong-nghiep.yield-forecasts', 'nong-nghiep', 540, false, now(), 'system', now(), 'system')
                ON CONFLICT (key) DO NOTHING;
                """);

            // Ba mươi mốt khoá. Vị từ WHERE của index một phần lặp nguyên văn trong ON CONFLICT (điều kiện 1 của §4.1).
            migrationBuilder.Sql("""
                INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('6e6e0001-0000-7000-8000-000000000068', 'nong-nghiep.production-processes.read', 'nong-nghiep.production-processes', 'read', 'permission.nong-nghiep.production-processes.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000069', 'nong-nghiep.production-processes.create', 'nong-nghiep.production-processes', 'create', 'permission.nong-nghiep.production-processes.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000006a', 'nong-nghiep.production-processes.update', 'nong-nghiep.production-processes', 'update', 'permission.nong-nghiep.production-processes.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000006b', 'nong-nghiep.production-processes.delete', 'nong-nghiep.production-processes', 'delete', 'permission.nong-nghiep.production-processes.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000006c', 'nong-nghiep.production-processes.library', 'nong-nghiep.production-processes', 'library', 'permission.nong-nghiep.production-processes.library', true, 70, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000006d', 'nong-nghiep.disease-regulations.read', 'nong-nghiep.disease-regulations', 'read', 'permission.nong-nghiep.disease-regulations.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000006e', 'nong-nghiep.disease-regulations.create', 'nong-nghiep.disease-regulations', 'create', 'permission.nong-nghiep.disease-regulations.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000006f', 'nong-nghiep.disease-regulations.update', 'nong-nghiep.disease-regulations', 'update', 'permission.nong-nghiep.disease-regulations.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000070', 'nong-nghiep.disease-regulations.delete', 'nong-nghiep.disease-regulations', 'delete', 'permission.nong-nghiep.disease-regulations.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000071', 'nong-nghiep.disease-regulations.update-status', 'nong-nghiep.disease-regulations', 'update-status', 'permission.nong-nghiep.disease-regulations.update-status', true, 80, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000072', 'nong-nghiep.seasons.read', 'nong-nghiep.seasons', 'read', 'permission.nong-nghiep.seasons.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000073', 'nong-nghiep.seasons.create', 'nong-nghiep.seasons', 'create', 'permission.nong-nghiep.seasons.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000074', 'nong-nghiep.seasons.update', 'nong-nghiep.seasons', 'update', 'permission.nong-nghiep.seasons.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000075', 'nong-nghiep.seasons.delete', 'nong-nghiep.seasons', 'delete', 'permission.nong-nghiep.seasons.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000076', 'nong-nghiep.seasons.launch', 'nong-nghiep.seasons', 'launch', 'permission.nong-nghiep.seasons.launch', true, 90, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000077', 'nong-nghiep.seasons.transition', 'nong-nghiep.seasons', 'transition', 'permission.nong-nghiep.seasons.transition', true, 100, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000078', 'nong-nghiep.seasons.assign', 'nong-nghiep.seasons', 'assign', 'permission.nong-nghiep.seasons.assign', true, 110, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000079', 'nong-nghiep.production-plans.read', 'nong-nghiep.production-plans', 'read', 'permission.nong-nghiep.production-plans.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000007a', 'nong-nghiep.cost-plans.read', 'nong-nghiep.cost-plans', 'read', 'permission.nong-nghiep.cost-plans.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000007b', 'nong-nghiep.tasks.read', 'nong-nghiep.tasks', 'read', 'permission.nong-nghiep.tasks.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000007c', 'nong-nghiep.tasks.create', 'nong-nghiep.tasks', 'create', 'permission.nong-nghiep.tasks.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000007d', 'nong-nghiep.tasks.update', 'nong-nghiep.tasks', 'update', 'permission.nong-nghiep.tasks.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000007e', 'nong-nghiep.tasks.report', 'nong-nghiep.tasks', 'report', 'permission.nong-nghiep.tasks.report', true, 120, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000007f', 'nong-nghiep.tasks.approve', 'nong-nghiep.tasks', 'approve', 'permission.nong-nghiep.tasks.approve', true, 130, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000080', 'nong-nghiep.disease-diaries.read', 'nong-nghiep.disease-diaries', 'read', 'permission.nong-nghiep.disease-diaries.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000081', 'nong-nghiep.disease-diaries.create', 'nong-nghiep.disease-diaries', 'create', 'permission.nong-nghiep.disease-diaries.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000082', 'nong-nghiep.yield-forecasts.read', 'nong-nghiep.yield-forecasts', 'read', 'permission.nong-nghiep.yield-forecasts.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000083', 'nong-nghiep.yield-forecasts.create', 'nong-nghiep.yield-forecasts', 'create', 'permission.nong-nghiep.yield-forecasts.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000084', 'nong-nghiep.yield-forecasts.update', 'nong-nghiep.yield-forecasts', 'update', 'permission.nong-nghiep.yield-forecasts.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000085', 'nong-nghiep.yield-forecasts.report', 'nong-nghiep.yield-forecasts', 'report', 'permission.nong-nghiep.yield-forecasts.report', true, 120, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000086', 'nong-nghiep.yield-forecasts.close', 'nong-nghiep.yield-forecasts', 'close', 'permission.nong-nghiep.yield-forecasts.close', true, 140, false, now(), 'system', now(), 'system')
                ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Chính sách xuôi-chỉ (docs/database/migration-policy.md §6) — Down() giữ cho máy dev dựng lại nhanh, KHÔNG phải kế hoạch khôi phục production. Xoá theo id cố định của CHÍNH migration này
            // (khoá của pha 1 không bị chạm).
            migrationBuilder.Sql("""
                DELETE FROM core.permission WHERE id IN ('6e6e0001-0000-7000-8000-000000000068', '6e6e0001-0000-7000-8000-000000000069', '6e6e0001-0000-7000-8000-00000000006a', '6e6e0001-0000-7000-8000-00000000006b', '6e6e0001-0000-7000-8000-00000000006c', '6e6e0001-0000-7000-8000-00000000006d', '6e6e0001-0000-7000-8000-00000000006e', '6e6e0001-0000-7000-8000-00000000006f', '6e6e0001-0000-7000-8000-000000000070', '6e6e0001-0000-7000-8000-000000000071', '6e6e0001-0000-7000-8000-000000000072', '6e6e0001-0000-7000-8000-000000000073', '6e6e0001-0000-7000-8000-000000000074', '6e6e0001-0000-7000-8000-000000000075', '6e6e0001-0000-7000-8000-000000000076', '6e6e0001-0000-7000-8000-000000000077', '6e6e0001-0000-7000-8000-000000000078', '6e6e0001-0000-7000-8000-000000000079', '6e6e0001-0000-7000-8000-00000000007a', '6e6e0001-0000-7000-8000-00000000007b', '6e6e0001-0000-7000-8000-00000000007c', '6e6e0001-0000-7000-8000-00000000007d', '6e6e0001-0000-7000-8000-00000000007e', '6e6e0001-0000-7000-8000-00000000007f', '6e6e0001-0000-7000-8000-000000000080', '6e6e0001-0000-7000-8000-000000000081', '6e6e0001-0000-7000-8000-000000000082', '6e6e0001-0000-7000-8000-000000000083', '6e6e0001-0000-7000-8000-000000000084', '6e6e0001-0000-7000-8000-000000000085', '6e6e0001-0000-7000-8000-000000000086');
                DELETE FROM core.permission_resource WHERE id IN ('6e6e0000-0000-7000-8000-000000000012', '6e6e0000-0000-7000-8000-000000000013', '6e6e0000-0000-7000-8000-000000000014', '6e6e0000-0000-7000-8000-000000000015', '6e6e0000-0000-7000-8000-000000000016', '6e6e0000-0000-7000-8000-000000000017', '6e6e0000-0000-7000-8000-000000000018', '6e6e0000-0000-7000-8000-000000000019');
                """);
        }
    }
}
