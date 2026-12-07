using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Modules.TrungTam.Application.Permissions;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Permissions;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Tenants;

// Nguồn seed của module Trung tâm cho đơn vị mới — seam ITenantSeedSource (docs/quy-uoc/be-architecture.md §1.1; ADR-0167 quyết định 5).
// CHỈ MỤC MENU: người dùng chốt 2026-11-21 không seed vai trò Giáo vụ, Kế toán — vai trò là dữ liệu do trung tâm tạo ở màn Vai trò của
// Core, nên GetRoles và GetRolePermissions trả rỗng như nguồn của Core (luật S1).
//
// Nhãn, icon, nhóm, đường dẫn: docs/Design/Screens/40-trung-tam-danh-muc-goc.md, 41-trung-tam-lop-hoc-ghi-danh.md,
// 42-trung-tam-diem-danh-hoc-phi-bao-cao.md (mục *Mục menu*). Mã mục theo các spec đó — `trung-tam-<tài nguyên>` cho mục lá,
// `trung-tam-<nhóm>` cho mục cha — cùng khuôn mã menu của Core (`quan-tri-nguoi-dung`), nhãn là `menu.<mã>`. Mã mục không đổi sau khi
// đã dùng (schema-core.md §6.1 luật 3). Cây đúng MỘT cấp, mục cha không có route và không gắn khoá — nó được kéo vào khi có con hiện
// (schema-core.md §6.3). Mục lá gắn khoá `read` của màn (luật B39); đường dẫn FE theo tên tiếng Anh người dùng chốt 2026-11-21.
//
// Mục `trung-tam-reports` (Báo cáo nhanh) đã gỡ ngày 2026-11-27: trang chủ doanh thu thay nó và không có mục menu riêng (nối bằng seam trang chủ của
// Core). Gỡ khỏi database bằng migration GoMenuVaKhoaBaoCao (ADR-0168), cùng tài nguyên `trung-tam.reports` và các khoá của nó (trang chủ doanh thu mở cho mọi người dùng đã xác thực — Q-53).
//
// Thứ tự gốc: Danh mục 20, Đào tạo 30, Điểm danh 40, Học phí 50 — sau trang chủ (10), trước Quản trị (90). Icon lấy từ
// bảng Core (docs/Design/Icons.md §5), không thêm icon. Đổi nhãn, icon, nhóm sau lần seed đầu không tới đơn vị đã có (ADR-0167 quyết
// định 5): lệnh seed bỏ qua mã đã có.
public sealed class TrungTamTenantSeedSource : ITenantSeedSource
{
    private const string Catalog = "trung-tam-catalog";
    private const string Training = "trung-tam-training";

    public IReadOnlyCollection<SeedRole> GetRoles() => [];

    public IReadOnlyCollection<SeedRolePermission> GetRolePermissions() => [];

    public IReadOnlyCollection<SeedMenuItem> GetMenuItems() =>
    [
        Group(Catalog, "folder", 20),
        Leaf("trung-tam-students", "education", "/trung-tam/students", Catalog, 10, TrungTamPermissions.StudentsRead),
        Leaf("trung-tam-teachers", "address-book", "/trung-tam/teachers", Catalog, 20, TrungTamPermissions.TeachersRead),
        Leaf("trung-tam-subjects", "course-book", "/trung-tam/subjects", Catalog, 30, TrungTamPermissions.SubjectsRead),

        Group(Training, "open-folder", 30),
        Leaf("trung-tam-classes", "appointment-2", "/trung-tam/classes", Training, 10, TrungTamPermissions.ClassesRead),
        Leaf("trung-tam-enrollments", "add-employee", "/trung-tam/enrollments", Training, 20, TrungTamPermissions.EnrollmentsRead),

        Leaf("trung-tam-attendance", "task", "/trung-tam/attendance", null, 40, TrungTamPermissions.AttendanceRead),
        Leaf("trung-tam-receivables", "money-bills", "/trung-tam/receivables", null, 50, TrungTamPermissions.ReceivablesRead),
    ];

    private static SeedMenuItem Group(string code, string icon, int displayOrder) =>
        new(code, $"menu.{code}", icon, Route: null, ParentCode: null, displayOrder, RequiredPermissionCode: null,
            TrungTamPermissionCatalogSource.ModuleKey);

    private static SeedMenuItem Leaf(string code, string icon, string route, string? parentCode, int displayOrder, string readPermission) =>
        new(code, $"menu.{code}", icon, route, parentCode, displayOrder, readPermission, TrungTamPermissionCatalogSource.ModuleKey);
}
