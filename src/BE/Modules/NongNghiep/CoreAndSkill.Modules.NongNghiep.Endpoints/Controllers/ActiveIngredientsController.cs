using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Hoạt chất / thành phần — hợp đồng: card docs/contracts/du-an/active-ingredients.md (khuôn catalog.md, library.md); nghiệp vụ: spec/nong-nghiep/hoat-chat/business-rules.md.
// Quyền theo thao tác (HC §4).
[ApiController]
[Route(ActiveIngredientsRoute)]
public sealed class ActiveIngredientsController(ISender mediator) : NongNghiepControllerBase
{
    private const string ActiveIngredientsRoute = NongNghiepRoutes.V1 + "/active-ingredients";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ActiveIngredientsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetActiveIngredientsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất RIÊNG; [RequireAntiforgery] vì GET ghi nhật ký kiểm toán (ADR-0062, luật S20). Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.ActiveIngredientsExport)]
    public async Task<IActionResult> Export([FromQuery] ExportActiveIngredientsCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ActiveIngredientsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetActiveIngredientByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.ActiveIngredientsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateActiveIngredientRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateActiveIngredientCommand(
                body.Code, body.Name, body.MaterialGroup, body.MaterialClass, body.Citation, body.ControlStatus, body.Description, body.IsActive),
            ct);

        var location = result.IsSuccess ? $"/{ActiveIngredientsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ActiveIngredientsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateActiveIngredientRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateActiveIngredientCommand(
                id, body.Code, body.Name, body.MaterialGroup, body.MaterialClass, body.Citation, body.ControlStatus, body.Description, body.IsActive, body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ActiveIngredientsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteActiveIngredientCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-08, ADR-0158 quyết định 13).
    [HttpPost("import/template")]
    [RequirePermission(NongNghiepPermissions.ActiveIngredientsImport)]
    [RequirePermission(NongNghiepPermissions.ActiveIngredientsCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(NongNghiepImportTypes.ActiveIngredient, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(NongNghiepPermissions.ActiveIngredientsImport)]
    [RequirePermission(NongNghiepPermissions.ActiveIngredientsCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, NongNghiepImportTypes.ActiveIngredient, ct));

    // Thư viện mẫu — docs/contracts/du-an/library.md. Thư viện RỖNG ở bản đầu (HC §8). Bộ lọc riêng của hộp: nhóm vật tư.
    [HttpGet("library")]
    [RequirePermission(NongNghiepPermissions.ActiveIngredientsAddFromSystem)]
    public async Task<IActionResult> GetLibrary(
        [FromQuery] string? search, [FromQuery] bool added = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => HandleResult(await mediator.Send(
            new GetLibraryItemsQuery(
                LibraryResourceKeys.ActiveIngredients, search, added, LibraryRequests.Filters(Request.Query, "materialGroup"), page, pageSize),
            ct));

    // library.md §2 — đòi CẢ HAI quyền: thêm từ hệ thống VÀ thêm (CH-BR-08).
    [HttpPost("library/copy")]
    [RequirePermission(NongNghiepPermissions.ActiveIngredientsAddFromSystem)]
    [RequirePermission(NongNghiepPermissions.ActiveIngredientsCreate)]
    public async Task<IActionResult> CopyFromLibrary([FromBody] CopyLibraryRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CopyLibraryItemsCommand(LibraryResourceKeys.ActiveIngredients, body.Keys ?? []), ct));
}

// Thân request trên dây — các ô chữ không nullable, validator bắt chuỗi rỗng. `IsActive` vắng là true.
public sealed record CreateActiveIngredientRequest(
    string Code,
    string Name,
    string? MaterialGroup,
    string? MaterialClass,
    string? Citation,
    string? ControlStatus,
    string? Description,
    bool IsActive = true);

public sealed record UpdateActiveIngredientRequest(
    string Code,
    string Name,
    string? MaterialGroup,
    string? MaterialClass,
    string? Citation,
    string? ControlStatus,
    string? Description,
    bool IsActive = true,
    string? Version = null);
