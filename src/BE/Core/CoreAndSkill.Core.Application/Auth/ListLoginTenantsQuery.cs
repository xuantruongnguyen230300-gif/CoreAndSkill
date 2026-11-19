using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Core.Application.Auth;

// GET /api/v1/core/auth/tenants — docs/contracts/auth.md §12, docs/adr/0162-man-dang-nhap-chon-don-vi-tu-danh-sach-cong-khai-bo-ma-don-vi-nhung-luc-build-nho-lua-chon-tren-trinh-duyet.md
// quyết định 1. ẨN DANH: danh sách công khai cho mọi người mở trang đăng nhập — vì vậy DTO chỉ mang đúng ba trường dưới đây, không `id`
// (luật M2) và không gì khác (luật S36). Không tham số.
public sealed record ListLoginTenantsQuery : IQuery<IReadOnlyList<LoginTenantDto>>;

// code: mã gửi làm tenantCode ở POST /auth/login. isSystem: chỉ để FE đặt đơn vị hệ thống tách riêng, nhãn riêng — không mang quyền.
public sealed record LoginTenantDto(string Code, string Name, bool IsSystem);

// Seam CHỈ ĐỌC. Tách khỏi ITenantLookup (tra MỘT đơn vị theo mã/id, phục vụ phiên) vì đây là phép liệt kê công khai với bộ lọc riêng
// mà luật S36 canh — gộp vào đó là thêm một thành viên cho mọi hiện thực giả của seam kia. Hiện thực ở Core.Infrastructure.
public interface ILoginTenantQueryService
{
    // Mọi đơn vị ĐANG HOẠT ĐỘNG, kể cả đơn vị hệ thống (người dùng chốt). Thứ tự: đơn vị nghiệp vụ theo tên rồi mã, đơn vị hệ thống cuối.
    Task<IReadOnlyList<LoginTenantDto>> ListActiveAsync(CancellationToken ct);
}
