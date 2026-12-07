using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.YieldForecasts;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.YieldForecasts;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Seasons;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.YieldForecasts;

// Hiện thực IYieldForecastRepository — KHÔNG SaveChanges. Kỳ là bản ghi cấp nhóm (bộ lọc IProductionGroupOwned) — với tài khoản liên kết còn thêm điều kiện "mùa vụ của kỳ có vườn của hộ mình" (DBSL-BR-09), qua season_plot
// đã bị bộ lọc nông hộ giữ đúng dòng của hộ.
internal sealed class EfYieldForecastRepository(NongNghiepDbContext db, IHouseholdScope scope) : IYieldForecastRepository
{
    public async Task AddPeriodAsync(YieldForecastPeriod period, CancellationToken ct)
        => await db.YieldForecastPeriods.AddAsync(period, ct);

    public Task<YieldForecastPeriod?> FindPeriodByIdAsync(Guid id, CancellationToken ct)
    {
        var periods = db.YieldForecastPeriods.Where(p => p.Id == id);
        return scope.IsRestricted
            ? periods.Where(p => db.SeasonPlots.Any(sp => sp.SeasonId == p.SeasonId)).FirstOrDefaultAsync(ct)
            : periods.FirstOrDefaultAsync(ct);
    }

    public void SetExpectedVersion(YieldForecastPeriod period, uint version)
    {
        var entry = db.Entry(period);
        entry.Property(e => e.Version).OriginalValue = version;

        // Lệnh không đổi cột nào (PUT y hệt bản đang lưu) thì EF bỏ qua câu UPDATE và phép so token cũng mất. Đánh dấu updated_at đổi để lượt ghi luôn UPDATE dòng.
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public Task<YieldSeasonState?> FindSeasonAsync(Guid seasonId, CancellationToken ct)
        => PlanQueryParts.VisibleSeasons(db, scope)
            .Where(s => s.Id == seasonId)
            .Select(s => new YieldSeasonState(s.Id, s.Name, s.Status, s.ProductionGroupId, s.StartDate, s.ExpectedEndDate))
            .SingleOrDefaultAsync(ct);

    public Task<YieldPeriodOverlap?> FindOverlapAsync(Guid seasonId, DateOnly start, DateOnly end, Guid? excludePeriodId, CancellationToken ct)
        => db.YieldForecastPeriods.AsNoTracking()
            .Where(p => p.SeasonId == seasonId && p.StartDate <= end && p.EndDate >= start && (excludePeriodId == null || p.Id != excludePeriodId))
            .OrderBy(p => p.StartDate).ThenBy(p => p.Id)
            .Select(p => new YieldPeriodOverlap(p.Id, p.Name))
            .FirstOrDefaultAsync(ct);

    public Task<bool> HouseholdHasPlotInSeasonAsync(Guid seasonId, Guid householdId, CancellationToken ct)
        => db.SeasonPlots.AsNoTracking().AnyAsync(sp => sp.SeasonId == seasonId && sp.HouseholdId == householdId, ct);

    public Task<YieldForecastEntry?> FindEntryAsync(Guid periodId, Guid householdId, CancellationToken ct)
        => db.YieldForecastEntries.FirstOrDefaultAsync(e => e.PeriodId == periodId && e.HouseholdId == householdId, ct);

    public async Task AddEntryAsync(YieldForecastEntry entry, CancellationToken ct)
        => await db.YieldForecastEntries.AddAsync(entry, ct);
}

// Hiện thực IYieldForecastQueryService — chỉ đọc. Trạng thái TÍNH khi đọc từ `today` (giờ Việt Nam). Tổng dự báo và số hộ của MỖI kỳ là truy vấn con trên yield_forecast_entry — bộ lọc nông hộ giữ đúng dòng của hộ nên
// "chỉ phần của hộ" tự đúng (DBSL-AC-03.9). Đơn vị là đơn vị tính của sản phẩm chính của mùa vụ.
internal sealed class EfYieldForecastQueryService(NongNghiepDbContext db, IHouseholdScope scope) : IYieldForecastQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Name { get; init; } = string.Empty;
        public Guid SeasonId { get; init; }
        public string? SeasonName { get; init; }
        public string? SeasonStatus { get; init; }
        public Guid ProductionGroupId { get; init; }
        public string? ProductionGroupName { get; init; }
        public string PeriodType { get; init; } = string.Empty;
        public DateOnly StartDate { get; init; }
        public DateOnly EndDate { get; init; }
        public bool IsClosed { get; init; }
        public DateTimeOffset? ClosedAt { get; init; }
        public decimal? Forecast { get; init; }
        public int HouseholdCount { get; init; }
        public string? Unit { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
        public int StatusRank { get; init; }
    }

