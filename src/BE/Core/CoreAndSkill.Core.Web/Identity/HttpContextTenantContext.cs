using CoreAndSkill.Core.Application.Auth;
using CoreAndSkill.Core.Application.Common.Interfaces;
using Microsoft.AspNetCore.Http;

namespace CoreAndSkill.Core.Web.Identity;

// Hiện thực ITenantContext — CHỖ DUY NHẤT đọc HttpContext để lấy đơn vị (docs/quy-uoc/be-architecture.md
// §1.1, §2.1). Đăng ký Scoped — KHÔNG BAO GIỜ Singleton (bẫy model cache, docs/wiki-core/be/17-multi-tenant.md §4).
//
// Chế độ làm việc của tài khoản vận hành (ADR-0159 quyết định 19; luật M18): khi phiên mang cờ vận hành VÀ claim "đơn vị đang làm việc",
// đơn vị hiện hành là đơn vị đang làm việc — bộ lọc truy vấn vẫn lọc MỘT đơn vị, chỉ là đơn vị đó. Mọi phiên khác bỏ qua claim. Endpoint
// gác [HomeTenantOnly] luôn nhận đơn vị GỐC (đường tra chính người gọi và khu Đơn vị). Đơn vị đang làm việc đến từ claim đã cấp bởi
// `enter` — KHÔNG từ tham số request nào (luật M2: `enter` nhận id từ đường dẫn để ĐỔI PHIÊN, không để lọc dữ liệu).
internal sealed class HttpContextTenantContext(IHttpContextAccessor httpContextAccessor, IExecutionContextScope executionScope)
    : ITenantContext
{
    public Guid? TenantId
    {
        get
        {
            if (executionScope.Current is { } scope)
                return scope.TenantId;

            var httpContext = httpContextAccessor.HttpContext;

            if (httpContext?.GetEndpoint()?.Metadata.GetMetadata<HomeTenantOnlyAttribute>() is null
                && OperatorWorkClaims.Read(httpContext?.User) is { } working)
            {
                return working.WorkingTenantId;
            }

            var value = httpContext?.User.FindFirst(CoreClaimTypes.TenantId)?.Value;
            return Guid.TryParse(value, out var id) ? id : null;
        }
    }
}
