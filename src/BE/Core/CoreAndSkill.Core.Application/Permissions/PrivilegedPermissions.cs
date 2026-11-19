namespace CoreAndSkill.Core.Application.Permissions;

// Khoá ĐẶC QUYỀN — luật S33, ADR-0159 quyết định 4. Một khoá trong danh sách này:
//   - không có hàng trong bảng quyền của vai trò, và PUT /roles/{id}/permissions từ chối nó (CORE.PERMISSION.NOT_FOUND);
//   - bị bộ kiểm quyền BỎ QUA ở nhánh vai trò — một dòng role_permission chèn bằng SQL tay cũng không mở được gì;
//   - chỉ đến qua hai cờ của tài khoản: has_permission_bypass (tập quyền là toàn danh mục) và tài khoản vận hành.
// Vì sao: quản trị đơn vị tick một ô mà cấp được quyền ngưng mọi đơn vị cho một nhân viên là quyền xuyên đơn vị cấp được từ bên
// trong một đơn vị (docs/adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md
// phương án J). Hằng ở Core.Application — cạnh CorePermissions — để cả bộ kiểm quyền lẫn dịch vụ ghi quyền vai trò cùng đọc một danh sách.
public static class PrivilegedPermissions
{
    public static readonly IReadOnlyList<string> Codes = [CorePermissions.TenantManage];

    public static bool IsPrivileged(string code) => Codes.Contains(code, StringComparer.Ordinal);
}
