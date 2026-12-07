using System.Globalization;
using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Stock;

// Lõi chứng từ kho dùng chung vật tư (pha 3) và nông sản (pha 5) — ADR-0180 quyết định 1. Mọi miền giá trị ở đây là mã ASCII in hoa trên dây và trong database
// (docs/contracts/du-an/material-receipts.md §0). Cột `item_kind` phân biệt hai loại hàng; pha 5 chỉ thêm giá trị `PRODUCE` vào chính các bảng này, không chép lõi.
public static class StockItemKinds
{
    public const string Material = "MATERIAL";
    public const string Produce = "PRODUCE";

    public const int MaxLength = 10;

    public static readonly IReadOnlyList<string> All = [Material, Produce];
}

// Mặt hàng đa hình `item_type` + `item_id`, không khoá ngoại (ADR-0180 quyết định 1.2). Vật tư dùng đúng bốn mã đã có ở Ngân hàng giá; nông sản dùng AGRI_PRODUCT (pha 5).
public static class StockItemTypes
{
    public const string CropVariety = "CROP_VARIETY";
    public const string Pesticide = "PESTICIDE";
    public const string Fertilizer = "FERTILIZER";
    public const string Equipment = "EQUIPMENT";
    public const string AgriProduct = "AGRI_PRODUCT";

    public const int MaxLength = 30;

    public static readonly IReadOnlyList<string> MaterialTypes = [CropVariety, Pesticide, Fertilizer, Equipment];

    public static readonly IReadOnlyList<string> ProduceTypes = [AgriProduct];

    public static readonly IReadOnlyList<string> All = [.. MaterialTypes, .. ProduceTypes];

    public static bool IsOfKind(string itemKind, string? itemType)
        => itemType is not null && (itemKind == StockItemKinds.Material ? MaterialTypes : ProduceTypes).Contains(itemType);
}

public static class StockDocTypes
{
    public const string Receipt = "RECEIPT";
    public const string Issue = "ISSUE";
    public const string Transfer = "TRANSFER";

    public const int MaxLength = 10;

    public static readonly IReadOnlyList<string> All = [Receipt, Issue, Transfer];
}

// `PENDING_RECEIPT`, `REJECTED` dành cho điều chuyển nông sản (pha 5, ADR-0180 quyết định 5); vật tư chỉ dùng DRAFT, POSTED.
public static class StockDocStatuses
{
    public const string Draft = "DRAFT";
    public const string PendingReceipt = "PENDING_RECEIPT";
    public const string Posted = "POSTED";
    public const string Rejected = "REJECTED";

    public const int MaxLength = 20;

    public static readonly IReadOnlyList<string> All = [Draft, PendingReceipt, Posted, Rejected];
}

// Loại nghiệp vụ. Nhóm "tạo tay" theo spec (P3-Q12); nhóm còn lại do hệ thống sinh.
public static class StockBusinessTypes
{
    public const string Reinstate = "REINSTATE";
    public const string OtherIn = "OTHER_IN";
    public const string FromSupplier = "FROM_SUPPLIER";
    public const string FromGroup = "FROM_GROUP";
    public const string TransferIn = "TRANSFER_IN";
    public const string StocktakeIn = "STOCKTAKE_IN";
    public const string YearCloseIn = "YEAR_CLOSE_IN";
    public const string Opening = "OPENING";

    // Pha 5 — kho nông sản: nhập thu mua (chọn phiếu thu mua làm nguồn), nhập thu hoạch (chưa có luồng sinh).
    public const string PurchaseIn = "PURCHASE_IN";
    public const string HarvestIn = "HARVEST_IN";

    // Pha 5 — kho nông sản: xuất thu mua, xuất cho doanh nghiệp liên kết (không tạo tay, chưa có luồng sinh).
    public const string PurchaseOut = "PURCHASE_OUT";
    public const string ToDnlk = "TO_DNLK";

    public const string ToGroup = "TO_GROUP";
    public const string Disposal = "DISPOSAL";
    public const string Return = "RETURN";
    public const string ToHousehold = "TO_HOUSEHOLD";
    public const string TransferOut = "TRANSFER_OUT";
    public const string StocktakeOut = "STOCKTAKE_OUT";
    public const string YearCloseOut = "YEAR_CLOSE_OUT";
    public const string ReturnToSupplier = "RETURN_TO_SUPPLIER";
    public const string UseUp = "USE_UP";
    public const string OtherOut = "OTHER_OUT";

    // Phiếu điều chuyển có đúng một loại.
    public const string Transfer = "TRANSFER";

    public const int MaxLength = 30;

    public static readonly IReadOnlyList<string> UserReceipt = [Reinstate, OtherIn, FromSupplier];

    public static readonly IReadOnlyList<string> UserIssue = [ToGroup, Disposal, Return];

