using CoreAndSkill.Core.Application.Auth;
using CoreAndSkill.Core.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Core.Infrastructure.Tenants;

// Hiện thực ILoginTenantQueryService — docs/contracts/auth.md §12, docs/adr/0162-man-dang-nhap-chon-don-vi-tu-danh-sach-cong-khai-bo-ma-don-vi-nhung-luc-build-nho-lua-chon-tren-trinh-duyet.md
// quyết định 1. Chạy cho người CHƯA đăng nhập, chưa có đơn vị nào trong ngữ cảnh. core.tenant không mang tenant_id và nằm trong danh
// sách miễn trừ bộ lọc đơn vị (docs/database/schema-core.md §1.3), nên không mở phạm vi nào và không bỏ bộ lọc nào.
//
// Bộ lọc `IsActive` và phép chiếu ba trường là CHÍNH luật S36: thêm một cột vào phép chiếu là công khai cột đó cho mọi người.
internal sealed class LoginTenantQueryService(CoreDbContext db) : ILoginTenantQueryService
{
    public async Task<IReadOnlyList<LoginTenantDto>> ListActiveAsync(CancellationToken ct)
        => await db.Tenants
            .AsNoTracking()
            .Where(t => t.IsActive)
            .OrderBy(t => t.IsSystem) // đơn vị hệ thống cuối; false < true
            .ThenBy(t => t.Name) // collation tiếng Việt của cột name
            .ThenBy(t => t.Code)
            .Select(t => new LoginTenantDto(t.Code, t.Name, t.IsSystem))
            .ToListAsync(ct);
}
