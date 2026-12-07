using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;

namespace CoreAndSkill.Modules.NongNghiep.Application.Stock;

// Lõi chứng từ kho dùng chung vật tư (pha 3) và nông sản (pha 5) — ADR-0180. Catalog lỗi, hằng và seam của lõi. Hợp đồng: docs/contracts/du-an/material-receipts.md và các card material-* cùng thư mục.

// Catalog lỗi của lõi tồn kho. Khuôn NONGNGHIEP.STOCK.<LÝ DO>; lỗi riêng tài nguyên ở catalog của tài nguyên (WarehouseErrors, StockDocumentErrors, ...).
public static class StockErrors
{
    // KHO-TB-02. messageParams: ItemCode, LotNo, Available, Requested.
    public static readonly Error Insufficient = new(
        "NONGNGHIEP.STOCK.INSUFFICIENT",
        "Tồn kho của {ItemCode} (lô {LotNo}) không đủ: hiện có {Available}, cần xuất {Requested}.",
        ErrorType.BusinessRule);

    // KHO-TB-07. messageParams: DocDate, ClosedYear.
    public static readonly Error PeriodClosed = new(
        "NONGNGHIEP.STOCK.PERIOD_CLOSED", "Ngày chứng từ {DocDate} thuộc năm tài chính {ClosedYear} đã chốt sổ.", ErrorType.BusinessRule);

    // KHO-TB-08. messageParams: ItemCode, LotNo, ExpiryDate (hạn đang có).
    public static readonly Error LotExpiryMismatch = new(
        "NONGNGHIEP.STOCK.LOT_EXPIRY_MISMATCH", "Lô {LotNo} của {ItemCode} đã có hạn dùng {ExpiryDate}, không nhập hạn dùng khác.", ErrorType.BusinessRule);

    // KHO-TB-06. messageParams: ItemCode, Unit, BaseUnit.
    public static readonly Error UnitNotConvertible = new(
        "NONGNGHIEP.STOCK.UNIT_NOT_CONVERTIBLE", "Đơn vị {Unit} của {ItemCode} không quy đổi được sang đơn vị gốc {BaseUnit}.", ErrorType.BusinessRule);

    public static readonly Error WarehouseNotFound = new(
        "NONGNGHIEP.STOCK.WAREHOUSE_NOT_FOUND", "Không tìm thấy kho.", ErrorType.BusinessRule);

    public static readonly Error WarehouseInactive = new(
        "NONGNGHIEP.STOCK.WAREHOUSE_INACTIVE", "Kho đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error ItemNotFound = new(
        "NONGNGHIEP.STOCK.ITEM_NOT_FOUND", "Không tìm thấy mặt hàng.", ErrorType.BusinessRule);

    public static readonly Error ItemInactive = new(
        "NONGNGHIEP.STOCK.ITEM_INACTIVE", "Mặt hàng đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error SeasonNotFound = new(
        "NONGNGHIEP.STOCK.SEASON_NOT_FOUND", "Không tìm thấy mùa vụ.", ErrorType.BusinessRule);

    // Phân loại sản phẩm (chiều grade_id của tồn, pha 5): chỉ mục lá đang hoạt động chọn được (NSCH-AC-04.8, 04.10).
    public static readonly Error GradeNotFound = new(
        "NONGNGHIEP.STOCK.GRADE_NOT_FOUND", "Không tìm thấy phân loại sản phẩm.", ErrorType.BusinessRule);

    public static readonly Error GradeInactive = new(
        "NONGNGHIEP.STOCK.GRADE_INACTIVE", "Phân loại sản phẩm đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error GradeNotLeaf = new(
        "NONGNGHIEP.STOCK.GRADE_NOT_LEAF", "Chỉ chọn được phân loại ở cấp cuối.", ErrorType.BusinessRule);

