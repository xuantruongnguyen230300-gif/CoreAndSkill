using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Migrations
{
    // Hai khoá quyền nhập mới của module — `trung-tam.teachers.import`, `trung-tam.subjects.import` (CH-BR-15, Q-50; ADR-0158 quyết định 13). `students.import` đã có từ migration
    // đầu (SeedKhoaQuyenTrungTam). Cùng ngoại lệ có tên của luật E6 và cùng năm điều kiện của migration-policy.md §4.1 như migration đầu: CHỈ `INSERT … ON CONFLICT … DO NOTHING`
    // cho khoá module khai qua TrungTamPermissionCatalogSource, id cố định tiếp dãy 7c1a0001-… (…2b, …2c), idempotent, không xoá, không phụ thuộc dữ liệu có sẵn. Giá trị mỗi dòng lấy
    // từ đúng record của danh mục. KHÔNG gán quyền cho vai trò nào: module không seed vai trò (TrungTamTenantSeedSource) — quản trị trung tâm tự cấp ở màn Vai trò.
    /// <inheritdoc />
    public partial class SeedKhoaNhapGiaoVienMonHoc : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('7c1a0001-0000-7000-8000-00000000002b', 'trung-tam.teachers.import', 'trung-tam.teachers', 'import', 'permission.trung-tam.teachers.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000002c', 'trung-tam.subjects.import', 'trung-tam.subjects', 'import', 'permission.trung-tam.subjects.import', true, 60, false, now(), 'system', now(), 'system')
                ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Chính sách xuôi-chỉ (migration-policy.md §6) — Down() cho máy dev dựng lại nhanh. Xoá theo id cố định của chính migration này; gỡ trước dòng gán vai trò (khoá ngoại).
            migrationBuilder.Sql("""
                DELETE FROM core.role_permission WHERE permission_id IN ('7c1a0001-0000-7000-8000-00000000002b', '7c1a0001-0000-7000-8000-00000000002c');
                DELETE FROM core.permission WHERE id IN ('7c1a0001-0000-7000-8000-00000000002b', '7c1a0001-0000-7000-8000-00000000002c');
                """);
        }
    }
}
