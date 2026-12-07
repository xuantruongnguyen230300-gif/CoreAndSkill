using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.PriceBank;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Seasons;

// Phần chung của hai dịch vụ đọc kế hoạch: bộ lọc khoảng ngày GIAO (P2-Q46), điều kiện nhìn thấy theo phạm vi nông hộ và ba số tính từ vườn của mùa vụ. Kế hoạch là bản ghi cấp nhóm — bộ lọc IProductionGroupOwned giữ kế hoạch
// của nhóm mình cho tài khoản liên kết; điều kiện thêm ở đây giữ đúng tinh thần MV-BR-12: chỉ kế hoạch của mùa vụ CÓ VƯỜN CỦA HỘ MÌNH, số liệu chỉ cộng vườn của hộ mình (season_plot đã bị bộ lọc nông hộ giữ đúng dòng).
internal static class PlanQueryParts
{
    public static IQueryable<Season> VisibleSeasons(NongNghiepDbContext db, IHouseholdScope scope)
    {
        var seasons = db.Seasons.AsNoTracking();
        return scope.IsRestricted ? seasons.Where(s => db.SeasonPlots.Any(sp => sp.SeasonId == s.Id)) : seasons;
    }

    // Tìm không phân biệt hoa thường và dấu trên hai chuỗi (tên kế hoạch, tên mùa vụ).
    public static string? SearchPattern(string? searchText)
        => string.IsNullOrWhiteSpace(searchText) ? null : CatalogQueryFilters.Pattern(searchText);
}

