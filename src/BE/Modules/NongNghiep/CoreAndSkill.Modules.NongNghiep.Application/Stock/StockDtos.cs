using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Attachments;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;

namespace CoreAndSkill.Modules.NongNghiep.Application.Stock;

// ---- Hình dạng trên dây (docs/contracts/du-an/material-receipts.md và các card material-* cùng thư mục §1) --------------------------------------------------------------------------------------------------------------------------------------------

public sealed record NumberingItemDto(string DocType, string? DisplayName, string Prefix, string Preview);

public sealed record NumberingDto(
    bool ResetEnabled,
    string? ResetPeriod,
    string? CycleSeparator,
    string? YearFormat,
    string Separator,
    int Digits,
    int MaxLength,
    IReadOnlyList<NumberingItemDto> Items);

public sealed record WarehouseConfigDto(
    string ItemKind,
    string CompanyWarehouseType,
    string GroupWarehouseType,
    string HouseholdWarehouseType,
    string WarehouseCodeMode,
    string? WarehouseCodePrefix,
    string WarehouseCodeSeparator,
    int WarehouseCodeDigits,
    int WarehouseCodeMaxLength,
    string? WarehouseCodePreview,
    int FiscalYearStartMonth,
    int FiscalYearStartDay,
    bool AllowNegativeStock,
    bool TrackByLot,
    bool AllowNegativeByLot,
    bool TrackExpiry,
    int? ExpiryWarningDays,
    bool TrackBySeason,
    bool AllowNegativeBySeason,
    bool TrackByGrade,
    bool UseGroupWarehouse,
    NumberingDto Numbering,
    IReadOnlyList<string> LockedSwitches,
    string Version,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy);