    // Mặt hàng danh mục đã có tồn hay dòng chứng từ nên không xoá được (CH-BR-07, KHO-BR-12). messageParams: Name, BalanceCount, DocumentLineCount.
    public static readonly Error ItemInUse = new(
        "NONGNGHIEP.STOCK.ITEM_IN_USE", "Mặt hàng {Name} đã có tồn kho hay chứng từ kho ({BalanceCount} dòng tồn, {DocumentLineCount} dòng chứng từ) nên không xoá được.", ErrorType.BusinessRule);
}

public static class StockFormat
{
    // Số lượng đi vào messageParams: bỏ số 0 thừa, luôn dấu chấm thập phân (không phụ thuộc văn hoá máy chủ).
    public static string Number(decimal value) => value.ToString("0.####", System.Globalization.CultureInfo.InvariantCulture);
}

public static class StockRules
{
    public const int PageSizeMax = 200;

    public const int BalanceMaxRows = 1000;
}

// ---- Mặt hàng, kho, mùa vụ, nhóm: các câu tra của handler — hiện thực ở Infrastructure, đọc qua DbContext nên bộ lọc đơn vị, xoá mềm, phạm vi nông hộ áp tự động ------------------------------------------

public sealed record StockItemRef(string ItemType, Guid Id, string Code, string Name, string BaseUnit, bool IsActive);

public sealed record WarehouseRef(Guid Id, string Code, string Name, string ItemKind, string WarehouseType, bool IsActive, Guid? ProductionGroupId);

// Phân loại sản phẩm đã tra: `IsLeaf` = không có con chưa xoá.
public sealed record GradeRef(Guid Id, Guid? ParentId, string Name, bool IsActive, bool IsLeaf);

// Phiếu thu mua COMPLETED làm nguồn của phiếu nhập thu mua (pha 5): sản phẩm chính và sản phẩm phụ kèm số lượng nguồn.
public sealed record PurchaseSourceLine(Guid AgriProductId, decimal Quantity);

public sealed record PurchaseSourceRef(Guid Id, string Code, bool IsCompleted, DateOnly ExpiryDate, IReadOnlyList<PurchaseSourceLine> Lines);

public interface IStockLookup
{
    // Mặt hàng theo (loại, id) — trong kho loại hàng `itemKind`; vắng khoá = không có (hay đã xoá, hay sai loại hàng).
    Task<IReadOnlyDictionary<(string ItemType, Guid Id), StockItemRef>> FindItemsAsync(string itemKind, IReadOnlyCollection<(string ItemType, Guid Id)> items, CancellationToken ct);

    Task<IReadOnlyDictionary<Guid, WarehouseRef>> FindWarehousesAsync(string itemKind, IReadOnlyCollection<Guid> ids, CancellationToken ct);

