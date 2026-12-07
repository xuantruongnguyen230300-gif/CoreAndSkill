using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Pha 5 — kho nông sản (ADR-0180). Mỗi menu một controller và một tập khoá, cùng gọi lõi chứng từ với `ItemKind = PRODUCE` cố định ở đây — không chép lõi (ADR-0180 quyết định 1). Hợp đồng: docs/contracts/du-an/produce-receipts.md và các card produce-* cùng thư mục.
// Khác kho vật tư ở lớp mỏng này: kho ở ĐẦU phiếu (thân nhận `warehouseId`/`counterWarehouseId` làm mặc định cho mọi dòng), mặt hàng mặc định `AGRI_PRODUCT`, cấu hình không nhận độ dài tối đa và công tắc âm theo mùa vụ.
// Tám controller cùng tệp vì chia chung các thân request; mỗi controller vẫn kế thừa NongNghiepControllerBase (ADR-0179 quyết định 3.1).

// Dòng ghi của phiếu nông sản — `itemType` vắng = `AGRI_PRODUCT`, `warehouseId` vắng = kho ở đầu phiếu.
public sealed record ProduceLineRequest(
    Guid? WarehouseId,
    Guid? CounterWarehouseId,
    string? ItemType,
    Guid? ItemId,
    string? LotNo,
    DateOnly? ExpiryDate,
    Guid? SeasonId,
    Guid? GradeId,
    decimal? Quantity,
    string? Unit,
    string? Reason);

public sealed record SaveProduceDocumentRequest(
    string? BusinessType,
    DateOnly? DocDate,
    string? Note,
    Guid? WarehouseId,
    Guid? CounterWarehouseId,
    string? SourceParty,
    string? OriginType,
    Guid? OriginId,
    IReadOnlyList<ProduceLineRequest>? Lines,
    string? Version,
    IReadOnlyList<Guid?>? AttachmentIds = null);

public sealed record SaveProduceOpeningStockRequest(
    Guid? WarehouseId, int? FiscalYear, string? Note, IReadOnlyList<ProduceLineRequest>? Lines, string? Version, IReadOnlyList<Guid?>? AttachmentIds = null);

public sealed record ProduceStocktakeLineRequest(
    string? ItemType, Guid? ItemId, string? LotNo, Guid? SeasonId, Guid? GradeId, decimal? BookQuantity, decimal? ActualQuantity, string? Reason);

public sealed record SaveProduceStocktakeRequest(
    Guid? WarehouseId, string? Name, DateTimeOffset? StocktakeAt, string? Note, IReadOnlyList<ProduceStocktakeLineRequest>? Lines, string? Version, IReadOnlyList<Guid?>? AttachmentIds = null);

public sealed record RejectReceiptRequest(string? Reason);

public sealed record UpdateProduceWarehouseConfigRequest(
    string? CompanyWarehouseType,
    string? WarehouseCodeMode,
    string? WarehouseCodePrefix,
    string? WarehouseCodeSeparator,
    int? WarehouseCodeDigits,
    int? FiscalYearStartMonth,
    int? FiscalYearStartDay,
    bool AllowNegativeStock,
    bool TrackByLot,
    bool AllowNegativeByLot,
    bool TrackExpiry,
    int? ExpiryWarningDays,
    bool TrackBySeason,
    bool TrackByGrade,
    bool UseGroupWarehouse,
    NumberingInput? Numbering,
    string? Version);

public sealed record CreateProductClassificationRequest(Guid? ParentId, string? Name, bool IsActive = true);

public sealed record UpdateProductClassificationRequest(string? Name, bool IsActive, int? SortOrder, string? Version);

internal static class ProduceRequestMapping
{
    // Kho ở đầu phiếu là mặc định của dòng; mặt hàng mặc định sản phẩm nông nghiệp.
    public static IReadOnlyList<StockLineRequest>? Lines(IReadOnlyList<ProduceLineRequest>? lines, Guid? warehouseId, Guid? counterWarehouseId)
        => lines?.Select(l => new StockLineRequest(
            l.WarehouseId ?? warehouseId,
            l.CounterWarehouseId ?? counterWarehouseId,
            string.IsNullOrWhiteSpace(l.ItemType) ? StockItemTypes.AgriProduct : l.ItemType,
            l.ItemId,
            l.LotNo,
            l.ExpiryDate,
            l.SeasonId,
            l.Quantity,
            l.Unit,
            l.Reason,
            l.GradeId)).ToList();

