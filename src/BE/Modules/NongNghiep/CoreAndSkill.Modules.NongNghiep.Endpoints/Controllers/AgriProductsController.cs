using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Sản phẩm nông nghiệp — hợp đồng: card docs/contracts/du-an/agri-products.md (khuôn catalog.md, library.md); nghiệp vụ: spec/nong-nghiep/san-pham-nong-nghiep/business-rules.md.
// Quyền theo thao tác (SPN §4). POST nhận NHIỀU dòng một lần, trọn hoặc không (SPN-BR-03).
[ApiController]
[Route(AgriProductsRoute)]
public sealed class AgriProductsController(ISender mediator) : NongNghiepControllerBase
{
    private const string AgriProductsRoute = NongNghiepRoutes.V1 + "/agri-products";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.AgriProductsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetAgriProductsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất RIÊNG; [RequireAntiforgery] vì GET ghi nhật ký kiểm toán (ADR-0062, luật S20). Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.AgriProductsExport)]
    public async Task<IActionResult> Export([FromQuery] ExportAgriProductsCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.AgriProductsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetAgriProductByIdQuery(id), ct));

    // Thêm nhiều dòng của một loài — card agri-products.md §3. Header Location trỏ danh sách vì một lần tạo ra nhiều bản ghi.
    [HttpPost]
    [RequirePermission(NongNghiepPermissions.AgriProductsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateAgriProductsRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(new CreateAgriProductsCommand(body.CropSpeciesId, body.Items), ct);

        var location = result.IsSuccess ? $"/{AgriProductsRoute}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.AgriProductsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateAgriProductRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateAgriProductCommand(id, body.CropSpeciesId, body.Code, body.Name, body.Unit, body.IsActive, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.AgriProductsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteAgriProductCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-08, ADR-0158 quyết định 13). Mỗi dòng đi qua lệnh tạo MỘT sản phẩm.
    [HttpPost("import/template")]
    [RequirePermission(NongNghiepPermissions.AgriProductsImport)]
    [RequirePermission(NongNghiepPermissions.AgriProductsCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(NongNghiepImportTypes.AgriProduct, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(NongNghiepPermissions.AgriProductsImport)]
    [RequirePermission(NongNghiepPermissions.AgriProductsCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, NongNghiepImportTypes.AgriProduct, ct));

    // Thư viện mẫu — docs/contracts/du-an/library.md. Bộ lọc riêng của hộp: nhóm (suy qua loài mẫu) và loài.
    [HttpGet("library")]
    [RequirePermission(NongNghiepPermissions.AgriProductsAddFromSystem)]
    public async Task<IActionResult> GetLibrary(
        [FromQuery] string? search, [FromQuery] bool added = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => HandleResult(await mediator.Send(
            new GetLibraryItemsQuery(
                LibraryResourceKeys.AgriProducts, search, added, LibraryRequests.Filters(Request.Query, "cropGroupKey", "cropSpeciesKey"), page, pageSize),
            ct));

    // library.md §2 — đòi CẢ HAI quyền: thêm từ hệ thống VÀ thêm (CH-BR-08).
    [HttpPost("library/copy")]
    [RequirePermission(NongNghiepPermissions.AgriProductsAddFromSystem)]
    [RequirePermission(NongNghiepPermissions.AgriProductsCreate)]
    public async Task<IActionResult> CopyFromLibrary([FromBody] CopyLibraryRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CopyLibraryItemsCommand(LibraryResourceKeys.AgriProducts, body.Keys ?? []), ct));
}

// Thân request trên dây. `Items` vắng hay rỗng là REQUIRED ở validator (SPN-BR-03: bắt buộc ít nhất một dòng).
public sealed record CreateAgriProductsRequest(Guid CropSpeciesId, IReadOnlyList<AgriProductRow>? Items);

public sealed record UpdateAgriProductRequest(
    Guid CropSpeciesId,
    string Code,
    string Name,
    string Unit,
    bool IsActive = true,
    string? Version = null);
