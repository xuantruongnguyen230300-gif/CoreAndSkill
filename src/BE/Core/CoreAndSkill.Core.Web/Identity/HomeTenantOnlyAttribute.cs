namespace CoreAndSkill.Core.Web.Identity;

// Đánh dấu endpoint mà ITenantContext LUÔN trả đơn vị GỐC của phiên, kể cả khi tài khoản vận hành đang ở chế độ làm việc trong một đơn
// vị khác — ADR-0159 quyết định 19, docs/contracts/tenants.md §7. Dùng cho đường tra CHÍNH người gọi (cờ, security stamp, `/auth/me`, hồ
// sơ, đổi mật khẩu, đăng xuất, thông báo và chế độ xem của riêng nó) và cho khu Đơn vị: tài khoản vận hành không có dòng ở đơn vị đang
// làm việc, nên một đường như vậy mà lọc theo đơn vị đó thì không thấy tài khoản — hỏng theo chiều ĐÓNG (401/404), không bao giờ mở.
//
// Chỉ HttpContextTenantContext đọc dấu này (luật M18: một chỗ đọc đơn vị từ phiên). Không phải mức phân quyền — không thuộc ba mức
// của luật S11, nên không ảnh hưởng cách đếm.
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = false)]
public sealed class HomeTenantOnlyAttribute : Attribute;
