using CoreAndSkill.Core.Application.Common.Interfaces;
using Microsoft.AspNetCore.Http;

namespace CoreAndSkill.Core.Web.Identity;

// Hiện thực IOperatorWorkSession — đọc phiên HTTP qua OperatorWorkClaims, chỗ duy nhất hiểu claim "đơn vị đang làm việc" (luật M18).
// Scoped, như ICurrentUser và ITenantContext.
internal sealed class HttpContextOperatorWorkSession(IHttpContextAccessor httpContextAccessor) : IOperatorWorkSession
{
    public OperatorWorkSession? Current => OperatorWorkClaims.Read(httpContextAccessor.HttpContext?.User);
}
