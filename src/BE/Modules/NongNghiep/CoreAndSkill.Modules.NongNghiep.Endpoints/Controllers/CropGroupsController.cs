using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Nhóm nuôi trồng — hợp đồng: card docs/contracts/du-an/crop-groups.md (khuôn catalog.md, library.md); nghiệp vụ: spec/nong-nghiep/nhom-nuoi-trong/business-rules.md.
// Quyền theo thao tác (NNT §4). KHÔNG có nhập tệp — nguồn không có nút Nhập ở màn này.
[ApiController]
[Route(CropGroupsRoute)]
public sealed class CropGroupsController(ISender mediator) : NongNghiepControllerBase
{
    private const string CropGroupsRoute = NongNghiepRoutes.V1 + "/crop-groups";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.CropGroupsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetCropGroupsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất là quyền RIÊNG, không dùng lại quyền đọc. Nhánh lỗi là envelope; nhánh thành công là chính tệp, cả hai do
    // HandleExport dựng (ADR-0064). [RequireAntiforgery]: GET này ghi nhật ký kiểm toán nên kiểm X-XSRF-TOKEN như lệnh ghi (ADR-0062, luật S20).
    // Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.CropGroupsExport)]
    public async Task<IActionResult> Export([FromQuery] ExportCropGroupsCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.CropGroupsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetCropGroupByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.CropGroupsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateCropGroupRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateCropGroupCommand(body.Code, body.Name, body.Field, body.YieldUnit, body.BaseUnit, body.Description, body.IsActive),
            ct);

        var location = result.IsSuccess ? $"/{CropGroupsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.CropGroupsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateCropGroupRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateCropGroupCommand(
                id, body.Code, body.Name, body.Field, body.YieldUnit, body.BaseUnit, body.Description, body.IsActive, body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.CropGroupsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteCropGroupCommand(id), ct));

    // Thư viện mẫu — docs/contracts/du-an/library.md §1. Nhóm là gốc: hộp không bộ lọc riêng.
    [HttpGet("library")]
    [RequirePermission(NongNghiepPermissions.CropGroupsAddFromSystem)]
    public async Task<IActionResult> GetLibrary(
        [FromQuery] string? search, [FromQuery] bool added = false, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
        => HandleResult(await mediator.Send(
            new GetLibraryItemsQuery(LibraryResourceKeys.CropGroups, search, added, LibraryRequests.Filters(Request.Query), page, pageSize), ct));

    // library.md §2 — đòi CẢ HAI quyền: thêm từ hệ thống VÀ thêm (CH-BR-08). Hai attribute đòi tất cả.
    [HttpPost("library/copy")]
    [RequirePermission(NongNghiepPermissions.CropGroupsAddFromSystem)]
    [RequirePermission(NongNghiepPermissions.CropGroupsCreate)]
    public async Task<IActionResult> CopyFromLibrary([FromBody] CopyLibraryRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CopyLibraryItemsCommand(LibraryResourceKeys.CropGroups, body.Keys ?? []), ct));
}

// Thân request trên dây — các ô chữ không nullable, validator bắt chuỗi rỗng. `IsActive` vắng là true (bản mới mặc định Hoạt động — CH-BR-02).
public sealed record CreateCropGroupRequest(
    string Code,
    string Name,
    string Field,
    string YieldUnit,
    string BaseUnit,
    string? Description,
    bool IsActive = true);

public sealed record UpdateCropGroupRequest(
    string Code,
    string Name,
    string Field,
    string YieldUnit,
    string BaseUnit,
    string? Description,
    bool IsActive = true,
    string? Version = null);
