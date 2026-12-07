using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Diseases;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Dịch bệnh, dịch hại — hợp đồng: card docs/contracts/du-an/diseases.md (khuôn catalog.md, library.md); nghiệp vụ: spec/nong-nghiep/dich-benh-dich-hai/business-rules.md.
// Quyền theo thao tác (DBH §4). Hình ảnh, tài liệu pdf chưa có ở lượt này.
[ApiController]
[Route(DiseasesRoute)]
public sealed class DiseasesController(ISender mediator) : NongNghiepControllerBase
{
    private const string DiseasesRoute = NongNghiepRoutes.V1 + "/diseases";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.DiseasesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetDiseasesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất RIÊNG; [RequireAntiforgery] vì GET ghi nhật ký kiểm toán (ADR-0062, luật S20). Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.DiseasesExport)]
    public async Task<IActionResult> Export([FromQuery] ExportDiseasesCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.DiseasesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetDiseaseByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.DiseasesCreate)]
    public async Task<IActionResult> Create([FromBody] CreateDiseaseRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateDiseaseCommand(
                body.Code,
                body.Name,
                body.ScientificName,
                body.PathogenId,
                body.DiseaseLocationId,
                body.LegalCategory,
                body.Citation,
                body.Description,
                body.Field,
                body.IsActive,
                body.SpeciesIds),
            ct);

        var location = result.IsSuccess ? $"/{DiseasesRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.DiseasesUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateDiseaseRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateDiseaseCommand(
                id,
                body.Code,
                body.Name,
                body.ScientificName,
                body.Field,
                body.PathogenId,
                body.DiseaseLocationId,
                body.LegalCategory,
                body.Citation,
                body.Description,
                body.IsActive,
                body.SpeciesIds,
                body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.DiseasesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteDiseaseCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-08, ADR-0158 quyết định 13).
    [HttpPost("import/template")]
    [RequirePermission(NongNghiepPermissions.DiseasesImport)]
    [RequirePermission(NongNghiepPermissions.DiseasesCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(NongNghiepImportTypes.Disease, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(NongNghiepPermissions.DiseasesImport)]
    [RequirePermission(NongNghiepPermissions.DiseasesCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, NongNghiepImportTypes.Disease, ct));

    // Thư viện mẫu — docs/contracts/du-an/library.md. Thư viện RỖNG ở bản đầu (DBH-AC-08.1). Bộ lọc riêng của hộp: tác nhân (khoá bản mẫu).
    [HttpGet("library")]
    [RequirePermission(NongNghiepPermissions.DiseasesAddFromSystem)]
    public async Task<IActionResult> GetLibrary(
        [FromQuery] string? search, [FromQuery] bool added = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => HandleResult(await mediator.Send(
            new GetLibraryItemsQuery(LibraryResourceKeys.Diseases, search, added, LibraryRequests.Filters(Request.Query, "pathogenKey"), page, pageSize), ct));

    // library.md §2 — đòi CẢ HAI quyền: thêm từ hệ thống VÀ thêm (CH-BR-08).
    [HttpPost("library/copy")]
    [RequirePermission(NongNghiepPermissions.DiseasesAddFromSystem)]
    [RequirePermission(NongNghiepPermissions.DiseasesCreate)]
    public async Task<IActionResult> CopyFromLibrary([FromBody] CopyLibraryRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CopyLibraryItemsCommand(LibraryResourceKeys.Diseases, body.Keys ?? []), ct));
}

// Thân request trên dây — các ô chữ không nullable, validator bắt chuỗi rỗng. `IsActive` vắng là true; `SpeciesIds` vắng là danh sách rỗng; PUT thay toàn bộ danh sách loài.
public sealed record CreateDiseaseRequest(
    string Code,
    string Name,
    string? ScientificName,
    string Field,
    Guid? PathogenId,
    Guid? DiseaseLocationId,
    string? LegalCategory,
    string? Citation,
    string? Description,
    bool IsActive = true,
    IReadOnlyList<Guid>? SpeciesIds = null);

public sealed record UpdateDiseaseRequest(
    string Code,
    string Name,
    string? ScientificName,
    string Field,
    Guid? PathogenId,
    Guid? DiseaseLocationId,
    string? LegalCategory,
    string? Citation,
    string? Description,
    bool IsActive = true,
    IReadOnlyList<Guid>? SpeciesIds = null,
    string? Version = null);
