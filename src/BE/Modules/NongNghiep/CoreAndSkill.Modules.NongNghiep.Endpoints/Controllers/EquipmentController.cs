using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Equipment;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Thiết bị – dụng cụ — hợp đồng: card docs/contracts/du-an/equipment.md (khuôn catalog.md, library.md); nghiệp vụ: spec/nong-nghiep/thiet-bi-dung-cu/business-rules.md.
// Quyền theo thao tác (TDC §4). Hình ảnh chưa có ở lượt này.
[ApiController]
[Route(EquipmentRoute)]
public sealed class EquipmentController(ISender mediator) : NongNghiepControllerBase
{
    private const string EquipmentRoute = NongNghiepRoutes.V1 + "/equipment";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.EquipmentRead)]
    public async Task<IActionResult> GetList([FromQuery] GetEquipmentListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất RIÊNG; [RequireAntiforgery] vì GET ghi nhật ký kiểm toán (ADR-0062, luật S20). Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.EquipmentExport)]
    public async Task<IActionResult> Export([FromQuery] ExportEquipmentCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.EquipmentRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetEquipmentByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.EquipmentCreate)]
    public async Task<IActionResult> Create([FromBody] CreateEquipmentRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateEquipmentCommand(body.Code, body.Name, body.EquipmentClass, body.Unit, body.Description, body.IsActive), ct);

        var location = result.IsSuccess ? $"/{EquipmentRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.EquipmentUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateEquipmentRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateEquipmentCommand(id, body.Code, body.Name, body.EquipmentClass, body.Unit, body.Description, body.IsActive, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.EquipmentDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteEquipmentCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-08, ADR-0158 quyết định 13).
    [HttpPost("import/template")]
    [RequirePermission(NongNghiepPermissions.EquipmentImport)]
    [RequirePermission(NongNghiepPermissions.EquipmentCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(NongNghiepImportTypes.Equipment, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(NongNghiepPermissions.EquipmentImport)]
    [RequirePermission(NongNghiepPermissions.EquipmentCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, NongNghiepImportTypes.Equipment, ct));

    // Thư viện mẫu — docs/contracts/du-an/library.md. Thư viện RỖNG ở bản đầu (TDC §8). Không bộ lọc riêng của hộp.
    [HttpGet("library")]
    [RequirePermission(NongNghiepPermissions.EquipmentAddFromSystem)]
    public async Task<IActionResult> GetLibrary(
        [FromQuery] string? search, [FromQuery] bool added = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => HandleResult(await mediator.Send(
            new GetLibraryItemsQuery(LibraryResourceKeys.Equipment, search, added, LibraryRequests.Filters(Request.Query), page, pageSize), ct));

    // library.md §2 — đòi CẢ HAI quyền: thêm từ hệ thống VÀ thêm (CH-BR-08).
    [HttpPost("library/copy")]
    [RequirePermission(NongNghiepPermissions.EquipmentAddFromSystem)]
    [RequirePermission(NongNghiepPermissions.EquipmentCreate)]
    public async Task<IActionResult> CopyFromLibrary([FromBody] CopyLibraryRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CopyLibraryItemsCommand(LibraryResourceKeys.Equipment, body.Keys ?? []), ct));
}

// Thân request trên dây — các ô chữ không nullable, validator bắt chuỗi rỗng. `IsActive` vắng là true.
public sealed record CreateEquipmentRequest(
    string Code,
    string Name,
    string EquipmentClass,
    string Unit,
    string? Description,
    bool IsActive = true);

public sealed record UpdateEquipmentRequest(
    string Code,
    string Name,
    string EquipmentClass,
    string Unit,
    string? Description,
    bool IsActive = true,
    string? Version = null);