public sealed record WarehouseDto(
    Guid Id,
    string ItemKind,
    string Code,
    string Name,
    string WarehouseType,
    Guid? ProductionGroupId,
    string? ProductionGroupName,
    AddressDto? Address,
    Guid? ResponsibleUserId,
    string? ResponsibleUserName,
    decimal? AreaM2,
    decimal? CapacityTons,
    string? Description,
    bool IsActive,
    bool HasStock,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

public sealed record StockBalanceDto(
    Guid WarehouseId,
    string ItemType,
    Guid ItemId,
    string ItemCode,
    string ItemName,
    string BaseUnit,
    string? LotNo,
    DateOnly? ExpiryDate,
    bool IsExpiringSoon,
    Guid? SeasonId,
    decimal Quantity,
    Guid? GradeId = null, string? GradeName = null, string? GradeParentName = null);

public sealed record GeneratedDocumentDto(Guid Id, string DocType, string DocNo, string? Status = null);

public sealed record StockDocumentLineDto(
    Guid Id,
    int LineNo,
    Guid? WarehouseId,
    string? WarehouseCode,
    string? WarehouseName,
    Guid? CounterWarehouseId,
    string? CounterWarehouseCode,
    string? CounterWarehouseName,
    string ItemType,
    Guid ItemId,
    string ItemCode,
    string ItemName,
    string BaseUnit,
    string Unit,
    decimal Quantity,
    decimal BaseQuantity,
    string? LotNo,
    DateOnly? ExpiryDate,
    Guid? SeasonId,
    string? Reason,
    decimal? Available,
    Guid? GradeId = null, string? GradeName = null, string? GradeParentName = null);

public sealed record StockDocumentDto(
    Guid Id,
    string ItemKind,
    string DocType,
    string BusinessType,
    string Status,
    string DocNo,
    DateOnly DocDate,
    string? Note,
    bool IsSystemGenerated,
    Guid? SourceDocumentId,
    string? SourceDocNo,
    string? OriginType,
    Guid? OriginId,
    string? RecipientType,
    Guid? RecipientId,
    string? RecipientName,
    int LineCount,
    DateTimeOffset? PostedAt,
    string? PostedBy,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version,
    IReadOnlyList<StockDocumentLineDto>? Lines,
    IReadOnlyList<GeneratedDocumentDto>? GeneratedDocuments,
    string? SourceParty = null,
    string? RejectReason = null,
    Guid? WarehouseId = null,
    string? WarehouseCode = null,
    string? WarehouseName = null,
    Guid? WarehouseResponsibleUserId = null,
    string? WarehouseResponsibleUserName = null,
    bool IsReceiveResponsible = false,
    decimal TotalQuantity = 0m,
    string? TotalUnit = null,
    IReadOnlyList<AttachmentDto>? Attachments = null);

public sealed record StockDocumentCreatedDto(Guid Id, string DocNo);

public sealed record OpeningStockLineDto(
    Guid Id, int LineNo, string ItemType, Guid ItemId, string ItemCode, string ItemName, string BaseUnit, string Unit, decimal Quantity, string? LotNo, DateOnly? ExpiryDate, Guid? SeasonId, Guid? GradeId = null, string? GradeName = null, string? GradeParentName = null);

public sealed record OpeningStockDto(
    Guid Id,
    string DocNo,
    Guid WarehouseId,
    string? WarehouseCode,
    string? WarehouseName,
    Guid? ResponsibleUserId,
    string? ResponsibleUserName,
    int FiscalYear,
    string Origin,
    string Status,
    DateTimeOffset DeclaredAt,
    DateTimeOffset? ClosedAt,
    string? ClosedBy,
    string? Note,
    int LineCount,
    Guid? StockDocumentId,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version,
    IReadOnlyList<OpeningStockLineDto>? Lines,
    IReadOnlyList<AttachmentDto>? Attachments = null);

public sealed record StocktakeLineDto(
    Guid Id,
    int LineNo,
    string ItemType,
    Guid ItemId,
    string ItemCode,
    string ItemName,
    string BaseUnit,
    string? LotNo,
    DateOnly? ExpiryDate,
    Guid? SeasonId,
    decimal BookQuantity,
    decimal ActualQuantity,
    decimal Difference,
    string? Reason,
    Guid? GradeId = null, string? GradeName = null, string? GradeParentName = null);

public sealed record StocktakeDto(
    Guid Id,
    string DocNo,
    string Name,
    Guid WarehouseId,
    string? WarehouseCode,
    string? WarehouseName,
    DateTimeOffset StocktakeAt,
    string? Note,
    string Status,
    int LineCount,
    DateTimeOffset? BalancedAt,
    string? BalancedBy,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version,
    IReadOnlyList<StocktakeLineDto>? Lines,
    IReadOnlyList<GeneratedDocumentDto>? GeneratedDocuments,
    Guid? ResponsibleUserId = null,
    string? ResponsibleUserName = null,
    IReadOnlyList<AttachmentDto>? Attachments = null);

public sealed record StocktakeBookLineDto(
    string ItemType, Guid ItemId, string ItemCode, string ItemName, string BaseUnit, string? LotNo, DateOnly? ExpiryDate, Guid? SeasonId, decimal BookQuantity, Guid? GradeId = null, string? GradeName = null, string? GradeParentName = null);

public sealed record RequisitionLineDto(Guid Id, int LineNo, string ItemType, Guid ItemId, string ItemCode, string ItemName, string Unit, decimal Quantity);

public sealed record RequisitionDto(
    Guid Id,
    string DocNo,
    Guid HouseholdId,
    string? HouseholdCode,
    string? HouseholdName,
    DateOnly RequestDate,
    string Status,
    string? Note,
    Guid? DiseaseDiaryId,
    int LineCount,
    string? ApprovedBy,
    DateTimeOffset? ApprovedAt,
    string? RejectReason,
    Guid? IssueDocumentId,
    string? IssueDocNo,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    IReadOnlyList<RequisitionLineDto>? Lines);

// ---- Tiêu chí danh sách đã qua kiểm ---------------------------------------------------------------------------------------------------------------------------------------------------------------------

public sealed record WarehouseSearchCriteria(
    string ItemKind, int Page, int PageSize, string SortBy, bool SortDescending, string? SearchText, bool? IsActive, Guid? ResponsibleUserId, Guid? ProductionGroupId);

public sealed record StockDocumentSearchCriteria(
    string ItemKind,
    string DocType,
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    IReadOnlyList<string> BusinessTypes,
    IReadOnlyList<string> Statuses,
    DateOnly? DocDateFrom,
    DateOnly? DocDateTo,
    bool? IsSystemGenerated,
    Guid? WarehouseId);

public sealed record OpeningStockSearchCriteria(
    string ItemKind,
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    int? FiscalYear,
    IReadOnlyList<string> Origins,
    IReadOnlyList<string> Statuses,
    Guid? WarehouseId,
    Guid? ResponsibleUserId);

public sealed record StocktakeSearchCriteria(
    string ItemKind,
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    IReadOnlyList<Guid> WarehouseIds,
    IReadOnlyList<string> Statuses);

public sealed record RequisitionSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    IReadOnlyList<string> Statuses,
    Guid? HouseholdId,
    DateOnly? RequestDateFrom,
    DateOnly? RequestDateTo);

