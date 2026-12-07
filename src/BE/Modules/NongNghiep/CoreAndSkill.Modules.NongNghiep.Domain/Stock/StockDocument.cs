using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Stock;

// Bộ chiều của MỘT dòng tồn (ADR-0180 quyết định 2): kho + mặt hàng, thêm lô, mùa vụ, phân loại khi cấu hình theo dõi chiều đó; chiều tắt thì null. Dùng làm khoá gộp dòng và khoá dòng tồn.
public readonly record struct StockDimension(Guid WarehouseId, string ItemType, Guid ItemId, string? LotNo, Guid? SeasonId, Guid? GradeId);

// Dữ liệu của một dòng chứng từ đã qua kiểm ở handler: mặt hàng đã tra (mã, tên, đơn vị gốc chụp lại), đơn vị nhập, số lượng. `WarehouseId` null chỉ ở phiếu xuất sinh từ yêu cầu cấp phát chưa chọn kho.
public sealed record StockLineInput(
    Guid? WarehouseId,
    Guid? CounterWarehouseId,
    string ItemType,
    Guid ItemId,
    string ItemCode,
    string ItemName,
    string BaseUnit,
    string Unit,
    decimal Quantity,
    string? LotNo,
    DateOnly? ExpiryDate,
    Guid? SeasonId,
    Guid? GradeId,
    string? Reason);

// Đầu chứng từ kho — bảng nong_nghiep.stock_document + dòng stock_document_line (ADR-0180 quyết định 2). MỘT bảng cho phiếu nhập, phiếu xuất, phiếu điều chuyển của cả hai loại hàng (cột `item_kind`).
// Hai pha: DRAFT (sửa, xoá được) → POSTED (khoá). Chỉ GHI SỔ mới đổi tồn (KHO-BR-01) — việc đó do dịch vụ lõi làm dưới khoá dòng, entity chỉ giữ trạng thái và bất biến. Chứng từ do hệ thống sinh
// (`IsSystemGenerated`) không sửa, xoá, ghi sổ tay (KHO-BR-11); phiếu xuất sinh từ yêu cầu cấp phát KHÔNG thuộc nhóm này vì thủ kho còn chọn kho, lô rồi ghi sổ (ghi ở card). Số `DocNo` do bộ đếm cấp lúc
// Lưu lần đầu và không đổi.
public sealed class StockDocument : BaseEntity, ITenantScoped
{
    public const int NoteMaxLength = 1000;
    public const int DocNoMaxLength = 60;
    public const int RejectReasonMaxLength = 500;
    public const int MaxLines = 500;

    private readonly List<StockDocumentLine> _lines = [];

    public Guid TenantId { get; init; }

    public string ItemKind { get; private set; } = string.Empty;

    public string DocType { get; private set; } = string.Empty;

    public string BusinessType { get; private set; } = string.Empty;

    public string Status { get; private set; } = StockDocStatuses.Draft;

    public string DocNo { get; private set; } = string.Empty;

    public DateOnly DocDate { get; private set; }

    public string? Note { get; private set; }

    public bool IsSystemGenerated { get; private set; }

    // Chứng từ kho gốc (phiếu điều chuyển → phiếu xuất/nhập sinh kèm).
    public Guid? SourceDocumentId { get; private set; }

    // Nguồn NGOÀI kho: đợt kiểm kê, phiếu yêu cầu cấp phát, bản tồn đầu kỳ, kết chuyển năm.
    public string? OriginType { get; private set; }

    public Guid? OriginId { get; private set; }

    public string? RecipientType { get; private set; }

    public Guid? RecipientId { get; private set; }

    // Nguồn nhập / đối tượng giao (chỉ phiếu nhập nông sản).
    public string? SourceParty { get; private set; }

    // Từ chối nhận hàng của phiếu chờ duyệt kho nhận (pha 5): lý do, thời điểm, người từ chối. `posted_at` vẫn null (ràng buộc ck_stock_document_posted).
    public string? RejectReason { get; private set; }

