using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Pha 3 — kho vật tư (ADR-0180). Mỗi menu một controller và một tập khoá (quyết định 1.3), cùng gọi lõi chứng từ với `ItemKind = MATERIAL` cố định ở đây. Hợp đồng: docs/contracts/du-an/material-receipts.md và các card material-* cùng thư mục.
// Bảy controller cùng tệp vì chia chung các thân request; mỗi controller vẫn kế thừa NongNghiepControllerBase (ADR-0179 quyết định 3.1).

// Thân PUT cấu hình kho. `Numbering` lồng; Version là token đồng thời.
public sealed record UpdateWarehouseConfigRequest(
    string? CompanyWarehouseType,
    string? WarehouseCodeMode,
    string? WarehouseCodePrefix,
    string? WarehouseCodeSeparator,
    int? WarehouseCodeDigits,
    int? WarehouseCodeMaxLength,
    int? FiscalYearStartMonth,
    int? FiscalYearStartDay,
    bool AllowNegativeStock,
    bool TrackByLot,
    bool AllowNegativeByLot,
    bool TrackExpiry,
    int? ExpiryWarningDays,
    bool TrackBySeason,
    bool AllowNegativeBySeason,
    NumberingInput? Numbering,
    string? Version);

[ApiController]
[Route(ConfigRoute)]
public sealed class MaterialWarehouseConfigController(ISender mediator) : NongNghiepControllerBase
{
    private const string ConfigRoute = NongNghiepRoutes.V1 + "/material-warehouse-config";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.MaterialWarehouseConfigRead)]
    public async Task<IActionResult> Get(CancellationToken ct)
        => HandleResult(await mediator.Send(new GetWarehouseConfigQuery(StockItemKinds.Material), ct));

    [HttpPut]
    [RequirePermission(NongNghiepPermissions.MaterialWarehouseConfigUpdate)]
    public async Task<IActionResult> Update([FromBody] UpdateWarehouseConfigRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateWarehouseConfigCommand(
                StockItemKinds.Material, body.CompanyWarehouseType, body.WarehouseCodeMode, body.WarehouseCodePrefix, body.WarehouseCodeSeparator, body.WarehouseCodeDigits,
                body.WarehouseCodeMaxLength, body.FiscalYearStartMonth, body.FiscalYearStartDay, body.AllowNegativeStock, body.TrackByLot, body.AllowNegativeByLot, body.TrackExpiry,
                body.ExpiryWarningDays, body.TrackBySeason, body.AllowNegativeBySeason, body.Numbering, body.Version),
            ct));

    [HttpGet("preview")]
    [RequirePermission(NongNghiepPermissions.MaterialWarehouseConfigRead)]
    public async Task<IActionResult> Preview([FromQuery] PreviewNumberingQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));
}

public sealed record CreateWarehouseRequest(
    string? Code,
    string? Name,
    Guid? ProductionGroupId,
    string? ProvinceCode,
    string? WardCode,
    string? AddressDetail,
    Guid? ResponsibleUserId,
    decimal? AreaM2,
    decimal? CapacityTons,
    string? Description,
    bool IsActive = true);

public sealed record UpdateWarehouseRequest(
    string? Name,
    string? ProvinceCode,
    string? WardCode,
    string? AddressDetail,
    Guid? ResponsibleUserId,
    decimal? AreaM2,
    decimal? CapacityTons,
    string? Description,
    bool IsActive,
    string? Version);

