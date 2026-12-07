using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Procurement;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Phiếu thu mua — hợp đồng: card docs/contracts/du-an/purchase-orders.md; nghiệp vụ: spec/nong-nghiep/phieu-thu-mua/business-rules.md. Quyền (PTM §5): `read`, `create` (Lưu nháp), `update` (sửa nháp), `delete` (xoá nháp),
// `complete` (Hoàn thành), `export`. Phạm vi (ADR-0179, PTM-BR-11): phiếu là bản ghi CẤP NÔNG HỘ — tài khoản liên kết chỉ ĐỌC phiếu HOÀN THÀNH của hộ mình; mọi lệnh ghi bị chặn ở handler.
[ApiController]
[Route(PurchaseOrdersRoute)]
public sealed class PurchaseOrdersController(ISender mediator) : NongNghiepControllerBase
{
    private const string PurchaseOrdersRoute = NongNghiepRoutes.V1 + "/purchase-orders";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.PurchaseOrdersRead)]
    public async Task<IActionResult> GetList([FromQuery] GetPurchaseOrdersListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Số đếm của hai nút chế độ xem; route cố định đứng cạnh `{id:guid}` — ràng buộc `:guid` đã đủ loại trùng.
    [HttpGet("counts")]
    [RequirePermission(NongNghiepPermissions.PurchaseOrdersRead)]
    public async Task<IActionResult> GetCounts([FromQuery] GetPurchaseOrderCountsQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất là quyền RIÊNG. [RequireAntiforgery]: GET này ghi nhật ký kiểm toán nên kiểm X-XSRF-TOKEN như lệnh ghi (ADR-0062, luật S20).
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.PurchaseOrdersExport)]
    public async Task<IActionResult> Export([FromQuery] ExportPurchaseOrdersCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PurchaseOrdersRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetPurchaseOrderByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.PurchaseOrdersCreate)]
    public async Task<IActionResult> Create([FromBody] CreatePurchaseOrderCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);

        var location = result.IsSuccess ? $"/{PurchaseOrdersRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PurchaseOrdersUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePurchaseOrderCommand command, CancellationToken ct)
        => HandleResult(await mediator.Send(command with { Id = id }, ct));

    [HttpPost("{id:guid}/complete")]
    [RequirePermission(NongNghiepPermissions.PurchaseOrdersComplete)]
    public async Task<IActionResult> Complete(Guid id, [FromBody] ProcurementVersionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CompletePurchaseOrderCommand(id, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PurchaseOrdersDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeletePurchaseOrderCommand(id), ct));
}
