using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Procurement;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Kế hoạch thu mua — hợp đồng: card docs/contracts/du-an/procurement-plans.md; nghiệp vụ: spec/nong-nghiep/ke-hoach-thu-mua/business-rules.md. Quyền (KHTM §5): `read`, `create`, `update` (sửa ở Khởi tạo, sửa ghi chú),
// `delete`, `confirm` (Chốt kế hoạch, Hoàn thành kế hoạch), `export`. Phạm vi (ADR-0179, KHTM-BR-08): kế hoạch là bản ghi CẤP NHÓM — tài khoản liên kết nông hộ chỉ ĐỌC kế hoạch của nhóm mình; mọi lệnh ghi bị chặn ở handler.
[ApiController]
[Route(ProcurementPlansRoute)]
public sealed class ProcurementPlansController(ISender mediator) : NongNghiepControllerBase
{
    private const string ProcurementPlansRoute = NongNghiepRoutes.V1 + "/procurement-plans";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ProcurementPlansRead)]
    public async Task<IActionResult> GetList([FromQuery] GetProcurementPlansListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất là quyền RIÊNG. [RequireAntiforgery]: GET này ghi nhật ký kiểm toán nên kiểm X-XSRF-TOKEN như lệnh ghi (ADR-0062, luật S20).
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.ProcurementPlansExport)]
    public async Task<IActionResult> Export([FromQuery] ExportProcurementPlansCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProcurementPlansRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetProcurementPlanByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.ProcurementPlansCreate)]
    public async Task<IActionResult> Create([FromBody] CreateProcurementPlanCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);

        var location = result.IsSuccess ? $"/{ProcurementPlansRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProcurementPlansUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProcurementPlanCommand command, CancellationToken ct)
        => HandleResult(await mediator.Send(command with { Id = id }, ct));

    [HttpPut("{id:guid}/note")]
    [RequirePermission(NongNghiepPermissions.ProcurementPlansUpdate)]
    public async Task<IActionResult> UpdateNote(Guid id, [FromBody] ProcurementPlanNoteRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new UpdateProcurementPlanNoteCommand(id, body.Note, body.Version), ct));

    [HttpPost("{id:guid}/confirm")]
    [RequirePermission(NongNghiepPermissions.ProcurementPlansConfirm)]
    public async Task<IActionResult> Confirm(Guid id, [FromBody] ProcurementVersionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new ConfirmProcurementPlanCommand(id, body.Version), ct));

    [HttpPost("{id:guid}/complete")]
    [RequirePermission(NongNghiepPermissions.ProcurementPlansConfirm)]
    public async Task<IActionResult> Complete(Guid id, [FromBody] ProcurementVersionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CompleteProcurementPlanCommand(id, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProcurementPlansDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteProcurementPlanCommand(id), ct));
}

// Thân request trên dây — Version vắng là null (sai là CORE.CONCURRENCY.CONFLICT).
public sealed record ProcurementVersionRequest(string? Version = null);

public sealed record ProcurementPlanNoteRequest(string? Note, string? Version = null);