// ---- Repository và dịch vụ truy vấn --------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Repository KHÔNG SaveChanges (docs/quy-uoc/be-cqrs-handler.md §3.1). Bộ lọc đơn vị, xoá mềm, phạm vi nông hộ/nhóm áp tự động qua DbContext.

public interface IWarehouseRepository
{
    Task AddAsync(Warehouse warehouse, CancellationToken ct);

    // Bản ghi được theo dõi; null khi không có, đã xoá, đơn vị khác, sai loại hàng hay ngoài phạm vi nhóm.
    Task<Warehouse?> FindByIdAsync(string itemKind, Guid id, CancellationToken ct);

    void SetExpectedVersion(Warehouse warehouse, uint version);

    // Mã (đã cắt khoảng trắng) trùng một kho CHƯA XOÁ khác của (đơn vị, loại hàng), không phân biệt hoa thường. Nhìn TOÀN đơn vị — bỏ bộ lọc phạm vi nhóm.
    Task<bool> CodeTakenAsync(string itemKind, string code, Guid? excludeId, CancellationToken ct);

    Task<(int BalanceCount, int DocumentLineCount)> CountUsageAsync(Guid warehouseId, CancellationToken ct);
}

public interface IWarehouseQueryService
{
    Task<PagedList<WarehouseDto>> SearchAsync(WarehouseSearchCriteria criteria, CancellationToken ct);

    Task<WarehouseDto?> FindByIdAsync(string itemKind, Guid id, CancellationToken ct);

    // null khi kho không có.
    Task<IReadOnlyList<StockBalanceDto>?> ListBalancesAsync(
        string itemKind, Guid warehouseId, string? itemType, Guid? itemId, string? lotNo, Guid? seasonId, Guid? gradeId, bool positiveOnly, CancellationToken ct);

    // Mọi dòng tồn khác 0 của kho — cho `book-data` của kiểm kê (null khi kho không có).
    Task<IReadOnlyList<StocktakeBookLineDto>?> ListBookDataAsync(string itemKind, Guid warehouseId, string? itemType, CancellationToken ct);
}

public interface IStockDocumentRepository
{
    Task AddAsync(StockDocument document, CancellationToken ct);

    // Bản ghi kèm dòng, được theo dõi; null khi không có, đã xoá, sai loại hàng hay loại phiếu.
    Task<StockDocument?> FindByIdAsync(string itemKind, string docType, Guid id, CancellationToken ct);

    void SetExpectedVersion(StockDocument document, uint version);
}

