using System.Globalization;
using System.Security.Claims;
using CoreAndSkill.Core.Application.Auth;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Identity;
using CoreAndSkill.Core.Web.Permissions;
using MediatR;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace CoreAndSkill.Core.Web.Controllers;

// docs/contracts/auth.md. Ba action ngoài "chỉ Send rồi HandleResult" — login, change-password,
// change-password-required — vì chúng phát/cấp lại cookie phiên (docs/quy-uoc/be-api-controller.md
// §3.1, §7.4). Đăng nhập chịu hai hàng rào riêng (be-api-controller.md §6.1): policy "login" theo IP
// gắn ở action dưới, và bộ đếm theo LoginPartitionKey trong handler (ILoginAttemptLimiter, §6.5).
// [HomeTenantOnly] ở mức lớp: `/auth/me`, đăng xuất, đổi mật khẩu đều là đường tra CHÍNH người gọi — tài khoản vận hành đang làm việc
// trong một đơn vị khác vẫn tra theo đơn vị GỐC (ADR-0159 quyết định 19; tenants.md §7). Đăng nhập và danh sách đơn vị là ẩn danh.
[ApiController]
[HomeTenantOnly]
[Route(CoreRoutes.Auth)]
public sealed class AuthController(ISender mediator, ISessionPrincipalFactory principalFactory, TimeProvider timeProvider)
    : ApiControllerBase
{
    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting("login")]
    public async Task<IActionResult> Login([FromBody] LoginCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);
        if (result.IsFailure)
            return HandleResult(result);

        await SignInAsync(result.Value, timeProvider.GetUtcNow());
        return HandleResult(Result.Success(result.Value.Session));
    }

    [HttpPost(CoreRoutes.AuthLogout)]
    [AuthenticatedOnly("Đăng xuất — ai đã đăng nhập cũng phải thoát được")]
    public async Task<IActionResult> Logout(CancellationToken ct)
    {
        // Xoay security stamp của chính người gọi — mọi phiên của tài khoản, kể cả bản sao cookie, trả 401 ở request kế tiếp
        // (docs/contracts/auth.md §4; docs/adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md
        // quyết định 2). Cookie của trình duyệt đang gọi LUÔN bị xoá, kể cả khi lệnh xoay trả lỗi (xung đột còn lại sau lần thử
        // lại) — người dùng không bao giờ kẹt trong một phiên họ muốn rời (luật S35). `finally` để cả đường ném cũng đặt lệnh xoá
        // cookie trước khi IExceptionHandler dựng phản hồi.
        try
        {
            return HandleResult(await mediator.Send(new LogoutCommand(), ct));
        }
        finally
        {
            await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        }
    }

    // Danh sách đơn vị mà màn đăng nhập cho chọn — docs/contracts/auth.md §12, docs/adr/0162-man-dang-nhap-chon-don-vi-tu-danh-sach-cong-khai-bo-ma-don-vi-nhung-luc-build-nho-lua-chon-tren-trinh-duyet.md
    // quyết định 1. Ẩn danh (allowlist S4). Giới hạn tần suất: chỉ tầng toàn cục theo IP — không policy riêng. `Cache-Control:
    // no-store` do SecurityHeadersMiddleware đặt cho mọi phản hồi; không cache phía máy chủ.
    [HttpGet("tenants")]
    [AllowAnonymous]
    public async Task<IActionResult> Tenants(CancellationToken ct)
        => HandleResult(await mediator.Send(new ListLoginTenantsQuery(), ct));

    [HttpGet(CoreRoutes.AuthMe)]
    [AuthenticatedOnly("Danh tính của chính phiên đang gọi")]
    public async Task<IActionResult> Me(CancellationToken ct)
        => HandleResult(await mediator.Send(new GetCurrentSessionQuery(), ct));

    [HttpPost("change-password")]
    [AuthenticatedOnly("Đổi mật khẩu của chính mình")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);
        if (result.IsFailure)
            return HandleResult(result);

        await SignInAsync(result.Value, ReadIssuedAt(User));
        return HandleResult(Result.Success());
    }

    [HttpPost(CoreRoutes.AuthChangePasswordRequired)]
    [AuthenticatedOnly("Đường thoát duy nhất khỏi trạng thái bắt buộc đổi mật khẩu")]
    public async Task<IActionResult> ChangePasswordRequired([FromBody] ChangePasswordRequiredCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);
        if (result.IsFailure)
            return HandleResult(result);

        await SignInAsync(result.Value, ReadIssuedAt(User));
        return HandleResult(Result.Success());
    }

    // issuedAt: đăng nhập truyền `now`; cấp lại cookie sau đổi mật khẩu truyền giá trị đọc từ
    // principal CŨ — trần tuyệt đối của phiên KHÔNG reset (docs/adr/0033-luong-dang-nhap-outcome-va-claim.md).
    private Task SignInAsync(LoginOutcome outcome, DateTimeOffset issuedAt) => HttpContext.SignInAsync(
        CookieAuthenticationDefaults.AuthenticationScheme,
        principalFactory.Create(outcome, issuedAt),
        new AuthenticationProperties { IsPersistent = false });

    private static DateTimeOffset ReadIssuedAt(ClaimsPrincipal user)
        => DateTimeOffset.Parse(user.FindFirstValue(CoreClaimTypes.IssuedAt)!, CultureInfo.InvariantCulture);
}
