using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    // Migration đầu của PHA 6 (luồng B) — ghi khoá quyền của MỌI màn trong spec pha 6 trừ trang chủ (ADR-0176 quyết định 2.3, "khoá quyền theo pha"; ADR-0177 quyết định 4.1; ADR-0181 quyết định 2: quyền `send` của thông báo):
    // bảy tài nguyên, hai mươi chín khoá — nhóm câu hỏi, câu hỏi (kèm nhập, xuất), bộ câu hỏi (kèm xuất), kế hoạch kiểm soát (kèm `lock`, `cancel`), thực hiện đánh giá (`read`, `perform`), thông báo hệ thống (kèm `send`),
    // lịch sử thông báo. Thao tác lấy ở mục *Quyền* của từng spec/nong-nghiep/<menu>/business-rules.md. Model chưa đổi nên migration không tạo bảng nào; bảng ở migration kế tiếp (ThemBangKiemSoatNoiBoVaThongBao).
    // Script database/scripts/modules/nong-nghiep/0016__nong-nghiep__seed-khoa-quyen-pha-6.sql ghi khoá.
    //
    // NGOẠI LỆ CÓ TÊN của luật E6 (docs/database/migration-policy.md §1) — cùng khuôn và cùng năm điều kiện của §4.1 như SeedKhoaQuyenNongNghiepPha2: chỉ `INSERT … ON CONFLICT … DO NOTHING` vào core.permission_resource,
    // core.permission cho khoá module khai qua IPermissionCatalogSource (NongNghiepPermissionCatalogSource); id cố định dãy 6e6e0000-…-0000000006a0 (tài nguyên) và 6e6e0001-…-0000000006c0 (khoá) — dải RIÊNG của pha 6 để
    // không đụng dải của các luồng pha 3–5; không UPDATE, DELETE, TRUNCATE. KHÔNG gán quyền cho vai trò nào. Đối chiếu hai chiều (luật B9): NongNghiepPermissionCatalogTests.
    /// <inheritdoc />
    public partial class SeedKhoaQuyenNongNghiepPha6 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Bảy tài nguyên. unique ĐẦY ĐỦ trên key (uq_permission_resource_key) nên ON CONFLICT (key) không cần vị từ.
            migrationBuilder.Sql("""
                INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('6e6e0000-0000-7000-8000-0000000006a0', 'nong-nghiep.question-groups', 'resource.nong-nghiep.question-groups', 'nong-nghiep', 700, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-0000000006a1', 'nong-nghiep.questions', 'resource.nong-nghiep.questions', 'nong-nghiep', 710, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-0000000006a2', 'nong-nghiep.question-sets', 'resource.nong-nghiep.question-sets', 'nong-nghiep', 720, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-0000000006a3', 'nong-nghiep.control-plans', 'resource.nong-nghiep.control-plans', 'nong-nghiep', 730, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-0000000006a4', 'nong-nghiep.control-assessments', 'resource.nong-nghiep.control-assessments', 'nong-nghiep', 740, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-0000000006a5', 'nong-nghiep.system-notices', 'resource.nong-nghiep.system-notices', 'nong-nghiep', 750, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-0000000006a6', 'nong-nghiep.notice-history', 'resource.nong-nghiep.notice-history', 'nong-nghiep', 760, false, now(), 'system', now(), 'system')
                ON CONFLICT (key) DO NOTHING;
                """);

            // Hai mươi chín khoá. Vị từ WHERE của index một phần lặp nguyên văn trong ON CONFLICT (điều kiện 1 của §4.1).
            migrationBuilder.Sql("""
                INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('6e6e0001-0000-7000-8000-0000000006c0', 'nong-nghiep.question-groups.read', 'nong-nghiep.question-groups', 'read', 'permission.nong-nghiep.question-groups.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006c1', 'nong-nghiep.question-groups.create', 'nong-nghiep.question-groups', 'create', 'permission.nong-nghiep.question-groups.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006c2', 'nong-nghiep.question-groups.update', 'nong-nghiep.question-groups', 'update', 'permission.nong-nghiep.question-groups.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006c3', 'nong-nghiep.question-groups.delete', 'nong-nghiep.question-groups', 'delete', 'permission.nong-nghiep.question-groups.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006c4', 'nong-nghiep.questions.read', 'nong-nghiep.questions', 'read', 'permission.nong-nghiep.questions.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006c5', 'nong-nghiep.questions.create', 'nong-nghiep.questions', 'create', 'permission.nong-nghiep.questions.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006c6', 'nong-nghiep.questions.update', 'nong-nghiep.questions', 'update', 'permission.nong-nghiep.questions.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006c7', 'nong-nghiep.questions.delete', 'nong-nghiep.questions', 'delete', 'permission.nong-nghiep.questions.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006c8', 'nong-nghiep.questions.export', 'nong-nghiep.questions', 'export', 'permission.nong-nghiep.questions.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006c9', 'nong-nghiep.questions.import', 'nong-nghiep.questions', 'import', 'permission.nong-nghiep.questions.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006ca', 'nong-nghiep.question-sets.read', 'nong-nghiep.question-sets', 'read', 'permission.nong-nghiep.question-sets.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006cb', 'nong-nghiep.question-sets.create', 'nong-nghiep.question-sets', 'create', 'permission.nong-nghiep.question-sets.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006cc', 'nong-nghiep.question-sets.update', 'nong-nghiep.question-sets', 'update', 'permission.nong-nghiep.question-sets.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006cd', 'nong-nghiep.question-sets.delete', 'nong-nghiep.question-sets', 'delete', 'permission.nong-nghiep.question-sets.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006ce', 'nong-nghiep.question-sets.export', 'nong-nghiep.question-sets', 'export', 'permission.nong-nghiep.question-sets.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006cf', 'nong-nghiep.control-plans.read', 'nong-nghiep.control-plans', 'read', 'permission.nong-nghiep.control-plans.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006d0', 'nong-nghiep.control-plans.create', 'nong-nghiep.control-plans', 'create', 'permission.nong-nghiep.control-plans.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006d1', 'nong-nghiep.control-plans.update', 'nong-nghiep.control-plans', 'update', 'permission.nong-nghiep.control-plans.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006d2', 'nong-nghiep.control-plans.delete', 'nong-nghiep.control-plans', 'delete', 'permission.nong-nghiep.control-plans.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006d3', 'nong-nghiep.control-plans.lock', 'nong-nghiep.control-plans', 'lock', 'permission.nong-nghiep.control-plans.lock', true, 150, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006d4', 'nong-nghiep.control-plans.cancel', 'nong-nghiep.control-plans', 'cancel', 'permission.nong-nghiep.control-plans.cancel', true, 160, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006d5', 'nong-nghiep.control-assessments.read', 'nong-nghiep.control-assessments', 'read', 'permission.nong-nghiep.control-assessments.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006d6', 'nong-nghiep.control-assessments.perform', 'nong-nghiep.control-assessments', 'perform', 'permission.nong-nghiep.control-assessments.perform', true, 170, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006d7', 'nong-nghiep.system-notices.read', 'nong-nghiep.system-notices', 'read', 'permission.nong-nghiep.system-notices.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006d8', 'nong-nghiep.system-notices.create', 'nong-nghiep.system-notices', 'create', 'permission.nong-nghiep.system-notices.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006d9', 'nong-nghiep.system-notices.update', 'nong-nghiep.system-notices', 'update', 'permission.nong-nghiep.system-notices.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006da', 'nong-nghiep.system-notices.delete', 'nong-nghiep.system-notices', 'delete', 'permission.nong-nghiep.system-notices.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006db', 'nong-nghiep.system-notices.send', 'nong-nghiep.system-notices', 'send', 'permission.nong-nghiep.system-notices.send', true, 180, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-0000000006dc', 'nong-nghiep.notice-history.read', 'nong-nghiep.notice-history', 'read', 'permission.nong-nghiep.notice-history.read', true, 10, false, now(), 'system', now(), 'system')
                ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Chính sách xuôi-chỉ (docs/database/migration-policy.md §6) — Down() giữ cho máy dev dựng lại nhanh, KHÔNG phải kế hoạch khôi phục production. Xoá theo id cố định của pha 6 (khoá của pha khác không bị chạm).
            migrationBuilder.Sql("""
                DELETE FROM core.permission WHERE id IN ('6e6e0001-0000-7000-8000-0000000006c0', '6e6e0001-0000-7000-8000-0000000006c1', '6e6e0001-0000-7000-8000-0000000006c2', '6e6e0001-0000-7000-8000-0000000006c3', '6e6e0001-0000-7000-8000-0000000006c4', '6e6e0001-0000-7000-8000-0000000006c5', '6e6e0001-0000-7000-8000-0000000006c6', '6e6e0001-0000-7000-8000-0000000006c7', '6e6e0001-0000-7000-8000-0000000006c8', '6e6e0001-0000-7000-8000-0000000006c9', '6e6e0001-0000-7000-8000-0000000006ca', '6e6e0001-0000-7000-8000-0000000006cb', '6e6e0001-0000-7000-8000-0000000006cc', '6e6e0001-0000-7000-8000-0000000006cd', '6e6e0001-0000-7000-8000-0000000006ce', '6e6e0001-0000-7000-8000-0000000006cf', '6e6e0001-0000-7000-8000-0000000006d0', '6e6e0001-0000-7000-8000-0000000006d1', '6e6e0001-0000-7000-8000-0000000006d2', '6e6e0001-0000-7000-8000-0000000006d3', '6e6e0001-0000-7000-8000-0000000006d4', '6e6e0001-0000-7000-8000-0000000006d5', '6e6e0001-0000-7000-8000-0000000006d6', '6e6e0001-0000-7000-8000-0000000006d7', '6e6e0001-0000-7000-8000-0000000006d8', '6e6e0001-0000-7000-8000-0000000006d9', '6e6e0001-0000-7000-8000-0000000006da', '6e6e0001-0000-7000-8000-0000000006db', '6e6e0001-0000-7000-8000-0000000006dc');
                DELETE FROM core.permission_resource WHERE id IN ('6e6e0000-0000-7000-8000-0000000006a0', '6e6e0000-0000-7000-8000-0000000006a1', '6e6e0000-0000-7000-8000-0000000006a2', '6e6e0000-0000-7000-8000-0000000006a3', '6e6e0000-0000-7000-8000-0000000006a4', '6e6e0000-0000-7000-8000-0000000006a5', '6e6e0000-0000-7000-8000-0000000006a6');
                """);
        }
    }
}
