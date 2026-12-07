using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Migrations
{
    // Migration ĐẦU của TrungTamDbContext — CHỈ ghi khoá quyền của cả module (ADR-0167 quyết định 4): mọi khoá ở mục *Quyền* của chín
    // tệp menu spec/trung-tam-day-them/<menu>/business-rules.md, một lần; mỗi khối menu sau đó một migration cho bảng của nó. Model còn
    // rỗng nên migration không tạo bảng nào trong schema `trung_tam`; schema và bảng lịch sử migration do script
    // database/scripts/modules/trung-tam/0001__trung-tam__seed-khoa-quyen.sql dựng (script mở bằng EF `--idempotent`).
    //
    // NGOẠI LỆ CÓ TÊN của luật E6 (docs/database/migration-policy.md §1): migration của module ghi vào hai bảng của schema `core`, và chỉ
    // `INSERT … ON CONFLICT … DO NOTHING` cho khoá module khai qua IPermissionCatalogSource (TrungTamPermissionCatalogSource) — không
    // UPDATE, DELETE, TRUNCATE; không chạm bảng `core` nào khác; không đổi cấu trúc schema `core`. Cùng năm điều kiện của §4.1:
    // idempotent (vị từ của index một phần ux_permission_code_active lặp nguyên văn), id cố định (dãy 7c1a0000-… cho tài nguyên,
    // 7c1a0001-… cho khoá), không xoá tự động, không phụ thuộc dữ liệu có sẵn, đo được bằng mắt sau khi chạy. Script của module áp SAU
    // script của Core nên hai bảng đích đã có.
    //
    // Giá trị mỗi dòng lấy từ đúng record ở TrungTamPermissionCatalogSource: Key → key, NameKey → name_key, ModuleKey → module_key,
    // DisplayOrder → display_order; Code → code, ResourceKey → resource_key, Action → action. Cổng B7 của Core KHÔNG quét assembly này —
    // đối chiếu hai chiều là luật B9, hiện do review canh (RULES-BE.md). Cặp đối chiếu B9 là TẬP RÒNG sau các migration gỡ: khoá migration
    // này ghi, trừ khoá các migration gỡ xoá (docs/database/migration-policy.md §1 điều kiện 4; ADR-0168).
    /// <inheritdoc />
    public partial class SeedKhoaQuyenTrungTam : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Mười tài nguyên. unique ĐẦY ĐỦ trên key (uq_permission_resource_key) nên ON CONFLICT (key) không cần vị từ.
            migrationBuilder.Sql("""
                INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('7c1a0000-0000-7000-8000-000000000001', 'trung-tam.students', 'resource.trung-tam.students', 'trung-tam', 100, false, now(), 'system', now(), 'system'),
                    ('7c1a0000-0000-7000-8000-000000000002', 'trung-tam.teachers', 'resource.trung-tam.teachers', 'trung-tam', 110, false, now(), 'system', now(), 'system'),
                    ('7c1a0000-0000-7000-8000-000000000003', 'trung-tam.subjects', 'resource.trung-tam.subjects', 'trung-tam', 120, false, now(), 'system', now(), 'system'),
                    ('7c1a0000-0000-7000-8000-000000000004', 'trung-tam.rooms', 'resource.trung-tam.rooms', 'trung-tam', 130, false, now(), 'system', now(), 'system'),
                    ('7c1a0000-0000-7000-8000-000000000005', 'trung-tam.classes', 'resource.trung-tam.classes', 'trung-tam', 140, false, now(), 'system', now(), 'system'),
                    ('7c1a0000-0000-7000-8000-000000000006', 'trung-tam.enrollments', 'resource.trung-tam.enrollments', 'trung-tam', 150, false, now(), 'system', now(), 'system'),
                    ('7c1a0000-0000-7000-8000-000000000007', 'trung-tam.attendance', 'resource.trung-tam.attendance', 'trung-tam', 160, false, now(), 'system', now(), 'system'),
                    ('7c1a0000-0000-7000-8000-000000000008', 'trung-tam.receivables', 'resource.trung-tam.receivables', 'trung-tam', 170, false, now(), 'system', now(), 'system'),
                    ('7c1a0000-0000-7000-8000-000000000009', 'trung-tam.payments', 'resource.trung-tam.payments', 'trung-tam', 180, false, now(), 'system', now(), 'system'),
                    ('7c1a0000-0000-7000-8000-00000000000a', 'trung-tam.reports', 'resource.trung-tam.reports', 'trung-tam', 190, false, now(), 'system', now(), 'system')
                ON CONFLICT (key) DO NOTHING;
                """);

            // Bốn mươi hai khoá. Vị từ WHERE của index một phần lặp nguyên văn trong ON CONFLICT (điều kiện 1 của §4.1).
            migrationBuilder.Sql("""
                INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('7c1a0001-0000-7000-8000-000000000001', 'trung-tam.students.read', 'trung-tam.students', 'read', 'permission.trung-tam.students.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000002', 'trung-tam.students.create', 'trung-tam.students', 'create', 'permission.trung-tam.students.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000003', 'trung-tam.students.update', 'trung-tam.students', 'update', 'permission.trung-tam.students.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000004', 'trung-tam.students.delete', 'trung-tam.students', 'delete', 'permission.trung-tam.students.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000005', 'trung-tam.students.export', 'trung-tam.students', 'export', 'permission.trung-tam.students.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000006', 'trung-tam.students.import', 'trung-tam.students', 'import', 'permission.trung-tam.students.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000007', 'trung-tam.teachers.read', 'trung-tam.teachers', 'read', 'permission.trung-tam.teachers.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000008', 'trung-tam.teachers.create', 'trung-tam.teachers', 'create', 'permission.trung-tam.teachers.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000009', 'trung-tam.teachers.update', 'trung-tam.teachers', 'update', 'permission.trung-tam.teachers.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000000a', 'trung-tam.teachers.delete', 'trung-tam.teachers', 'delete', 'permission.trung-tam.teachers.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000000b', 'trung-tam.subjects.read', 'trung-tam.subjects', 'read', 'permission.trung-tam.subjects.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000000c', 'trung-tam.subjects.create', 'trung-tam.subjects', 'create', 'permission.trung-tam.subjects.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000000d', 'trung-tam.subjects.update', 'trung-tam.subjects', 'update', 'permission.trung-tam.subjects.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000000e', 'trung-tam.subjects.delete', 'trung-tam.subjects', 'delete', 'permission.trung-tam.subjects.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000000f', 'trung-tam.rooms.read', 'trung-tam.rooms', 'read', 'permission.trung-tam.rooms.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000010', 'trung-tam.rooms.create', 'trung-tam.rooms', 'create', 'permission.trung-tam.rooms.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000011', 'trung-tam.rooms.update', 'trung-tam.rooms', 'update', 'permission.trung-tam.rooms.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000012', 'trung-tam.rooms.delete', 'trung-tam.rooms', 'delete', 'permission.trung-tam.rooms.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000013', 'trung-tam.classes.read', 'trung-tam.classes', 'read', 'permission.trung-tam.classes.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000014', 'trung-tam.classes.create', 'trung-tam.classes', 'create', 'permission.trung-tam.classes.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000015', 'trung-tam.classes.update', 'trung-tam.classes', 'update', 'permission.trung-tam.classes.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000016', 'trung-tam.classes.delete', 'trung-tam.classes', 'delete', 'permission.trung-tam.classes.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000017', 'trung-tam.classes.export', 'trung-tam.classes', 'export', 'permission.trung-tam.classes.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000018', 'trung-tam.classes.set-fee', 'trung-tam.classes', 'set-fee', 'permission.trung-tam.classes.set-fee', true, 70, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000019', 'trung-tam.enrollments.read', 'trung-tam.enrollments', 'read', 'permission.trung-tam.enrollments.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000001a', 'trung-tam.enrollments.create', 'trung-tam.enrollments', 'create', 'permission.trung-tam.enrollments.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000001b', 'trung-tam.enrollments.update', 'trung-tam.enrollments', 'update', 'permission.trung-tam.enrollments.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000001c', 'trung-tam.enrollments.delete', 'trung-tam.enrollments', 'delete', 'permission.trung-tam.enrollments.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000001d', 'trung-tam.attendance.read', 'trung-tam.attendance', 'read', 'permission.trung-tam.attendance.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000001e', 'trung-tam.attendance.create', 'trung-tam.attendance', 'create', 'permission.trung-tam.attendance.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000001f', 'trung-tam.attendance.update', 'trung-tam.attendance', 'update', 'permission.trung-tam.attendance.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000020', 'trung-tam.receivables.read', 'trung-tam.receivables', 'read', 'permission.trung-tam.receivables.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000021', 'trung-tam.receivables.create', 'trung-tam.receivables', 'create', 'permission.trung-tam.receivables.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000022', 'trung-tam.receivables.update', 'trung-tam.receivables', 'update', 'permission.trung-tam.receivables.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000023', 'trung-tam.receivables.delete', 'trung-tam.receivables', 'delete', 'permission.trung-tam.receivables.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000024', 'trung-tam.receivables.export', 'trung-tam.receivables', 'export', 'permission.trung-tam.receivables.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000025', 'trung-tam.receivables.mark-paid', 'trung-tam.receivables', 'mark-paid', 'permission.trung-tam.receivables.mark-paid', true, 70, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000026', 'trung-tam.payments.read', 'trung-tam.payments', 'read', 'permission.trung-tam.payments.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000027', 'trung-tam.payments.create', 'trung-tam.payments', 'create', 'permission.trung-tam.payments.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000028', 'trung-tam.payments.delete', 'trung-tam.payments', 'delete', 'permission.trung-tam.payments.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000029', 'trung-tam.reports.read', 'trung-tam.reports', 'read', 'permission.trung-tam.reports.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-00000000002a', 'trung-tam.reports.export', 'trung-tam.reports', 'export', 'permission.trung-tam.reports.export', true, 50, false, now(), 'system', now(), 'system')
                ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Chính sách xuôi-chỉ (docs/database/migration-policy.md §6) — Down() giữ cho máy dev dựng lại nhanh, KHÔNG phải kế hoạch
            // khôi phục production. Xoá theo id cố định của chính migration này, không theo mẫu mã.
            migrationBuilder.Sql("""
                DELETE FROM core.permission WHERE id::text LIKE '7c1a0001-0000-7000-8000-%';
                DELETE FROM core.permission_resource WHERE id::text LIKE '7c1a0000-0000-7000-8000-%';
                """);
        }
    }
}
