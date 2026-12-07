using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Modules.TrungTam.Application.Permissions;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Permissions;

// Danh mục khoá quyền của module Trung tâm — nguồn C# duy nhất cho bảy menu (tám tài nguyên: Học phí mang cả `receivables` lẫn
// `payments`), cấp qua seam IPermissionCatalogSource như Core cấp khoá của nó (docs/quy-uoc/be-architecture.md §1.1; ADR-0167 quyết định
// 5). Thao tác lấy ở mục *Quyền* của từng spec/trung-tam-day-them/<menu>/business-rules.md; thao tác riêng `set-fee`, `mark-paid` cùng
// khuôn gạch ngang với core.user.assign-role. Khoá nhập `<tài nguyên>.import` của ba danh mục gốc (học sinh, giáo viên, môn học — CH-BR-15, Q-50).
//
// Dòng tương ứng vào database ở migration đầu của module (SeedKhoaQuyenTrungTam, ngoại lệ có tên của luật E6 —
// docs/database/migration-policy.md §1, §4.1): giá trị mỗi dòng lấy từ đúng record dưới đây, id cố định dãy 7c1a0000-…/7c1a0001-….
// Cặp đối chiếu B9 giữa danh mục này và các migration của module là TẬP RÒNG: khoá các migration ghi, trừ khoá các migration gỡ xoá
// (docs/database/migration-policy.md §1 điều kiện 4; ADR-0168).
// Tài nguyên `reports` và hai khoá `trung-tam.reports.read`, `.export` đã gỡ ngày 2026-11-27 (migration GoMenuVaKhoaBaoCao, ADR-0168): trang chủ doanh thu
// mở cho mọi người dùng đã xác thực (Q-53), xuất bị bỏ (Q-67).
// Mỗi tài nguyên đúng MỘT khoá `read` (luật B38) — khoá nối menu, tuyến FE và endpoint đọc của màn; `payments.read` không có mục
// menu riêng (giao dịch thu hiện trong màn Học phí). display_order của khoá chỉ phân xử trong nhóm thao tác riêng: API trả thao tác
// chuẩn trước, theo thứ tự chuẩn (StandardPermissionActions).
public sealed class TrungTamPermissionCatalogSource : IPermissionCatalogSource
{
    // Khoá module viết kebab — cùng chuỗi module_key của mục menu (ADR-0167 quyết định 1).
    public const string ModuleKey = "trung-tam";

    public IReadOnlyCollection<PermissionResourceDefinition> GetResources() =>
    [
        new(TrungTamResourceKeys.Students, "resource.trung-tam.students", ModuleKey: ModuleKey, DisplayOrder: 100),
        new(TrungTamResourceKeys.Teachers, "resource.trung-tam.teachers", ModuleKey: ModuleKey, DisplayOrder: 110),
        new(TrungTamResourceKeys.Subjects, "resource.trung-tam.subjects", ModuleKey: ModuleKey, DisplayOrder: 120),
        new(TrungTamResourceKeys.Classes, "resource.trung-tam.classes", ModuleKey: ModuleKey, DisplayOrder: 140),
        new(TrungTamResourceKeys.Enrollments, "resource.trung-tam.enrollments", ModuleKey: ModuleKey, DisplayOrder: 150),
        new(TrungTamResourceKeys.Attendance, "resource.trung-tam.attendance", ModuleKey: ModuleKey, DisplayOrder: 160),
        new(TrungTamResourceKeys.Receivables, "resource.trung-tam.receivables", ModuleKey: ModuleKey, DisplayOrder: 170),
        new(TrungTamResourceKeys.Payments, "resource.trung-tam.payments", ModuleKey: ModuleKey, DisplayOrder: 180),
    ];

