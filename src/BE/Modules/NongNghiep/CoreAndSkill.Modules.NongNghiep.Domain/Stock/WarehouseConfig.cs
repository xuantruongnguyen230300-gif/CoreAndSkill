using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Stock;

// Cấu hình kho của một (đơn vị, loại hàng) — bảng nong_nghiep.warehouse_config (ADR-0180 quyết định 2, 7; spec vat-tu-cau-hinh-kho §3–§4; card material-warehouse-config.md). Một dòng cho mỗi
// (đơn vị, loại hàng), tạo lần đầu khi người dùng lưu màn cấu hình; chưa có dòng thì mọi nơi đọc `CreateDefault` (KHO-BR-18): MỌI công tắc tắt, ngày bắt đầu năm tài chính 01/01, kho công ty
// vật lý, mã kho tự động tiền tố KHO. Công tắc đổi BỘ CHIỀU tồn (lô, mùa vụ, phân loại) khoá khi loại hàng đã có chứng từ POSTED — việc đó cần đọc bảng khác nên là của handler.
// Công tắc phân loại sản phẩm (chỉ nông sản) để pha 5 thêm cùng migration của nó.
public sealed class WarehouseConfig : BaseEntity, ITenantScoped
{
    public const int MaxExpiryWarningDays = 3650;

    public Guid TenantId { get; init; }

    public string ItemKind { get; private set; } = string.Empty;

    public string CompanyWarehouseType { get; private set; } = WarehouseTypes.Physical;

    public string WarehouseCodeMode { get; private set; } = NumberingChoices.CodeAuto;

    public string? WarehouseCodePrefix { get; private set; } = "KHO";

    public string WarehouseCodeSeparator { get; private set; } = "-";

    public int WarehouseCodeDigits { get; private set; } = 3;

    public int WarehouseCodeMaxLength { get; private set; } = 20;

    public int FiscalYearStartMonth { get; private set; } = 1;

    public int FiscalYearStartDay { get; private set; } = 1;

    public bool AllowNegativeStock { get; private set; }

    public bool TrackByLot { get; private set; }

    public bool AllowNegativeByLot { get; private set; }

    public bool TrackExpiry { get; private set; }

    public int? ExpiryWarningDays { get; private set; }

    public bool TrackBySeason { get; private set; }

    public bool AllowNegativeBySeason { get; private set; }

    // Pha 5, chỉ kho nông sản: chiều phân loại sản phẩm của tồn (KHO-BR-22) và công tắc "Sử dụng kho nhóm sản xuất" (NSCH-US-01). Vật tư luôn false.
    public bool TrackByGrade { get; private set; }

    public bool UseGroupWarehouse { get; private set; }

    public uint Version { get; private set; }

    private WarehouseConfig()
    {
        // EF Core cần ctor không tham số.
    }

    // Giá trị mặc định của đơn vị chưa mở màn cấu hình — đối tượng KHÔNG được thêm vào DbContext cho tới lúc người dùng lưu.
    public static WarehouseConfig CreateDefault(string itemKind) => new() { ItemKind = itemKind };

    // Ngày bắt đầu năm tài chính hợp lệ: tháng 1–12, ngày có trong tháng đó (xét năm không nhuận — 29/02 không hợp lệ).
    public static bool IsValidFiscalStart(int month, int day)
        => month is >= 1 and <= 12 && day >= 1 && day <= DateTime.DaysInMonth(2001, month);