[ApiController]
[Route(WarehousesRoute)]
public sealed class MaterialWarehousesController(ISender mediator) : NongNghiepControllerBase
{
    private const string WarehousesRoute = NongNghiepRoutes.V1 + "/material-warehouses";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.MaterialWarehousesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetWarehousesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query with { ItemKind = StockItemKinds.Material }, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialWarehousesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetWarehouseByIdQuery(StockItemKinds.Material, id), ct));

    [HttpGet("{id:guid}/balances")]
    [RequirePermission(NongNghiepPermissions.MaterialWarehousesRead)]
    public async Task<IActionResult> GetBalances(
        Guid id, [FromQuery] string? itemType, [FromQuery] Guid? itemId, [FromQuery] string? lotNo, [FromQuery] Guid? seasonId, [FromQuery] bool positiveOnly = true, CancellationToken ct = default)
        => HandleResult(await mediator.Send(new GetWarehouseBalancesQuery(StockItemKinds.Material, id, itemType, itemId, lotNo, seasonId, positiveOnly), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.MaterialWarehousesCreate)]
    public async Task<IActionResult> Create([FromBody] CreateWarehouseRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateWarehouseCommand(
                StockItemKinds.Material, body.Code, body.Name, body.ProductionGroupId, body.ProvinceCode, body.WardCode, body.AddressDetail, body.ResponsibleUserId, body.AreaM2,
                body.CapacityTons, body.Description, body.IsActive),
            ct);

        var location = result.IsSuccess ? $"/{WarehousesRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialWarehousesUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateWarehouseRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateWarehouseCommand(
                StockItemKinds.Material, id, body.Name, body.ProvinceCode, body.WardCode, body.AddressDetail, body.ResponsibleUserId, body.AreaM2, body.CapacityTons, body.Description,
                body.IsActive, body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialWarehousesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteWarehouseCommand(StockItemKinds.Material, id), ct));
}

// Thân Lưu chứng từ kho dùng chung phiếu nhập, xuất, điều chuyển — phiếu nào không dùng ô nào thì bỏ trống (điều chuyển không `BusinessType`, `Recipient*`).
public sealed record SaveStockDocumentRequest(
    string? BusinessType,
    DateOnly? DocDate,
    string? Note,
    string? RecipientType,
    Guid? RecipientId,
    IReadOnlyList<StockLineRequest>? Lines,
    string? Version,
    IReadOnlyList<Guid?>? AttachmentIds = null);

[ApiController]
[Route(ReceiptsRoute)]
public sealed class MaterialReceiptsController(ISender mediator) : NongNghiepControllerBase
{
    private const string ReceiptsRoute = NongNghiepRoutes.V1 + "/material-receipts";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.MaterialReceiptsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetStockDocumentsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query with { ItemKind = StockItemKinds.Material, DocType = StockDocTypes.Receipt }, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialReceiptsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetStockDocumentByIdQuery(StockItemKinds.Material, StockDocTypes.Receipt, id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.MaterialReceiptsCreate)]
    public async Task<IActionResult> Create([FromBody] SaveStockDocumentRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateStockDocumentCommand(
                StockItemKinds.Material, StockDocTypes.Receipt, body.BusinessType, body.DocDate, body.Note, null, null, body.Lines, AttachmentIds: body.AttachmentIds), ct);
        return HandleCreated(result, result.IsSuccess ? $"/{ReceiptsRoute}/{result.Value.Id}" : string.Empty);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialReceiptsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] SaveStockDocumentRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateStockDocumentCommand(
                StockItemKinds.Material, StockDocTypes.Receipt, id, body.BusinessType, body.DocDate, body.Note, null, null, body.Lines, body.Version, AttachmentIds: body.AttachmentIds), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialReceiptsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteStockDocumentCommand(StockItemKinds.Material, StockDocTypes.Receipt, id), ct));

    [HttpPost("{id:guid}/post")]
    [RequirePermission(NongNghiepPermissions.MaterialReceiptsPost)]
    public async Task<IActionResult> Post(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new PostStockDocumentCommand(StockItemKinds.Material, StockDocTypes.Receipt, id), ct));
}

[ApiController]
[Route(IssuesRoute)]
public sealed class MaterialIssuesController(ISender mediator) : NongNghiepControllerBase
{
    private const string IssuesRoute = NongNghiepRoutes.V1 + "/material-issues";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.MaterialIssuesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetStockDocumentsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query with { ItemKind = StockItemKinds.Material, DocType = StockDocTypes.Issue }, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialIssuesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetStockDocumentByIdQuery(StockItemKinds.Material, StockDocTypes.Issue, id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.MaterialIssuesCreate)]
    public async Task<IActionResult> Create([FromBody] SaveStockDocumentRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateStockDocumentCommand(
                StockItemKinds.Material, StockDocTypes.Issue, body.BusinessType, body.DocDate, body.Note, body.RecipientType, body.RecipientId, body.Lines, AttachmentIds: body.AttachmentIds), ct);
        return HandleCreated(result, result.IsSuccess ? $"/{IssuesRoute}/{result.Value.Id}" : string.Empty);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialIssuesUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] SaveStockDocumentRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateStockDocumentCommand(
                StockItemKinds.Material, StockDocTypes.Issue, id, body.BusinessType, body.DocDate, body.Note, body.RecipientType, body.RecipientId, body.Lines, body.Version, AttachmentIds: body.AttachmentIds), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialIssuesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteStockDocumentCommand(StockItemKinds.Material, StockDocTypes.Issue, id), ct));

    [HttpPost("{id:guid}/post")]
    [RequirePermission(NongNghiepPermissions.MaterialIssuesPost)]
    public async Task<IActionResult> Post(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new PostStockDocumentCommand(StockItemKinds.Material, StockDocTypes.Issue, id), ct));
}