    public IReadOnlyCollection<PermissionDefinition> GetPermissions() =>
    [
        Perm(TrungTamResourceKeys.Students, StandardPermissionActions.Read, 10),
        Perm(TrungTamResourceKeys.Students, StandardPermissionActions.Create, 20),
        Perm(TrungTamResourceKeys.Students, StandardPermissionActions.Update, 30),
        Perm(TrungTamResourceKeys.Students, StandardPermissionActions.Delete, 40),
        Perm(TrungTamResourceKeys.Students, StandardPermissionActions.Export, 50),
        Perm(TrungTamResourceKeys.Students, StandardPermissionActions.Import, 60),
        Perm(TrungTamResourceKeys.Teachers, StandardPermissionActions.Read, 10),
        Perm(TrungTamResourceKeys.Teachers, StandardPermissionActions.Create, 20),
        Perm(TrungTamResourceKeys.Teachers, StandardPermissionActions.Update, 30),
        Perm(TrungTamResourceKeys.Teachers, StandardPermissionActions.Delete, 40),
        Perm(TrungTamResourceKeys.Teachers, StandardPermissionActions.Import, 60),
        Perm(TrungTamResourceKeys.Subjects, StandardPermissionActions.Read, 10),
        Perm(TrungTamResourceKeys.Subjects, StandardPermissionActions.Create, 20),
        Perm(TrungTamResourceKeys.Subjects, StandardPermissionActions.Update, 30),
        Perm(TrungTamResourceKeys.Subjects, StandardPermissionActions.Delete, 40),
        Perm(TrungTamResourceKeys.Subjects, StandardPermissionActions.Import, 60),
        Perm(TrungTamResourceKeys.Classes, StandardPermissionActions.Read, 10),
        Perm(TrungTamResourceKeys.Classes, StandardPermissionActions.Create, 20),
        Perm(TrungTamResourceKeys.Classes, StandardPermissionActions.Update, 30),
        Perm(TrungTamResourceKeys.Classes, StandardPermissionActions.Delete, 40),
        Perm(TrungTamResourceKeys.Classes, StandardPermissionActions.Export, 50),
        Perm(TrungTamResourceKeys.Classes, "set-fee", 70),
        Perm(TrungTamResourceKeys.Enrollments, StandardPermissionActions.Read, 10),
        Perm(TrungTamResourceKeys.Enrollments, StandardPermissionActions.Create, 20),
        Perm(TrungTamResourceKeys.Enrollments, StandardPermissionActions.Update, 30),
        Perm(TrungTamResourceKeys.Enrollments, StandardPermissionActions.Delete, 40),
        Perm(TrungTamResourceKeys.Attendance, StandardPermissionActions.Read, 10),
        Perm(TrungTamResourceKeys.Attendance, StandardPermissionActions.Create, 20),
        Perm(TrungTamResourceKeys.Attendance, StandardPermissionActions.Update, 30),
        Perm(TrungTamResourceKeys.Receivables, StandardPermissionActions.Read, 10),
        Perm(TrungTamResourceKeys.Receivables, StandardPermissionActions.Create, 20),
        Perm(TrungTamResourceKeys.Receivables, StandardPermissionActions.Update, 30),
        Perm(TrungTamResourceKeys.Receivables, StandardPermissionActions.Delete, 40),
        Perm(TrungTamResourceKeys.Receivables, StandardPermissionActions.Export, 50),
        Perm(TrungTamResourceKeys.Receivables, "mark-paid", 70),
        Perm(TrungTamResourceKeys.Payments, StandardPermissionActions.Read, 10),
        Perm(TrungTamResourceKeys.Payments, StandardPermissionActions.Create, 20),
        Perm(TrungTamResourceKeys.Payments, StandardPermissionActions.Delete, 40),
    ];

    // Code = "<ResourceKey>.<Action>", NameKey = "permission.<Code>" — khuôn của module ví dụ và của Core.
    private static PermissionDefinition Perm(string resourceKey, string action, int displayOrder)
    {
        var code = $"{resourceKey}.{action}";
        return new PermissionDefinition(code, resourceKey, action, $"permission.{code}", displayOrder);
    }
}
