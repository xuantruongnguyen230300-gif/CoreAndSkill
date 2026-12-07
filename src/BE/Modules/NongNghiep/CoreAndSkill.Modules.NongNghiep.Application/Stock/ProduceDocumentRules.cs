using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;

namespace CoreAndSkill.Modules.NongNghiep.Application.Stock;

// Luật riêng của chứng từ kho nông sản (pha 5) đặt cạnh lõi dùng chung — lõi không rẽ nhánh theo loại hàng ngoài các điểm này. Card: docs/contracts/du-an/produce-receipts.md §0.

public static class ProduceDocumentErrors
{
    // §0.1 — phiếu nhập thu mua thiếu phiếu thu mua nguồn.
    public static readonly Error SourceRequired = new(
        "NONGNGHIEP.STOCK_DOCUMENT.SOURCE_REQUIRED", "Phiếu nhập thu mua phải chọn phiếu thu mua nguồn.", ErrorType.BusinessRule);

    public static readonly Error SourceNotFound = new(
        "NONGNGHIEP.STOCK_DOCUMENT.SOURCE_NOT_FOUND", "Không tìm thấy phiếu thu mua nguồn.", ErrorType.BusinessRule);

    // NSNK-AC-02.4 — phiếu thu mua nháp không chọn được.
    public static readonly Error SourceNotCompleted = new(
        "NONGNGHIEP.STOCK_DOCUMENT.SOURCE_NOT_COMPLETED", "Phiếu thu mua nguồn chưa hoàn thành.", ErrorType.BusinessRule);

    public static readonly Error SourceItemMismatch = new(
        "NONGNGHIEP.STOCK_DOCUMENT.SOURCE_ITEM_MISMATCH", "Sản phẩm của dòng không thuộc phiếu thu mua nguồn.", ErrorType.BusinessRule);

    // NSNK-TB-02. messageParams: Remaining (còn nhập được), Requested.
    public static readonly Error SourceQuantityExceeded = new(
        "NONGNGHIEP.STOCK_DOCUMENT.SOURCE_QUANTITY_EXCEEDED", "Số lượng nhập vượt phiếu thu mua nguồn: còn nhập được {Remaining}, cần nhập {Requested}.", ErrorType.BusinessRule);

    // NSNK-BR-06. Duyệt, từ chối khi không phải người phụ trách hiện tại của kho nhận.
    public static readonly Error ReceiveNotAssigned = new(
        "NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_ASSIGNED", "Chỉ người phụ trách kho nhận hoặc quản trị đơn vị được duyệt.", ErrorType.Forbidden);

    public static readonly Error RejectReasonRequired = new(
        "NONGNGHIEP.STOCK_DOCUMENT.REJECT_REASON_REQUIRED", "Phải nhập lý do từ chối.", ErrorType.BusinessRule);

    // NSDC-TB-02. messageParams: CompanyWarehouseType, ActivePhysicalCount, MinRequired.
    public static readonly Error TransferNotAvailable = new(
        "NONGNGHIEP.STOCK_DOCUMENT.TRANSFER_NOT_AVAILABLE",
        "Điều chuyển nông sản cần kho công ty vật lý và tối thiểu {MinRequired} kho vật lý đang hoạt động; hiện có {ActivePhysicalCount}.",
        ErrorType.BusinessRule);
}

// Tra phân loại sản phẩm của các dòng một lần, rồi kiểm từng dòng theo công tắc `trackByGrade` (KHO-BR-22, NSCH-AC-04.8–04.10).
internal sealed class StockGradeContext(IReadOnlyDictionary<Guid, GradeRef> grades, IStockLookup lookup, CancellationToken ct)
{
    private bool? _catalogEmpty;

    public IReadOnlyDictionary<Guid, GradeRef> Grades { get; } = grades;

    public async Task<bool> CatalogEmptyAsync()
    {
        _catalogEmpty ??= !await lookup.AnyActiveLeafGradeAsync(ct);
        return _catalogEmpty.Value;
    }
}

internal static class StockGradeRules
{
    public static async Task<StockGradeContext> LoadAsync(WarehouseConfig config, IEnumerable<Guid?> requested, IStockLookup lookup, CancellationToken ct)
    {
        IReadOnlyDictionary<Guid, GradeRef> grades = new Dictionary<Guid, GradeRef>();
        if (config.TrackByGrade)
        {
            var ids = requested.OfType<Guid>().Where(id => id != Guid.Empty).Distinct().ToList();
            if (ids.Count > 0)
                grades = await lookup.FindGradesAsync(ids, ct);
        }

        return new StockGradeContext(grades, lookup, ct);
    }

