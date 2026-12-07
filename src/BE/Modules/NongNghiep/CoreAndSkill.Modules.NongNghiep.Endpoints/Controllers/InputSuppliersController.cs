using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.InputSuppliers;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Doanh nghiệp vật tư đầu vào — hợp đồng: card docs/contracts/du-an/input-suppliers.md (khuôn catalog.md §1–§5); nghiệp vụ: spec/nong-nghiep/doanh-nghiep-vat-tu/business-rules.md.
// Quyền theo thao tác (DNV §4): bốn khoá. KHÔNG có xuất, nhập, thư viện mẫu — nguồn không có nút nào cho màn này.
[ApiController]
[Route(InputSuppliersRoute)]
public sealed class InputSuppliersController(ISender mediator) : NongNghiepControllerBase
{
    private const string InputSuppliersRoute = NongNghiepRoutes.V1 + "/input-suppliers";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.InputSuppliersRead)]
    public async Task<IActionResult> GetList([FromQuery] GetInputSuppliersListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.InputSuppliersRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetInputSupplierByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.InputSuppliersCreate)]
    public async Task<IActionResult> Create([FromBody] CreateInputSupplierRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateInputSupplierCommand(body.Code, body.Name, body.Address, body.Phone, body.TaxCode, body.IsActive), ct);

        var location = result.IsSuccess ? $"/{InputSuppliersRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.InputSuppliersUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateInputSupplierRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateInputSupplierCommand(id, body.Code, body.Name, body.Address, body.Phone, body.TaxCode, body.IsActive, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.InputSuppliersDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteInputSupplierCommand(id), ct));
}

// Thân request trên dây — các ô chữ không nullable, validator bắt chuỗi rỗng. `IsActive` vắng là true.
public sealed record CreateInputSupplierRequest(
    string Code,
    string Name,
    string? Address,
    string? Phone,
    string? TaxCode,
    bool IsActive = true);

public sealed record UpdateInputSupplierRequest(
    string Code,
    string Name,
    string? Address,
    string? Phone,
    string? TaxCode,
    bool IsActive = true,
    string? Version = null);
