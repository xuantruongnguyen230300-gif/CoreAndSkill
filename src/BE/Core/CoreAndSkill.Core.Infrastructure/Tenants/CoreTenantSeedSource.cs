using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Tenants;

namespace CoreAndSkill.Core.Infrastructure.Tenants;

// Nguồn seed CỦA CHÍNH CORE — docs/quy-uoc/be-architecture.md §1.1 "Nguồn seed cho đơn vị mới".
// Core KHÔNG khai vai trò nào (luật S1, ADR-0159 quyết định 15) — bộ vai trò mặc định là dữ liệu CỦA DỰ ÁN; đơn vị mới do quản
// trị đơn vị tạo vai trò rồi tick quyền. Core chỉ khai MENU của chính mình: trang chào, hai màn quản trị người dùng/vai trò gộp
// dưới một mục cha "quan-tri", và mục khu Đơn vị.
//
// Một chuỗi khoá `<màn>.read` nối bốn chỗ (ADR-0159 quyết định 5): mục menu khai RequiredPermissionCode bằng khoá đó, tuyến FE gác
// cùng khoá, endpoint đọc mang cùng khoá, danh mục khai nó. TenantSeedValidator ép phép kiểm B39: mục có route và có khoá thì
// khoá mang action = read hoặc là khoá đặc quyền. Màn Phân quyền chung đã bỏ (quyền của vai trò nằm ở trang chi tiết vai trò).
//
// "trang-chu" KHÔNG gắn quyền vì tuyến /trang-chu không gác bằng quyền nào
// (docs/quy-uoc/fe-routing-guard.md §1) — mọi người dùng đã đăng nhập vào được, nên hiện cho mọi
// người dùng đã đăng nhập (docs/database/schema-core.md §6.3 bước 2) là đúng mức, không rò gì.
// Mã, labelKey, icon, route và displayOrder lấy nguyên từ docs/contracts/meta-menu.md §1; FE có
// khoá dịch "menu.trang-chu" và loại chính mục này khỏi khối lối tắt của trang chào
// (docs/Design/Screens/04-trang-chu.md).
//
// Mục cha "quan-tri" KHÔNG gắn quyền — nó vẫn được kéo vào khi có con hiện
// (docs/database/schema-core.md §6.3, docs/contracts/meta-menu.md §1.5), nên để ngỏ không đổi kết
// quả với người có ít nhất một trong hai quyền con; nó chỉ trống với người không có quyền nào.
//
// Mục "he-thong-don-vi" gác bằng khoá đặc quyền core.tenant.manage và nằm ở danh sách CHUNG: mọi đơn vị nhận nó, nhưng khoá không
// cấp được qua vai trò (S33) và chỉ tài khoản vận hành có nó, nên chỉ tài khoản đó thấy mục (ADR-0159 quyết định 8). Danh sách
// riêng của đơn vị hệ thống (ADR-0122 điểm 2) đã gỡ. Cột icon là tên icon ổn định của Core (home, settings, group, role, building…),
// BE không giữ danh sách tên, không kiểm tên; FE ánh xạ tên sang hình — docs/contracts/meta-menu.md §1.3.
internal sealed class CoreTenantSeedSource : ITenantSeedSource
{
    public IReadOnlyCollection<SeedRole> GetRoles() => [];

    public IReadOnlyCollection<SeedRolePermission> GetRolePermissions() => [];

    public IReadOnlyCollection<SeedMenuItem> GetMenuItems() =>
    [
        new("trang-chu", "menu.trang-chu", "home", "/trang-chu", null, 10, null, null),
        new("quan-tri", "menu.quan-tri", "settings", null, null, 90, null, null),
        new("quan-tri-nguoi-dung", "menu.quan-tri-nguoi-dung", "group", "/quan-tri/nguoi-dung",
            "quan-tri", 10, CorePermissions.UserRead, null),
        new("quan-tri-vai-tro", "menu.quan-tri-vai-tro", "role", "/quan-tri/vai-tro",
            "quan-tri", 20, CorePermissions.RoleRead, null),
        // Màn Nhật ký hoạt động (ADR-0161 quyết định 7): dưới nhóm Quản trị, sau Vai trò; khoá `core.audit.read` nối menu, tuyến FE và
        // hai endpoint đọc. Đơn vị có sẵn nhận mục qua `core seed-tenant-defaults` (ADR-0157). Icon `history` — tên Lucide ổn định.
        new("quan-tri-nhat-ky-hoat-dong", "menu.quan-tri-nhat-ky-hoat-dong", "history", "/quan-tri/nhat-ky-hoat-dong",
            "quan-tri", 30, CorePermissions.AuditRead, null),
        // displayOrder lớn hơn mọi mục gốc khác (cao nhất 90) để đứng cuối cây.
        new("he-thong-don-vi", "menu.he-thong-don-vi", "building", "/he-thong/don-vi", null, 100,
            CorePermissions.TenantManage, null),
    ];
}