    public DateTimeOffset? RejectedAt { get; private set; }

    public string? RejectedBy { get; private set; }

    public DateTimeOffset? PostedAt { get; private set; }

    public string? PostedBy { get; private set; }

    public uint Version { get; private set; }

    // Id tệp đính kèm theo thứ tự hiển thị (card document-attachments.md §0). Chứng từ do hệ thống sinh luôn rỗng.
    public List<Guid> AttachmentFileIds { get; private set; } = [];

    // Chỉ các dòng CHƯA xoá có nghĩa; thứ tự bằng SortOrder.
    public IReadOnlyCollection<StockDocumentLine> Lines => _lines;

    private StockDocument()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<StockDocument> Create(
        string itemKind,
        string docType,
        string businessType,
        string docNo,
        DateOnly docDate,
        string? note,
        string? recipientType,
        Guid? recipientId,
        IReadOnlyList<StockLineInput> lines,
        bool isSystemGenerated = false,
        Guid? sourceDocumentId = null,
        string? originType = null,
        Guid? originId = null,
        bool posted = false,
        string? postedBy = null,
        DateTimeOffset? postedAt = null,
        bool requireWarehouse = true,
        string? sourceParty = null,
        bool pendingReceipt = false)
    {
        if (!StockItemKinds.All.Contains(itemKind))
            return Result.Failure<StockDocument>(StockDomainErrors.ItemKindInvalid);

        if (!StockDocTypes.All.Contains(docType) || !StockBusinessTypes.All.Contains(businessType) || docNo.Length is 0 or > DocNoMaxLength
            || (originType is not null && !StockOriginTypes.All.Contains(originType))
            || (recipientType is not null && !StockRecipientTypes.All.Contains(recipientType))
            || (sourceParty is not null && !StockSourceParties.All.Contains(sourceParty))
            || (posted && pendingReceipt))
        {
            return Result.Failure<StockDocument>(StockDocumentDomainErrors.ValueInvalid);
        }

        var note1 = TextNormalizer.NormalizeOptional(note);
        if (note1 is { Length: > NoteMaxLength })
            return Result.Failure<StockDocument>(StockDocumentDomainErrors.ValueInvalid);

        var checkedLines = StockDocumentLine.Check(lines, requireWarehouse, docType == StockDocTypes.Transfer);
        if (checkedLines.IsFailure)
            return Result.Failure<StockDocument>(checkedLines.Error!);

        var document = new StockDocument
        {
            ItemKind = itemKind,
            DocType = docType,
            BusinessType = businessType,
            DocNo = docNo,
            DocDate = docDate,
            Note = note1,
            IsSystemGenerated = isSystemGenerated,
            SourceDocumentId = sourceDocumentId,
            OriginType = originType,
            OriginId = originId,
            RecipientType = recipientType,
            RecipientId = recipientId,
            SourceParty = sourceParty,
            Status = posted ? StockDocStatuses.Posted : pendingReceipt ? StockDocStatuses.PendingReceipt : StockDocStatuses.Draft,
            PostedAt = posted ? postedAt : null,
            PostedBy = posted ? postedBy : null,
        };

        document.ReplaceLines(lines);
        return Result.Success(document);
    }

