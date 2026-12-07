using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Procurement;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Phiếu yêu cầu bán hàng — hợp đồng: card docs/contracts/du-an/sale-requests.md; nghiệp vụ: spec/nong-nghiep/yeu-cau-ban-hang/business-rules.md. Quyền (YCBH §5): `read`, `create` (nông hộ gửi phiếu), `confirm`
// (xác nhận, từ chối — nông hộ không có). KHÔNG có Sửa, Xoá (YCBH-AC-01.11: phiếu chỉ xem sau khi gửi). Phạm vi (ADR-0179, YCBH-BR-04): phiếu là bản ghi CẤP NÔNG HỘ — tài khoản liên kết thấy và gửi phiếu của hộ mình.
[ApiController]
[Route(SaleRequestsRoute)]
public sealed class SaleRequestsController(ISender mediator) : NongNghiepControllerBase
{
    private const string SaleRequestsRoute = NongNghiepRoutes.V1 + "/sale-requests";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.SaleRequestsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetSaleRequestsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.SaleRequestsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetSaleRequestByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.SaleRequestsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateSaleRequestCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);

        var location = result.IsSuccess ? $"/{SaleRequestsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPost("{id:guid}/confirm")]
    [RequirePermission(NongNghiepPermissions.SaleRequestsConfirm)]
    public async Task<IActionResult> Confirm(Guid id, [FromBody] ProcurementVersionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new ConfirmSaleRequestCommand(id, body.Version), ct));

    [HttpPost("{id:guid}/reject")]
    [RequirePermission(NongNghiepPermissions.SaleRequestsConfirm)]
    public async Task<IActionResult> Reject(Guid id, [FromBody] RejectSaleRequestRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new RejectSaleRequestCommand(id, body.Reason, body.Version), ct));
}

// Thân request trên dây — Reason vắng là null (REQUIRED ở validator).
public sealed record RejectSaleRequestRequest(string? Reason, string? Version = null);