[ApiController]
[Route(TransfersRoute)]
public sealed class MaterialTransfersController(ISender mediator) : NongNghiepControllerBase
{
    private const string TransfersRoute = NongNghiepRoutes.V1 + "/material-transfers";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.MaterialTransfersRead)]
    public async Task<IActionResult> GetList([FromQuery] GetStockDocumentsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query with { ItemKind = StockItemKinds.Material, DocType = StockDocTypes.Transfer }, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialTransfersRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetStockDocumentByIdQuery(StockItemKinds.Material, StockDocTypes.Transfer, id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.MaterialTransfersCreate)]
    public async Task<IActionResult> Create([FromBody] SaveStockDocumentRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateStockDocumentCommand(
                StockItemKinds.Material, StockDocTypes.Transfer, null, body.DocDate, body.Note, null, null, body.Lines, AttachmentIds: body.AttachmentIds), ct);
        return HandleCreated(result, result.IsSuccess ? $"/{TransfersRoute}/{result.Value.Id}" : string.Empty);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialTransfersUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] SaveStockDocumentRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateStockDocumentCommand(
                StockItemKinds.Material, StockDocTypes.Transfer, id, null, body.DocDate, body.Note, null, null, body.Lines, body.Version, AttachmentIds: body.AttachmentIds), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialTransfersDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteStockDocumentCommand(StockItemKinds.Material, StockDocTypes.Transfer, id), ct));

    [HttpPost("{id:guid}/post")]
    [RequirePermission(NongNghiepPermissions.MaterialTransfersPost)]
    public async Task<IActionResult> Post(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new PostStockDocumentCommand(StockItemKinds.Material, StockDocTypes.Transfer, id), ct));
}

public sealed record SaveOpeningStockRequest(
    Guid? WarehouseId, int? FiscalYear, string? Note, IReadOnlyList<StockLineRequest>? Lines, string? Version, IReadOnlyList<Guid?>? AttachmentIds = null);

public sealed record CarryForwardRequest(int? FromYear, int? ToYear, IReadOnlyList<Guid>? WarehouseIds);

[ApiController]
[Route(OpeningStocksRoute)]
public sealed class MaterialOpeningStocksController(ISender mediator) : NongNghiepControllerBase
{
    private const string OpeningStocksRoute = NongNghiepRoutes.V1 + "/material-opening-stocks";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.MaterialOpeningStocksRead)]
    public async Task<IActionResult> GetList([FromQuery] GetOpeningStocksListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query with { ItemKind = StockItemKinds.Material }, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialOpeningStocksRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetOpeningStockByIdQuery(StockItemKinds.Material, id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.MaterialOpeningStocksCreate)]
    public async Task<IActionResult> Create([FromBody] SaveOpeningStockRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(new CreateOpeningStockCommand(StockItemKinds.Material, body.WarehouseId, body.FiscalYear, body.Note, body.Lines, body.AttachmentIds), ct);
        return HandleCreated(result, result.IsSuccess ? $"/{OpeningStocksRoute}/{result.Value.Id}" : string.Empty);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialOpeningStocksUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] SaveOpeningStockRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new UpdateOpeningStockCommand(StockItemKinds.Material, id, body.Note, body.Lines, body.Version, body.AttachmentIds), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialOpeningStocksDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteOpeningStockCommand(StockItemKinds.Material, id), ct));

    [HttpPost("{id:guid}/close")]
    [RequirePermission(NongNghiepPermissions.MaterialOpeningStocksClose)]
    public async Task<IActionResult> Close(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new CloseOpeningStockCommand(StockItemKinds.Material, id), ct));

    [HttpGet("carry-forward/preview")]
    [RequirePermission(NongNghiepPermissions.MaterialOpeningStocksCarryForward)]
    public async Task<IActionResult> PreviewCarryForward([FromQuery] int? fromYear, [FromQuery] int? toYear, CancellationToken ct)
        => HandleResult(await mediator.Send(new CarryForwardPreviewQuery(StockItemKinds.Material, fromYear, toYear), ct));

    [HttpPost("carry-forward")]
    [RequirePermission(NongNghiepPermissions.MaterialOpeningStocksCarryForward)]
    public async Task<IActionResult> CarryForward([FromBody] CarryForwardRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CarryForwardCommand(StockItemKinds.Material, body.FromYear, body.ToYear, body.WarehouseIds), ct));
}