    // Kho nông sản: nhập lại, nhập khác tạo tay thuần; nhập thu mua tạo tay kèm chứng từ nguồn (card produce-receipts.md §0.1). Xuất: bốn loại tạo tay (NSXK-BR-03).
    public static readonly IReadOnlyList<string> UserReceiptProduce = [Reinstate, OtherIn, PurchaseIn];

    public static readonly IReadOnlyList<string> UserIssueProduce = [Disposal, UseUp, Return, OtherOut];

    public static readonly IReadOnlyList<string> AllReceipt = [Reinstate, OtherIn, FromSupplier, FromGroup, TransferIn, StocktakeIn, YearCloseIn, Opening, PurchaseIn, HarvestIn];

    public static readonly IReadOnlyList<string> AllIssue = [ToGroup, Disposal, Return, ToHousehold, TransferOut, StocktakeOut, YearCloseOut, ReturnToSupplier, UseUp, OtherOut, PurchaseOut, ToDnlk];

    // Bộ lọc danh sách theo loại hàng: nông sản không có loại cấp phát, nhà cung cấp, nông hộ.
    public static readonly IReadOnlyList<string> ProduceReceipt = [Reinstate, OtherIn, PurchaseIn, FromGroup, HarvestIn, TransferIn, StocktakeIn, YearCloseIn, Opening];

    public static readonly IReadOnlyList<string> ProduceIssue = [Disposal, UseUp, Return, OtherOut, PurchaseOut, ToDnlk, TransferOut, StocktakeOut, YearCloseOut];

    public static readonly IReadOnlyList<string> All = [.. AllReceipt, .. AllIssue, Transfer];
}

public static class StockOriginTypes
{
    public const string Stocktake = "STOCKTAKE";
    public const string Requisition = "REQUISITION";
    public const string OpeningBalance = "OPENING_BALANCE";
    public const string YearClose = "YEAR_CLOSE";

    // Pha 5: phiếu nhập thu mua lấy phiếu thu mua (COMPLETED) làm chứng từ nguồn.
    public const string PurchaseOrder = "PURCHASE_ORDER";

    public const int MaxLength = 20;

    public static readonly IReadOnlyList<string> All = [Stocktake, Requisition, OpeningBalance, YearClose, PurchaseOrder];
}

// Nguồn nhập / đối tượng giao của phiếu nhập nông sản (NSNK-AC-01.3): đại lý, nông hộ liên kết, nhà cung cấp hay đối tác ngoài. Chỉ phiếu nhập có.
public static class StockSourceParties
{
    public const string Agent = "AGENT";
    public const string LinkedHousehold = "LINKED_HOUSEHOLD";
    public const string ExternalSupplier = "EXTERNAL_SUPPLIER";

    public const int MaxLength = 20;

    public static readonly IReadOnlyList<string> All = [Agent, LinkedHousehold, ExternalSupplier];
}

public static class StockRecipientTypes
{
    public const string ProductionGroup = "PRODUCTION_GROUP";
    public const string Household = "HOUSEHOLD";

    public const int MaxLength = 20;

    public static readonly IReadOnlyList<string> All = [ProductionGroup, Household];
}

public static class WarehouseTypes
{
    public const string Physical = "PHYSICAL";
    public const string Virtual = "VIRTUAL";

    public const int MaxLength = 10;

    public static readonly IReadOnlyList<string> All = [Physical, Virtual];
}

// Các loại chứng từ có khuôn số riêng trong `document_numbering` — bốn loại của màn cấu hình (VTCH-BR-05). Khác StockDocTypes ở STOCKTAKE (đợt kiểm kê không phải chứng từ kho).
public static class NumberingDocTypes
{
    public const string Receipt = "RECEIPT";
    public const string Issue = "ISSUE";
    public const string Transfer = "TRANSFER";
    public const string Stocktake = "STOCKTAKE";

    public const int MaxLength = 20;

    public static readonly IReadOnlyList<string> All = [Receipt, Issue, Transfer, Stocktake];

    public static string DefaultPrefix(string docType) => docType switch
    {
        Receipt => "PNK",
        Issue => "PXK",
        Transfer => "PDCK",
        _ => "PKK",
    };
}

// Khoá bộ đếm — mỗi loại mã một `sequence_key` (ADR-0180 quyết định 4.6). Loại không có màn cấu hình dùng khuôn mặc định `<tiền tố>-<năm><số 4 chữ số>` reset theo năm (P3-Q15).
public static class SequenceKeys
{
    public static string For(string itemKind, string kind) => $"{itemKind}:{kind}";

    public const string Warehouse = "WAREHOUSE";
    public const string Opening = "OPENING";
    public const string Requisition = "REQUISITION";
    public const string PurchaseOrder = "PURCHASE_ORDER";
    public const string SaleRequest = "SALE_REQUEST";