    public async Task<PagedList<YieldForecastDto>> SearchAsync(YieldForecastSearchCriteria criteria, CancellationToken ct)
    {
        var rows = Order(Join(Filtered(criteria), criteria.Today), criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<YieldForecastDto>
        {
            Items = [.. page.Select(r => ToDto(r, criteria.Today, null))],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    // Dải tổng: kéo hàng nhẹ của mọi kỳ khớp bộ lọc rồi cộng trong bộ nhớ — "cùng đơn vị tính hay không" khó diễn đạt trong một câu SQL (như dải tổng của Mùa vụ).
    public async Task<YieldForecastSummaryDto> SummarizeAsync(YieldForecastSearchCriteria criteria, CancellationToken ct)
    {
        var periods = Filtered(criteria);
        var today = criteria.Today;

        var rows = await (
                from p in periods
                join s in db.Seasons.AsNoTracking() on p.SeasonId equals s.Id into seasons
                from s in seasons.DefaultIfEmpty()
                join product in db.AgriProducts.AsNoTracking() on s.MainProductId equals (Guid?)product.Id into products
                from product in products.DefaultIfEmpty()
                select new
                {
                    p.SeasonId,
                    Running = !p.IsClosed && p.StartDate <= today && p.EndDate >= today,
                    Forecast = db.YieldForecastEntries.Any(e => e.PeriodId == p.Id) ? (decimal?)db.YieldForecastEntries.Where(e => e.PeriodId == p.Id).Sum(e => e.Quantity) : null,
                    Unit = product == null ? null : product.Unit,
                })
            .ToListAsync(ct);

        var householdCount = await db.YieldForecastEntries.AsNoTracking()
            .Where(e => periods.Any(p => p.Id == e.PeriodId))
            .Select(e => e.HouseholdId)
            .Distinct()
            .CountAsync(ct);

        // Sản lượng dự kiến: mỗi mùa vụ MỘT lần (nhiều kỳ cùng mùa vụ không cộng đôi), theo diện tích vườn trong phạm vi người xem.
        var seasonRows = await (
                from s in db.Seasons.AsNoTracking()
                where periods.Any(p => p.SeasonId == s.Id)
                join ver in db.ProductionProcessVersions.AsNoTracking() on new { s.ProcessId, VersionNo = s.ProcessVersionNo } equals new { ver.ProcessId, ver.VersionNo } into versions
                from ver in versions.DefaultIfEmpty()
                select new
                {
                    PlotCount = db.SeasonPlots.Count(x => x.SeasonId == s.Id),
                    AreaHa = (from x in db.SeasonPlots join pl in db.Plots on x.PlotId equals pl.Id where x.SeasonId == s.Id select (decimal?)pl.AreaHa).Sum() ?? 0m,
                    ExpectedYield = ver == null ? null : ver.ExpectedYield,
                    YieldUnit = ver == null ? null : ver.YieldUnit,
                })
            .ToListAsync(ct);

        var expected = seasonRows
            .Where(r => r is { ExpectedYield: not null, YieldUnit: not null } && r.PlotCount > 0)
            .Select(r => (Unit: r.YieldUnit!, Value: r.ExpectedYield!.Value * r.AreaHa))
            .ToList();
        var expectedUnits = expected.Select(e => e.Unit).Distinct().ToList();

        var current = rows.Where(r => r is { Running: true, Forecast: not null }).ToList();
        var currentUnits = current.Select(r => r.Unit).Distinct().ToList();

        return new YieldForecastSummaryDto(
            rows.Count,
            householdCount,
            expectedUnits.Count == 1 ? decimal.Round(expected.Sum(e => e.Value), 4) : null,
            expectedUnits.Count == 1 ? expectedUnits[0] : null,
            currentUnits.Count == 1 ? current.Sum(r => r.Forecast!.Value) : null,
            currentUnits.Count == 1 ? currentUnits[0] : null,
            expectedUnits.Count > 1 || currentUnits.Count > 1);
    }

    public async Task<YieldForecastDto?> FindByIdAsync(Guid id, DateOnly today, CancellationToken ct)
    {
        var row = await Join(Visible(db.YieldForecastPeriods.AsNoTracking().Where(p => p.Id == id)), today).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        // Sáu ô chỉ đọc đọc từ MÙA VỤ (P2-Q50); sản lượng dự kiến = năng suất/ha của phiên bản đã ghim × diện tích vườn của mùa vụ (theo phạm vi).
        var info = await (
                from s in db.Seasons.AsNoTracking()
                where s.Id == row.SeasonId
                join sp in db.CropSpecies.AsNoTracking() on s.CropSpeciesId equals sp.Id into species
                from sp in species.DefaultIfEmpty()
                join v in db.CropVarieties.AsNoTracking() on s.CropVarietyId equals (Guid?)v.Id into varieties
                from v in varieties.DefaultIfEmpty()
                join pr in db.AgriProducts.AsNoTracking() on s.MainProductId equals (Guid?)pr.Id into products
                from pr in products.DefaultIfEmpty()
                join proc in db.ProductionProcesses.AsNoTracking() on s.ProcessId equals proc.Id into processes
                from proc in processes.DefaultIfEmpty()
                join ver in db.ProductionProcessVersions.AsNoTracking() on new { s.ProcessId, VersionNo = s.ProcessVersionNo } equals new { ver.ProcessId, ver.VersionNo } into versions
                from ver in versions.DefaultIfEmpty()
                select new
                {
                    SpeciesName = sp == null ? null : sp.Name,
                    VarietyName = v == null ? null : v.Name,
                    ProductName = pr == null ? null : pr.Name,
                    ProcessName = proc == null ? null : proc.Name,
                    s.Standard,
                    PlotCount = db.SeasonPlots.Count(x => x.SeasonId == s.Id),
                    AreaHa = (from x in db.SeasonPlots join pl in db.Plots on x.PlotId equals pl.Id where x.SeasonId == s.Id select (decimal?)pl.AreaHa).Sum() ?? 0m,
                    ExpectedYield = ver == null ? null : ver.ExpectedYield,
                    YieldUnit = ver == null ? null : ver.YieldUnit,
                })
            .SingleOrDefaultAsync(ct);

        decimal? expectedYield = info is { ExpectedYield: { } perHa, YieldUnit: not null, PlotCount: > 0 } ? decimal.Round(perHa * info.AreaHa, 4) : null;
        var detail = info is null
            ? null
            : new Detail(info.SpeciesName, info.VarietyName, info.ProductName, info.ProcessName, info.Standard, expectedYield, expectedYield is null ? null : info.YieldUnit);
        return ToDto(row, today, detail);
    }

    public async Task<PagedList<YieldEntryDto>?> SearchEntriesAsync(Guid periodId, int page, int pageSize, string? searchText, CancellationToken ct)
    {
        var period = await Visible(db.YieldForecastPeriods.AsNoTracking().Where(p => p.Id == periodId))
            .Select(p => new { p.SeasonId })
            .SingleOrDefaultAsync(ct);
        if (period is null)
            return null;

        var unit = await (
                from s in db.Seasons.AsNoTracking()
                where s.Id == period.SeasonId
                join pr in db.AgriProducts.AsNoTracking() on s.MainProductId equals (Guid?)pr.Id into products
                from pr in products.DefaultIfEmpty()
                select pr == null ? null : pr.Unit)
            .SingleOrDefaultAsync(ct);

        // Mọi nông hộ có vườn trong mùa vụ (season_plot đã theo phạm vi: tài khoản liên kết chỉ thấy hộ mình), kể cả hộ chưa nhập — nối ngoài dòng dự báo.
        var households = db.Households.AsNoTracking().Where(h => db.SeasonPlots.Any(sp => sp.SeasonId == period.SeasonId && sp.HouseholdId == h.Id));
        if (!string.IsNullOrWhiteSpace(searchText))
        {
            var pattern = CatalogQueryFilters.Pattern(searchText);
            households = households.Where(h => EF.Functions.ILike(EF.Functions.Unaccent(h.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        var rows =
            from h in households
            join e in db.YieldForecastEntries.AsNoTracking().Where(x => x.PeriodId == periodId) on h.Id equals e.HouseholdId into entries
            from e in entries.DefaultIfEmpty()
            orderby h.Code, h.Id
            select new { h.Id, h.Code, h.Name, h.IsActive, Quantity = e == null ? (decimal?)null : e.Quantity, UpdatedAt = e == null ? null : e.UpdatedAt, UpdatedBy = e == null ? null : e.UpdatedBy };

        var totalCount = await rows.CountAsync(ct);
        var items = await rows.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);

        return new PagedList<YieldEntryDto>
        {
            Items = [.. items.Select(r => new YieldEntryDto(r.Id, r.Code, r.Name, r.IsActive, r.Quantity, unit, r.UpdatedAt, r.UpdatedBy))],
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount,
        };
    }

    // Tài khoản liên kết chỉ thấy kỳ của mùa vụ có vườn của hộ mình (DBSL-BR-09).
    private IQueryable<YieldForecastPeriod> Visible(IQueryable<YieldForecastPeriod> periods)
        => scope.IsRestricted ? periods.Where(p => db.SeasonPlots.Any(sp => sp.SeasonId == p.SeasonId)) : periods;

    private IQueryable<YieldForecastPeriod> Filtered(YieldForecastSearchCriteria criteria)
    {
        var periods = Visible(db.YieldForecastPeriods.AsNoTracking());

        if (criteria.ProductionGroupId is { } groupId)
            periods = periods.Where(p => p.ProductionGroupId == groupId);

        if (criteria.SeasonId is { } seasonId)
            periods = periods.Where(p => p.SeasonId == seasonId);

        if (criteria.PeriodTypes.Count > 0)
        {
            var types = criteria.PeriodTypes;
            periods = periods.Where(p => types.Contains(p.PeriodType));
        }

        // Khoảng ngày của kỳ GIAO khoảng lọc.
        if (criteria.From is { } from)
            periods = periods.Where(p => p.EndDate >= from);

        if (criteria.To is { } to)
            periods = periods.Where(p => p.StartDate <= to);

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            periods = periods.Where(p =>
                EF.Functions.ILike(EF.Functions.Unaccent(p.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || db.Seasons.Any(s => s.Id == p.SeasonId
                    && EF.Functions.ILike(EF.Functions.Unaccent(s.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)));
        }

        if (criteria.Statuses.Count > 0)
        {
            var today = criteria.Today;
            var wantUpcoming = criteria.Statuses.Contains(YieldPeriodStatus.Upcoming);
            var wantRunning = criteria.Statuses.Contains(YieldPeriodStatus.Running);
            var wantClosed = criteria.Statuses.Contains(YieldPeriodStatus.Closed);

            periods = periods.Where(p =>
                (wantClosed && (p.IsClosed || p.EndDate < today))
                || (wantUpcoming && !p.IsClosed && p.StartDate > today)
                || (wantRunning && !p.IsClosed && p.StartDate <= today && p.EndDate >= today));
        }

        return periods;
    }

    private IQueryable<Row> Join(IQueryable<YieldForecastPeriod> periods, DateOnly today)
        => from p in periods
           join s in db.Seasons.AsNoTracking() on p.SeasonId equals s.Id into seasons
           from s in seasons.DefaultIfEmpty()
           join g in db.ProductionGroups.AsNoTracking() on p.ProductionGroupId equals g.Id into groups
           from g in groups.DefaultIfEmpty()
           join pr in db.AgriProducts.AsNoTracking() on s.MainProductId equals (Guid?)pr.Id into products
           from pr in products.DefaultIfEmpty()
           select new Row
           {
               Id = p.Id,
               Name = p.Name,
               SeasonId = p.SeasonId,
               SeasonName = s == null ? null : s.Name,
               SeasonStatus = s == null ? null : s.Status,
               ProductionGroupId = p.ProductionGroupId,
               ProductionGroupName = g == null ? null : g.Name,
               PeriodType = p.PeriodType,
               StartDate = p.StartDate,
               EndDate = p.EndDate,
               IsClosed = p.IsClosed,
               ClosedAt = p.ClosedAt,
               Forecast = db.YieldForecastEntries.Any(e => e.PeriodId == p.Id) ? (decimal?)db.YieldForecastEntries.Where(e => e.PeriodId == p.Id).Sum(e => e.Quantity) : null,
               HouseholdCount = db.YieldForecastEntries.Count(e => e.PeriodId == p.Id),
               Unit = pr == null ? null : pr.Unit,
               CreatedAt = p.CreatedAt,
               CreatedBy = p.CreatedBy,
               UpdatedAt = p.UpdatedAt,
               UpdatedBy = p.UpdatedBy,
               Version = p.Version,
               StatusRank = p.IsClosed || p.EndDate < today ? 2 : p.StartDate > today ? 0 : 1,
           };

    private static IQueryable<Row> Order(IQueryable<Row> rows, YieldForecastSearchCriteria criteria)
        => (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("periodType", false) => rows.OrderBy(r => r.PeriodType).ThenBy(r => r.Id),
            ("periodType", true) => rows.OrderByDescending(r => r.PeriodType).ThenBy(r => r.Id),
            ("endDate", false) => rows.OrderBy(r => r.EndDate).ThenBy(r => r.Id),
            ("endDate", true) => rows.OrderByDescending(r => r.EndDate).ThenBy(r => r.Id),
            ("status", false) => rows.OrderBy(r => r.StatusRank).ThenBy(r => r.Id),
            ("status", true) => rows.OrderByDescending(r => r.StatusRank).ThenBy(r => r.Id),
            ("forecast", false) => rows.OrderBy(r => r.Forecast).ThenBy(r => r.Id),
            ("forecast", true) => rows.OrderByDescending(r => r.Forecast).ThenBy(r => r.Id),
            (_, false) => rows.OrderBy(r => r.StartDate).ThenBy(r => r.Id),
            _ => rows.OrderByDescending(r => r.StartDate).ThenBy(r => r.Id),
        };

    private sealed record Detail(
        string? CropSpeciesName,
        string? CropVarietyName,
        string? MainProductName,
        string? ProcessName,
        string? Standard,
        decimal? ExpectedYield,
        string? ExpectedYieldUnit);

    private static YieldForecastDto ToDto(Row r, DateOnly today, Detail? detail)
    {
        var status = r.IsClosed || today > r.EndDate ? YieldPeriodStatus.Closed : today < r.StartDate ? YieldPeriodStatus.Upcoming : YieldPeriodStatus.Running;
        return new YieldForecastDto(
            r.Id, r.Name, r.SeasonId, r.SeasonName, r.SeasonStatus, r.ProductionGroupId, r.ProductionGroupName, r.PeriodType, r.StartDate, r.EndDate, status, r.ClosedAt,
            r.Forecast, r.HouseholdCount, r.Unit, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture),
            detail?.CropSpeciesName, detail?.CropVarietyName, detail?.MainProductName, detail?.ProcessName, detail?.Standard, detail?.ExpectedYield, detail?.ExpectedYieldUnit);
    }
}
