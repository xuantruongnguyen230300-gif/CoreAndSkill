using CoreAndSkill.Core.Application.Auth;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Identity;
using CoreAndSkill.Core.Web.Permissions;
using MediatR;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Core.Web.Controllers;

// docs/contracts/tenants.md §7, ADR-0159 quyết định 19 — tài khoản vận hành vào / ra chế độ làm việc trong MỘT đơn vị. Cả hai action mang
// [RequireSystemOperator] (luật S11) và phát lại cookie phiên (be-api-controller.md §3.1) nên không dùng đường "chỉ Send rồi HandleResult".
// Tách khỏi TenantsController vì controller đó gác bằng khoá đặc quyền ở mức lớp: mỗi action đúng MỘT mức khai báo.
//
// [HomeTenantOnly]: đơn vị của người gọi là đơn vị GỐC dù phiên đang ở chế độ làm việc — để nhật ký ghi đơn vị hệ thống làm "đơn vị của
// người gọi" và để đổi từ đơn vị này sang đơn vị khác không đi qua đơn vị đang làm việc. `enter` nhận id đơn vị từ đường dẫn: ngoại
// lệ có tên của luật M2 — tham số này đổi PHIÊN (claim), không lọc dữ liệu; request dữ liệu sau đó đọc đơn vị từ claim.
[ApiController]
[HomeTenantOnly]
[RequireSystemOperator]
[Route(CoreRoutes.SystemTenants)]
public sealed class TenantWorkController(ISender mediator, ISessionPrincipalFactory principalFactory) : ApiControllerBase
{
    [HttpPost("{id:guid}/enter")]
    public async Task<IActionResult> Enter(Guid id, CancellationToken ct)
    {
        var result = await mediator.Send(new EnterWorkingTenantCommand(id), ct);
        if (result.IsSuccess)
            await ReissueSessionAsync(id);

        return HandleResult(result);
    }

    [HttpPost("leave")]
    public async Task<IActionResult> Leave(CancellationToken ct)
    {
        var result = await mediator.Send(new LeaveWorkingTenantCommand(), ct);
        if (result.IsSuccess)
            await ReissueSessionAsync(null);

        return HandleResult(result);
    }

    // Cấp lại cookie với claim "đơn vị đang làm việc" đặt hoặc gỡ; MỌI claim khác — đơn vị gốc, stamp, IssuedAt — giữ nguyên, nên trần
    // tuyệt đối của phiên không reset. Hết phiên, đăng xuất, `leave` là hết chế độ (tenants.md §7).
    private Task ReissueSessionAsync(Guid? workingTenantId) => HttpContext.SignInAsync(
        CookieAuthenticationDefaults.AuthenticationScheme,
        principalFactory.WithWorkingTenant(User, workingTenantId),
        new AuthenticationProperties { IsPersistent = false });
}
