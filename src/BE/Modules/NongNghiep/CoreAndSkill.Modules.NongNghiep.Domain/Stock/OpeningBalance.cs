using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Stock;

public static class OpeningOrigins
{
    public const string Initial = "INITIAL";
    public const string CarryForward = "CARRY_FORWARD";

    public const int MaxLength = 20;

    public static readonly IReadOnlyList<string> All = [Initial, CarryForward];
}

public static class OpeningStatuses
{
    public const string Draft = "DRAFT";
    public const string Closed = "CLOSED";

    public const int MaxLength = 10;

    public static readonly IReadOnlyList<string> All = [Draft, Closed];
}

// Bản tồn đầu kỳ của (kho, năm tài chính) — bảng nong_nghiep.opening_balance + opening_balance_line (spec vat-tu-ton-dau-ky; ADR-0180 quyết định 6). INITIAL (khai báo lần đầu): DRAFT sửa, xoá được, tồn chưa đổi → Chốt sổ sinh
// phiếu nhập hệ thống ghi sổ → CLOSED. CARRY_FORWARD do kết chuyển năm sinh, tạo thẳng CLOSED. Duy nhất (đơn vị, kho, năm) trong bản chưa xoá. Dòng dùng lại StockLineInput (không dùng trường kho).
public sealed class OpeningBalance : BaseEntity, ITenantScoped
{
    public const int NoteMaxLength = 500;
    public const int MinYear = 2000;
    public const int MaxYear = 2100;

    private readonly List<OpeningBalanceLine> _lines = [];

    public Guid TenantId { get; init; }

    public string ItemKind { get; private set; } = string.Empty;

    public string DocNo { get; private set; } = string.Empty;

    public Guid WarehouseId { get; private set; }

    public int FiscalYear { get; private set; }

    public string Origin { get; private set; } = OpeningOrigins.Initial;

    public string Status { get; private set; } = OpeningStatuses.Draft;

    public DateTimeOffset DeclaredAt { get; private set; }

    public DateTimeOffset? ClosedAt { get; private set; }

    public string? ClosedBy { get; private set; }

    public string? Note { get; private set; }

    // Phiếu nhập hệ thống sinh khi chốt (INITIAL) — null khi CARRY_FORWARD (chứng từ chốt sổ năm trỏ ngược `origin_id`).
    public Guid? StockDocumentId { get; private set; }

    public uint Version { get; private set; }

    // Id tệp đính kèm theo thứ tự hiển thị (card document-attachments.md §0).
    public List<Guid> AttachmentFileIds { get; private set; } = [];

    public IReadOnlyCollection<OpeningBalanceLine> Lines => _lines;

    private OpeningBalance()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<OpeningBalance> Create(
        string itemKind,
        string docNo,
        Guid warehouseId,
        int fiscalYear,
        string origin,
        DateTimeOffset declaredAt,
        string? note,
        IReadOnlyList<StockLineInput> lines,
        bool closed = false,
        string? closedBy = null)
    {
        if (!StockItemKinds.All.Contains(itemKind) || warehouseId == Guid.Empty || fiscalYear is < MinYear or > MaxYear
            || !OpeningOrigins.All.Contains(origin) || docNo.Length is 0 or > StockDocument.DocNoMaxLength)
        {
            return Result.Failure<OpeningBalance>(OpeningBalanceDomainErrors.ValueInvalid);
        }

        var note1 = TextNormalizer.NormalizeOptional(note);
        if (note1 is { Length: > NoteMaxLength })
            return Result.Failure<OpeningBalance>(OpeningBalanceDomainErrors.ValueInvalid);

        var checkedLines = StockDocumentLine.Check(lines, requireWarehouse: false, isTransfer: false);
        if (checkedLines.IsFailure)
            return Result.Failure<OpeningBalance>(checkedLines.Error!);

        var balance = new OpeningBalance
        {
            ItemKind = itemKind,
            DocNo = docNo,
            WarehouseId = warehouseId,
            FiscalYear = fiscalYear,
            Origin = origin,
            DeclaredAt = declaredAt,
            Note = note1,
            Status = closed ? OpeningStatuses.Closed : OpeningStatuses.Draft,
            ClosedAt = closed ? declaredAt : null,
            ClosedBy = closed ? closedBy : null,
        };

        balance.ReplaceLines(lines);
        return Result.Success(balance);
    }

    // Sửa bản DRAFT: ghi chú và THAY toàn bộ dòng (kho, năm khoá). Bản đã chốt hoặc do kết chuyển sinh thì ALREADY_CLOSED (VTTK-TB-04).
    public Result UpdateDraft(string? note, IReadOnlyList<StockLineInput> lines)
    {
        if (Status != OpeningStatuses.Draft || Origin != OpeningOrigins.Initial)
            return Result.Failure(OpeningBalanceDomainErrors.AlreadyClosed);

        var note1 = TextNormalizer.NormalizeOptional(note);
        if (note1 is { Length: > NoteMaxLength })
            return Result.Failure(OpeningBalanceDomainErrors.ValueInvalid);

        var checkedLines = StockDocumentLine.Check(lines, requireWarehouse: false, isTransfer: false);
        if (checkedLines.IsFailure)
            return checkedLines;

        Note = note1;
        ReplaceLines(lines);
        return Result.Success();
    }