    // Sửa phiếu DRAFT tạo tay: loại nghiệp vụ (khi `businessType` khác null), ngày, ghi chú, đối tượng nhận, THAY toàn bộ dòng. Thất bại thì KHÔNG đổi gì.
    public Result UpdateDraft(
        string? businessType,
        DateOnly docDate,
        string? note,
        string? recipientType,
        Guid? recipientId,
        IReadOnlyList<StockLineInput> lines,
        bool requireWarehouse = true)
    {
        var editable = CheckEditable();
        if (editable.IsFailure)
            return editable;

        if ((businessType is not null && !StockBusinessTypes.All.Contains(businessType))
            || (recipientType is not null && !StockRecipientTypes.All.Contains(recipientType)))
        {
            return Result.Failure(StockDocumentDomainErrors.ValueInvalid);
        }

        var note1 = TextNormalizer.NormalizeOptional(note);
        if (note1 is { Length: > NoteMaxLength })
            return Result.Failure(StockDocumentDomainErrors.ValueInvalid);

        var checkedLines = StockDocumentLine.Check(lines, requireWarehouse, DocType == StockDocTypes.Transfer);
        if (checkedLines.IsFailure)
            return checkedLines;

        BusinessType = businessType ?? BusinessType;
        DocDate = docDate;
        Note = note1;
        RecipientType = recipientType;
        RecipientId = recipientId;
        ReplaceLines(lines);
        return Result.Success();
    }

    // Đổi danh sách tệp đính kèm — cùng điều kiện sửa được với phiếu (đã ghi sổ hay do hệ thống sinh thì khoá, card document-attachments.md §5). Thất bại thì KHÔNG đổi gì.
    public Result SetAttachmentFileIds(IReadOnlyList<Guid> ids)
    {
        var editable = CheckEditable();
        if (editable.IsFailure)
            return editable;

        if (!AttachmentFiles.IsValid(ids))
            return Result.Failure(StockDocumentDomainErrors.ValueInvalid);

        AttachmentFileIds = [.. ids];
        return Result.Success();
    }

    // Xoá mềm phiếu DRAFT tạo tay, kéo theo dòng. Số đã cấp KHÔNG quay về bộ đếm (KHO-AC-03.2).
    public Result Remove()
    {
        var editable = CheckEditable();
        if (editable.IsFailure)
            return editable;

        IsDeleted = true;
        foreach (var line in _lines)
            line.IsDeleted = true;

        return Result.Success();
    }

    // Đặt POSTED — gọi bởi dịch vụ ghi sổ SAU khi tồn và sổ biến động đã đổi. Phiếu đã POSTED thì ALREADY_POSTED (KHO-TB-04).
    public Result MarkPosted(DateTimeOffset now, string? by)
    {
        if (Status != StockDocStatuses.Draft)
            return Result.Failure(StockDocumentDomainErrors.AlreadyPosted);

        Status = StockDocStatuses.Posted;
        PostedAt = now;
        PostedBy = by;
        return Result.Success();
    }

    // Nguồn nhập của phiếu nhập DRAFT tạo tay (pha 5). Thất bại thì KHÔNG đổi gì.
    public Result SetSourceParty(string? sourceParty)
    {
        var editable = CheckEditable();
        if (editable.IsFailure)
            return editable;

        if (sourceParty is not null && !StockSourceParties.All.Contains(sourceParty))
            return Result.Failure(StockDocumentDomainErrors.ValueInvalid);

        SourceParty = sourceParty;
        return Result.Success();
    }

    // Duyệt kho nhận: PENDING_RECEIPT → POSTED — gọi bởi dịch vụ ghi sổ SAU khi tồn kho nhận và sổ biến động đã đổi. Đã POSTED thì ALREADY_POSTED (KHO-TB-04); DRAFT hay REJECTED thì RECEIVE_NOT_PENDING.
    public Result MarkReceived(DateTimeOffset now, string? by)
    {
        if (Status == StockDocStatuses.Posted)
            return Result.Failure(StockDocumentDomainErrors.AlreadyPosted);

        if (Status != StockDocStatuses.PendingReceipt)
            return Result.Failure(StockDocumentDomainErrors.ReceiveNotPending);

        Status = StockDocStatuses.Posted;
        PostedAt = now;
        PostedBy = by;
        return Result.Success();
    }

