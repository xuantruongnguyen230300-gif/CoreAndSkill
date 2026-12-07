using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;

namespace CoreAndSkill.Modules.NongNghiep.Application.Seasons;

// ---- Kế hoạch sản xuất (card docs/contracts/du-an/production-plans.md §0) -------------------------------------------------------------------------------------------------------------

// Ngày dự kiến theo công việc MẪU (P2-Q53): ngày bắt đầu mùa vụ + (ngày tương đối − 1). `TaskId` là id của công việc trong cây `Process`.
public sealed record PlanTaskDateDto(Guid TaskId, DateOnly PlannedStartDate, DateOnly PlannedEndDate);

// Danh sách và chi tiết dùng CHUNG một DTO: ba field cuối chỉ có ở chi tiết. Mùa vụ, quy trình, nhóm, số nông hộ/vườn/diện tích đọc ghép lúc truy vấn (KHSX-BR-02, KHSX-AC-02.4).
public sealed record ProductionPlanDto(
    Guid Id,
    string Name,
    Guid SeasonId,
    string SeasonName,
    string SeasonStatus,
    Guid ProductionGroupId,
    string? ProductionGroupName,
    Guid ProcessId,
    string? ProcessName,
    int ProcessVersionNo,
    DateOnly StartDate,
    DateOnly ExpectedEndDate,
    int HouseholdCount,
    int PlotCount,
    decimal AreaHa,
    decimal? ExpectedYield,
    string? YieldUnit,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    ProductionProcessDto? Process,
    IReadOnlyList<SeasonPlotDto>? Plots,
    IReadOnlyList<PlanTaskDateDto>? TaskDates);

public sealed record ProductionPlanSummaryDto(int PlanCount, int HouseholdCount, int PlotCount, decimal? ExpectedYield, string? YieldUnit, bool HasMultipleYieldUnits);

// ---- Kế hoạch chi phí (card cost-plans.md §1) ----------------------------------------------------------------------------------------------------------------------------------------

public sealed record MissingMaterialDto(string MaterialGroup, Guid MaterialId, string? MaterialCode, string? MaterialName);

public sealed record CostPlanDto(
    Guid Id,
    string Name,
    Guid SeasonId,
    string SeasonName,
    string SeasonStatus,
    Guid ProductionGroupId,
    string? ProductionGroupName,
    DateOnly StartDate,
    DateOnly ExpectedEndDate,
    decimal TotalEstimate,
    decimal LaborEstimate,
    decimal MaterialEstimate,
    int MissingPriceItemCount,
    int MissingLaborRateCount,
    int HouseholdCount,
    int PlotCount,
    decimal AreaHa,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    IReadOnlyList<MissingMaterialDto>? MissingMaterials);

public sealed record CostPlanSummaryDto(int PlanCount, decimal TotalEstimate, int HouseholdCount, int PlotCount);

public sealed record CostPlanLineDto(
    Guid Id,
    Guid TaskTemplateId,
    string TaskName,
    Guid PlotId,
    string? PlotCode,
    string? PlotName,
    Guid? HouseholdId,
    string? HouseholdName,
    string Kind,
    decimal? Quantity,
    decimal Amount,
    bool MissingPrice,
    int MissingPriceCount);

// ---- Lỗi, luật, tiêu chí --------------------------------------------------------------------------------------------------------------------------------------------------------------

public static class ProductionPlanErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.PRODUCTION_PLAN.NOT_FOUND", "Không tìm thấy kế hoạch sản xuất.", ErrorType.NotFound);
}

public static class CostPlanErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.COST_PLAN.NOT_FOUND", "Không tìm thấy kế hoạch chi phí.", ErrorType.NotFound);
}

public static class ProductionPlanRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist =
        ["name", "seasonName", "processName", "startDate", "expectedEndDate", "householdCount", "plotCount", "areaHa"];

    public const string DefaultSortBy = "startDate";
}

public static class CostPlanRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist =
        ["productionGroupName", "name", "seasonName", "startDate", "expectedEndDate", "totalEstimate", "householdCount", "plotCount", "areaHa"];

    public const string DefaultSortBy = "startDate";

    public static readonly IReadOnlyList<string> LineSortByAllowlist = ["taskName", "plotName", "kind", "amount"];

    public const string DefaultLineSortBy = "taskName";
}

// Khoảng From/To giao khoảng [bắt đầu, kết thúc dự kiến] của mùa vụ (P2-Q46).
public sealed record ProductionPlanSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    DateOnly? From,
    DateOnly? To,
    Guid? ProductionGroupId);

public sealed record CostPlanSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    DateOnly? From,
    DateOnly? To,
    Guid? ProductionGroupId,
    Guid? SeasonId);

public sealed record CostPlanLineCriteria(
    Guid CostPlanId,
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    string? Kind);

public interface IProductionPlanQueryService
{
    Task<PagedList<ProductionPlanDto>> SearchAsync(ProductionPlanSearchCriteria criteria, CancellationToken ct);

    Task<ProductionPlanSummaryDto> SummarizeAsync(ProductionPlanSearchCriteria criteria, CancellationToken ct);

    // Hàng kế hoạch (không `Process`, `Plots`, `TaskDates`); null khi không có hay ngoài phạm vi.
    Task<ProductionPlanDto?> FindByIdAsync(Guid id, CancellationToken ct);
}

public interface ICostPlanQueryService
{
    Task<PagedList<CostPlanDto>> SearchAsync(CostPlanSearchCriteria criteria, CancellationToken ct);

    Task<CostPlanSummaryDto> SummarizeAsync(CostPlanSearchCriteria criteria, CancellationToken ct);

    // Kèm `MissingMaterials`; null khi không có hay ngoài phạm vi.
    Task<CostPlanDto?> FindByIdAsync(Guid id, CancellationToken ct);

    Task<PagedList<CostPlanLineDto>> SearchLinesAsync(CostPlanLineCriteria criteria, CancellationToken ct);
}
