using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.ManagementBoards;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Tab Ban quản lý của chi tiết nhóm sản xuất — hợp đồng: card docs/contracts/du-an/management-boards.md; nghiệp vụ: spec/nong-nghiep/ban-quan-ly/business-rules.md. Quyền theo thao tác
// (BQL §4): bốn khoá, *Thêm* = gán, *Xoá* = gỡ. Tài khoản liên kết nông hộ chỉ ĐỌC dòng của hộ mình — handler ghi trả 403 theo phạm vi (ADR-0179).
[ApiController]
[Route(ManagementBoardsRoute)]
public sealed class ManagementBoardsController(ISender mediator) : NongNghiepControllerBase
{
    private const string ManagementBoardsRoute = NongNghiepRoutes.V1 + "/management-boards";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ManagementBoardsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetManagementBoardListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Hai đường tĩnh dưới không đụng `{id:guid}`.
    [HttpGet("role-names")]
    [RequirePermission(NongNghiepPermissions.ManagementBoardsRead)]
    public async Task<IActionResult> GetRoleNames([FromQuery] GetManagementBoardRoleNamesQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Ô chọn nông hộ của hộp Thêm thành viên — cần quyền gán (`create`), không phải quyền đọc.
    [HttpGet("household-candidates")]
    [RequirePermission(NongNghiepPermissions.ManagementBoardsCreate)]
    public async Task<IActionResult> GetHouseholdCandidates([FromQuery] GetBoardHouseholdCandidatesQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ManagementBoardsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetManagementBoardMemberByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.ManagementBoardsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateManagementBoardMemberRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateManagementBoardMemberCommand(body.ProductionGroupId, body.HouseholdId, body.RoleType, body.RoleName), ct);

        var location = result.IsSuccess ? $"/{ManagementBoardsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ManagementBoardsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateManagementBoardMemberRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new UpdateManagementBoardMemberCommand(id, body.RoleType, body.RoleName, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ManagementBoardsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteManagementBoardMemberCommand(id), ct));
}

// Thân request trên dây — ô chữ không nullable, validator bắt chuỗi rỗng; Guid vắng là Guid rỗng, validator bắt.
public sealed record CreateManagementBoardMemberRequest(Guid ProductionGroupId, Guid HouseholdId, string RoleType, string RoleName);

public sealed record UpdateManagementBoardMemberRequest(string RoleType, string RoleName, string? Version = null);