    // Chiều tắt thì bỏ giá trị gửi lên (null); chiều bật thì bắt buộc một mục lá đang hoạt động.
    public static async Task<Guid?> CheckAsync(WarehouseConfig config, Guid? requested, StockGradeContext context, string path, List<(string, Error)> errors)
    {
        if (!config.TrackByGrade)
            return null;

        if (requested is null || requested == Guid.Empty)
        {
            errors.Add((path, await context.CatalogEmptyAsync() ? StockDocumentErrors.ClassificationEmpty : StockDocumentErrors.ClassificationRequired));
            return null;
        }

        if (!context.Grades.TryGetValue(requested.Value, out var grade))
        {
            errors.Add((path, StockErrors.GradeNotFound));
            return null;
        }

        if (!grade.IsActive)
        {
            errors.Add((path, StockErrors.GradeInactive));
            return null;
        }

        if (!grade.IsLeaf)
        {
            errors.Add((path, StockErrors.GradeNotLeaf));
            return null;
        }

        return grade.Id;
    }
}

internal static class ProduceReceiptRules
{
    // Phần riêng của phiếu nhập nông sản đã qua kiểm dòng: nguồn nhập (tạo tay thuần) hay phiếu thu mua nguồn (PURCHASE_IN, §0.1). Trả (nguồn nhập, loại nguồn, id nguồn).
    public static async Task<(string? SourceParty, string? OriginType, Guid? OriginId)> CheckAsync(
        string businessType,
        string? sourceParty,
        string? originType,
        Guid? originId,
        IReadOnlyList<StockLineInput> lines,
        Guid? excludeDocumentId,
        IStockLookup lookup,
        List<(string, Error)> errors,
        CancellationToken ct)
    {
        var party = string.IsNullOrWhiteSpace(sourceParty) ? null : sourceParty.Trim().ToUpperInvariant();
        if (party is not null && !StockSourceParties.All.Contains(party))
            errors.Add(("SourceParty", CommonErrors.Format));

        if (businessType != StockBusinessTypes.PurchaseIn)
        {
            if (party is null)
                errors.Add(("SourceParty", CommonErrors.Required));

            return (party, null, null);
        }

        if (originId is null || originId == Guid.Empty || (originType is not null && originType != StockOriginTypes.PurchaseOrder))
        {
            errors.Add(("OriginId", ProduceDocumentErrors.SourceRequired));
            return (party, null, null);
        }

        var source = await lookup.FindPurchaseSourceAsync(originId.Value, ct);
        if (source is null)
        {
            errors.Add(("OriginId", ProduceDocumentErrors.SourceNotFound));
            return (party, null, null);
        }

        if (!source.IsCompleted)
        {
            errors.Add(("OriginId", ProduceDocumentErrors.SourceNotCompleted));
            return (party, null, null);
        }

        var received = await lookup.SumReceivedFromPurchaseAsync(source.Id, excludeDocumentId, ct);
        var requestedByItem = new Dictionary<Guid, decimal>();
        var reported = new HashSet<Guid>();
        for (var i = 0; i < lines.Count; i++)
        {
            var line = lines[i];
            var sourceLine = source.Lines.FirstOrDefault(l => l.AgriProductId == line.ItemId);
            if (sourceLine is null)
            {
                errors.Add(($"Lines[{i}].ItemId", ProduceDocumentErrors.SourceItemMismatch));
                continue;
            }

            requestedByItem[line.ItemId] = requestedByItem.GetValueOrDefault(line.ItemId) + line.Quantity;
            var remaining = Math.Max(0m, sourceLine.Quantity - received.GetValueOrDefault(line.ItemId));
            if (requestedByItem[line.ItemId] > remaining && reported.Add(line.ItemId))
            {
                errors.Add(($"Lines[{i}].Quantity", ProduceDocumentErrors.SourceQuantityExceeded.WithParams(
                    ("Remaining", StockFormat.Number(remaining)), ("Requested", StockFormat.Number(requestedByItem[line.ItemId])))));
            }
        }

        return (party ?? StockSourceParties.LinkedHousehold, StockOriginTypes.PurchaseOrder, source.Id);
    }
}

public static class ProduceTransferRules
{
    public const int MinWarehouses = 2;

    // Điều kiện lập, điều chuyển nông sản (NSDC-BR-04): kho công ty cấu hình vật lý và có ≥ 2 kho vật lý đang hoạt động. Trả lỗi hay null.
    public static async Task<Error?> CheckAvailabilityAsync(WarehouseConfig config, IStockLookup lookup, CancellationToken ct)
    {
        var count = await lookup.CountActivePhysicalWarehousesAsync(StockItemKinds.Produce, ct);
        if (config.CompanyWarehouseType == WarehouseTypes.Physical && count >= MinWarehouses)
            return null;

        return ProduceDocumentErrors.TransferNotAvailable.WithParams(
            ("CompanyWarehouseType", config.CompanyWarehouseType), ("ActivePhysicalCount", count), ("MinRequired", MinWarehouses));
    }
}