    public Result Apply(
        string companyWarehouseType,
        string warehouseCodeMode,
        string? warehouseCodePrefix,
        string warehouseCodeSeparator,
        int warehouseCodeDigits,
        int warehouseCodeMaxLength,
        int fiscalYearStartMonth,
        int fiscalYearStartDay,
        bool allowNegativeStock,
        bool trackByLot,
        bool allowNegativeByLot,
        bool trackExpiry,
        int? expiryWarningDays,
        bool trackBySeason,
        bool allowNegativeBySeason,
        bool trackByGrade = false,
        bool useGroupWarehouse = false)
    {
        if (!WarehouseTypes.All.Contains(companyWarehouseType)
            || !NumberingChoices.CodeModes.Contains(warehouseCodeMode)
            || !NumberingChoices.Separators.Contains(warehouseCodeSeparator)
            || warehouseCodeDigits is < NumberingChoices.MinDigits or > NumberingChoices.MaxDigits
            || warehouseCodeMaxLength is < NumberingChoices.MinMaxLength or > NumberingChoices.MaxMaxLength
            || !IsValidFiscalStart(fiscalYearStartMonth, fiscalYearStartDay))
        {
            return Result.Failure(WarehouseConfigDomainErrors.ValueInvalid);
        }

        var prefix = TextNormalizer.NormalizeOptional(warehouseCodePrefix);
        if (warehouseCodeMode == NumberingChoices.CodeAuto && (prefix is null || prefix.Length > NumberingChoices.PrefixMaxLength))
            return Result.Failure(WarehouseConfigDomainErrors.ValueInvalid);

        if (trackExpiry && expiryWarningDays is null or < 1 or > MaxExpiryWarningDays)
            return Result.Failure(WarehouseConfigDomainErrors.ExpiryWarningInvalid);

        CompanyWarehouseType = companyWarehouseType;
        WarehouseCodeMode = warehouseCodeMode;
        WarehouseCodePrefix = prefix;
        WarehouseCodeSeparator = warehouseCodeSeparator;
        WarehouseCodeDigits = warehouseCodeDigits;
        WarehouseCodeMaxLength = warehouseCodeMaxLength;
        FiscalYearStartMonth = fiscalYearStartMonth;
        FiscalYearStartDay = fiscalYearStartDay;
        AllowNegativeStock = allowNegativeStock;
        TrackByLot = trackByLot;
        AllowNegativeByLot = allowNegativeByLot;
        TrackExpiry = trackExpiry;
        ExpiryWarningDays = trackExpiry ? expiryWarningDays : null;
        TrackBySeason = trackBySeason;
        AllowNegativeBySeason = allowNegativeBySeason;
        TrackByGrade = trackByGrade;
        UseGroupWarehouse = useGroupWarehouse;
        return Result.Success();
    }

    // Xuất âm kho chỉ được khi MỌI công tắc áp cho bộ chiều đều bật: chung; theo lô khi đang theo dõi lô; theo mùa vụ khi đang theo dõi mùa vụ (KHO-AC-02.4a/02.4b).
    // Kho nông sản không có công tắc âm theo mùa vụ (NSCH-US-03): chiều mùa vụ không bị công tắc nào chặn thêm.
    public bool NegativeAllowed => AllowNegativeStock && (!TrackByLot || AllowNegativeByLot) && (ItemKind == StockItemKinds.Produce || !TrackBySeason || AllowNegativeBySeason);

    // Năm tài chính chứa `date`: năm tính từ ngày bắt đầu — ngày trước ngày bắt đầu của năm dương lịch thuộc năm tài chính trước (VTTK-BR-03).
    public int FiscalYearOf(DateOnly date)
        => date < new DateOnly(date.Year, FiscalYearStartMonth, FiscalYearStartDay) ? date.Year - 1 : date.Year;

    public DateOnly FiscalYearStart(int fiscalYear) => new(fiscalYear, FiscalYearStartMonth, FiscalYearStartDay);

    public DateOnly FiscalYearEnd(int fiscalYear) => FiscalYearStart(fiscalYear + 1).AddDays(-1);
}

// Khuôn số của MỘT loại phiếu — bảng nong_nghiep.document_numbering, duy nhất (đơn vị, loại hàng, loại phiếu). Phần Mã phiếu (reset, dấu phân cách, số chữ số, độ dài tối đa) chung cho cả bốn loại
// nên lặp ở mỗi dòng; riêng tiền tố và tên hiển thị khác nhau (VTCH-US-02). `DisplayName` null = nhãn mặc định do FE dịch (BE không giữ câu hiển thị — luật R8).
public sealed class DocumentNumbering : BaseEntity, ITenantScoped
{
    public const int DisplayNameMaxLength = 100;

    public Guid TenantId { get; init; }

    public string ItemKind { get; private set; } = string.Empty;

