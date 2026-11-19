using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Identity;
using CoreAndSkill.Core.Web.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Core.Web.Controllers;

// docs/contracts/tenants.md — khu Đơn vị. MỌI endpoint mang [RequirePermission(core.tenant.manage)] ở mức lớp (luật S11) — KHOÁ
// ĐẶC QUYỀN: không cấp được qua vai trò (S33), bộ kiểm quyền bỏ qua nó ở nhánh vai trò và nhánh cờ bypass; chỉ tài khoản vận
// hành có nó (docs/adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md
// quyết định 4, 18). [RequireSystemOperator] chỉ còn cho chế độ làm việc trong đơn vị (lô 3).
[ApiController]
[HomeTenantOnly]
[Route(CoreRoutes.SystemTenants)]
[RequirePermission(CorePermissions.TenantManage)]
public sealed class TenantsController(ISender mediator) : ApiControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetList([FromQuery] GetTenantsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTenantRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new CreateTenantCommand(body.Code, body.Name, body.AdminUserName, body.AdminEmail, body.AdminFullName, body.AdminTempPassword),
            ct));

    [HttpPut("{id:guid}/active")]
    public async Task<IActionResult> SetActive(Guid id, [FromBody] SetTenantActiveRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new SetTenantActiveCommand(id, body.IsActive), ct));

    [HttpPost("{id:guid}/recovery-reset-password")]
    public async Task<IActionResult> RecoveryResetPassword(Guid id, [FromBody] RecoveryResetPasswordRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new RecoveryResetTenantAdminPasswordCommand(id, body.UserName, body.TempPassword), ct));

    [HttpPost("{id:guid}/admins")]
    public async Task<IActionResult> CreateAdmin(Guid id, [FromBody] CreateTenantAdminRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new CreateTenantAdminCommand(id, body.UserName, body.Email, body.FullName, body.TempPassword), ct));
}

public sealed record CreateTenantRequest(
    string Code, string Name, string AdminUserName, string AdminEmail, string AdminFullName, string AdminTempPassword);

// IsActive: bool? — docs/contracts/tenants.md §3, xem SetTenantActiveCommand.cs.
public sealed record SetTenantActiveRequest(bool? IsActive);

public sealed record RecoveryResetPasswordRequest(string UserName, string TempPassword);

public sealed record CreateTenantAdminRequest(string UserName, string Email, string FullName, string TempPassword);