    // Từ chối nhận hàng: PENDING_RECEIPT → REJECTED kèm lý do. Lý do đã qua kiểm ở handler (bắt buộc, độ dài).
    public Result Reject(string reason, DateTimeOffset now, string? by)
    {
        if (Status == StockDocStatuses.Posted)
            return Result.Failure(StockDocumentDomainErrors.AlreadyPosted);

        if (Status != StockDocStatuses.PendingReceipt)
            return Result.Failure(StockDocumentDomainErrors.ReceiveNotPending);

        if (string.IsNullOrWhiteSpace(reason) || reason.Length > RejectReasonMaxLength)
            return Result.Failure(StockDocumentDomainErrors.ValueInvalid);

        Status = StockDocStatuses.Rejected;
        RejectReason = reason;
        RejectedAt = now;
        RejectedBy = by;
        return Result.Success();
    }

    // Thứ tự kiểm cố định: đã ghi sổ trước, rồi do hệ thống sinh — người dùng mở phiếu hệ thống sinh đã ghi sổ thấy ALREADY_POSTED như phiếu thường.
    public Result CheckEditable()
    {
        if (Status != StockDocStatuses.Draft)
            return Result.Failure(StockDocumentDomainErrors.AlreadyPosted);

        return IsSystemGenerated ? Result.Failure(StockDocumentDomainErrors.SystemGenerated) : Result.Success();
    }

    public IReadOnlyList<StockDocumentLine> ActiveLines => [.. _lines.Where(line => !line.IsDeleted).OrderBy(line => line.SortOrder)];

    private void ReplaceLines(IReadOnlyList<StockLineInput> lines)
        => ChildRows.Replace(_lines, lines, (order, input) => StockDocumentLine.Create(Id, order, input), (row, order, input) => row.Set(order, input));
}

// Một dòng chứng từ — bảng nong_nghiep.stock_document_line. Chụp mã, tên, đơn vị gốc của mặt hàng lúc lưu nên đổi danh mục sau không đổi chứng từ cũ. Tồn luôn theo đơn vị gốc: `BaseQuantity` bằng
// `Quantity` vì danh mục chưa khai bảng quy đổi (P3-Q08) — cột có sẵn để lúc có bảng quy đổi không cần migration.
public sealed class StockDocumentLine : BaseEntity, ITenantScoped, ISortedRow
{
    public const int LotNoMaxLength = 50;
    public const int ReasonMaxLength = 200;
    public const int ItemCodeMaxLength = 50;
    public const int ItemNameMaxLength = 200;
    public const int UnitMaxLength = 20;
    public const decimal MaxQuantity = 99_999_999_999_999.9999m;

    public Guid TenantId { get; init; }

    public Guid StockDocumentId { get; private set; }

    public int SortOrder { get; private set; }

    public Guid? WarehouseId { get; private set; }

    public Guid? CounterWarehouseId { get; private set; }

    public string ItemType { get; private set; } = string.Empty;

    public Guid ItemId { get; private set; }

    public string ItemCode { get; private set; } = string.Empty;

    public string ItemName { get; private set; } = string.Empty;

    public string BaseUnit { get; private set; } = string.Empty;

    public string Unit { get; private set; } = string.Empty;

    public decimal Quantity { get; private set; }

    public decimal BaseQuantity { get; private set; }

    public string? LotNo { get; private set; }

    public DateOnly? ExpiryDate { get; private set; }

    public Guid? SeasonId { get; private set; }

    public Guid? GradeId { get; private set; }

    public string? Reason { get; private set; }

    private StockDocumentLine()
    {
        // EF Core cần ctor không tham số.
    }

    internal static StockDocumentLine Create(Guid documentId, int sortOrder, StockLineInput input)
    {
        var line = new StockDocumentLine { StockDocumentId = documentId };
        line.Set(sortOrder, input);
        return line;
    }