    // Đổi danh sách tệp đính kèm — chỉ bản INITIAL còn DRAFT (card document-attachments.md §5). Thất bại thì KHÔNG đổi gì.
    public Result SetAttachmentFileIds(IReadOnlyList<Guid> ids)
    {
        if (Status != OpeningStatuses.Draft || Origin != OpeningOrigins.Initial)
            return Result.Failure(OpeningBalanceDomainErrors.AlreadyClosed);

        if (!AttachmentFiles.IsValid(ids))
            return Result.Failure(OpeningBalanceDomainErrors.ValueInvalid);

        AttachmentFileIds = [.. ids];
        return Result.Success();
    }

    public Result Remove()
    {
        if (Status != OpeningStatuses.Draft || Origin != OpeningOrigins.Initial)
            return Result.Failure(OpeningBalanceDomainErrors.AlreadyClosed);

        IsDeleted = true;
        foreach (var line in _lines)
            line.IsDeleted = true;

        return Result.Success();
    }

    public Result MarkClosed(DateTimeOffset now, string? by, Guid stockDocumentId)
    {
        if (Status != OpeningStatuses.Draft || Origin != OpeningOrigins.Initial)
            return Result.Failure(OpeningBalanceDomainErrors.AlreadyClosed);

        Status = OpeningStatuses.Closed;
        ClosedAt = now;
        ClosedBy = by;
        StockDocumentId = stockDocumentId;
        return Result.Success();
    }

    public IReadOnlyList<OpeningBalanceLine> ActiveLines => [.. _lines.Where(line => !line.IsDeleted).OrderBy(line => line.SortOrder)];

    private void ReplaceLines(IReadOnlyList<StockLineInput> lines)
        => ChildRows.Replace(_lines, lines, (order, input) => OpeningBalanceLine.Create(Id, order, input), (row, order, input) => row.Set(order, input));
}

public sealed class OpeningBalanceLine : BaseEntity, ITenantScoped, ISortedRow
{
    public Guid TenantId { get; init; }

    public Guid OpeningBalanceId { get; private set; }

    public int SortOrder { get; private set; }

    public string ItemType { get; private set; } = string.Empty;

    public Guid ItemId { get; private set; }

    public string ItemCode { get; private set; } = string.Empty;

    public string ItemName { get; private set; } = string.Empty;

    public string BaseUnit { get; private set; } = string.Empty;

    public string Unit { get; private set; } = string.Empty;

    public decimal Quantity { get; private set; }

    public string? LotNo { get; private set; }

    public DateOnly? ExpiryDate { get; private set; }

    public Guid? SeasonId { get; private set; }

    public Guid? GradeId { get; private set; }

    private OpeningBalanceLine()
    {
        // EF Core cần ctor không tham số.
    }

    internal static OpeningBalanceLine Create(Guid openingBalanceId, int sortOrder, StockLineInput input)
    {
        var line = new OpeningBalanceLine { OpeningBalanceId = openingBalanceId };
        line.Set(sortOrder, input);
        return line;
    }

    internal void Set(int sortOrder, StockLineInput input)
    {
        SortOrder = sortOrder;
        ItemType = input.ItemType;
        ItemId = input.ItemId;
        ItemCode = input.ItemCode;
        ItemName = input.ItemName;
        BaseUnit = input.BaseUnit;
        Unit = input.Unit;
        Quantity = input.Quantity;
        LotNo = TextNormalizer.NormalizeOptional(input.LotNo);
        ExpiryDate = input.ExpiryDate;
        SeasonId = input.SeasonId;
        GradeId = input.GradeId;
        IsDeleted = false;
    }

    public StockLineInput ToInput(Guid warehouseId)
        => new(warehouseId, null, ItemType, ItemId, ItemCode, ItemName, BaseUnit, Unit, Quantity, LotNo, ExpiryDate, SeasonId, GradeId, null);
}

public static class OpeningBalanceDomainErrors
{
    public static readonly Error ValueInvalid = new(
        "NONGNGHIEP.OPENING_STOCK.VALUE_INVALID", "Dữ liệu tồn đầu kỳ không hợp lệ.", ErrorType.BusinessRule);

    // VTTK-TB-04 — bản đã chốt sổ (hay do kết chuyển sinh) không sửa, không xoá; cũng là người sau khi hai người cùng chốt.
    public static readonly Error AlreadyClosed = new(
        "NONGNGHIEP.OPENING_STOCK.ALREADY_CLOSED", "Bản tồn đầu kỳ đã chốt sổ.", ErrorType.Conflict);
}