    // Tập id mùa vụ CÓ trong số đã hỏi.
    Task<IReadOnlySet<Guid>> FindExistingSeasonsAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct);

    Task<string?> FindProductionGroupNameAsync(Guid id, CancellationToken ct);

    // Hạn sử dụng đã ghi của lô ở các bộ chiều đó (dòng xuất lấy từ lô — VTXK-BR-05). Bộ chiều không có tồn thì vắng khoá.
    Task<IReadOnlyDictionary<StockDimension, DateOnly>> FindLotExpiriesAsync(IReadOnlyCollection<StockDimension> dimensions, CancellationToken ct);

    // Bộ chiều của các dòng tồn HIỆN HÀNH KHÁC 0 của kho cho các mặt hàng đó — đúng tập `book-data` của kiểm kê trả (kiểm dòng ngoài sổ, VTKK / NSKK).
    Task<IReadOnlySet<StockDimension>> FindNonZeroBalanceDimensionsAsync(Guid warehouseId, IReadOnlyCollection<Guid> itemIds, CancellationToken ct);

    // Số dòng tồn và dòng chứng từ (chưa xoá) trỏ tới mặt hàng — dùng ở handler xoá của bốn danh mục vật tư.
    Task<(int BalanceCount, int DocumentLineCount)> CountItemUsageAsync(string itemType, Guid itemId, CancellationToken ct);

    // Phân loại sản phẩm theo id (chưa xoá); vắng khoá = không có.
    Task<IReadOnlyDictionary<Guid, GradeRef>> FindGradesAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct);

    // Cây có ít nhất một mục lá đang hoạt động — để phân biệt "thiếu phân loại" với "chưa khai danh mục" (NSCH-TB-05).
    Task<bool> AnyActiveLeafGradeAsync(CancellationToken ct);

    // Phiếu thu mua theo id trong phạm vi người gọi; null khi không có.
    Task<PurchaseSourceRef?> FindPurchaseSourceAsync(Guid id, CancellationToken ct);

    // Số đã lập phiếu nhập (DRAFT, PENDING_RECEIPT, POSTED, chưa xoá) từ phiếu thu mua, theo sản phẩm; bỏ qua phiếu `excludeDocumentId` (đang sửa).
    Task<IReadOnlyDictionary<Guid, decimal>> SumReceivedFromPurchaseAsync(Guid purchaseOrderId, Guid? excludeDocumentId, CancellationToken ct);

    // Số kho vật lý đang hoạt động của loại hàng (điều kiện lập điều chuyển nông sản — NSDC-BR-04).
    Task<int> CountActivePhysicalWarehousesAsync(string itemKind, CancellationToken ct);
}

// ---- Cấu hình và số chứng từ ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

// Cấu hình kèm bốn khuôn số, đã gộp mặc định. `Persisted` = đã có dòng trong database (chưa có thì mọi giá trị là mặc định của KHO-BR-18 và entity KHÔNG nằm trong DbContext).
public sealed record WarehouseConfigBundle(WarehouseConfig Config, IReadOnlyList<DocumentNumbering> Numbering, bool Persisted);

public interface IWarehouseConfigStore
{
    // Entity được theo dõi khi đã có dòng; chưa có thì bản mặc định KHÔNG được theo dõi. `Numbering` luôn đủ bốn loại theo thứ tự NumberingDocTypes.All.
    Task<WarehouseConfigBundle> LoadAsync(string itemKind, CancellationToken ct);

    void Add(WarehouseConfig config);

    void Add(DocumentNumbering numbering);

    void SetExpectedVersion(WarehouseConfig config, uint version);

    // Đã có chứng từ POSTED của loại hàng (công tắc đổi bộ chiều bị khoá — VTCH-AC-03.10).
    Task<bool> HasPostedDocumentsAsync(string itemKind, CancellationToken ct);

    Task<bool> HasWarehousesAsync(string itemKind, CancellationToken ct);

    // Có kho cấp nhóm của loại hàng đã có tồn hay dòng chứng từ — công tắc kho nhóm không tắt được (NSCH-AC-01.3).
    Task<bool> HasGroupWarehouseWithActivityAsync(string itemKind, CancellationToken ct);
}

// Cấp số — MỘT câu cập nhật-và-trả-về trong giao dịch của lệnh (ADR-0180 quyết định 4). Gọi TRONG giao dịch (TransactionBehavior); ngoài giao dịch thì ném.
public interface IStockNumbering
{
    // Số chứng từ theo khuôn của `numberingDocType` (NumberingDocTypes). Kỳ tính theo ngày cấp giờ Việt Nam.
    Task<string> NextDocNoAsync(string itemKind, string numberingDocType, CancellationToken ct);

    // Mã kho khi cấu hình `AUTO`.
    Task<string> NextWarehouseCodeAsync(string itemKind, WarehouseConfig config, CancellationToken ct);

    // Loại không có màn cấu hình — khuôn mặc định `<tiền tố>-<năm><số 4 chữ số>` reset theo năm (P3-Q15).
    Task<string> NextYearlyAsync(string itemKind, string sequenceKind, string prefix, CancellationToken ct);