public sealed record SaveStocktakeRequest(
    Guid? WarehouseId, string? Name, DateTimeOffset? StocktakeAt, string? Note, IReadOnlyList<StocktakeLineRequest>? Lines, string? Version, IReadOnlyList<Guid?>? AttachmentIds = null);

[ApiController]
[Route(StocktakesRoute)]
public sealed class MaterialStocktakesController(ISender mediator) : NongNghiepControllerBase
{
    private const string StocktakesRoute = NongNghiepRoutes.V1 + "/material-stocktakes";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.MaterialStocktakesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetStocktakesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query with { ItemKind = StockItemKinds.Material }, ct));

    [HttpGet("book-data")]
    [RequirePermission(NongNghiepPermissions.MaterialStocktakesRead)]
    public async Task<IActionResult> GetBookData([FromQuery] Guid? warehouseId, [FromQuery] string? itemType, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetStocktakeBookDataQuery(StockItemKinds.Material, warehouseId, itemType), ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialStocktakesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetStocktakeByIdQuery(StockItemKinds.Material, id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.MaterialStocktakesCreate)]
    public async Task<IActionResult> Create([FromBody] SaveStocktakeRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateStocktakeCommand(StockItemKinds.Material, body.WarehouseId, body.Name, body.StocktakeAt, body.Note, body.Lines, body.AttachmentIds), ct);
        return HandleCreated(result, result.IsSuccess ? $"/{StocktakesRoute}/{result.Value.Id}" : string.Empty);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialStocktakesUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] SaveStocktakeRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateStocktakeCommand(StockItemKinds.Material, id, body.Name, body.StocktakeAt, body.Note, body.Lines, body.Version, body.AttachmentIds), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialStocktakesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteStocktakeCommand(StockItemKinds.Material, id), ct));

    [HttpPost("{id:guid}/post")]
    [RequirePermission(NongNghiepPermissions.MaterialStocktakesPost)]
    public async Task<IActionResult> Post(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new BalanceStocktakeCommand(StockItemKinds.Material, id), ct));
}

public sealed record CreateRequisitionRequest(Guid? HouseholdId, Guid? DiseaseDiaryId, string? Note, IReadOnlyList<RequisitionLineRequest>? Lines);

public sealed record RejectRequisitionRequest(string? Reason);

[ApiController]
[Route(RequisitionsRoute)]
public sealed class MaterialRequisitionsController(ISender mediator) : NongNghiepControllerBase
{
    private const string RequisitionsRoute = NongNghiepRoutes.V1 + "/material-requisitions";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.MaterialRequisitionsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetRequisitionsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.MaterialRequisitionsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetRequisitionByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.MaterialRequisitionsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateRequisitionRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(new CreateRequisitionCommand(body.HouseholdId, body.DiseaseDiaryId, body.Note, body.Lines), ct);
        return HandleCreated(result, result.IsSuccess ? $"/{RequisitionsRoute}/{result.Value.Id}" : string.Empty);
    }

    [HttpPost("{id:guid}/approve")]
    [RequirePermission(NongNghiepPermissions.MaterialRequisitionsApprove)]
    public async Task<IActionResult> Approve(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new ApproveRequisitionCommand(id), ct));

    [HttpPost("{id:guid}/reject")]
    [RequirePermission(NongNghiepPermissions.MaterialRequisitionsApprove)]
    public async Task<IActionResult> Reject(Guid id, [FromBody] RejectRequisitionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new RejectRequisitionCommand(id, body.Reason), ct));
}
