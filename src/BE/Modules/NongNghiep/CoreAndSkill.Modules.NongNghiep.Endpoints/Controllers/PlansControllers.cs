using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Kế hoạch sản xuất — CHỈ XEM (KHSX-BR-03). Hợp đồng: card docs/contracts/du-an/production-plans.md; nghiệp vụ: spec/nong-nghiep/ke-hoach-san-xuat/business-rules.md. Quyền duy nhất `read`.
// Kế hoạch do Khởi chạy mùa vụ sinh ra — không có thao tác ghi nào ở đây.
[ApiController]
[Route(ProductionPlansRoute)]
public sealed class ProductionPlansController(ISender mediator) : NongNghiepControllerBase
{
    private const string ProductionPlansRoute = NongNghiepRoutes.V1 + "/production-plans";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ProductionPlansRead)]
    public async Task<IActionResult> GetList([FromQuery] GetProductionPlansListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("summary")]
    [RequirePermission(NongNghiepPermissions.ProductionPlansRead)]
    public async Task<IActionResult> GetSummary([FromQuery] GetProductionPlansSummaryQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProductionPlansRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetProductionPlanByIdQuery(id), ct));
}

// Menu Kế hoạch chi phí — CHỈ XEM (KHCP-BR-05). Hợp đồng: card docs/contracts/du-an/cost-plans.md; nghiệp vụ: spec/nong-nghiep/ke-hoach-chi-phi/business-rules.md. Quyền xem RIÊNG `read`.
[ApiController]
[Route(CostPlansRoute)]
public sealed class CostPlansController(ISender mediator) : NongNghiepControllerBase
{
    private const string CostPlansRoute = NongNghiepRoutes.V1 + "/cost-plans";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.CostPlansRead)]
    public async Task<IActionResult> GetList([FromQuery] GetCostPlansListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("summary")]
    [RequirePermission(NongNghiepPermissions.CostPlansRead)]
    public async Task<IActionResult> GetSummary([FromQuery] GetCostPlansSummaryQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.CostPlansRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetCostPlanByIdQuery(id), ct));

    [HttpGet("{id:guid}/lines")]
    [RequirePermission(NongNghiepPermissions.CostPlansRead)]
    public async Task<IActionResult> GetLines(Guid id, [FromQuery] CostPlanLinesParams query, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetCostPlanLinesQuery(id, query.Page, query.PageSize, query.SortBy, query.SortDescending, query.SearchText, query.Kind), ct));
}

// Tham số query của `GET cost-plans/{id}/lines` — id kế hoạch đi trên đường dẫn nên không nằm trong query record.
public sealed record CostPlanLinesParams(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Kind = null);