    public static IReadOnlyList<StocktakeLineRequest>? StocktakeLines(IReadOnlyList<ProduceStocktakeLineRequest>? lines)
        => lines?.Select(l => new StocktakeLineRequest(
            string.IsNullOrWhiteSpace(l.ItemType) ? StockItemTypes.AgriProduct : l.ItemType,
            l.ItemId,
            l.LotNo,
            l.SeasonId,
            l.BookQuantity,
            l.ActualQuantity,
            l.Reason,
            l.GradeId)).ToList();
}

[ApiController]
[Route(ConfigRoute)]
public sealed class ProduceWarehouseConfigController(ISender mediator) : NongNghiepControllerBase
{
    private const string ConfigRoute = NongNghiepRoutes.V1 + "/produce-warehouse-config";

    // Kho nông sản không có độ dài tối đa của mã (NSCH-US-02): lõi vẫn lưu cột, nhận giá trị lớn nhất.
    private const int FixedMaxLength = 50;

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ProduceWarehouseConfigRead)]
    public async Task<IActionResult> Get(CancellationToken ct)
        => HandleResult(await mediator.Send(new GetWarehouseConfigQuery(StockItemKinds.Produce), ct));

    [HttpPut]
    [RequirePermission(NongNghiepPermissions.ProduceWarehouseConfigUpdate)]
    public async Task<IActionResult> Update([FromBody] UpdateProduceWarehouseConfigRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateWarehouseConfigCommand(
                StockItemKinds.Produce, body.CompanyWarehouseType, body.WarehouseCodeMode, body.WarehouseCodePrefix, body.WarehouseCodeSeparator, body.WarehouseCodeDigits,
                FixedMaxLength, body.FiscalYearStartMonth, body.FiscalYearStartDay, body.AllowNegativeStock, body.TrackByLot, body.AllowNegativeByLot, body.TrackExpiry,
                body.ExpiryWarningDays, body.TrackBySeason, AllowNegativeBySeason: false, body.Numbering is null ? null : body.Numbering with { MaxLength = FixedMaxLength }, body.Version,
                body.TrackByGrade, body.UseGroupWarehouse),
            ct));

    [HttpGet("preview")]
    [RequirePermission(NongNghiepPermissions.ProduceWarehouseConfigRead)]
    public async Task<IActionResult> Preview([FromQuery] PreviewNumberingQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));
}

[ApiController]
[Route(WarehousesRoute)]
public sealed class ProduceWarehousesController(ISender mediator) : NongNghiepControllerBase
{
    private const string WarehousesRoute = NongNghiepRoutes.V1 + "/produce-warehouses";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ProduceWarehousesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetWarehousesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query with { ItemKind = StockItemKinds.Produce }, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceWarehousesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetWarehouseByIdQuery(StockItemKinds.Produce, id), ct));

    [HttpGet("{id:guid}/balances")]
    [RequirePermission(NongNghiepPermissions.ProduceWarehousesRead)]
    public async Task<IActionResult> GetBalances(
        Guid id, [FromQuery] string? itemType, [FromQuery] Guid? itemId, [FromQuery] string? lotNo, [FromQuery] Guid? seasonId, [FromQuery] Guid? gradeId, [FromQuery] bool positiveOnly = true,
        CancellationToken ct = default)
        => HandleResult(await mediator.Send(new GetWarehouseBalancesQuery(StockItemKinds.Produce, id, itemType, itemId, lotNo, seasonId, positiveOnly, gradeId), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.ProduceWarehousesCreate)]
    public async Task<IActionResult> Create([FromBody] CreateWarehouseRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateWarehouseCommand(
                StockItemKinds.Produce, body.Code, body.Name, body.ProductionGroupId, body.ProvinceCode, body.WardCode, body.AddressDetail, body.ResponsibleUserId, body.AreaM2,
                body.CapacityTons, body.Description, body.IsActive),
            ct);

        return HandleCreated(result, result.IsSuccess ? $"/{WarehousesRoute}/{result.Value.Id}" : string.Empty);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceWarehousesUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateWarehouseRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateWarehouseCommand(
                StockItemKinds.Produce, id, body.Name, body.ProvinceCode, body.WardCode, body.AddressDetail, body.ResponsibleUserId, body.AreaM2, body.CapacityTons, body.Description,
                body.IsActive, body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceWarehousesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteWarehouseCommand(StockItemKinds.Produce, id), ct));
}

