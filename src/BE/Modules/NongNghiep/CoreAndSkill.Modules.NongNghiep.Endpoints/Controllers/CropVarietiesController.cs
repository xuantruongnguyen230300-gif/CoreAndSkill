using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Giống cây trồng — hợp đồng: card docs/contracts/du-an/crop-varieties.md (khuôn catalog.md, library.md); nghiệp vụ: spec/nong-nghiep/giong-cay-trong/business-rules.md.
// Quyền theo thao tác (GCT §4). Hình ảnh (GCT-BR-03) chưa có ở lượt này.
[ApiController]
[Route(CropVarietiesRoute)]
public sealed class CropVarietiesController(ISender mediator) : NongNghiepControllerBase
{
    private const string CropVarietiesRoute = NongNghiepRoutes.V1 + "/crop-varieties";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.CropVarietiesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetCropVarietiesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất RIÊNG; [RequireAntiforgery] vì GET ghi nhật ký kiểm toán (ADR-0062, luật S20). Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.CropVarietiesExport)]
    public async Task<IActionResult> Export([FromQuery] ExportCropVarietiesCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.CropVarietiesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetCropVarietyByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.CropVarietiesCreate)]
    public async Task<IActionResult> Create([FromBody] CreateCropVarietyRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateCropVarietyCommand(body.CropSpeciesId, body.Code, body.Name, body.Unit, body.Description, body.IsActive), ct);

        var location = result.IsSuccess ? $"/{CropVarietiesRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.CropVarietiesUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateCropVarietyRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateCropVarietyCommand(id, body.CropSpeciesId, body.Code, body.Name, body.Unit, body.Description, body.IsActive, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.CropVarietiesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteCropVarietyCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-08, ADR-0158 quyết định 13).
    [HttpPost("import/template")]
    [RequirePermission(NongNghiepPermissions.CropVarietiesImport)]
    [RequirePermission(NongNghiepPermissions.CropVarietiesCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(NongNghiepImportTypes.CropVariety, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(NongNghiepPermissions.CropVarietiesImport)]
    [RequirePermission(NongNghiepPermissions.CropVarietiesCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, NongNghiepImportTypes.CropVariety, ct));

    // Thư viện mẫu — docs/contracts/du-an/library.md. Thư viện RỖNG ở bản đầu (GCT-AC-08.1). Bộ lọc riêng của hộp: nhóm (suy qua loài mẫu) và loài.
    [HttpGet("library")]
    [RequirePermission(NongNghiepPermissions.CropVarietiesAddFromSystem)]
    public async Task<IActionResult> GetLibrary(
        [FromQuery] string? search, [FromQuery] bool added = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => HandleResult(await mediator.Send(
            new GetLibraryItemsQuery(
                LibraryResourceKeys.CropVarieties, search, added, LibraryRequests.Filters(Request.Query, "cropGroupKey", "cropSpeciesKey"), page, pageSize),
            ct));

    // library.md §2 — đòi CẢ HAI quyền: thêm từ hệ thống VÀ thêm (CH-BR-08).
    [HttpPost("library/copy")]
    [RequirePermission(NongNghiepPermissions.CropVarietiesAddFromSystem)]
    [RequirePermission(NongNghiepPermissions.CropVarietiesCreate)]
    public async Task<IActionResult> CopyFromLibrary([FromBody] CopyLibraryRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CopyLibraryItemsCommand(LibraryResourceKeys.CropVarieties, body.Keys ?? []), ct));
}

// Thân request trên dây — các ô chữ không nullable, validator bắt chuỗi rỗng. `IsActive` vắng là true.
public sealed record CreateCropVarietyRequest(
    Guid CropSpeciesId,
    string Code,
    string Name,
    string Unit,
    string? Description,
    bool IsActive = true);

public sealed record UpdateCropVarietyRequest(
    Guid CropSpeciesId,
    string Code,
    string Name,
    string Unit,
    string? Description,
    bool IsActive = true,
    string? Version = null);
