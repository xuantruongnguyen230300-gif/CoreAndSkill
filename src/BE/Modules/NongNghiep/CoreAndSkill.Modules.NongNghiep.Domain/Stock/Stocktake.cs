using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Stock;

public static class StocktakeStatuses
{
    public const string InProgress = "IN_PROGRESS";
    public const string Balanced = "BALANCED";

    public const int MaxLength = 20;

    public static readonly IReadOnlyList<string> All = [InProgress, Balanced];
}

// Một dòng kiểm kê do người dùng nhập: tồn sổ sách lúc lấy và tồn thực tế đếm được. `BookQuantity` là số FE gửi lại từ `book-data`; cân bằng so lại với tồn hiện hành nên số gửi sai không có tác dụng.
public sealed record StocktakeLineInput(
    string ItemType,
    Guid ItemId,
    string ItemCode,
    string ItemName,
    string BaseUnit,
    string? LotNo,
    DateOnly? ExpiryDate,
    Guid? SeasonId,
    Guid? GradeId,
    decimal BookQuantity,
    decimal ActualQuantity,
    string? Reason);

// Đợt kiểm kê một kho — bảng nong_nghiep.stocktake + stocktake_line (spec vat-tu-kiem-ke; ADR-0180 quyết định 2). IN_PROGRESS (sửa, xoá được) → BALANCED (khoá). Mỗi kho một đợt IN_PROGRESS (VTKK-BR-04) —
// chỉ mục duy nhất một phần là hàng rào cuối. Cân bằng sinh phiếu nhập/xuất kiểm kê trong CÙNG giao dịch (dịch vụ lõi); đợt chỉ giữ trạng thái. Chênh lệch ≠ 0 bắt buộc lý do (VTKK-BR-03).
public sealed class Stocktake : BaseEntity, ITenantScoped
{
    public const int NameMaxLength = 200;
    public const int NoteMaxLength = 1000;
    public const int ReasonMaxLength = 200;
    public const int MaxLines = 1000;
    public const decimal MaxQuantity = 99_999_999_999_999.9999m;

    private readonly List<StocktakeLine> _lines = [];

    public Guid TenantId { get; init; }

    public string ItemKind { get; private set; } = string.Empty;

    public string DocNo { get; private set; } = string.Empty;

    public string Name { get; private set; } = string.Empty;

    public Guid WarehouseId { get; private set; }

    public DateTimeOffset StocktakeAt { get; private set; }

    public string? Note { get; private set; }

    public string Status { get; private set; } = StocktakeStatuses.InProgress;

    public DateTimeOffset? BalancedAt { get; private set; }

    public string? BalancedBy { get; private set; }

    public uint Version { get; private set; }

    // Id tệp đính kèm theo thứ tự hiển thị (card document-attachments.md §0).
    public List<Guid> AttachmentFileIds { get; private set; } = [];

    public IReadOnlyCollection<StocktakeLine> Lines => _lines;

    private Stocktake()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<Stocktake> Create(
        string itemKind, string docNo, string? name, Guid warehouseId, DateTimeOffset stocktakeAt, string? note, IReadOnlyList<StocktakeLineInput> lines)
    {
        if (!StockItemKinds.All.Contains(itemKind) || warehouseId == Guid.Empty || docNo.Length is 0 or > StockDocument.DocNoMaxLength)
            return Result.Failure<Stocktake>(StocktakeDomainErrors.ValueInvalid);

        var stocktake = new Stocktake { ItemKind = itemKind, DocNo = docNo, WarehouseId = warehouseId };
        var applied = stocktake.Apply(name, stocktakeAt, note, lines);
        return applied.IsFailure ? Result.Failure<Stocktake>(applied.Error!) : Result.Success(stocktake);
    }

    // Sửa đợt IN_PROGRESS: tên, thời gian, ghi chú, THAY toàn bộ dòng (kho khoá). Thất bại thì KHÔNG đổi gì.
    public Result Update(string? name, DateTimeOffset stocktakeAt, string? note, IReadOnlyList<StocktakeLineInput> lines)
        => Status != StocktakeStatuses.InProgress ? Result.Failure(StocktakeDomainErrors.AlreadyBalanced) : Apply(name, stocktakeAt, note, lines);

    // Đổi danh sách tệp đính kèm — chỉ khi đợt còn IN_PROGRESS (card document-attachments.md §5). Thất bại thì KHÔNG đổi gì.
    public Result SetAttachmentFileIds(IReadOnlyList<Guid> ids)
    {
        if (Status != StocktakeStatuses.InProgress)
            return Result.Failure(StocktakeDomainErrors.AlreadyBalanced);

        if (!AttachmentFiles.IsValid(ids))
            return Result.Failure(StocktakeDomainErrors.ValueInvalid);

        AttachmentFileIds = [.. ids];
        return Result.Success();
    }

    public Result Remove()
    {
        if (Status != StocktakeStatuses.InProgress)
            return Result.Failure(StocktakeDomainErrors.AlreadyBalanced);

        IsDeleted = true;
        foreach (var line in _lines)
            line.IsDeleted = true;

        return Result.Success();
    }