[ApiController]
[Route(ClassificationsRoute)]
public sealed class ProductClassificationsController(ISender mediator) : NongNghiepControllerBase
{
    private const string ClassificationsRoute = NongNghiepRoutes.V1 + "/product-classifications";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ClassificationRead)]
    public async Task<IActionResult> GetList([FromQuery] bool activeOnly = false, [FromQuery] bool leafOnly = false, CancellationToken ct = default)
        => HandleResult(await mediator.Send(new GetProductClassificationsQuery(activeOnly, leafOnly), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.ClassificationCreate)]
    public async Task<IActionResult> Create([FromBody] CreateProductClassificationRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(new CreateProductClassificationCommand(body.ParentId, body.Name, body.IsActive), ct);
        return HandleCreated(result, result.IsSuccess ? $"/{ClassificationsRoute}/{result.Value.Id}" : string.Empty);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ClassificationUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProductClassificationRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new UpdateProductClassificationCommand(id, body.Name, body.IsActive, body.SortOrder, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ClassificationDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteProductClassificationCommand(id), ct));
}

[ApiController]
[Route(ReceiptsRoute)]
public sealed class ProduceReceiptsController(ISender mediator) : NongNghiepControllerBase
{
    private const string ReceiptsRoute = NongNghiepRoutes.V1 + "/produce-receipts";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ProduceReceiptsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetStockDocumentsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query with { ItemKind = StockItemKinds.Produce, DocType = StockDocTypes.Receipt }, ct));

    [HttpGet("purchase-sources")]
    [RequirePermission(NongNghiepPermissions.ProduceReceiptsRead)]
    public async Task<IActionResult> GetPurchaseSources([FromQuery] GetPurchaseSourcesQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceReceiptsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetStockDocumentByIdQuery(StockItemKinds.Produce, StockDocTypes.Receipt, id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.ProduceReceiptsCreate)]
    public async Task<IActionResult> Create([FromBody] SaveProduceDocumentRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateStockDocumentCommand(
                StockItemKinds.Produce, StockDocTypes.Receipt, body.BusinessType, body.DocDate, body.Note, null, null, ProduceRequestMapping.Lines(body.Lines, body.WarehouseId, null),
                body.SourceParty, body.OriginType, body.OriginId, body.AttachmentIds),
            ct);
        return HandleCreated(result, result.IsSuccess ? $"/{ReceiptsRoute}/{result.Value.Id}" : string.Empty);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceReceiptsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] SaveProduceDocumentRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateStockDocumentCommand(
                StockItemKinds.Produce, StockDocTypes.Receipt, id, body.BusinessType, body.DocDate, body.Note, null, null, ProduceRequestMapping.Lines(body.Lines, body.WarehouseId, null),
                body.Version, body.SourceParty, body.AttachmentIds),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceReceiptsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteStockDocumentCommand(StockItemKinds.Produce, StockDocTypes.Receipt, id), ct));

    [HttpPost("{id:guid}/post")]
    [RequirePermission(NongNghiepPermissions.ProduceReceiptsPost)]
    public async Task<IActionResult> Post(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new PostStockDocumentCommand(StockItemKinds.Produce, StockDocTypes.Receipt, id), ct));

    // Kho nhận duyệt, từ chối phiếu nhập chờ duyệt — quyền `receive-approve`; phạm vi theo người phụ trách kho nhận do dịch vụ ghi sổ ràng (NSNK-BR-06).
    [HttpPost("{id:guid}/approve")]
    [RequirePermission(NongNghiepPermissions.ProduceReceiptsReceiveApprove)]
    public async Task<IActionResult> Approve(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new ApproveReceiptCommand(StockItemKinds.Produce, id), ct));

    [HttpPost("{id:guid}/reject")]
    [RequirePermission(NongNghiepPermissions.ProduceReceiptsReceiveApprove)]
    public async Task<IActionResult> Reject(Guid id, [FromBody] RejectReceiptRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new RejectReceiptCommand(StockItemKinds.Produce, id, body.Reason), ct));
}

