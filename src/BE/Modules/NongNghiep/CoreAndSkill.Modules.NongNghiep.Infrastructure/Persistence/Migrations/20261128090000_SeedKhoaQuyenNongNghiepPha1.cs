using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    // Migration đầu của PHA 1 — ghi khoá quyền của MỌI màn trong spec pha 1 (ADR-0176 quyết định 2.3, "khoá quyền theo pha"): mười bảy tài nguyên, một trăm lẻ ba khoá,
    // thao tác lấy ở mục *Quyền* của từng spec/nong-nghiep/<menu>/business-rules.md. Model còn rỗng nên migration không tạo bảng nào trong schema `nong_nghiep`; schema và bảng lịch
    // sử migration do script database/scripts/modules/nong-nghiep/0001__nong-nghiep__tao-schema.sql dựng, script
    // database/scripts/modules/nong-nghiep/0002__nong-nghiep__seed-khoa-quyen-pha-1.sql ghi khoá.
    //
    // NGOẠI LỆ CÓ TÊN của luật E6 (docs/database/migration-policy.md §1): migration của module ghi vào hai bảng của schema `core`, và chỉ
    // `INSERT … ON CONFLICT … DO NOTHING` cho khoá module khai qua IPermissionCatalogSource (NongNghiepPermissionCatalogSource) — không
    // UPDATE, DELETE, TRUNCATE; không chạm bảng `core` nào khác; không đổi cấu trúc schema `core`. Cùng năm điều kiện của §4.1:
    // idempotent (vị từ của index một phần ux_permission_code_active lặp nguyên văn), id cố định (dãy 6e6e0000-… cho tài nguyên,
    // 6e6e0001-… cho khoá), không xoá tự động, không phụ thuộc dữ liệu có sẵn, đo được bằng mắt sau khi chạy. Script của module áp SAU
    // script của Core nên hai bảng đích đã có.
    //
    // Giá trị mỗi dòng lấy từ đúng record ở NongNghiepPermissionCatalogSource: Key → key, NameKey → name_key, ModuleKey → module_key,
    // DisplayOrder → display_order; Code → code, ResourceKey → resource_key, Action → action. Cổng B7 của Core KHÔNG quét assembly này —
    // đối chiếu hai chiều là luật B9: NongNghiepPermissionCatalogTests đối chiếu hằng số ↔ catalog ↔ script. KHÔNG gán quyền cho vai trò nào:
    // module không seed vai trò (spec/nong-nghiep/README.md §5) — quản trị đơn vị tự cấp ở màn Vai trò.
    /// <inheritdoc />
    public partial class SeedKhoaQuyenNongNghiepPha1 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Mười bảy tài nguyên. unique ĐẦY ĐỦ trên key (uq_permission_resource_key) nên ON CONFLICT (key) không cần vị từ.
            migrationBuilder.Sql("""
                INSERT INTO core.permission_resource (id, key, name_key, module_key, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('6e6e0000-0000-7000-8000-000000000001', 'nong-nghiep.crop-groups', 'resource.nong-nghiep.crop-groups', 'nong-nghiep', 300, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000002', 'nong-nghiep.crop-species', 'resource.nong-nghiep.crop-species', 'nong-nghiep', 310, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000003', 'nong-nghiep.agri-products', 'resource.nong-nghiep.agri-products', 'nong-nghiep', 320, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000004', 'nong-nghiep.crop-varieties', 'resource.nong-nghiep.crop-varieties', 'nong-nghiep', 330, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000005', 'nong-nghiep.active-ingredients', 'resource.nong-nghiep.active-ingredients', 'nong-nghiep', 340, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000006', 'nong-nghiep.pesticides', 'resource.nong-nghiep.pesticides', 'nong-nghiep', 350, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000007', 'nong-nghiep.fertilizers', 'resource.nong-nghiep.fertilizers', 'nong-nghiep', 360, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000008', 'nong-nghiep.equipment', 'resource.nong-nghiep.equipment', 'nong-nghiep', 370, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000009', 'nong-nghiep.input-suppliers', 'resource.nong-nghiep.input-suppliers', 'nong-nghiep', 380, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-00000000000a', 'nong-nghiep.diseases', 'resource.nong-nghiep.diseases', 'nong-nghiep', 390, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-00000000000b', 'nong-nghiep.pathogens', 'resource.nong-nghiep.pathogens', 'nong-nghiep', 400, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-00000000000c', 'nong-nghiep.disease-locations', 'resource.nong-nghiep.disease-locations', 'nong-nghiep', 410, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-00000000000d', 'nong-nghiep.price-bank', 'resource.nong-nghiep.price-bank', 'nong-nghiep', 420, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-00000000000e', 'nong-nghiep.production-groups', 'resource.nong-nghiep.production-groups', 'nong-nghiep', 430, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-00000000000f', 'nong-nghiep.management-boards', 'resource.nong-nghiep.management-boards', 'nong-nghiep', 440, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000010', 'nong-nghiep.households', 'resource.nong-nghiep.households', 'nong-nghiep', 450, false, now(), 'system', now(), 'system'),
                    ('6e6e0000-0000-7000-8000-000000000011', 'nong-nghiep.plots', 'resource.nong-nghiep.plots', 'nong-nghiep', 460, false, now(), 'system', now(), 'system')
                ON CONFLICT (key) DO NOTHING;
                """);

            // Một trăm lẻ ba khoá. Vị từ WHERE của index một phần lặp nguyên văn trong ON CONFLICT (điều kiện 1 của §4.1).
            migrationBuilder.Sql("""
                INSERT INTO core.permission (id, code, resource_key, action, name_key, is_system, display_order, is_deleted, created_at, created_by, updated_at, updated_by)
                VALUES
                    ('6e6e0001-0000-7000-8000-000000000001', 'nong-nghiep.crop-groups.read', 'nong-nghiep.crop-groups', 'read', 'permission.nong-nghiep.crop-groups.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000002', 'nong-nghiep.crop-groups.create', 'nong-nghiep.crop-groups', 'create', 'permission.nong-nghiep.crop-groups.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000003', 'nong-nghiep.crop-groups.update', 'nong-nghiep.crop-groups', 'update', 'permission.nong-nghiep.crop-groups.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000004', 'nong-nghiep.crop-groups.delete', 'nong-nghiep.crop-groups', 'delete', 'permission.nong-nghiep.crop-groups.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000005', 'nong-nghiep.crop-groups.export', 'nong-nghiep.crop-groups', 'export', 'permission.nong-nghiep.crop-groups.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000006', 'nong-nghiep.crop-groups.add-from-system', 'nong-nghiep.crop-groups', 'add-from-system', 'permission.nong-nghiep.crop-groups.add-from-system', true, 70, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000007', 'nong-nghiep.crop-species.read', 'nong-nghiep.crop-species', 'read', 'permission.nong-nghiep.crop-species.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000008', 'nong-nghiep.crop-species.create', 'nong-nghiep.crop-species', 'create', 'permission.nong-nghiep.crop-species.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000009', 'nong-nghiep.crop-species.update', 'nong-nghiep.crop-species', 'update', 'permission.nong-nghiep.crop-species.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000000a', 'nong-nghiep.crop-species.delete', 'nong-nghiep.crop-species', 'delete', 'permission.nong-nghiep.crop-species.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000000b', 'nong-nghiep.crop-species.import', 'nong-nghiep.crop-species', 'import', 'permission.nong-nghiep.crop-species.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000000c', 'nong-nghiep.crop-species.export', 'nong-nghiep.crop-species', 'export', 'permission.nong-nghiep.crop-species.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000000d', 'nong-nghiep.crop-species.add-from-system', 'nong-nghiep.crop-species', 'add-from-system', 'permission.nong-nghiep.crop-species.add-from-system', true, 70, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000000e', 'nong-nghiep.agri-products.read', 'nong-nghiep.agri-products', 'read', 'permission.nong-nghiep.agri-products.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000000f', 'nong-nghiep.agri-products.create', 'nong-nghiep.agri-products', 'create', 'permission.nong-nghiep.agri-products.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000010', 'nong-nghiep.agri-products.update', 'nong-nghiep.agri-products', 'update', 'permission.nong-nghiep.agri-products.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000011', 'nong-nghiep.agri-products.delete', 'nong-nghiep.agri-products', 'delete', 'permission.nong-nghiep.agri-products.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000012', 'nong-nghiep.agri-products.import', 'nong-nghiep.agri-products', 'import', 'permission.nong-nghiep.agri-products.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000013', 'nong-nghiep.agri-products.export', 'nong-nghiep.agri-products', 'export', 'permission.nong-nghiep.agri-products.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000014', 'nong-nghiep.agri-products.add-from-system', 'nong-nghiep.agri-products', 'add-from-system', 'permission.nong-nghiep.agri-products.add-from-system', true, 70, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000015', 'nong-nghiep.crop-varieties.read', 'nong-nghiep.crop-varieties', 'read', 'permission.nong-nghiep.crop-varieties.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000016', 'nong-nghiep.crop-varieties.create', 'nong-nghiep.crop-varieties', 'create', 'permission.nong-nghiep.crop-varieties.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000017', 'nong-nghiep.crop-varieties.update', 'nong-nghiep.crop-varieties', 'update', 'permission.nong-nghiep.crop-varieties.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000018', 'nong-nghiep.crop-varieties.delete', 'nong-nghiep.crop-varieties', 'delete', 'permission.nong-nghiep.crop-varieties.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000019', 'nong-nghiep.crop-varieties.import', 'nong-nghiep.crop-varieties', 'import', 'permission.nong-nghiep.crop-varieties.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000001a', 'nong-nghiep.crop-varieties.export', 'nong-nghiep.crop-varieties', 'export', 'permission.nong-nghiep.crop-varieties.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000001b', 'nong-nghiep.crop-varieties.add-from-system', 'nong-nghiep.crop-varieties', 'add-from-system', 'permission.nong-nghiep.crop-varieties.add-from-system', true, 70, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000001c', 'nong-nghiep.active-ingredients.read', 'nong-nghiep.active-ingredients', 'read', 'permission.nong-nghiep.active-ingredients.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000001d', 'nong-nghiep.active-ingredients.create', 'nong-nghiep.active-ingredients', 'create', 'permission.nong-nghiep.active-ingredients.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000001e', 'nong-nghiep.active-ingredients.update', 'nong-nghiep.active-ingredients', 'update', 'permission.nong-nghiep.active-ingredients.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000001f', 'nong-nghiep.active-ingredients.delete', 'nong-nghiep.active-ingredients', 'delete', 'permission.nong-nghiep.active-ingredients.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000020', 'nong-nghiep.active-ingredients.import', 'nong-nghiep.active-ingredients', 'import', 'permission.nong-nghiep.active-ingredients.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000021', 'nong-nghiep.active-ingredients.export', 'nong-nghiep.active-ingredients', 'export', 'permission.nong-nghiep.active-ingredients.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000022', 'nong-nghiep.active-ingredients.add-from-system', 'nong-nghiep.active-ingredients', 'add-from-system', 'permission.nong-nghiep.active-ingredients.add-from-system', true, 70, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000023', 'nong-nghiep.pesticides.read', 'nong-nghiep.pesticides', 'read', 'permission.nong-nghiep.pesticides.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000024', 'nong-nghiep.pesticides.create', 'nong-nghiep.pesticides', 'create', 'permission.nong-nghiep.pesticides.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000025', 'nong-nghiep.pesticides.update', 'nong-nghiep.pesticides', 'update', 'permission.nong-nghiep.pesticides.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000026', 'nong-nghiep.pesticides.delete', 'nong-nghiep.pesticides', 'delete', 'permission.nong-nghiep.pesticides.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000027', 'nong-nghiep.pesticides.import', 'nong-nghiep.pesticides', 'import', 'permission.nong-nghiep.pesticides.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000028', 'nong-nghiep.pesticides.export', 'nong-nghiep.pesticides', 'export', 'permission.nong-nghiep.pesticides.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000029', 'nong-nghiep.pesticides.add-from-system', 'nong-nghiep.pesticides', 'add-from-system', 'permission.nong-nghiep.pesticides.add-from-system', true, 70, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000002a', 'nong-nghiep.fertilizers.read', 'nong-nghiep.fertilizers', 'read', 'permission.nong-nghiep.fertilizers.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000002b', 'nong-nghiep.fertilizers.create', 'nong-nghiep.fertilizers', 'create', 'permission.nong-nghiep.fertilizers.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000002c', 'nong-nghiep.fertilizers.update', 'nong-nghiep.fertilizers', 'update', 'permission.nong-nghiep.fertilizers.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000002d', 'nong-nghiep.fertilizers.delete', 'nong-nghiep.fertilizers', 'delete', 'permission.nong-nghiep.fertilizers.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000002e', 'nong-nghiep.fertilizers.import', 'nong-nghiep.fertilizers', 'import', 'permission.nong-nghiep.fertilizers.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000002f', 'nong-nghiep.fertilizers.export', 'nong-nghiep.fertilizers', 'export', 'permission.nong-nghiep.fertilizers.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000030', 'nong-nghiep.fertilizers.add-from-system', 'nong-nghiep.fertilizers', 'add-from-system', 'permission.nong-nghiep.fertilizers.add-from-system', true, 70, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000031', 'nong-nghiep.equipment.read', 'nong-nghiep.equipment', 'read', 'permission.nong-nghiep.equipment.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000032', 'nong-nghiep.equipment.create', 'nong-nghiep.equipment', 'create', 'permission.nong-nghiep.equipment.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000033', 'nong-nghiep.equipment.update', 'nong-nghiep.equipment', 'update', 'permission.nong-nghiep.equipment.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000034', 'nong-nghiep.equipment.delete', 'nong-nghiep.equipment', 'delete', 'permission.nong-nghiep.equipment.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000035', 'nong-nghiep.equipment.import', 'nong-nghiep.equipment', 'import', 'permission.nong-nghiep.equipment.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000036', 'nong-nghiep.equipment.export', 'nong-nghiep.equipment', 'export', 'permission.nong-nghiep.equipment.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000037', 'nong-nghiep.equipment.add-from-system', 'nong-nghiep.equipment', 'add-from-system', 'permission.nong-nghiep.equipment.add-from-system', true, 70, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000038', 'nong-nghiep.input-suppliers.read', 'nong-nghiep.input-suppliers', 'read', 'permission.nong-nghiep.input-suppliers.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000039', 'nong-nghiep.input-suppliers.create', 'nong-nghiep.input-suppliers', 'create', 'permission.nong-nghiep.input-suppliers.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000003a', 'nong-nghiep.input-suppliers.update', 'nong-nghiep.input-suppliers', 'update', 'permission.nong-nghiep.input-suppliers.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000003b', 'nong-nghiep.input-suppliers.delete', 'nong-nghiep.input-suppliers', 'delete', 'permission.nong-nghiep.input-suppliers.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000003c', 'nong-nghiep.diseases.read', 'nong-nghiep.diseases', 'read', 'permission.nong-nghiep.diseases.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000003d', 'nong-nghiep.diseases.create', 'nong-nghiep.diseases', 'create', 'permission.nong-nghiep.diseases.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000003e', 'nong-nghiep.diseases.update', 'nong-nghiep.diseases', 'update', 'permission.nong-nghiep.diseases.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000003f', 'nong-nghiep.diseases.delete', 'nong-nghiep.diseases', 'delete', 'permission.nong-nghiep.diseases.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000040', 'nong-nghiep.diseases.import', 'nong-nghiep.diseases', 'import', 'permission.nong-nghiep.diseases.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000041', 'nong-nghiep.diseases.export', 'nong-nghiep.diseases', 'export', 'permission.nong-nghiep.diseases.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000042', 'nong-nghiep.diseases.add-from-system', 'nong-nghiep.diseases', 'add-from-system', 'permission.nong-nghiep.diseases.add-from-system', true, 70, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000043', 'nong-nghiep.pathogens.read', 'nong-nghiep.pathogens', 'read', 'permission.nong-nghiep.pathogens.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000044', 'nong-nghiep.pathogens.create', 'nong-nghiep.pathogens', 'create', 'permission.nong-nghiep.pathogens.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000045', 'nong-nghiep.pathogens.update', 'nong-nghiep.pathogens', 'update', 'permission.nong-nghiep.pathogens.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000046', 'nong-nghiep.pathogens.delete', 'nong-nghiep.pathogens', 'delete', 'permission.nong-nghiep.pathogens.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000047', 'nong-nghiep.pathogens.import', 'nong-nghiep.pathogens', 'import', 'permission.nong-nghiep.pathogens.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000048', 'nong-nghiep.pathogens.export', 'nong-nghiep.pathogens', 'export', 'permission.nong-nghiep.pathogens.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000049', 'nong-nghiep.pathogens.add-from-system', 'nong-nghiep.pathogens', 'add-from-system', 'permission.nong-nghiep.pathogens.add-from-system', true, 70, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000004a', 'nong-nghiep.disease-locations.read', 'nong-nghiep.disease-locations', 'read', 'permission.nong-nghiep.disease-locations.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000004b', 'nong-nghiep.disease-locations.create', 'nong-nghiep.disease-locations', 'create', 'permission.nong-nghiep.disease-locations.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000004c', 'nong-nghiep.disease-locations.update', 'nong-nghiep.disease-locations', 'update', 'permission.nong-nghiep.disease-locations.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000004d', 'nong-nghiep.disease-locations.delete', 'nong-nghiep.disease-locations', 'delete', 'permission.nong-nghiep.disease-locations.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000004e', 'nong-nghiep.disease-locations.import', 'nong-nghiep.disease-locations', 'import', 'permission.nong-nghiep.disease-locations.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000004f', 'nong-nghiep.disease-locations.export', 'nong-nghiep.disease-locations', 'export', 'permission.nong-nghiep.disease-locations.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000050', 'nong-nghiep.disease-locations.add-from-system', 'nong-nghiep.disease-locations', 'add-from-system', 'permission.nong-nghiep.disease-locations.add-from-system', true, 70, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000051', 'nong-nghiep.price-bank.read', 'nong-nghiep.price-bank', 'read', 'permission.nong-nghiep.price-bank.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000052', 'nong-nghiep.price-bank.create', 'nong-nghiep.price-bank', 'create', 'permission.nong-nghiep.price-bank.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000053', 'nong-nghiep.price-bank.update', 'nong-nghiep.price-bank', 'update', 'permission.nong-nghiep.price-bank.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000054', 'nong-nghiep.price-bank.delete', 'nong-nghiep.price-bank', 'delete', 'permission.nong-nghiep.price-bank.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000055', 'nong-nghiep.price-bank.import', 'nong-nghiep.price-bank', 'import', 'permission.nong-nghiep.price-bank.import', true, 60, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000056', 'nong-nghiep.price-bank.export', 'nong-nghiep.price-bank', 'export', 'permission.nong-nghiep.price-bank.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000057', 'nong-nghiep.production-groups.read', 'nong-nghiep.production-groups', 'read', 'permission.nong-nghiep.production-groups.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000058', 'nong-nghiep.production-groups.create', 'nong-nghiep.production-groups', 'create', 'permission.nong-nghiep.production-groups.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000059', 'nong-nghiep.production-groups.update', 'nong-nghiep.production-groups', 'update', 'permission.nong-nghiep.production-groups.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000005a', 'nong-nghiep.production-groups.delete', 'nong-nghiep.production-groups', 'delete', 'permission.nong-nghiep.production-groups.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000005b', 'nong-nghiep.management-boards.read', 'nong-nghiep.management-boards', 'read', 'permission.nong-nghiep.management-boards.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000005c', 'nong-nghiep.management-boards.create', 'nong-nghiep.management-boards', 'create', 'permission.nong-nghiep.management-boards.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000005d', 'nong-nghiep.management-boards.update', 'nong-nghiep.management-boards', 'update', 'permission.nong-nghiep.management-boards.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000005e', 'nong-nghiep.management-boards.delete', 'nong-nghiep.management-boards', 'delete', 'permission.nong-nghiep.management-boards.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-00000000005f', 'nong-nghiep.households.read', 'nong-nghiep.households', 'read', 'permission.nong-nghiep.households.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000060', 'nong-nghiep.households.create', 'nong-nghiep.households', 'create', 'permission.nong-nghiep.households.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000061', 'nong-nghiep.households.update', 'nong-nghiep.households', 'update', 'permission.nong-nghiep.households.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000062', 'nong-nghiep.households.delete', 'nong-nghiep.households', 'delete', 'permission.nong-nghiep.households.delete', true, 40, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000063', 'nong-nghiep.households.export', 'nong-nghiep.households', 'export', 'permission.nong-nghiep.households.export', true, 50, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000064', 'nong-nghiep.plots.read', 'nong-nghiep.plots', 'read', 'permission.nong-nghiep.plots.read', true, 10, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000065', 'nong-nghiep.plots.create', 'nong-nghiep.plots', 'create', 'permission.nong-nghiep.plots.create', true, 20, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000066', 'nong-nghiep.plots.update', 'nong-nghiep.plots', 'update', 'permission.nong-nghiep.plots.update', true, 30, false, now(), 'system', now(), 'system'),
                    ('6e6e0001-0000-7000-8000-000000000067', 'nong-nghiep.plots.delete', 'nong-nghiep.plots', 'delete', 'permission.nong-nghiep.plots.delete', true, 40, false, now(), 'system', now(), 'system')
                ON CONFLICT (code) WHERE is_deleted = false DO NOTHING;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Chính sách xuôi-chỉ (docs/database/migration-policy.md §6) — Down() giữ cho máy dev dựng lại nhanh, KHÔNG phải kế hoạch
            // khôi phục production. Xoá theo id cố định của chính migration này, không theo mẫu mã.
            migrationBuilder.Sql("""
                DELETE FROM core.permission WHERE id::text LIKE '6e6e0001-0000-7000-8000-%';
                DELETE FROM core.permission_resource WHERE id::text LIKE '6e6e0000-0000-7000-8000-%';
                """);
        }
    }
}
