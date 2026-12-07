using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Phân bón — hợp đồng: card docs/contracts/du-an/fertilizers.md (khuôn catalog.md, library.md); nghiệp vụ: spec/nong-nghiep/phan-bon/business-rules.md.
// Quyền theo thao tác (PB §4). Hình ảnh chưa có ở lượt này.
[ApiController]
[Route(FertilizersRoute)]
public sealed class FertilizersController(ISender mediator) : NongNghiepControllerBase
{
    private const string FertilizersRoute = NongNghiepRoutes.V1 + "/fertilizers";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.FertilizersRead)]
    public async Task<IActionResult> GetList([FromQuery] GetFertilizersListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất RIÊNG; [RequireAntiforgery] vì GET ghi nhật ký kiểm toán (ADR-0062, luật S20). Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.FertilizersExport)]
    public async Task<IActionResult> Export([FromQuery] ExportFertilizersCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.FertilizersRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetFertilizerByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.FertilizersCreate)]
    public async Task<IActionResult> Create([FromBody] CreateFertilizerRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateFertilizerCommand(
                body.Code,
                body.Name,
                body.Class,
                body.Unit,
                body.DosageForm,
                body.Color,
                body.DistributionForm,
                body.OriginCountry,
                body.SupplierId,
                body.Citation,
                body.Description,
                body.IsActive,
                body.Ingredients),
            ct);

        var location = result.IsSuccess ? $"/{FertilizersRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.FertilizersUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateFertilizerRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateFertilizerCommand(
                id,
                body.Code,
                body.Name,
                body.Class,
                body.Unit,
                body.DosageForm,
                body.Color,
                body.DistributionForm,
                body.OriginCountry,
                body.SupplierId,
                body.Citation,
                body.Description,
                body.IsActive,
                body.Ingredients,
                body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.FertilizersDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteFertilizerCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-08, ADR-0158 quyết định 13).
    [HttpPost("import/template")]
    [RequirePermission(NongNghiepPermissions.FertilizersImport)]
    [RequirePermission(NongNghiepPermissions.FertilizersCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(NongNghiepImportTypes.Fertilizer, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(NongNghiepPermissions.FertilizersImport)]
    [RequirePermission(NongNghiepPermissions.FertilizersCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, NongNghiepImportTypes.Fertilizer, ct));

    // Thư viện mẫu — docs/contracts/du-an/library.md. Thư viện RỖNG ở bản đầu (PB-AC-08.1). Bộ lọc riêng của hộp: phân loại phân bón.
    [HttpGet("library")]
    [RequirePermission(NongNghiepPermissions.FertilizersAddFromSystem)]
    public async Task<IActionResult> GetLibrary(
        [FromQuery] string? search, [FromQuery] bool added = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => HandleResult(await mediator.Send(
            new GetLibraryItemsQuery(LibraryResourceKeys.Fertilizers, search, added, LibraryRequests.Filters(Request.Query, "class"), page, pageSize), ct));

    // library.md §2 — đòi CẢ HAI quyền: thêm từ hệ thống VÀ thêm (CH-BR-08).
    [HttpPost("library/copy")]
    [RequirePermission(NongNghiepPermissions.FertilizersAddFromSystem)]
    [RequirePermission(NongNghiepPermissions.FertilizersCreate)]
    public async Task<IActionResult> CopyFromLibrary([FromBody] CopyLibraryRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CopyLibraryItemsCommand(LibraryResourceKeys.Fertilizers, body.Keys ?? []), ct));
}

// Thân request trên dây. `IsActive` vắng là true; `Ingredients` vắng hay null là không có thành phần nào.
public sealed record CreateFertilizerRequest(
    string Code,
    string Name,
    string Class,
    string Unit,
    string? DosageForm,
    string? Color,
    string DistributionForm,
    string OriginCountry,
    Guid SupplierId,
    string? Citation,
    string? Description,
    bool IsActive = true,
    IReadOnlyList<MaterialIngredientRow>? Ingredients = null);

public sealed record UpdateFertilizerRequest(
    string Code,
    string Name,
    string Class,
    string Unit,
    string? DosageForm,
    string? Color,
    string DistributionForm,
    string OriginCountry,
    Guid SupplierId,
    string? Citation,
    string? Description,
    bool IsActive = true,
    IReadOnlyList<MaterialIngredientRow>? Ingredients = null,
    string? Version = null);
