using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Quy trình sản xuất — hợp đồng: card docs/contracts/du-an/production-processes.md; nghiệp vụ: spec/nong-nghiep/quy-trinh-san-xuat/business-rules.md. Quyền theo thao tác (QT §5): năm khoá.
// Xuất bản đi cùng quyền `create` (QT-AC-03.5); Dừng hoạt động đi cùng `update`; thư viện mẫu là quyền `library` (sao chép đòi thêm `create`). KHÔNG có xuất, nhập tệp.
// Thân request dùng thẳng các hàng dòng của Application (ProcessStageRow…) — cây lồng nhau, mỗi dòng có thể mang `id` đã có để PUT giữ dòng đó.
[ApiController]
[Route(ProductionProcessesRoute)]
public sealed class ProductionProcessesController(ISender mediator) : NongNghiepControllerBase
{
    private const string ProductionProcessesRoute = NongNghiepRoutes.V1 + "/production-processes";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetProductionProcessesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Thư viện quy trình mẫu — card §12–§14. Các route cố định `library` đứng trước `{id:guid}` về nghĩa, nhưng ràng buộc `:guid` đã đủ loại trùng.
    [HttpGet("library")]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesLibrary)]
    public async Task<IActionResult> GetLibrary([FromQuery] string? search, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetProcessSamplesQuery(search), ct));

    [HttpGet("library/{key}")]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesLibrary)]
    public async Task<IActionResult> GetLibraryItem(string key, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetProcessSampleQuery(key), ct));

    // Đòi CẢ HAI quyền: thư viện VÀ thêm mới (CH-BR-08).
    [HttpPost("library/{key}/copy")]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesLibrary)]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesCreate)]
    public async Task<IActionResult> CopyFromLibrary(string key, CancellationToken ct)
    {
        var result = await mediator.Send(new CopyProcessSampleCommand(key), ct);
        var location = result.IsSuccess ? $"/{ProductionProcessesRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetProductionProcessByIdQuery(id), ct));

    [HttpGet("{id:guid}/versions")]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesRead)]
    public async Task<IActionResult> GetVersions(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetProductionProcessVersionsQuery(id), ct));

    [HttpGet("{id:guid}/versions/{versionNo:int}")]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesRead)]
    public async Task<IActionResult> GetVersion(Guid id, int versionNo, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetProductionProcessVersionQuery(id, versionNo), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesCreate)]
    public async Task<IActionResult> Create([FromBody] CreateProductionProcessRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateProductionProcessCommand(
                body.Name, body.Field, body.CropSpeciesId, body.CropVarietyId, body.Standard, body.ProvinceCodes, body.ExpectedYield, body.YieldUnit,
                body.StructureLevels, body.RequireTaskApproval, body.Description, body.Stages, body.Steps, body.Tasks),
            ct);

        var location = result.IsSuccess ? $"/{ProductionProcessesRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProductionProcessRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateProductionProcessCommand(
                id, body.Name, body.Field, body.CropSpeciesId, body.CropVarietyId, body.Standard, body.ProvinceCodes, body.ExpectedYield, body.YieldUnit,
                body.StructureLevels, body.RequireTaskApproval, body.Description, body.Stages, body.Steps, body.Tasks, body.Version),
            ct));

    [HttpPost("{id:guid}/publish")]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesCreate)]
    public async Task<IActionResult> Publish(Guid id, [FromBody] ProcessVersionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new PublishProductionProcessCommand(id, body.Version), ct));

    [HttpPost("{id:guid}/deactivate")]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesUpdate)]
    public async Task<IActionResult> Deactivate(Guid id, [FromBody] ProcessVersionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeactivateProductionProcessCommand(id, body.Version), ct));

    [HttpPost("{id:guid}/duplicate")]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesCreate)]
    public async Task<IActionResult> Duplicate(Guid id, CancellationToken ct)
    {
        var result = await mediator.Send(new DuplicateProductionProcessCommand(id), ct);
        var location = result.IsSuccess ? $"/{ProductionProcessesRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProductionProcessesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteProductionProcessCommand(id), ct));
}

// Thân request trên dây — ô chữ nullable (validator bắt vắng), Guid vắng là Guid rỗng (validator bắt), mảng vắng là rỗng. `RequireTaskApproval` vắng là false.
public sealed record CreateProductionProcessRequest(
    string? Name,
    string? Field,
    Guid CropSpeciesId,
    Guid? CropVarietyId,
    string? Standard,
    IReadOnlyList<string>? ProvinceCodes,
    decimal? ExpectedYield,
    string? YieldUnit,
    int? StructureLevels,
    string? Description,
    IReadOnlyList<ProcessStageRow>? Stages,
    IReadOnlyList<ProcessStepRow>? Steps,
    IReadOnlyList<ProcessTaskRow>? Tasks,
    bool RequireTaskApproval = false);

public sealed record UpdateProductionProcessRequest(
    string? Name,
    string? Field,
    Guid CropSpeciesId,
    Guid? CropVarietyId,
    string? Standard,
    IReadOnlyList<string>? ProvinceCodes,
    decimal? ExpectedYield,
    string? YieldUnit,
    int? StructureLevels,
    string? Description,
    IReadOnlyList<ProcessStageRow>? Stages,
    IReadOnlyList<ProcessStepRow>? Steps,
    IReadOnlyList<ProcessTaskRow>? Tasks,
    string? Version = null,
    bool RequireTaskApproval = false);

// Thân của hai lệnh chỉ cần token đồng thời: Xuất bản, Dừng hoạt động.
public sealed record ProcessVersionRequest(string? Version = null);
