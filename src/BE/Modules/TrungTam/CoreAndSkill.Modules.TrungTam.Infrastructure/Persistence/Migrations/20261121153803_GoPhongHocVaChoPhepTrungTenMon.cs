using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Migrations
{
    // Người dùng chốt 2026-11-21 (spec/trung-tam-day-them/README.md §8 Q-16): BỎ HẲN Phòng học và CHO PHÉP TRÙNG tên môn. Migration TIẾN
    // (không dùng `migrations remove`: bảng room và khoá quyền rooms đã áp ở database dev bằng script 0004, 0001):
    //   1. Gỡ dữ liệu đã seed của Phòng học: mục menu `trung-tam-rooms` của mọi đơn vị, gán quyền vai trò, bốn khoá
    //      `trung-tam.rooms.*`, tài nguyên `trung-tam.rooms`.
    //   2. Drop bảng trung_tam.room.
    //   3. Drop index unique ux_subject_tenant_name_active.
    //
    // Quyết định bỏ màn Phòng học: docs/adr/0168-migration-cua-module-duoc-xoa-dong-cua-chinh-module-o-bon-bang-core-khi-go-man-da-bo-theo-id-co-dinh-kem-module-key-xoa-cung-chi-tren-nhanh-du-an.md
    // (quyết định 5–6) và docs/database/migration-policy.md §1 điều kiện 5. Câu xoá core.menu_item, core.role_permission chạy trên MỌI
    // đơn vị — ca toàn hệ có chủ đích của luật M6 (docs/wiki-core/be/17-multi-tenant.md §8). Xoá theo id cố định của khoá đã seed (dãy
    // 7c1a0000-…/7c1a0001-… của migration SeedKhoaQuyenTrungTam), không theo mẫu mã; mục menu theo (code, module_key). Migration này viết
    // trước quyết định 2 của ADR-0168 nên câu xoá permission_resource, permission chỉ theo id; ADR-0168 quyết định 6 giữ nguyên vì đã áp
    // (script 0008 đã vào lịch sử có checksum). Migration gỡ về sau phải có đủ hai vị từ theo ADR-0168. Thứ tự bắt buộc: mục menu (FK
    // RESTRICT tới permission) → role_permission → permission → permission_resource (FK RESTRICT tới key).
    /// <inheritdoc />
    public partial class GoPhongHocVaChoPhepTrungTenMon : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DELETE FROM core.menu_item WHERE code = 'trung-tam-rooms' AND module_key = 'trung-tam';

                DELETE FROM core.role_permission WHERE permission_id IN (
                    '7c1a0001-0000-7000-8000-00000000000f',
                    '7c1a0001-0000-7000-8000-000000000010',
                    '7c1a0001-0000-7000-8000-000000000011',
                    '7c1a0001-0000-7000-8000-000000000012');

                DELETE FROM core.permission WHERE id IN (
                    '7c1a0001-0000-7000-8000-00000000000f',
                    '7c1a0001-0000-7000-8000-000000000010',
                    '7c1a0001-0000-7000-8000-000000000011',
                    '7c1a0001-0000-7000-8000-000000000012');

                DELETE FROM core.permission_resource WHERE id = '7c1a0000-0000-7000-8000-000000000004';
                """);

            migrationBuilder.DropTable(
                name: "room",
                schema: "trung_tam");

            migrationBuilder.DropIndex(
                name: "ux_subject_tenant_name_active",
                schema: "trung_tam",
                table: "subject");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Chính sách xuôi-chỉ (migration-policy.md §6): Down chỉ dựng lại bảng, index và khoá quyền rooms cho máy dev. Mục menu và
            // gán quyền vai trò đã xoá KHÔNG được khôi phục (không còn nguồn để biết đơn vị nào từng có).
            migrationBuilder.Sql("""
                INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('7c1a0000-0000-7000-8000-000000000004', 'trung-tam.rooms', 'resource.trung-tam.rooms', 'trung-tam', 130, false, now(), 'system', now(), 'system')
                ON CONFLICT (key) DO NOTHING;

                INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('7c1a0001-0000-7000-8000-00000000000f', 'trung-tam.rooms.read', 'trung-tam.rooms', 'read', 'permission.trung-tam.rooms.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000010', 'trung-tam.rooms.create', 'trung-tam.rooms', 'create', 'permission.trung-tam.rooms.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000011', 'trung-tam.rooms.update', 'trung-tam.rooms', 'update', 'permission.trung-tam.rooms.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('7c1a0001-0000-7000-8000-000000000012', 'trung-tam.rooms.delete', 'trung-tam.rooms', 'delete', 'permission.trung-tam.rooms.delete', true, 40, false, now(), 'system', now(), 'system')
                ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
                """);

            migrationBuilder.CreateTable(
                name: "room",
                schema: "trung_tam",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false, collation: "core.vi_vn"),
                    note = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_room", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ux_subject_tenant_name_active",
                schema: "trung_tam",
                table: "subject",
                columns: new[] { "tenant_id", "name" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_room_tenant_name_active",
                schema: "trung_tam",
                table: "room",
                columns: new[] { "tenant_id", "name" },
                unique: true,
                filter: "is_deleted = false");
        }
    }
}