    internal static Result Check(IReadOnlyList<StockLineInput> lines, bool requireWarehouse, bool isTransfer)
    {
        if (lines.Count == 0 || lines.Count > StockDocument.MaxLines)
            return Result.Failure(StockDocumentDomainErrors.NoLines);

        foreach (var line in lines)
        {
            if (!(line.Quantity > 0m) || line.Quantity > MaxQuantity || decimal.Round(line.Quantity, 4) != line.Quantity)
                return Result.Failure(StockDomainErrors.QuantityInvalid);

            if (!StockItemTypes.All.Contains(line.ItemType)
                || line.ItemId == Guid.Empty
                || line.ItemCode.Length is 0 or > ItemCodeMaxLength
                || line.ItemName.Length is 0 or > ItemNameMaxLength
                || line.Unit.Length is 0 or > UnitMaxLength
                || line.BaseUnit.Length is 0 or > UnitMaxLength
                || line.LotNo is { Length: > LotNoMaxLength }
                || line.Reason is { Length: > ReasonMaxLength }
                || line.WarehouseId == Guid.Empty
                || line.CounterWarehouseId == Guid.Empty
                || (requireWarehouse && line.WarehouseId is null)
                || (isTransfer && (line.CounterWarehouseId is null || line.CounterWarehouseId == line.WarehouseId))
                || (!isTransfer && line.CounterWarehouseId is not null))
            {
                return Result.Failure(StockDomainErrors.LineInvalid);
            }
        }

        return Result.Success();
    }

    internal void Set(int sortOrder, StockLineInput input)
    {
        SortOrder = sortOrder;
        WarehouseId = input.WarehouseId;
        CounterWarehouseId = input.CounterWarehouseId;
        ItemType = input.ItemType;
        ItemId = input.ItemId;
        ItemCode = input.ItemCode;
        ItemName = input.ItemName;
        BaseUnit = input.BaseUnit;
        Unit = input.Unit;
        Quantity = input.Quantity;
        BaseQuantity = input.Quantity;
        LotNo = TextNormalizer.NormalizeOptional(input.LotNo);
        ExpiryDate = input.ExpiryDate;
        SeasonId = input.SeasonId;
        GradeId = input.GradeId;
        Reason = TextNormalizer.NormalizeOptional(input.Reason);
        IsDeleted = false;
    }

    // Bộ chiều tồn của dòng — chỉ gọi khi dòng đã có kho (phiếu xuất sinh từ yêu cầu cấp phát chọn kho xong).
    public StockDimension Dimension(Guid warehouseId) => new(warehouseId, ItemType, ItemId, LotNo, SeasonId, GradeId);
}

public static class StockDocumentDomainErrors
{
    public static readonly Error ValueInvalid = new(
        "NONGNGHIEP.STOCK_DOCUMENT.VALUE_INVALID", "Dữ liệu chứng từ kho không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error NoLines = new(
        "NONGNGHIEP.STOCK_DOCUMENT.NO_LINES", "Chứng từ phải có ít nhất một dòng.", ErrorType.BusinessRule);

    // KHO-TB-04 — người sau thấy phiếu đã được ghi sổ rồi. Conflict (409), cũng dùng khi sửa, xoá phiếu đã ghi sổ (KHO-TB-03).
    public static readonly Error AlreadyPosted = new(
        "NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED", "Chứng từ đã được ghi sổ.", ErrorType.Conflict);

    // Duyệt, từ chối một phiếu không ở PENDING_RECEIPT (draft hay đã từ chối). Conflict (409).
    public static readonly Error ReceiveNotPending = new(
        "NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_PENDING", "Phiếu không ở trạng thái chờ duyệt kho nhận.", ErrorType.Conflict);

    // KHO-TB-03 — chứng từ do hệ thống sinh không sửa, xoá, ghi sổ tay.
    public static readonly Error SystemGenerated = new(
        "NONGNGHIEP.STOCK_DOCUMENT.SYSTEM_GENERATED", "Chứng từ do hệ thống sinh, không sửa hay xoá tay.", ErrorType.Forbidden);
}
