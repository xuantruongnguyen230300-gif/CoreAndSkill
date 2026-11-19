using CoreAndSkill.Core.Application.Common.Bulk;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Core.Web.Controllers;

// docs/contracts/users.md.
[ApiController]
[Route(CoreRoutes.Users)]
public sealed class UsersController(ISender mediator) : ApiControllerBase
{
    [HttpGet]
    [RequirePermission(CorePermissions.UserRead)]
    public async Task<IActionResult> GetList([FromQuery] GetUsersListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất là quyền RIÊNG, không dùng lại quyền đọc. Nhánh lỗi là
    // envelope; nhánh thành công là chính tệp, ghi thẳng ra luồng phản hồi. Cả hai do HandleExport dựng
    // (ADR-0064) — controller không tự dựng IActionResult nào, kể cả của Core.
    // [RequireAntiforgery]: GET này ghi nhật ký kiểm toán nên kiểm X-XSRF-TOKEN như lệnh ghi (ADR-0062, luật S20).
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(CorePermissions.UserExport)]
    public async Task<IActionResult> Export([FromQuery] ExportUsersCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(CorePermissions.UserRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetUserByIdQuery(id), ct));

    // Đòi CẢ HAI khoá: vai trò bắt buộc nên tạo người dùng luôn là gán vai trò (docs/contracts/users.md §5, ADR-0159 quyết định 12).
    [HttpPost]
    [RequirePermission(CorePermissions.UserCreate)]
    [RequirePermission(CorePermissions.UserAssignRole)]
    public async Task<IActionResult> Create([FromBody] CreateUserRequest body, CancellationToken ct)
    {
        var command = new CreateUserCommand(body.UserName, body.Email, body.FullName, body.TempPassword, body.RoleIds ?? []);
        var result = await mediator.Send(command, ct);
        var location = result.IsSuccess ? $"/{CoreRoutes.Users}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    // core.user.assign-role chỉ đòi khi roleIds khác tập hiện tại — điều kiện phụ thuộc dữ liệu, handler kiểm (users.md §6).
    [HttpPut("{id:guid}")]
    [RequirePermission(CorePermissions.UserUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateUserRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new UpdateUserCommand(id, body.Email, body.FullName, body.RoleIds, body.Version), ct));

    [HttpPost("{id:guid}/lock")]
    [RequirePermission(CorePermissions.UserLock)]
    public async Task<IActionResult> Lock(Guid id, [FromBody] VersionedRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new LockUserCommand(id, body.Version), ct));

    [HttpPost("{id:guid}/unlock")]
    [RequirePermission(CorePermissions.UserLock)]
    public async Task<IActionResult> Unlock(Guid id, [FromBody] VersionedRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new UnlockUserCommand(id, body.Version), ct));

    // docs/contracts/users.md §14 — buộc một người đăng xuất: xoay security stamp của tài khoản đích. Không body, không version.
    // Chung quyền (core.user.lock) và chung luật 3, 4 với Khoá — docs/adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md
    // quyết định 3.
    [HttpPost("{id:guid}/revoke-sessions")]
    [RequirePermission(CorePermissions.UserLock)]
    public async Task<IActionResult> RevokeSessions(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new RevokeUserSessionsCommand(id), ct));

    [HttpPost("{id:guid}/reset-password")]
    [RequirePermission(CorePermissions.UserResetPassword)]
    public async Task<IActionResult> ResetPassword(Guid id, [FromBody] ResetPasswordRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new ResetPasswordCommand(id, body.TempPassword, body.Version), ct));

    // docs/contracts/users.md §10 — xoá mềm, không thân, không version (ADR-0154 quyết định 2).
    [HttpDelete("{id:guid}")]
    [RequirePermission(CorePermissions.UserDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteUserCommand(id), ct));

    // docs/contracts/users.md §13 — hàng loạt: quyền của endpoint đơn lẻ, kiểm MỘT lần cho cả request; thiếu quyền thì 403 và
    // không mục nào chạy. 200 kèm kết quả từng mục; `data` đổi sang hình dạng dây ở BulkResponse.
    [HttpPost("bulk-lock")]
    [RequirePermission(CorePermissions.UserLock)]
    public async Task<IActionResult> BulkLock([FromBody] BulkItemsRequest body, CancellationToken ct)
        => HandleResult((await mediator.Send(new BulkLockUsersCommand(body.Items ?? []), ct)).Map(BulkResponse.From));

    [HttpPost("bulk-unlock")]
    [RequirePermission(CorePermissions.UserLock)]
    public async Task<IActionResult> BulkUnlock([FromBody] BulkItemsRequest body, CancellationToken ct)
        => HandleResult((await mediator.Send(new BulkUnlockUsersCommand(body.Items ?? []), ct)).Map(BulkResponse.From));

    [HttpPost("bulk-delete")]
    [RequirePermission(CorePermissions.UserDelete)]
    public async Task<IActionResult> BulkDelete([FromBody] BulkItemsRequest body, CancellationToken ct)
        => HandleResult((await mediator.Send(new BulkDeleteUsersCommand(body.Items ?? []), ct)).Map(BulkResponse.From));
}

public sealed record CreateUserRequest(string UserName, string Email, string FullName, string TempPassword, IReadOnlyList<Guid>? RoleIds);

public sealed record UpdateUserRequest(string Email, string FullName, IReadOnlyList<Guid> RoleIds, string? Version);

public sealed record VersionedRequest(string? Version);

public sealed record ResetPasswordRequest(string TempPassword, string? Version);

// Thân hàng loạt — docs/contracts/users.md §13. `items` vắng ⇒ danh sách rỗng ⇒ validator trả REQUIRED trên khoá "Items".
public sealed record BulkItemsRequest(IReadOnlyList<BulkItem>? Items);
