using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.YieldForecasts;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Dự báo sản lượng thu hoạch — hợp đồng: card docs/contracts/du-an/yield-forecasts.md; nghiệp vụ: spec/nong-nghiep/du-bao-san-luong/business-rules.md. Quyền (DBSL §5): `read`, `create` (thêm kỳ), `update` (sửa kỳ), `report` (nhập số
// của nông hộ — hộ nhập số của mình, người nhóm nhập thay), `close` (Đóng kỳ); KHÔNG có Xoá (DBSL-BR-07) nên không có DELETE. Phạm vi nông hộ (ADR-0179): tài khoản liên kết chỉ thấy kỳ của mùa vụ có vườn của hộ mình,
// nhập số của hộ mình; thêm, sửa, đóng kỳ bị chặn ở handler.
[ApiController]
[Route(YieldForecastsRoute)]
public sealed class YieldForecastsController(ISender mediator) : NongNghiepControllerBase
{
    private const string YieldForecastsRoute = NongNghiepRoutes.V1 + "/yield-forecasts";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.YieldForecastsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetYieldForecastsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Route cố định `summary` đứng trước `{id:guid}` về nghĩa, nhưng ràng buộc `:guid` đã đủ loại trùng.
    [HttpGet("summary")]
    [RequirePermission(NongNghiepPermissions.YieldForecastsRead)]
    public async Task<IActionResult> GetSummary([FromQuery] GetYieldForecastsSummaryQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.YieldForecastsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetYieldForecastByIdQuery(id), ct));

    [HttpGet("{id:guid}/entries")]
    [RequirePermission(NongNghiepPermissions.YieldForecastsRead)]
    public async Task<IActionResult> GetEntries(Guid id, [FromQuery] YieldEntriesParams query, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetYieldForecastEntriesQuery(id, query.Page, query.PageSize, query.SearchText), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.YieldForecastsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateYieldForecastRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(new CreateYieldForecastCommand(body.SeasonId, body.PeriodType, body.StartDate, body.EndDate), ct);

        var location = result.IsSuccess ? $"/{YieldForecastsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.YieldForecastsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateYieldForecastRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new UpdateYieldForecastCommand(id, body.PeriodType, body.StartDate, body.EndDate, body.Version), ct));

    [HttpPost("{id:guid}/close")]
    [RequirePermission(NongNghiepPermissions.YieldForecastsClose)]
    public async Task<IActionResult> Close(Guid id, [FromBody] YieldForecastVersionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CloseYieldForecastCommand(id, body.Version), ct));

    [HttpPut("{id:guid}/entries/{householdId:guid}")]
    [RequirePermission(NongNghiepPermissions.YieldForecastsReport)]
    public async Task<IActionResult> ReportEntry(Guid id, Guid householdId, [FromBody] ReportYieldForecastRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new ReportYieldForecastCommand(id, householdId, body.Quantity), ct));
}

// Tham số query của `GET yield-forecasts/{id}/entries` — id kỳ đi trên đường dẫn nên không nằm trong query record.
public sealed record YieldEntriesParams(int Page = 1, int PageSize = 20, string? SearchText = null);

// Thân request trên dây — Guid vắng là Guid rỗng (validator bắt), ô ngày, số vắng là null (REQUIRED).
public sealed record CreateYieldForecastRequest(Guid SeasonId, string? PeriodType, DateOnly? StartDate, DateOnly? EndDate);

public sealed record UpdateYieldForecastRequest(string? PeriodType, DateOnly? StartDate, DateOnly? EndDate, string? Version = null);

public sealed record YieldForecastVersionRequest(string? Version = null);

public sealed record ReportYieldForecastRequest(decimal? Quantity);