public interface IStockDocumentQueryService
{
    Task<PagedList<StockDocumentDto>> SearchAsync(StockDocumentSearchCriteria criteria, CancellationToken ct);

    Task<StockDocumentDto?> FindByIdAsync(string itemKind, string docType, Guid id, CancellationToken ct);
}

public interface IOpeningStockRepository
{
    Task AddAsync(OpeningBalance opening, CancellationToken ct);

    Task<OpeningBalance?> FindByIdAsync(string itemKind, Guid id, CancellationToken ct);

    void SetExpectedVersion(OpeningBalance opening, uint version);

    // Bản (kho, năm) CHƯA XOÁ — kiểm trùng; trả loại và trạng thái để chọn lỗi.
    Task<bool> ExistsAsync(string itemKind, Guid warehouseId, int fiscalYear, CancellationToken ct);

    // Kho đã có dòng của chứng từ ĐÃ GHI SỔ (VTTK-AC-01.10).
    Task<bool> WarehouseHasPostedActivityAsync(Guid warehouseId, CancellationToken ct);
}

public sealed record CarryForwardPreview(IReadOnlyList<CarryForwardEligibleWarehouse> Eligible, int IneligibleCount, int AlreadyClosedCount);

public sealed record CarryForwardEligibleWarehouse(Guid WarehouseId, string WarehouseCode, string WarehouseName);

public interface IOpeningStockQueryService
{
    Task<PagedList<OpeningStockDto>> SearchAsync(OpeningStockSearchCriteria criteria, CancellationToken ct);

    Task<OpeningStockDto?> FindByIdAsync(string itemKind, Guid id, CancellationToken ct);

    Task<CarryForwardPreview> PreviewCarryForwardAsync(string itemKind, int fromYear, CancellationToken ct);
}

public interface IStocktakeRepository
{
    Task AddAsync(Stocktake stocktake, CancellationToken ct);

    Task<Stocktake?> FindByIdAsync(string itemKind, Guid id, CancellationToken ct);

    void SetExpectedVersion(Stocktake stocktake, uint version);

    // Mã đợt IN_PROGRESS khác của kho; null khi không có (VTKK-BR-04).
    Task<string?> FindActiveDocNoAsync(Guid warehouseId, Guid? excludeId, CancellationToken ct);
}

public interface IStocktakeQueryService
{
    Task<PagedList<StocktakeDto>> SearchAsync(StocktakeSearchCriteria criteria, CancellationToken ct);

    Task<StocktakeDto?> FindByIdAsync(string itemKind, Guid id, CancellationToken ct);
}

public sealed record RequisitionHouseholdState(Guid Id, bool IsActive);

public sealed record RequisitionDiaryState(Guid Id, Guid HouseholdId, string RequisitionStatus);

public interface IRequisitionRepository
{
    Task AddAsync(MaterialRequisition requisition, CancellationToken ct);

    // Khoá dòng phiếu FOR UPDATE rồi nạp kèm dòng (theo dõi); null khi không có, đã xoá, hộ khác (tài khoản liên kết). Duyệt, từ chối hai người cùng lúc: người sau thấy ALREADY_PROCESSED.
    Task<MaterialRequisition?> LockAndFindAsync(Guid id, CancellationToken ct);

    // Hộ trong phạm vi người gọi; null khi không có.
    Task<RequisitionHouseholdState?> FindHouseholdAsync(Guid householdId, CancellationToken ct);

    // Nhật ký dịch bệnh theo dõi được để đổi trạng thái yêu cầu cấp phát; null khi không có / ngoài phạm vi.
    Task<CoreAndSkill.Modules.NongNghiep.Domain.DiseaseDiaries.DiseaseDiary?> FindDiaryAsync(Guid diaryId, CancellationToken ct);
}

public interface IRequisitionQueryService
{
    Task<PagedList<RequisitionDto>> SearchAsync(RequisitionSearchCriteria criteria, CancellationToken ct);

    Task<RequisitionDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
