using System.Security.Claims;
using CoreAndSkill.Core.Application.Auth;
using CoreAndSkill.Core.Application.Common.Interfaces;

namespace CoreAndSkill.Core.Web.Identity;

// MỘT chỗ đọc claim "đơn vị đang làm việc" — luật M18, ADR-0159 quyết định 19. Claim chỉ có nghĩa khi phiên CŨNG mang cờ vận hành
// (so khớp đúng giá trị "True" như RequireSystemOperatorFilter) và cả hai id parse được; mọi phiên khác — kể cả phiên thường mang một
// claim lạ — nhận null. HttpContextTenantContext và HttpContextOperatorWorkSession cùng gọi hàm này: hai nơi không thể bất đồng.
internal static class OperatorWorkClaims
{
    public static OperatorWorkSession? Read(ClaimsPrincipal? user)
    {
        if (user is null)
            return null;

        var isOperator = user.FindFirst(CoreClaimTypes.IsSystemOperator)?.Value;
        if (!string.Equals(isOperator, bool.TrueString, StringComparison.OrdinalIgnoreCase))
            return null;

        return Guid.TryParse(user.FindFirst(CoreClaimTypes.TenantId)?.Value, out var home)
            && Guid.TryParse(user.FindFirst(CoreClaimTypes.WorkingTenantId)?.Value, out var working)
            && working != home
                ? new OperatorWorkSession(home, working)
                : null;
    }
}