internal sealed class EfProductionPlanQueryService(NongNghiepDbContext db, IHouseholdScope scope) : IProductionPlanQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Name { get; init; } = string.Empty;
        public Guid SeasonId { get; init; }
        public string SeasonName { get; init; } = string.Empty;
        public string SeasonStatus { get; init; } = string.Empty;
        public Guid ProductionGroupId { get; init; }
        public string? ProductionGroupName { get; init; }
        public Guid ProcessId { get; init; }
        public string? ProcessName { get; init; }
        public int ProcessVersionNo { get; init; }
        public DateOnly StartDate { get; init; }
        public DateOnly ExpectedEndDate { get; init; }
        public int HouseholdCount { get; init; }
        public int PlotCount { get; init; }
        public decimal AreaHa { get; init; }
        public decimal? ProcessExpectedYield { get; init; }
        public string? ProcessYieldUnit { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
    }

    public async Task<PagedList<ProductionPlanDto>> SearchAsync(ProductionPlanSearchCriteria criteria, CancellationToken ct)
    {
        var rows = Order(Join(Filtered(criteria)), criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<ProductionPlanDto>
        {
            Items = [.. page.Select(ToDto)],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<ProductionPlanSummaryDto> SummarizeAsync(ProductionPlanSearchCriteria criteria, CancellationToken ct)
    {
        var rows = await Join(Filtered(criteria)).ToListAsync(ct);

        var yields = rows
            .Where(r => r.ProcessExpectedYield is not null && r.ProcessYieldUnit is not null && r.PlotCount > 0)
            .Select(r => (Unit: r.ProcessYieldUnit!, Value: r.ProcessExpectedYield!.Value * r.AreaHa))
            .ToList();
        var units = yields.Select(y => y.Unit).Distinct().ToList();

        return new ProductionPlanSummaryDto(
            rows.Count,
            rows.Sum(r => r.HouseholdCount),
            rows.Sum(r => r.PlotCount),
            units.Count == 1 ? decimal.Round(yields.Sum(y => y.Value), 4) : null,
            units.Count == 1 ? units[0] : null,
            units.Count > 1);
    }

    public async Task<ProductionPlanDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(Filtered(null).Where(p => p.Id == id)).SingleOrDefaultAsync(ct);
        return row is null ? null : ToDto(row);
    }

    private IQueryable<ProductionPlan> Filtered(ProductionPlanSearchCriteria? criteria)
    {
        var visible = PlanQueryParts.VisibleSeasons(db, scope);
        var plans = db.ProductionPlans.AsNoTracking().Where(p => visible.Any(s => s.Id == p.SeasonId));
        if (criteria is null)
            return plans;

        if (criteria.ProductionGroupId is { } groupId)
            plans = plans.Where(p => p.ProductionGroupId == groupId);

        var pattern = PlanQueryParts.SearchPattern(criteria.SearchText);
        if (pattern is not null)
        {
            plans = plans.Where(p =>
                EF.Functions.ILike(EF.Functions.Unaccent(p.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || db.Seasons.Any(s => s.Id == p.SeasonId
                    && EF.Functions.ILike(EF.Functions.Unaccent(s.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)));
        }

        // Khoảng ngày của mùa vụ GIAO khoảng lọc (P2-Q46).
        if (criteria.From is { } from)
            plans = plans.Where(p => db.Seasons.Any(s => s.Id == p.SeasonId && s.ExpectedEndDate >= from));

        if (criteria.To is { } to)
            plans = plans.Where(p => db.Seasons.Any(s => s.Id == p.SeasonId && s.StartDate <= to));

        return plans;
    }

    private IQueryable<Row> Join(IQueryable<ProductionPlan> plans)
        => from pl in plans
           join s in db.Seasons.AsNoTracking() on pl.SeasonId equals s.Id
           join g in db.ProductionGroups.AsNoTracking() on pl.ProductionGroupId equals g.Id into groups
           from g in groups.DefaultIfEmpty()
           join p in db.ProductionProcesses.AsNoTracking() on s.ProcessId equals p.Id into processes
           from p in processes.DefaultIfEmpty()
           join ver in db.ProductionProcessVersions.AsNoTracking() on new { s.ProcessId, VersionNo = s.ProcessVersionNo } equals new { ver.ProcessId, ver.VersionNo } into versions
           from ver in versions.DefaultIfEmpty()
           select new Row
           {
               Id = pl.Id,
               Name = pl.Name,
               SeasonId = s.Id,
               SeasonName = s.Name,
               SeasonStatus = s.Status,
               ProductionGroupId = pl.ProductionGroupId,
               ProductionGroupName = g == null ? null : g.Name,
               ProcessId = s.ProcessId,
               ProcessName = p == null ? null : p.Name,
               ProcessVersionNo = s.ProcessVersionNo,
               StartDate = s.StartDate,
               ExpectedEndDate = s.ExpectedEndDate,
               HouseholdCount = db.SeasonPlots.Where(x => x.SeasonId == s.Id).Select(x => x.HouseholdId).Distinct().Count(),
               PlotCount = db.SeasonPlots.Count(x => x.SeasonId == s.Id),
               AreaHa = (from x in db.SeasonPlots join plot in db.Plots on x.PlotId equals plot.Id where x.SeasonId == s.Id select (decimal?)plot.AreaHa).Sum() ?? 0m,
               ProcessExpectedYield = ver == null ? null : ver.ExpectedYield,
               ProcessYieldUnit = ver == null ? null : ver.YieldUnit,
               CreatedAt = pl.CreatedAt,
               CreatedBy = pl.CreatedBy,
               UpdatedAt = pl.UpdatedAt,
               UpdatedBy = pl.UpdatedBy,
           };

    private static IQueryable<Row> Order(IQueryable<Row> rows, ProductionPlanSearchCriteria criteria)
        => (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("seasonName", false) => rows.OrderBy(r => r.SeasonName).ThenBy(r => r.Id),
            ("seasonName", true) => rows.OrderByDescending(r => r.SeasonName).ThenBy(r => r.Id),
            ("processName", false) => rows.OrderBy(r => r.ProcessName).ThenBy(r => r.Id),
            ("processName", true) => rows.OrderByDescending(r => r.ProcessName).ThenBy(r => r.Id),
            ("expectedEndDate", false) => rows.OrderBy(r => r.ExpectedEndDate).ThenBy(r => r.Id),
            ("expectedEndDate", true) => rows.OrderByDescending(r => r.ExpectedEndDate).ThenBy(r => r.Id),
            ("householdCount", false) => rows.OrderBy(r => r.HouseholdCount).ThenBy(r => r.Id),
            ("householdCount", true) => rows.OrderByDescending(r => r.HouseholdCount).ThenBy(r => r.Id),
            ("plotCount", false) => rows.OrderBy(r => r.PlotCount).ThenBy(r => r.Id),
            ("plotCount", true) => rows.OrderByDescending(r => r.PlotCount).ThenBy(r => r.Id),
            ("areaHa", false) => rows.OrderBy(r => r.AreaHa).ThenBy(r => r.Id),
            ("areaHa", true) => rows.OrderByDescending(r => r.AreaHa).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.StartDate).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.StartDate).ThenBy(r => r.Id),
        };

    private static ProductionPlanDto ToDto(Row r)
    {
        decimal? expectedYield = r.ProcessExpectedYield is { } perHa && r.ProcessYieldUnit is not null && r.PlotCount > 0 ? decimal.Round(perHa * r.AreaHa, 4) : null;
        return new ProductionPlanDto(
            r.Id, r.Name, r.SeasonId, r.SeasonName, r.SeasonStatus, r.ProductionGroupId, r.ProductionGroupName, r.ProcessId, r.ProcessName, r.ProcessVersionNo,
            r.StartDate, r.ExpectedEndDate, r.HouseholdCount, r.PlotCount, r.AreaHa, expectedYield, expectedYield is null ? null : r.ProcessYieldUnit,
            r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, null, null, null);
    }
}

internal sealed class EfCostPlanQueryService(NongNghiepDbContext db, IHouseholdScope scope) : ICostPlanQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Name { get; init; } = string.Empty;
        public Guid SeasonId { get; init; }
        public string SeasonName { get; init; } = string.Empty;
        public string SeasonStatus { get; init; } = string.Empty;
        public Guid ProductionGroupId { get; init; }
        public string? ProductionGroupName { get; init; }
        public DateOnly StartDate { get; init; }
        public DateOnly ExpectedEndDate { get; init; }
        public decimal TotalEstimate { get; init; }
        public decimal LaborEstimate { get; init; }
        public decimal MaterialEstimate { get; init; }
        public int MissingPriceItemCount { get; init; }
        public int MissingLaborRateCount { get; init; }
        public int HouseholdCount { get; init; }
        public int PlotCount { get; init; }
        public decimal AreaHa { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
    }

    public async Task<PagedList<CostPlanDto>> SearchAsync(CostPlanSearchCriteria criteria, CancellationToken ct)
    {
        var rows = Order(Join(Filtered(criteria)), criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<CostPlanDto>
        {
            Items = [.. page.Select(r => ToDto(r, null))],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<CostPlanSummaryDto> SummarizeAsync(CostPlanSearchCriteria criteria, CancellationToken ct)
    {
        var rows = await Join(Filtered(criteria)).Select(r => new { r.TotalEstimate, r.HouseholdCount, r.PlotCount }).ToListAsync(ct);
        return new CostPlanSummaryDto(rows.Count, rows.Sum(r => r.TotalEstimate), rows.Sum(r => r.HouseholdCount), rows.Sum(r => r.PlotCount));
    }

    public async Task<CostPlanDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(Filtered(null).Where(p => p.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var missing = await db.CostPlans.AsNoTracking().Where(p => p.Id == id).Select(p => p.MissingMaterials).SingleAsync(ct);
        var names = await MaterialNamesAsync(missing, ct);

        return ToDto(
            row,
            [.. missing.Select(m => new MissingMaterialDto(
                m.MaterialGroup, m.MaterialId,
                names.TryGetValue((m.MaterialGroup, m.MaterialId), out var info) ? info.Code : null,
                names.TryGetValue((m.MaterialGroup, m.MaterialId), out var named) ? named.Name : null))]);
    }

    public async Task<PagedList<CostPlanLineDto>> SearchLinesAsync(CostPlanLineCriteria criteria, CancellationToken ct)
    {
        var rows =
            from l in db.CostPlanLines.AsNoTracking()
            join p in db.Plots.AsNoTracking() on l.PlotId equals p.Id into plots
            from p in plots.DefaultIfEmpty()
            where l.CostPlanId == criteria.CostPlanId
            select new
            {
                l.Id,
                l.TemplateItemId,
                l.TaskName,
                l.PlotId,
                PlotCode = p == null ? null : p.Code,
                PlotName = p == null ? null : p.Name,
                HouseholdId = p == null ? (Guid?)null : p.HouseholdId,
                l.Kind,
                l.Quantity,
                l.Amount,
                l.MissingPriceCount,
            };

        if (criteria.Kind is { } kind)
            rows = rows.Where(r => r.Kind == kind);

        var pattern = PlanQueryParts.SearchPattern(criteria.SearchText);
        if (pattern is not null)
        {
            rows = rows.Where(r =>
                EF.Functions.ILike(EF.Functions.Unaccent(r.TaskName), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || (r.PlotName != null && EF.Functions.ILike(EF.Functions.Unaccent(r.PlotName), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter))
                || (r.HouseholdId != null && db.Households.Any(h => h.Id == r.HouseholdId && EF.Functions.ILike(EF.Functions.Unaccent(h.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter))));
        }

        var ordered = (criteria.SortBy, criteria.SortDescending) switch
        {
            ("plotName", false) => rows.OrderBy(r => r.PlotName).ThenBy(r => r.TaskName).ThenBy(r => r.Id),
            ("plotName", true) => rows.OrderByDescending(r => r.PlotName).ThenBy(r => r.TaskName).ThenBy(r => r.Id),
            ("kind", false) => rows.OrderBy(r => r.Kind).ThenBy(r => r.TaskName).ThenBy(r => r.Id),
            ("kind", true) => rows.OrderByDescending(r => r.Kind).ThenBy(r => r.TaskName).ThenBy(r => r.Id),
            ("amount", false) => rows.OrderBy(r => r.Amount).ThenBy(r => r.Id),
            ("amount", true) => rows.OrderByDescending(r => r.Amount).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.TaskName).ThenBy(r => r.PlotName).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.TaskName).ThenBy(r => r.PlotName).ThenBy(r => r.Id),
        };

        var totalCount = await ordered.CountAsync(ct);
        var page = await ordered.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        // Tên nông hộ của cả trang: một câu, không N+1.
        var householdIds = page.Where(r => r.HouseholdId is not null).Select(r => r.HouseholdId!.Value).Distinct().ToList();
        var householdNames = householdIds.Count == 0
            ? []
            : await db.Households.AsNoTracking().Where(h => householdIds.Contains(h.Id)).ToDictionaryAsync(h => h.Id, h => h.Name, ct);

        return new PagedList<CostPlanLineDto>
        {
            Items = [.. page.Select(r => new CostPlanLineDto(
                r.Id, r.TemplateItemId, r.TaskName, r.PlotId, r.PlotCode, r.PlotName, r.HouseholdId,
                r.HouseholdId is { } householdId && householdNames.TryGetValue(householdId, out var householdName) ? householdName : null,
                r.Kind, r.Quantity, r.Amount, r.MissingPriceCount > 0, r.MissingPriceCount))],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    // Mã và tên HIỆN HÀNH của các vật tư thiếu đơn giá (năm danh mục khác bảng — một truy vấn UNION của Ngân hàng giá); vật tư đã xoá thì vắng.
    private async Task<Dictionary<(string Group, Guid Id), (string Code, string Name)>> MaterialNamesAsync(IReadOnlyList<MissingPriceMaterial> missing, CancellationToken ct)
    {
        if (missing.Count == 0)
            return [];

        var ids = missing.Select(m => m.MaterialId).Distinct().ToList();
        var rows = await PriceMaterialRows.All(db).Where(m => ids.Contains(m.Id)).Select(m => new { m.Type, m.Id, m.Code, m.Name }).ToListAsync(ct);
        return rows.ToDictionary(r => (r.Type, r.Id), r => (r.Code, r.Name));
    }

    private IQueryable<CostPlan> Filtered(CostPlanSearchCriteria? criteria)
    {
        var visible = PlanQueryParts.VisibleSeasons(db, scope);
        var plans = db.CostPlans.AsNoTracking().Where(p => visible.Any(s => s.Id == p.SeasonId));
        if (criteria is null)
            return plans;

        if (criteria.ProductionGroupId is { } groupId)
            plans = plans.Where(p => p.ProductionGroupId == groupId);

        if (criteria.SeasonId is { } seasonId)
            plans = plans.Where(p => p.SeasonId == seasonId);

        var pattern = PlanQueryParts.SearchPattern(criteria.SearchText);
        if (pattern is not null)
        {
            plans = plans.Where(p =>
                EF.Functions.ILike(EF.Functions.Unaccent(p.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || db.Seasons.Any(s => s.Id == p.SeasonId
                    && EF.Functions.ILike(EF.Functions.Unaccent(s.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)));
        }

        if (criteria.From is { } from)
            plans = plans.Where(p => db.Seasons.Any(s => s.Id == p.SeasonId && s.ExpectedEndDate >= from));

        if (criteria.To is { } to)
            plans = plans.Where(p => db.Seasons.Any(s => s.Id == p.SeasonId && s.StartDate <= to));

        return plans;
    }

    private IQueryable<Row> Join(IQueryable<CostPlan> plans)
        => from pl in plans
           join s in db.Seasons.AsNoTracking() on pl.SeasonId equals s.Id
           join g in db.ProductionGroups.AsNoTracking() on pl.ProductionGroupId equals g.Id into groups
           from g in groups.DefaultIfEmpty()
           select new Row
           {
               Id = pl.Id,
               Name = pl.Name,
               SeasonId = s.Id,
               SeasonName = s.Name,
               SeasonStatus = s.Status,
               ProductionGroupId = pl.ProductionGroupId,
               ProductionGroupName = g == null ? null : g.Name,
               StartDate = s.StartDate,
               ExpectedEndDate = s.ExpectedEndDate,
               TotalEstimate = pl.TotalEstimate,
               LaborEstimate = pl.LaborEstimate,
               MaterialEstimate = pl.MaterialEstimate,
               MissingPriceItemCount = pl.MissingPriceItemCount,
               MissingLaborRateCount = pl.MissingLaborRateCount,
               HouseholdCount = db.SeasonPlots.Where(x => x.SeasonId == s.Id).Select(x => x.HouseholdId).Distinct().Count(),
               PlotCount = db.SeasonPlots.Count(x => x.SeasonId == s.Id),
               AreaHa = (from x in db.SeasonPlots join plot in db.Plots on x.PlotId equals plot.Id where x.SeasonId == s.Id select (decimal?)plot.AreaHa).Sum() ?? 0m,
               CreatedAt = pl.CreatedAt,
               CreatedBy = pl.CreatedBy,
               UpdatedAt = pl.UpdatedAt,
               UpdatedBy = pl.UpdatedBy,
           };

    private static IQueryable<Row> Order(IQueryable<Row> rows, CostPlanSearchCriteria criteria)
        => (criteria.SortBy, criteria.SortDescending) switch
        {
            ("productionGroupName", false) => rows.OrderBy(r => r.ProductionGroupName).ThenBy(r => r.Id),
            ("productionGroupName", true) => rows.OrderByDescending(r => r.ProductionGroupName).ThenBy(r => r.Id),
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("seasonName", false) => rows.OrderBy(r => r.SeasonName).ThenBy(r => r.Id),
            ("seasonName", true) => rows.OrderByDescending(r => r.SeasonName).ThenBy(r => r.Id),
            ("expectedEndDate", false) => rows.OrderBy(r => r.ExpectedEndDate).ThenBy(r => r.Id),
            ("expectedEndDate", true) => rows.OrderByDescending(r => r.ExpectedEndDate).ThenBy(r => r.Id),
            ("totalEstimate", false) => rows.OrderBy(r => r.TotalEstimate).ThenBy(r => r.Id),
            ("totalEstimate", true) => rows.OrderByDescending(r => r.TotalEstimate).ThenBy(r => r.Id),
            ("householdCount", false) => rows.OrderBy(r => r.HouseholdCount).ThenBy(r => r.Id),
            ("householdCount", true) => rows.OrderByDescending(r => r.HouseholdCount).ThenBy(r => r.Id),
            ("plotCount", false) => rows.OrderBy(r => r.PlotCount).ThenBy(r => r.Id),
            ("plotCount", true) => rows.OrderByDescending(r => r.PlotCount).ThenBy(r => r.Id),
            ("areaHa", false) => rows.OrderBy(r => r.AreaHa).ThenBy(r => r.Id),
            ("areaHa", true) => rows.OrderByDescending(r => r.AreaHa).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.StartDate).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.StartDate).ThenBy(r => r.Id),
        };

    private static CostPlanDto ToDto(Row r, IReadOnlyList<MissingMaterialDto>? missing)
        => new(
            r.Id, r.Name, r.SeasonId, r.SeasonName, r.SeasonStatus, r.ProductionGroupId, r.ProductionGroupName, r.StartDate, r.ExpectedEndDate,
            r.TotalEstimate, r.LaborEstimate, r.MaterialEstimate, r.MissingPriceItemCount, r.MissingLaborRateCount, r.HouseholdCount, r.PlotCount, r.AreaHa,
            r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, missing);
}
