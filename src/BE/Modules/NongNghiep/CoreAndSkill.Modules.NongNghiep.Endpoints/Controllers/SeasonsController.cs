using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Quản lý mùa vụ — hợp đồng: card docs/contracts/du-an/seasons.md; nghiệp vụ: spec/nong-nghiep/mua-vu/business-rules.md. Quyền theo thao tác (MV §5): sáu khoá, KHÔNG có Xoá (P2-Q54) nên không có DELETE.
// `assign` cho gán vườn và hộp chọn vườn, `launch` cho xem trước và Khởi chạy, `transition` cho Hoàn thành và Huỷ. Thêm kèm vườn / kèm Khởi chạy cần thêm quyền `assign` / `launch` — kiểm ở handler vì phụ thuộc thân request.
// Tài khoản liên kết nông hộ chỉ ĐỌC — mọi handler ghi trả 403 theo phạm vi (ADR-0179), bất kể vai trò.
[ApiController]
[Route(SeasonsRoute)]
public sealed class SeasonsController(ISender mediator) : NongNghiepControllerBase
{
    private const string SeasonsRoute = NongNghiepRoutes.V1 + "/seasons";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.SeasonsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetSeasonsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Các route cố định `summary`, `plot-options` đứng trước `{id:guid}` về nghĩa, nhưng ràng buộc `:guid` đã đủ loại trùng.
    [HttpGet("summary")]
    [RequirePermission(NongNghiepPermissions.SeasonsRead)]
    public async Task<IActionResult> GetSummary([FromQuery] GetSeasonsSummaryQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("plot-options")]
    [RequirePermission(NongNghiepPermissions.SeasonsAssign)]
    public async Task<IActionResult> GetPlotOptions([FromQuery] GetSeasonPlotOptionsQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.SeasonsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetSeasonByIdQuery(id), ct));

    [HttpGet("{id:guid}/launch-preview")]
    [RequirePermission(NongNghiepPermissions.SeasonsLaunch)]
    public async Task<IActionResult> GetLaunchPreview(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetSeasonLaunchPreviewQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.SeasonsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateSeasonRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateSeasonCommand(
                body.ProductionGroupId, body.Name, body.CropVarietyId, body.ProvinceCode, body.SeasonType, body.MainProductId, body.ProcessId, body.DiseaseRegulationId,
                body.StartDate, body.ExpectedEndDate, body.HarvestFrom, body.HarvestTo, body.LastLaunchDate, body.Note, body.PlotIds, body.Launch),
            ct);

        var location = result.IsSuccess ? $"/{SeasonsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.SeasonsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateSeasonRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateSeasonCommand(
                id, body.ProductionGroupId, body.Name, body.CropVarietyId, body.ProvinceCode, body.SeasonType, body.MainProductId, body.ProcessId, body.DiseaseRegulationId,
                body.StartDate, body.ExpectedEndDate, body.HarvestFrom, body.HarvestTo, body.LastLaunchDate, body.Note, body.PlotIds, body.Version),
            ct));

    [HttpPut("{id:guid}/plots")]
    [RequirePermission(NongNghiepPermissions.SeasonsAssign)]
    public async Task<IActionResult> AssignPlots(Guid id, [FromBody] AssignSeasonPlotsRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new AssignSeasonPlotsCommand(id, body.PlotIds, body.Version), ct));

    [HttpPost("{id:guid}/launch")]
    [RequirePermission(NongNghiepPermissions.SeasonsLaunch)]
    public async Task<IActionResult> Launch(Guid id, [FromBody] SeasonVersionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new LaunchSeasonCommand(id, body.Version), ct));

    [HttpPost("{id:guid}/complete")]
    [RequirePermission(NongNghiepPermissions.SeasonsTransition)]
    public async Task<IActionResult> Complete(Guid id, [FromBody] SeasonVersionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CompleteSeasonCommand(id, body.Version), ct));

    [HttpPost("{id:guid}/cancel")]
    [RequirePermission(NongNghiepPermissions.SeasonsTransition)]
    public async Task<IActionResult> Cancel(Guid id, [FromBody] CancelSeasonRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CancelSeasonCommand(id, body.Reason, body.Version), ct));
}

// Thân request trên dây — ô chữ nullable (validator bắt vắng), Guid vắng là Guid rỗng (validator bắt), ô ngày vắng là null (REQUIRED), `PlotIds` vắng là null. `Launch` vắng là false.
public sealed record CreateSeasonRequest(
    Guid ProductionGroupId,
    string? Name,
    Guid? CropVarietyId,
    string? ProvinceCode,
    string? SeasonType,
    Guid? MainProductId,
    Guid ProcessId,
    Guid? DiseaseRegulationId,
    DateOnly? StartDate,
    DateOnly? ExpectedEndDate,
    DateOnly? HarvestFrom,
    DateOnly? HarvestTo,
    DateOnly? LastLaunchDate,
    string? Note,
    IReadOnlyList<Guid>? PlotIds,
    bool Launch = false);

public sealed record UpdateSeasonRequest(
    Guid ProductionGroupId,
    string? Name,
    Guid? CropVarietyId,
    string? ProvinceCode,
    string? SeasonType,
    Guid? MainProductId,
    Guid ProcessId,
    Guid? DiseaseRegulationId,
    DateOnly? StartDate,
    DateOnly? ExpectedEndDate,
    DateOnly? HarvestFrom,
    DateOnly? HarvestTo,
    DateOnly? LastLaunchDate,
    string? Note,
    IReadOnlyList<Guid>? PlotIds,
    string? Version = null);

public sealed record AssignSeasonPlotsRequest(IReadOnlyList<Guid>? PlotIds, string? Version = null);

public sealed record SeasonVersionRequest(string? Version = null);

public sealed record CancelSeasonRequest(string? Reason, string? Version = null);