    public string DocType { get; private set; } = string.Empty;

    public string? DisplayName { get; private set; }

    public string Prefix { get; private set; } = string.Empty;

    public string Separator { get; private set; } = string.Empty;

    public int Digits { get; private set; } = 3;

    public int MaxLength { get; private set; } = 20;

    public bool ResetEnabled { get; private set; }

    public string? ResetPeriod { get; private set; }

    public string? CycleSeparator { get; private set; }

    public string? YearFormat { get; private set; }

    private DocumentNumbering()
    {
        // EF Core cần ctor không tham số.
    }

    public static DocumentNumbering CreateDefault(string itemKind, string docType)
        => new() { ItemKind = itemKind, DocType = docType, Prefix = NumberingDocTypes.DefaultPrefix(docType) };

    public NumberFormatRule ToRule() => new(Prefix, Separator, Digits, ResetEnabled, ResetPeriod, CycleSeparator, YearFormat);

    public Result Apply(
        string? displayName,
        string prefix,
        string separator,
        int digits,
        int maxLength,
        bool resetEnabled,
        string? resetPeriod,
        string? cycleSeparator,
        string? yearFormat)
    {
        var normalizedPrefix = TextNormalizer.TrimCode(prefix);
        var name = TextNormalizer.NormalizeOptional(displayName);

        if (normalizedPrefix.Length == 0
            || normalizedPrefix.Length > NumberingChoices.PrefixMaxLength
            || !NumberingChoices.Separators.Contains(separator)
            || digits is < NumberingChoices.MinDigits or > NumberingChoices.MaxDigits
            || maxLength is < NumberingChoices.MinMaxLength or > NumberingChoices.MaxMaxLength
            || name is { Length: > DisplayNameMaxLength })
        {
            return Result.Failure(WarehouseConfigDomainErrors.ValueInvalid);
        }

        if (resetEnabled
            && (!NumberingChoices.ResetPeriods.Contains(resetPeriod ?? string.Empty)
                || !NumberingChoices.YearFormats.Contains(yearFormat ?? string.Empty)
                || !NumberingChoices.Separators.Contains(cycleSeparator ?? string.Empty)))
        {
            return Result.Failure(WarehouseConfigDomainErrors.ValueInvalid);
        }

        DisplayName = name;
        Prefix = normalizedPrefix;
        Separator = separator;
        Digits = digits;
        MaxLength = maxLength;
        ResetEnabled = resetEnabled;
        ResetPeriod = resetEnabled ? resetPeriod : null;
        CycleSeparator = resetEnabled ? cycleSeparator ?? string.Empty : null;
        YearFormat = resetEnabled ? yearFormat : null;
        return Result.Success();
    }
}

// Bộ đếm số chứng từ — bảng nong_nghiep.document_sequence (ADR-0180 quyết định 4). Dòng chỉ được ghi bằng MỘT câu `INSERT … ON CONFLICT … DO UPDATE … RETURNING` thô trong giao dịch tạo chứng từ
// (StockNumbering) — EF không bao giờ thêm, sửa hay xoá dòng này; entity có mặt để model và migration biết bảng. Dòng không bao giờ xoá; xoá mềm nháp KHÔNG trả số về bộ đếm. Cùng khuôn
// docs/wiki-core/be/20-sinh-ma-nghiep-vu.md §2 để một ngày đưa lên Core là dời bảng.
public sealed class DocumentSequence : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public string SequenceKey { get; private set; } = string.Empty;

    public string PeriodKey { get; private set; } = string.Empty;

    public long LastValue { get; private set; }

    private DocumentSequence()
    {
        // EF Core cần ctor không tham số.
    }
}

public static class WarehouseConfigDomainErrors
{
    public static readonly Error ValueInvalid = new(
        "NONGNGHIEP.WAREHOUSE_CONFIG.VALUE_INVALID", "Giá trị cấu hình kho không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error ExpiryWarningInvalid = new(
        "NONGNGHIEP.WAREHOUSE_CONFIG.EXPIRY_WARNING_INVALID", "Số ngày cảnh báo hết hạn phải là số nguyên dương.", ErrorType.BusinessRule);
}