    // Mã kế hoạch kiểm soát `KS-nnnn` — không gắn loại hàng, không reset (KS-BR-03).
    public const string ControlPlan = "CONTROL_PLAN";

    public const int MaxLength = 40;
    public const int PeriodMaxLength = 10;

    // Tiền tố của loại không có màn cấu hình.
    public const string OpeningPrefix = "TDK";
    public const string RequisitionPrefix = "YCCP";
}

public static class NumberingChoices
{
    public const string ResetMonth = "MONTH";
    public const string ResetYear = "YEAR";
    public const string YearLong = "yyyy";
    public const string YearShort = "yy";
    public const string CodeAuto = "AUTO";
    public const string CodeManual = "MANUAL";

    public static readonly IReadOnlyList<string> ResetPeriods = [ResetMonth, ResetYear];

    public static readonly IReadOnlyList<string> YearFormats = [YearLong, YearShort];

    public static readonly IReadOnlyList<string> CodeModes = [CodeAuto, CodeManual];

    // Bốn dấu phân cách của nguồn (VTCH-US-02); rỗng = không dùng.
    public static readonly IReadOnlyList<string> Separators = ["-", "/", ".", ""];

    public const int PrefixMaxLength = 10;
    public const int SeparatorMaxLength = 1;
    public const int MinDigits = 1;
    public const int MaxDigits = 10;
    public const int MinMaxLength = 5;
    public const int MaxMaxLength = 50;
}

// Quy tắc in mã — hàm THUẦN, không đọc bộ đếm (cột Xem trước của màn cấu hình dùng đúng hàm này với số 1; KHO-AC-03.1). Định dạng (ADR-0180 quyết định 4.3): các đoạn
// [tiền tố, kỳ khi bật reset, số thứ tự đệm 0 tới `Digits`] nối bằng `Separator`; kỳ = `MM` + dấu phân cách chu kỳ + năm theo định dạng khi reset tháng, chỉ năm khi reset năm.
// Số vượt số chữ số được in đủ, không cắt (KHO-AC-03.1d).
public sealed record NumberFormatRule(
    string Prefix,
    string Separator,
    int Digits,
    bool ResetEnabled,
    string? ResetPeriod,
    string? CycleSeparator,
    string? YearFormat);

public static class DocumentNumberFormat
{
    // Khoá kỳ của bộ đếm: yyyyMM khi reset tháng, yyyy khi reset năm, `-` khi không reset.
    public static string PeriodKey(bool resetEnabled, string? resetPeriod, DateOnly today)
        => !resetEnabled
            ? "-"
            : resetPeriod == NumberingChoices.ResetMonth
                ? today.ToString("yyyyMM", CultureInfo.InvariantCulture)
                : today.ToString("yyyy", CultureInfo.InvariantCulture);

    public static string Format(NumberFormatRule rule, DateOnly today, long number)
    {
        var segments = new List<string> { rule.Prefix };

        if (rule.ResetEnabled)
        {
            var year = today.ToString(rule.YearFormat == NumberingChoices.YearShort ? "yy" : "yyyy", CultureInfo.InvariantCulture);
            segments.Add(rule.ResetPeriod == NumberingChoices.ResetMonth
                ? today.ToString("MM", CultureInfo.InvariantCulture) + (rule.CycleSeparator ?? string.Empty) + year
                : year);
        }

        segments.Add(number.ToString(CultureInfo.InvariantCulture).PadLeft(rule.Digits, '0'));
        return string.Join(rule.Separator, segments);
    }

    // Khuôn mặc định của loại không có màn cấu hình: `<tiền tố>-<năm><năm chữ số>`, reset theo năm (P3-Q15).
    public static readonly Func<string, NumberFormatRule> DefaultYearly = prefix => new(prefix, "-", 4, true, NumberingChoices.ResetYear, string.Empty, NumberingChoices.YearLong);
}

// Lỗi của lõi mà chính entity trả ra — cùng project với nơi trả (docs/quy-uoc/be-entity-domain.md §3.3). BusinessRule, không Validation: lỗi nhập liệu người dùng thấy do validator bắt trước.
public static class StockDomainErrors
{
    public static readonly Error ItemKindInvalid = new(
        "NONGNGHIEP.STOCK.ITEM_KIND_INVALID", "Loại hàng không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error QuantityInvalid = new(
        "NONGNGHIEP.STOCK.QUANTITY_INVALID", "Số lượng phải lớn hơn 0 và không quá 4 chữ số thập phân.", ErrorType.BusinessRule);

    public static readonly Error LineInvalid = new(
        "NONGNGHIEP.STOCK.LINE_INVALID", "Dòng chứng từ không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error ItemTypeInvalid = new(
        "NONGNGHIEP.STOCK.ITEM_TYPE_INVALID", "Loại mặt hàng không thuộc loại hàng của kho.", ErrorType.BusinessRule);
}
