using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Tác nhân gây hại — hợp đồng: card docs/contracts/du-an/pathogens.md (khuôn catalog.md, library.md); nghiệp vụ: spec/nong-nghiep/tac-nhan-gay-hai/business-rules.md.
// Quyền theo thao tác (TNH §4). Hình ảnh, tài liệu pdf chưa có ở lượt này.
[ApiController]
[Route(PathogensRoute)]
public sealed class PathogensController(ISender mediator) : NongNghiepControllerBase
{
    private const string PathogensRoute = NongNghiepRoutes.V1 + "/pathogens";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.PathogensRead)]
    public async Task<IActionResult> GetList([FromQuery] GetPathogensListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất RIÊNG; [RequireAntiforgery] vì GET ghi nhật ký kiểm toán (ADR-0062, luật S20). Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.PathogensExport)]
    public async Task<IActionResult> Export([FromQuery] ExportPathogensCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PathogensRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetPathogenByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.PathogensCreate)]
    public async Task<IActionResult> Create([FromBody] CreatePathogenRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreatePathogenCommand(
                body.Code, body.Name, body.ScientificName, body.PathogenGroup, body.Citation, body.Description, body.Field, body.IsActive), ct);

        var location = result.IsSuccess ? $"/{PathogensRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PathogensUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePathogenRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdatePathogenCommand(
                id, body.Code, body.Name, body.ScientificName, body.Field, body.PathogenGroup, body.Citation, body.Description, body.IsActive, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PathogensDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeletePathogenCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-08, ADR-0158 quyết định 13).
    [HttpPost("import/template")]
    [RequirePermission(NongNghiepPermissions.PathogensImport)]
    [RequirePermission(NongNghiepPermissions.PathogensCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(NongNghiepImportTypes.Pathogen, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(NongNghiepPermissions.PathogensImport)]
    [RequirePermission(NongNghiepPermissions.PathogensCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, NongNghiepImportTypes.Pathogen, ct));

    // Thư viện mẫu — docs/contracts/du-an/library.md. Thư viện RỖNG ở bản đầu. Bộ lọc riêng của hộp: nhóm tác nhân.
    [HttpGet("library")]
    [RequirePermission(NongNghiepPermissions.PathogensAddFromSystem)]
    public async Task<IActionResult> GetLibrary(
        [FromQuery] string? search, [FromQuery] bool added = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => HandleResult(await mediator.Send(
            new GetLibraryItemsQuery(LibraryResourceKeys.Pathogens, search, added, LibraryRequests.Filters(Request.Query, "pathogenGroup"), page, pageSize), ct));

    // library.md §2 — đòi CẢ HAI quyền: thêm từ hệ thống VÀ thêm (CH-BR-08).
    [HttpPost("library/copy")]
    [RequirePermission(NongNghiepPermissions.PathogensAddFromSystem)]
    [RequirePermission(NongNghiepPermissions.PathogensCreate)]
    public async Task<IActionResult> CopyFromLibrary([FromBody] CopyLibraryRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CopyLibraryItemsCommand(LibraryResourceKeys.Pathogens, body.Keys ?? []), ct));
}

// Thân request trên dây — các ô chữ không nullable, validator bắt chuỗi rỗng. `IsActive` vắng là true.
public sealed record CreatePathogenRequest(
    string Code,
    string Name,
    string? ScientificName,
    string Field,
    string PathogenGroup,
    string? Citation,
    string? Description,
    bool IsActive = true);

public sealed record UpdatePathogenRequest(
    string Code,
    string Name,
    string? ScientificName,
    string Field,
    string PathogenGroup,
    string? Citation,
    string? Description,
    bool IsActive = true,
    string? Version = null);
