using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Pesticides;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Thuốc bảo vệ thực vật — hợp đồng: card docs/contracts/du-an/pesticides.md (khuôn catalog.md, library.md); nghiệp vụ: spec/nong-nghiep/thuoc-bvtv/business-rules.md.
// Quyền theo thao tác (TBV §4). Hình ảnh chưa có ở lượt này.
[ApiController]
[Route(PesticidesRoute)]
public sealed class PesticidesController(ISender mediator) : NongNghiepControllerBase
{
    private const string PesticidesRoute = NongNghiepRoutes.V1 + "/pesticides";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.PesticidesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetPesticidesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất RIÊNG; [RequireAntiforgery] vì GET ghi nhật ký kiểm toán (ADR-0062, luật S20). Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.PesticidesExport)]
    public async Task<IActionResult> Export([FromQuery] ExportPesticidesCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PesticidesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetPesticideByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.PesticidesCreate)]
    public async Task<IActionResult> Create([FromBody] CreatePesticideRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreatePesticideCommand(
                body.Code,
                body.Name,
                body.Class,
                body.Unit,
                body.DosageForm,
                body.PackageForm,
                body.DistributionForm,
                body.OriginCountry,
                body.SupplierId,
                body.Citation,
                body.Description,
                body.IsActive,
                body.Ingredients,
                body.Targets),
            ct);

        var location = result.IsSuccess ? $"/{PesticidesRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PesticidesUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePesticideRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdatePesticideCommand(
                id,
                body.Code,
                body.Name,
                body.Class,
                body.Unit,
                body.DosageForm,
                body.PackageForm,
                body.DistributionForm,
                body.OriginCountry,
                body.SupplierId,
                body.Citation,
                body.Description,
                body.IsActive,
                body.Ingredients,
                body.Targets,
                body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PesticidesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeletePesticideCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-08, ADR-0158 quyết định 13).
    [HttpPost("import/template")]
    [RequirePermission(NongNghiepPermissions.PesticidesImport)]
    [RequirePermission(NongNghiepPermissions.PesticidesCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(NongNghiepImportTypes.Pesticide, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(NongNghiepPermissions.PesticidesImport)]
    [RequirePermission(NongNghiepPermissions.PesticidesCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, NongNghiepImportTypes.Pesticide, ct));

    // Thư viện mẫu — docs/contracts/du-an/library.md. Thư viện RỖNG ở bản đầu (TBV-AC-08.1). Bộ lọc riêng của hộp: phân loại thuốc.
    [HttpGet("library")]
    [RequirePermission(NongNghiepPermissions.PesticidesAddFromSystem)]
    public async Task<IActionResult> GetLibrary(
        [FromQuery] string? search, [FromQuery] bool added = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => HandleResult(await mediator.Send(
            new GetLibraryItemsQuery(LibraryResourceKeys.Pesticides, search, added, LibraryRequests.Filters(Request.Query, "class"), page, pageSize), ct));

    // library.md §2 — đòi CẢ HAI quyền: thêm từ hệ thống VÀ thêm (CH-BR-08).
    [HttpPost("library/copy")]
    [RequirePermission(NongNghiepPermissions.PesticidesAddFromSystem)]
    [RequirePermission(NongNghiepPermissions.PesticidesCreate)]
    public async Task<IActionResult> CopyFromLibrary([FromBody] CopyLibraryRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CopyLibraryItemsCommand(LibraryResourceKeys.Pesticides, body.Keys ?? []), ct));
}

// Thân request trên dây. `IsActive` vắng là true; `Ingredients`, `Targets` vắng hay null là không có dòng nào.
public sealed record CreatePesticideRequest(
    string Code,
    string Name,
    string Class,
    string Unit,
    string? DosageForm,
    string? PackageForm,
    string DistributionForm,
    string OriginCountry,
    Guid SupplierId,
    string? Citation,
    string? Description,
    bool IsActive = true,
    IReadOnlyList<MaterialIngredientRow>? Ingredients = null,
    IReadOnlyList<PesticideTargetRow>? Targets = null);

public sealed record UpdatePesticideRequest(
    string Code,
    string Name,
    string Class,
    string Unit,
    string? DosageForm,
    string? PackageForm,
    string DistributionForm,
    string OriginCountry,
    Guid SupplierId,
    string? Citation,
    string? Description,
    bool IsActive = true,
    IReadOnlyList<MaterialIngredientRow>? Ingredients = null,
    IReadOnlyList<PesticideTargetRow>? Targets = null,
    string? Version = null);
