using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Species;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Loài cây trồng — hợp đồng: card docs/contracts/du-an/crop-species.md (khuôn catalog.md, library.md); nghiệp vụ: spec/nong-nghiep/loai-cay-trong/business-rules.md.
// Quyền theo thao tác (LCT §4).
[ApiController]
[Route(CropSpeciesRoute)]
public sealed class CropSpeciesController(ISender mediator) : NongNghiepControllerBase
{
    private const string CropSpeciesRoute = NongNghiepRoutes.V1 + "/crop-species";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.CropSpeciesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetCropSpeciesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất RIÊNG; [RequireAntiforgery] vì GET ghi nhật ký kiểm toán (ADR-0062, luật S20). Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.CropSpeciesExport)]
    public async Task<IActionResult> Export([FromQuery] ExportCropSpeciesCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.CropSpeciesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetCropSpeciesByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.CropSpeciesCreate)]
    public async Task<IActionResult> Create([FromBody] CreateCropSpeciesRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateCropSpeciesCommand(
                body.CropGroupId,
                body.Code,
                body.Name,
                body.ScientificName,
                body.YieldUnit,
                body.BaseUnit,
                body.GrowthDays,
                body.HarvestDays,
                body.RestDays,
                body.Citation,
                body.Description,
                body.IsActive,
                body.Stages),
            ct);

        var location = result.IsSuccess ? $"/{CropSpeciesRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.CropSpeciesUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateCropSpeciesRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateCropSpeciesCommand(
                id,
                body.CropGroupId,
                body.Code,
                body.Name,
                body.ScientificName,
                body.YieldUnit,
                body.BaseUnit,
                body.GrowthDays,
                body.HarvestDays,
                body.RestDays,
                body.Citation,
                body.Description,
                body.IsActive,
                body.Stages,
                body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.CropSpeciesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteCropSpeciesCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2, card của tài nguyên. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-08, ADR-0158 quyết định 13); dòng đúng được
    // ghi bởi việc nền qua lệnh tạo, nên không quyền nào khác cần ở đây. Đường tĩnh `import` không đụng `{id:guid}`.
    [HttpPost("import/template")]
    [RequirePermission(NongNghiepPermissions.CropSpeciesImport)]
    [RequirePermission(NongNghiepPermissions.CropSpeciesCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(NongNghiepImportTypes.CropSpecies, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(NongNghiepPermissions.CropSpeciesImport)]
    [RequirePermission(NongNghiepPermissions.CropSpeciesCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, NongNghiepImportTypes.CropSpecies, ct));

    // Thư viện mẫu — docs/contracts/du-an/library.md. Bộ lọc riêng của hộp: nhóm cây trồng (khoá bản mẫu nhóm).
    [HttpGet("library")]
    [RequirePermission(NongNghiepPermissions.CropSpeciesAddFromSystem)]
    public async Task<IActionResult> GetLibrary(
        [FromQuery] string? search, [FromQuery] bool added = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => HandleResult(await mediator.Send(
            new GetLibraryItemsQuery(
                LibraryResourceKeys.CropSpecies, search, added, LibraryRequests.Filters(Request.Query, "cropGroupKey"), page, pageSize),
            ct));

    // library.md §2 — đòi CẢ HAI quyền: thêm từ hệ thống VÀ thêm (CH-BR-08).
    [HttpPost("library/copy")]
    [RequirePermission(NongNghiepPermissions.CropSpeciesAddFromSystem)]
    [RequirePermission(NongNghiepPermissions.CropSpeciesCreate)]
    public async Task<IActionResult> CopyFromLibrary([FromBody] CopyLibraryRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CopyLibraryItemsCommand(LibraryResourceKeys.CropSpecies, body.Keys ?? []), ct));
}

// Thân request trên dây. `IsActive` vắng là true; `Stages` vắng hay null là không có giai đoạn nào (LCT-BR-05).
public sealed record CreateCropSpeciesRequest(
    Guid CropGroupId,
    string Code,
    string Name,
    string? ScientificName,
    string YieldUnit,
    string BaseUnit,
    int? GrowthDays,
    int? HarvestDays,
    int? RestDays,
    string? Citation,
    string? Description,
    bool IsActive = true,
    IReadOnlyList<CropSpeciesStageRow>? Stages = null);

public sealed record UpdateCropSpeciesRequest(
    Guid CropGroupId,
    string Code,
    string Name,
    string? ScientificName,
    string YieldUnit,
    string BaseUnit,
    int? GrowthDays,
    int? HarvestDays,
    int? RestDays,
    string? Citation,
    string? Description,
    bool IsActive = true,
    IReadOnlyList<CropSpeciesStageRow>? Stages = null,
    string? Version = null);
