using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Core.Web.Controllers;

// docs/contracts/roles.md.
[ApiController]
[Route(CoreRoutes.Roles)]
public sealed class RolesController(ISender mediator) : ApiControllerBase
{
    [HttpGet]
    [RequirePermission(CorePermissions.RoleRead)]
    public async Task<IActionResult> GetList([FromQuery] GetRolesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(CorePermissions.RoleRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetRoleByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(CorePermissions.RoleCreate)]
    public async Task<IActionResult> Create([FromBody] CreateRoleRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(new CreateRoleCommand(body.Name, body.Description), ct);
        var location = result.IsSuccess ? $"/{CoreRoutes.Roles}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(CorePermissions.RoleUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateRoleRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new UpdateRoleCommand(id, body.Name, body.Description, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(CorePermissions.RoleDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteRoleCommand(id), ct));

    // docs/contracts/permissions.md §4 — bảng quyền của MỘT vai trò, thay ma trận chung (ADR-0159 quyết định 10).
    [HttpGet("{id:guid}/permissions")]
    [RequirePermission(CorePermissions.RoleRead)]
    public async Task<IActionResult> GetPermissions(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetRolePermissionsQuery(id), ct));

    // docs/contracts/permissions.md §6 — khoá gốc của đơn vị (ADR-0051): không đối chiếu tập quyền của người gọi.
    [HttpPut("{id:guid}/permissions")]
    [RequirePermission(CorePermissions.RoleGrant)]
    public async Task<IActionResult> UpdatePermissions(Guid id, [FromBody] UpdateRolePermissionsRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new UpdateRolePermissionsCommand(id, body.Version, body.Entries), ct));
}

public sealed record CreateRoleRequest(string Name, string? Description);

public sealed record UpdateRoleRequest(string Name, string? Description, string? Version);

public sealed record UpdateRolePermissionsRequest(string? Version, IReadOnlyList<UpdateRolePermissionsEntry>? Entries);