[ApiController]
[Route(IssuesRoute)]
public sealed class ProduceIssuesController(ISender mediator) : NongNghiepControllerBase
{
    private const string IssuesRoute = NongNghiepRoutes.V1 + "/produce-issues";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ProduceIssuesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetStockDocumentsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query with { ItemKind = StockItemKinds.Produce, DocType = StockDocTypes.Issue }, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceIssuesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetStockDocumentByIdQuery(StockItemKinds.Produce, StockDocTypes.Issue, id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.ProduceIssuesCreate)]
    public async Task<IActionResult> Create([FromBody] SaveProduceDocumentRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateStockDocumentCommand(
                StockItemKinds.Produce, StockDocTypes.Issue, body.BusinessType, body.DocDate, body.Note, null, null, ProduceRequestMapping.Lines(body.Lines, body.WarehouseId, null),
                AttachmentIds: body.AttachmentIds),
            ct);
        return HandleCreated(result, result.IsSuccess ? $"/{IssuesRoute}/{result.Value.Id}" : string.Empty);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceIssuesUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] SaveProduceDocumentRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateStockDocumentCommand(
                StockItemKinds.Produce, StockDocTypes.Issue, id, body.BusinessType, body.DocDate, body.Note, null, null, ProduceRequestMapping.Lines(body.Lines, body.WarehouseId, null), body.Version,
                AttachmentIds: body.AttachmentIds),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceIssuesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteStockDocumentCommand(StockItemKinds.Produce, StockDocTypes.Issue, id), ct));

    [HttpPost("{id:guid}/post")]
    [RequirePermission(NongNghiepPermissions.ProduceIssuesPost)]
    public async Task<IActionResult> Post(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new PostStockDocumentCommand(StockItemKinds.Produce, StockDocTypes.Issue, id), ct));
}

[ApiController]
[Route(TransfersRoute)]
public sealed class ProduceTransfersController(ISender mediator) : NongNghiepControllerBase
{
    private const string TransfersRoute = NongNghiepRoutes.V1 + "/produce-transfers";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ProduceTransfersRead)]
    public async Task<IActionResult> GetList([FromQuery] GetStockDocumentsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query with { ItemKind = StockItemKinds.Produce, DocType = StockDocTypes.Transfer }, ct));

    // Điều kiện lập điều chuyển: kho công ty vật lý và ≥ 2 kho vật lý đang hoạt động (NSDC-BR-04).
    [HttpGet("availability")]
    [RequirePermission(NongNghiepPermissions.ProduceTransfersRead)]
    public async Task<IActionResult> GetAvailability(CancellationToken ct)
        => HandleResult(await mediator.Send(new GetProduceTransferAvailabilityQuery(), ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceTransfersRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetStockDocumentByIdQuery(StockItemKinds.Produce, StockDocTypes.Transfer, id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.ProduceTransfersCreate)]
    public async Task<IActionResult> Create([FromBody] SaveProduceDocumentRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateStockDocumentCommand(
                StockItemKinds.Produce, StockDocTypes.Transfer, null, body.DocDate, body.Note, null, null, ProduceRequestMapping.Lines(body.Lines, body.WarehouseId, body.CounterWarehouseId),
                AttachmentIds: body.AttachmentIds),
            ct);
        return HandleCreated(result, result.IsSuccess ? $"/{TransfersRoute}/{result.Value.Id}" : string.Empty);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceTransfersUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] SaveProduceDocumentRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateStockDocumentCommand(
                StockItemKinds.Produce, StockDocTypes.Transfer, id, null, body.DocDate, body.Note, null, null, ProduceRequestMapping.Lines(body.Lines, body.WarehouseId, body.CounterWarehouseId),
                body.Version, AttachmentIds: body.AttachmentIds),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceTransfersDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteStockDocumentCommand(StockItemKinds.Produce, StockDocTypes.Transfer, id), ct));

    [HttpPost("{id:guid}/post")]
    [RequirePermission(NongNghiepPermissions.ProduceTransfersPost)]
    public async Task<IActionResult> Post(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new PostStockDocumentCommand(StockItemKinds.Produce, StockDocTypes.Transfer, id), ct));
}