    // Mã chạy liên tục không reset — `<tiền tố>-<số 4 chữ số>`; `sequenceKey` là khoá bộ đếm trọn (SequenceKeys), không ghép loại hàng.
    Task<string> NextRunningAsync(string sequenceKey, string prefix, CancellationToken ct);
}

// ---- Dịch vụ ghi sổ lõi ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

public sealed record StockShortage(StockDimension Dimension, string ItemCode, decimal Available, decimal Requested);

public sealed record PostedDocumentResult(Guid Id, string DocNo, int LineCount, DateTimeOffset PostedAt, IReadOnlyList<GeneratedDocumentDto> GeneratedDocuments);

public sealed record OpeningCloseResult(Guid Id, Guid StockDocumentId, int LineCount);

public sealed record BalancedStocktakeResult(Guid Id, IReadOnlyList<GeneratedDocumentDto> GeneratedDocuments);

public sealed record CarryForwardWarehouseResult(
    Guid WarehouseId,
    string WarehouseCode,
    string Outcome,
    Guid? IssueDocumentId,
    Guid? ReceiptDocumentId,
    Guid? OpeningStockId,
    string? ErrorCode,
    IReadOnlyDictionary<string, string>? MessageParams);

public static class CarryForwardOutcomes
{
    public const string Done = "DONE";
    public const string AlreadyDone = "ALREADY_DONE";
    public const string Failed = "FAILED";
}

// Mọi thao tác đổi tồn hay chốt năm đi qua đây (ADR-0180 quyết định 3): MỘT giao dịch, khoá dòng chứng từ gốc → khoá dòng mọi kho chạm tới theo id tăng dần → kiểm → đổi bảng tồn + ghi sổ biến động → sinh chứng từ kèm.
// Hiện thực ở Infrastructure vì cần câu khoá SQL thô. Trừ CarryForwardAsync (mỗi kho một giao dịch riêng, lệnh INoTransaction), mọi hàm chạy TRONG giao dịch của TransactionBehavior và trả Result thất bại thì giao dịch quay lại.
public interface IStockPosting
{
    Task<Result<PostedDocumentResult>> PostAsync(string itemKind, Guid documentId, string docType, CancellationToken ct);

    Task<Result<OpeningCloseResult>> CloseOpeningAsync(string itemKind, Guid openingId, CancellationToken ct);

    Task<Result<BalancedStocktakeResult>> BalanceStocktakeAsync(string itemKind, Guid stocktakeId, CancellationToken ct);

    // Mỗi kho một giao dịch, theo id tăng dần; một kho hỏng không quay lại kho đã xong (VTTK-AC-02.15).
    Task<IReadOnlyList<CarryForwardWarehouseResult>> CarryForwardAsync(string itemKind, IReadOnlyList<Guid> warehouseIds, int fromYear, int toYear, CancellationToken ct);

    // Kho nhận duyệt phiếu nhập PENDING_RECEIPT (pha 5): cộng tồn kho nhận, đặt POSTED. Chỉ người phụ trách hiện tại của kho nhận hay quản trị đơn vị.
    Task<Result<PostedDocumentResult>> ApproveReceiptAsync(string itemKind, Guid receiptId, CancellationToken ct);

    // Kho nhận từ chối: phiếu → REJECTED; có phiếu điều chuyển nguồn thì sinh phiếu nhập hoàn hàng về kho xuất, cùng giao dịch.
    Task<Result<PostedDocumentResult>> RejectReceiptAsync(string itemKind, Guid receiptId, string reason, CancellationToken ct);

    // Kiểm tồn SỚM lúc Lưu phiếu xuất/điều chuyển: đọc không khoá, không giữ chỗ (P3-Q04, P3-Q06). Trả các bộ chiều thiếu.
    Task<IReadOnlyList<StockShortage>> FindShortagesAsync(string itemKind, IReadOnlyList<StockLineQuantity> issued, CancellationToken ct);
}

public sealed record StockLineQuantity(StockDimension Dimension, string ItemCode, decimal Quantity);
