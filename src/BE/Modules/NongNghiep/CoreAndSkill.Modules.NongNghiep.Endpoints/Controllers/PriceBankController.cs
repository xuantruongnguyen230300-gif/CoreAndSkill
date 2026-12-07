using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Ngân hàng giá — hợp đồng: card docs/contracts/du-an/price-bank.md (KHÔNG theo khuôn danh mục); nghiệp vụ: spec/nong-nghiep/ngan-hang-gia/business-rules.md.
// Quyền theo thao tác (NHG §4); KHÔNG có thư viện mẫu (không *Thêm từ hệ thống*). Thẻ Nhân công chưa làm (NHG-BR-06).
[ApiController]
[Route(PriceBankRoute)]
public sealed class PriceBankController(ISender mediator) : NongNghiepControllerBase
{
    private const string PriceBankRoute = NongNghiepRoutes.V1 + "/price-bank";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.PriceBankRead)]
    public async Task<IActionResult> GetList([FromQuery] GetPriceBankListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất RIÊNG; [RequireAntiforgery] vì GET ghi nhật ký kiểm toán (ADR-0062, luật S20). Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.PriceBankExport)]
    public async Task<IActionResult> Export([FromQuery] ExportPriceBankCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PriceBankRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetPriceBankItemByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.PriceBankCreate)]
    public async Task<IActionResult> Create([FromBody] CreatePriceBankItemRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreatePriceBankItemCommand(body.MaterialGroup, body.MaterialId, body.UnitPrice, body.Note, body.IsActive), ct);

        var location = result.IsSuccess ? $"/{PriceBankRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    // Chỉ đơn giá, ghi chú, Hoạt động sửa được (NHG-AC-03.2) — nhóm và vật tư không nằm trong thân.
    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PriceBankUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePriceBankItemRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new UpdatePriceBankItemCommand(id, body.UnitPrice, body.Note, body.IsActive, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PriceBankDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeletePriceBankItemCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-08, ADR-0158 quyết định 13).
    [HttpPost("import/template")]
    [RequirePermission(NongNghiepPermissions.PriceBankImport)]
    [RequirePermission(NongNghiepPermissions.PriceBankCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(NongNghiepImportTypes.PriceBank, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(NongNghiepPermissions.PriceBankImport)]
    [RequirePermission(NongNghiepPermissions.PriceBankCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, NongNghiepImportTypes.PriceBank, ct));
}

// Thân request trên dây. `UnitPrice` nullable để vắng là REQUIRED (NHG-AC-02.5); `IsActive` vắng là true.
public sealed record CreatePriceBankItemRequest(string MaterialGroup, Guid MaterialId, decimal? UnitPrice, string? Note, bool IsActive = true);

public sealed record UpdatePriceBankItemRequest(decimal? UnitPrice, string? Note, bool IsActive = true, string? Version = null);
