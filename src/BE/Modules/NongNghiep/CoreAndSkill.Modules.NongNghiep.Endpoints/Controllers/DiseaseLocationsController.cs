using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Vị trí gây bệnh — hợp đồng: card docs/contracts/du-an/disease-locations.md (khuôn catalog.md, library.md); nghiệp vụ: spec/nong-nghiep/vi-tri-gay-benh/business-rules.md.
// Quyền theo thao tác (VTG §4). Hình ảnh chưa có ở lượt này.
[ApiController]
[Route(DiseaseLocationsRoute)]
public sealed class DiseaseLocationsController(ISender mediator) : NongNghiepControllerBase
{
    private const string DiseaseLocationsRoute = NongNghiepRoutes.V1 + "/disease-locations";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.DiseaseLocationsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetDiseaseLocationsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất RIÊNG; [RequireAntiforgery] vì GET ghi nhật ký kiểm toán (ADR-0062, luật S20). Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.DiseaseLocationsExport)]
    public async Task<IActionResult> Export([FromQuery] ExportDiseaseLocationsCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.DiseaseLocationsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetDiseaseLocationByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.DiseaseLocationsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateDiseaseLocationRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(new CreateDiseaseLocationCommand(body.Code, body.Name, body.Description, body.IsActive), ct);

        var location = result.IsSuccess ? $"/{DiseaseLocationsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.DiseaseLocationsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateDiseaseLocationRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateDiseaseLocationCommand(id, body.Code, body.Name, body.Description, body.IsActive, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.DiseaseLocationsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteDiseaseLocationCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-08, ADR-0158 quyết định 13).
    [HttpPost("import/template")]
    [RequirePermission(NongNghiepPermissions.DiseaseLocationsImport)]
    [RequirePermission(NongNghiepPermissions.DiseaseLocationsCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(NongNghiepImportTypes.DiseaseLocation, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(NongNghiepPermissions.DiseaseLocationsImport)]
    [RequirePermission(NongNghiepPermissions.DiseaseLocationsCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, NongNghiepImportTypes.DiseaseLocation, ct));

    // Thư viện mẫu — docs/contracts/du-an/library.md §1. Vị trí là gốc: hộp không bộ lọc riêng. Thư viện RỖNG ở bản đầu.
    [HttpGet("library")]
    [RequirePermission(NongNghiepPermissions.DiseaseLocationsAddFromSystem)]
    public async Task<IActionResult> GetLibrary(
        [FromQuery] string? search, [FromQuery] bool added = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => HandleResult(await mediator.Send(
            new GetLibraryItemsQuery(LibraryResourceKeys.DiseaseLocations, search, added, LibraryRequests.Filters(Request.Query), page, pageSize), ct));

    // library.md §2 — đòi CẢ HAI quyền: thêm từ hệ thống VÀ thêm (CH-BR-08).
    [HttpPost("library/copy")]
    [RequirePermission(NongNghiepPermissions.DiseaseLocationsAddFromSystem)]
    [RequirePermission(NongNghiepPermissions.DiseaseLocationsCreate)]
    public async Task<IActionResult> CopyFromLibrary([FromBody] CopyLibraryRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CopyLibraryItemsCommand(LibraryResourceKeys.DiseaseLocations, body.Keys ?? []), ct));
}

// Thân request trên dây — các ô chữ không nullable, validator bắt chuỗi rỗng. `IsActive` vắng là true. Không nhận lĩnh vực (VTG-BR-01).
public sealed record CreateDiseaseLocationRequest(string Code, string Name, string? Description, bool IsActive = true);

public sealed record UpdateDiseaseLocationRequest(string Code, string Name, string? Description, bool IsActive = true, string? Version = null);