    public Result MarkBalanced(DateTimeOffset now, string? by)
    {
        if (Status != StocktakeStatuses.InProgress)
            return Result.Failure(StocktakeDomainErrors.AlreadyBalanced);

        Status = StocktakeStatuses.Balanced;
        BalancedAt = now;
        BalancedBy = by;
        return Result.Success();
    }

    public IReadOnlyList<StocktakeLine> ActiveLines => [.. _lines.Where(line => !line.IsDeleted).OrderBy(line => line.SortOrder)];

    private Result Apply(string? name, DateTimeOffset stocktakeAt, string? note, IReadOnlyList<StocktakeLineInput> lines)
    {
        var collapsed = TextNormalizer.CollapseWhitespace(name);
        var note1 = TextNormalizer.NormalizeOptional(note);
        if (collapsed.Length is 0 or > NameMaxLength || note1 is { Length: > NoteMaxLength })
            return Result.Failure(StocktakeDomainErrors.ValueInvalid);

        if (lines.Count is 0 or > MaxLines)
            return Result.Failure(StockDocumentDomainErrors.NoLines);

        foreach (var line in lines)
        {
            if (line.ActualQuantity < 0m || line.ActualQuantity > MaxQuantity || decimal.Round(line.ActualQuantity, 4) != line.ActualQuantity
                || Math.Abs(line.BookQuantity) > MaxQuantity || decimal.Round(line.BookQuantity, 4) != line.BookQuantity)
            {
                return Result.Failure(StockDomainErrors.QuantityInvalid);
            }

            if (!StockItemTypes.All.Contains(line.ItemType) || line.ItemId == Guid.Empty || line.ItemCode.Length is 0 or > StockDocumentLine.ItemCodeMaxLength
                || line.ItemName.Length is 0 or > StockDocumentLine.ItemNameMaxLength || line.BaseUnit.Length is 0 or > StockDocumentLine.UnitMaxLength
                || line.LotNo is { Length: > StockDocumentLine.LotNoMaxLength } || line.Reason is { Length: > ReasonMaxLength })
            {
                return Result.Failure(StockDomainErrors.LineInvalid);
            }

            if (line.ActualQuantity != line.BookQuantity && string.IsNullOrWhiteSpace(line.Reason))
                return Result.Failure(StocktakeDomainErrors.ReasonRequired);
        }

        Name = collapsed;
        StocktakeAt = stocktakeAt;
        Note = note1;
        ChildRows.Replace(_lines, lines, (order, input) => StocktakeLine.Create(Id, order, input), (row, order, input) => row.Set(order, input));
        return Result.Success();
    }
}

public sealed class StocktakeLine : BaseEntity, ITenantScoped, ISortedRow
{
    public Guid TenantId { get; init; }

    public Guid StocktakeId { get; private set; }

    public int SortOrder { get; private set; }

    public string ItemType { get; private set; } = string.Empty;

    public Guid ItemId { get; private set; }

    public string ItemCode { get; private set; } = string.Empty;

    public string ItemName { get; private set; } = string.Empty;

    public string BaseUnit { get; private set; } = string.Empty;

    public string? LotNo { get; private set; }

    public DateOnly? ExpiryDate { get; private set; }

    public Guid? SeasonId { get; private set; }

    public Guid? GradeId { get; private set; }

    public decimal BookQuantity { get; private set; }

    public decimal ActualQuantity { get; private set; }

    public string? Reason { get; private set; }

    // Chênh lệch = tồn thực tế − tồn sổ sách (VTKK-BR-01) — số tính, không có cột.
    public decimal Difference => ActualQuantity - BookQuantity;

    private StocktakeLine()
    {
        // EF Core cần ctor không tham số.
    }

    internal static StocktakeLine Create(Guid stocktakeId, int sortOrder, StocktakeLineInput input)
    {
        var line = new StocktakeLine { StocktakeId = stocktakeId };
        line.Set(sortOrder, input);
        return line;
    }

    internal void Set(int sortOrder, StocktakeLineInput input)
    {
        SortOrder = sortOrder;
        ItemType = input.ItemType;
        ItemId = input.ItemId;
        ItemCode = input.ItemCode;
        ItemName = input.ItemName;
        BaseUnit = input.BaseUnit;
        LotNo = TextNormalizer.NormalizeOptional(input.LotNo);
        ExpiryDate = input.ExpiryDate;
        SeasonId = input.SeasonId;
        GradeId = input.GradeId;
        BookQuantity = input.BookQuantity;
        ActualQuantity = input.ActualQuantity;
        Reason = TextNormalizer.NormalizeOptional(input.Reason);
        IsDeleted = false;
    }
}

public static class StocktakeDomainErrors
{
    public static readonly Error ValueInvalid = new(
        "NONGNGHIEP.STOCKTAKE.VALUE_INVALID", "Dữ liệu đợt kiểm kê không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error ReasonRequired = new(
        "NONGNGHIEP.STOCKTAKE.REASON_REQUIRED", "Dòng có chênh lệch phải có lý do.", ErrorType.BusinessRule);

    public static readonly Error AlreadyBalanced = new(
        "NONGNGHIEP.STOCKTAKE.ALREADY_BALANCED", "Đợt kiểm kê đã cân bằng.", ErrorType.Conflict);
}