[ApiController]
[Route(OpeningStocksRoute)]
public sealed class ProduceOpeningStocksController(ISender mediator) : NongNghiepControllerBase
{
    private const string OpeningStocksRoute = NongNghiepRoutes.V1 + "/produce-opening-stocks";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ProduceOpeningStocksRead)]
    public async Task<IActionResult> GetList([FromQuery] GetOpeningStocksListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query with { ItemKind = StockItemKinds.Produce }, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceOpeningStocksRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetOpeningStockByIdQuery(StockItemKinds.Produce, id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.ProduceOpeningStocksCreate)]
    public async Task<IActionResult> Create([FromBody] SaveProduceOpeningStockRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateOpeningStockCommand(StockItemKinds.Produce, body.WarehouseId, body.FiscalYear, body.Note, ProduceRequestMapping.Lines(body.Lines, null, null), body.AttachmentIds), ct);
        return HandleCreated(result, result.IsSuccess ? $"/{OpeningStocksRoute}/{result.Value.Id}" : string.Empty);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceOpeningStocksUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] SaveProduceOpeningStockRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateOpeningStockCommand(StockItemKinds.Produce, id, body.Note, ProduceRequestMapping.Lines(body.Lines, null, null), body.Version, body.AttachmentIds), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceOpeningStocksDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteOpeningStockCommand(StockItemKinds.Produce, id), ct));

    [HttpPost("{id:guid}/close")]
    [RequirePermission(NongNghiepPermissions.ProduceOpeningStocksClose)]
    public async Task<IActionResult> Close(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new CloseOpeningStockCommand(StockItemKinds.Produce, id), ct));

    [HttpGet("carry-forward/preview")]
    [RequirePermission(NongNghiepPermissions.ProduceOpeningStocksCarryForward)]
    public async Task<IActionResult> PreviewCarryForward([FromQuery] int? fromYear, [FromQuery] int? toYear, CancellationToken ct)
        => HandleResult(await mediator.Send(new CarryForwardPreviewQuery(StockItemKinds.Produce, fromYear, toYear), ct));

    [HttpPost("carry-forward")]
    [RequirePermission(NongNghiepPermissions.ProduceOpeningStocksCarryForward)]
    public async Task<IActionResult> CarryForward([FromBody] CarryForwardRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CarryForwardCommand(StockItemKinds.Produce, body.FromYear, body.ToYear, body.WarehouseIds), ct));
}

[ApiController]
[Route(StocktakesRoute)]
public sealed class ProduceStocktakesController(ISender mediator) : NongNghiepControllerBase
{
    private const string StocktakesRoute = NongNghiepRoutes.V1 + "/produce-stocktakes";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ProduceStocktakesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetStocktakesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query with { ItemKind = StockItemKinds.Produce }, ct));

    [HttpGet("book-data")]
    [RequirePermission(NongNghiepPermissions.ProduceStocktakesRead)]
    public async Task<IActionResult> GetBookData([FromQuery] Guid? warehouseId, [FromQuery] string? itemType, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetStocktakeBookDataQuery(StockItemKinds.Produce, warehouseId, itemType), ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceStocktakesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetStocktakeByIdQuery(StockItemKinds.Produce, id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.ProduceStocktakesCreate)]
    public async Task<IActionResult> Create([FromBody] SaveProduceStocktakeRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateStocktakeCommand(
                StockItemKinds.Produce, body.WarehouseId, body.Name, body.StocktakeAt, body.Note, ProduceRequestMapping.StocktakeLines(body.Lines), body.AttachmentIds), ct);
        return HandleCreated(result, result.IsSuccess ? $"/{StocktakesRoute}/{result.Value.Id}" : string.Empty);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceStocktakesUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] SaveProduceStocktakeRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateStocktakeCommand(
                StockItemKinds.Produce, id, body.Name, body.StocktakeAt, body.Note, ProduceRequestMapping.StocktakeLines(body.Lines), body.Version, body.AttachmentIds), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProduceStocktakesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteStocktakeCommand(StockItemKinds.Produce, id), ct));

    [HttpPost("{id:guid}/post")]
    [RequirePermission(NongNghiepPermissions.ProduceStocktakesPost)]
    public async Task<IActionResult> Post(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new BalanceStocktakeCommand(StockItemKinds.Produce, id), ct));
}
