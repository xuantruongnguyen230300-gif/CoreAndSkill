using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Stock;

// Tồn hiện hành của một bộ chiều — bảng nong_nghiep.stock_balance (ADR-0180 quyết định 2). Là BẢN CHIẾU của sổ biến động: mọi lần đổi qua dịch vụ ghi sổ lõi, dưới khoá dòng kho, và luôn kèm một dòng
// `stock_ledger_entry` — bất biến "tồn = tổng biến động của sổ" do ca test e canh. Không có đường sửa tồn nào khác. Duy nhất (đơn vị, kho, loại mặt hàng, mặt hàng, lô, mùa vụ, phân loại)
// NULLS NOT DISTINCT trong bản chưa xoá; `ExpiryDate` là thuộc tính của lô (một lô một hạn dùng — KHO-BR-17), không thuộc khoá. Dòng tồn 0 vẫn còn để giữ lịch sử lô (KHO-AC-02.6).
public sealed class StockBalance : BaseEntity, ITenantScoped
{
    public const decimal MaxQuantity = 99_999_999_999_999.9999m;

    public Guid TenantId { get; init; }

    public Guid WarehouseId { get; private set; }

    public string ItemType { get; private set; } = string.Empty;

    public Guid ItemId { get; private set; }

    public string? LotNo { get; private set; }

    public Guid? SeasonId { get; private set; }

    public Guid? GradeId { get; private set; }

    public DateOnly? ExpiryDate { get; private set; }

    public decimal Quantity { get; private set; }

    private StockBalance()
    {
        // EF Core cần ctor không tham số.
    }

    public static StockBalance Create(StockDimension dimension, DateOnly? expiryDate)
        => new()
        {
            WarehouseId = dimension.WarehouseId,
            ItemType = dimension.ItemType,
            ItemId = dimension.ItemId,
            LotNo = dimension.LotNo,
            SeasonId = dimension.SeasonId,
            GradeId = dimension.GradeId,
            ExpiryDate = expiryDate,
        };

    public StockDimension Dimension => new(WarehouseId, ItemType, ItemId, LotNo, SeasonId, GradeId);

    // Đổi tồn bằng một biến động có dấu; trả tồn sau. Hạn dùng của lô chỉ đặt khi chưa có (nhập vào lô chưa có hạn).
    public decimal Apply(decimal delta, DateOnly? expiryDate)
    {
        Quantity += delta;
        ExpiryDate ??= expiryDate;
        return Quantity;
    }
}

// Sổ biến động — bảng nong_nghiep.stock_ledger_entry, CHỈ THÊM (ADR-0180 quyết định 2): không đường sửa, xoá. Mỗi (dòng chứng từ, bộ chiều) một dòng kèm `balance_after`; chứng từ chốt sổ năm ghi hai dòng đối nhau.
public sealed class StockLedgerEntry : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid StockDocumentId { get; private set; }

    public Guid StockDocumentLineId { get; private set; }

    public Guid WarehouseId { get; private set; }

    public string ItemType { get; private set; } = string.Empty;

    public Guid ItemId { get; private set; }

    public string? LotNo { get; private set; }

    public Guid? SeasonId { get; private set; }

    public Guid? GradeId { get; private set; }

    public decimal QuantityDelta { get; private set; }

    public decimal BalanceAfter { get; private set; }

    public DateTimeOffset PostedAt { get; private set; }

    private StockLedgerEntry()
    {
        // EF Core cần ctor không tham số.
    }

    public static StockLedgerEntry Create(Guid documentId, Guid lineId, StockDimension dimension, decimal delta, decimal balanceAfter, DateTimeOffset postedAt)
        => new()
        {
            StockDocumentId = documentId,
            StockDocumentLineId = lineId,
            WarehouseId = dimension.WarehouseId,
            ItemType = dimension.ItemType,
            ItemId = dimension.ItemId,
            LotNo = dimension.LotNo,
            SeasonId = dimension.SeasonId,
            GradeId = dimension.GradeId,
            QuantityDelta = delta,
            BalanceAfter = balanceAfter,
            PostedAt = postedAt,
        };
}

// Dấu đã chốt sổ năm của (kho, năm tài chính) — bảng nong_nghiep.fiscal_year_close (ADR-0180 quyết định 6). Dòng không bao giờ xoá; duy nhất (đơn vị, kho, năm) là hàng rào cuối của "kết chuyển chạy lại
// không trùng". Chứng từ có ngày thuộc năm đã chốt của kho thì không ghi sổ được (KHO-TB-07).
public sealed class FiscalYearClose : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public string ItemKind { get; private set; } = string.Empty;

    public Guid WarehouseId { get; private set; }

    public int FiscalYear { get; private set; }

    public DateTimeOffset ClosedAt { get; private set; }

    public string? ClosedBy { get; private set; }

    // Bản tồn đầu kỳ năm sau do chính lượt kết chuyển này sinh.
    public Guid? OpeningBalanceId { get; private set; }

    private FiscalYearClose()
    {
        // EF Core cần ctor không tham số.
    }

    public static FiscalYearClose Create(string itemKind, Guid warehouseId, int fiscalYear, DateTimeOffset closedAt, string? closedBy, Guid? openingBalanceId)
        => new()
        {
            ItemKind = itemKind,
            WarehouseId = warehouseId,
            FiscalYear = fiscalYear,
            ClosedAt = closedAt,
            ClosedBy = closedBy,
            OpeningBalanceId = openingBalanceId,
        };
}
