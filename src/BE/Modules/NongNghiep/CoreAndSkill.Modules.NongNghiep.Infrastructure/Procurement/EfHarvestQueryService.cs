using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Procurement;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Seasons;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Procurement;

// Hiện thực IHarvestQueryService — chỉ đọc, TỔNG HỢP trong bộ nhớ (card docs/contracts/du-an/harvests.md §0). Nguồn: mùa vụ (khoảng thu hoạch dự kiến), kỳ dự báo sản lượng (= lần thu hoạch, đánh số theo ngày bắt đầu trong mùa vụ),
// số dự báo của nông hộ (cộng theo kỳ), phiếu thu mua đã hoàn thành (cộng theo mùa vụ và lần thu hoạch). Số dòng bằng số kỳ dự báo (theo kế hoạch) hay số mùa vụ (khác) — đủ nhỏ để dựng cả tập rồi lọc, sắp, phân trang; lọc theo
// khoảng thời gian, trạng thái, chữ làm SAU khi đánh số lần thu hoạch để số lần không đổi theo bộ lọc. Phạm vi nông hộ: mùa vụ qua PlanQueryParts.VisibleSeasons; dòng dự báo và phiếu thu mua đã bị bộ lọc HouseholdScope giữ
// đúng phần của hộ mình nên số cộng tự đúng (TH-BR-05).
internal sealed class EfHarvestQueryService(NongNghiepDbContext db, IHouseholdScope scope) : IHarvestQueryService
{
    private sealed record SeasonInfo(Guid Id, string Name, Guid ProductionGroupId, string? GroupName, DateOnly HarvestFrom, DateOnly HarvestTo, string? Unit);

    private sealed record PeriodInfo(Guid Id, Guid SeasonId, string Name, DateOnly StartDate, DateOnly EndDate, bool IsClosed);

    private sealed record EntrySum(Guid PeriodId, int Count, decimal Sum);

    private sealed record PurchaseSum(Guid SeasonId, int HarvestRound, decimal Sum);

    public async Task<PagedList<HarvestDto>> SearchAsync(HarvestSearchCriteria criteria, CancellationToken ct)
    {
        var seasonQuery = PlanQueryParts.VisibleSeasons(db, scope);
        if (criteria.ProductionGroupId is { } groupId)
            seasonQuery = seasonQuery.Where(s => s.ProductionGroupId == groupId);

        if (criteria.SeasonId is { } seasonId)
            seasonQuery = seasonQuery.Where(s => s.Id == seasonId);

        var rows = await BuildRowsAsync(seasonQuery, criteria.Mode, criteria.Today, ct);

        var ordered = Order(Filter(rows, criteria), criteria);
        return new PagedList<HarvestDto>
        {
            Items = [.. ordered.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize)],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = ordered.Count,
        };
    }

    // Chi tiết: dựng lại dòng bằng CÙNG đường tính của danh sách (số lần thu hoạch đánh theo cả mùa vụ), rồi gom phiếu thu mua hoàn thành theo nông hộ NGAY Ở SQL. Phạm vi nông hộ: mùa vụ qua VisibleSeasons,
    // phiếu và nông hộ bị bộ lọc HouseholdScope giữ đúng phần của hộ mình nên bảng chỉ có dòng của hộ mình (TH-BR-05).
    public async Task<HarvestDetailDto?> FindAsync(Guid id, string mode, DateOnly today, CancellationToken ct)
    {
        Guid seasonId;
        if (mode == HarvestModes.Planned)
        {
            var periodSeason = await db.YieldForecastPeriods.AsNoTracking().Where(p => p.Id == id).Select(p => (Guid?)p.SeasonId).FirstOrDefaultAsync(ct);
            if (periodSeason is null)
                return null;

            seasonId = periodSeason.Value;
        }
        else
        {
            seasonId = id;
        }

        var seasonQuery = PlanQueryParts.VisibleSeasons(db, scope).Where(s => s.Id == seasonId);
        var row = (await BuildRowsAsync(seasonQuery, mode, today, ct)).FirstOrDefault(r => r.Id == id);
        if (row is null)
            return null;

        var orders = db.PurchaseOrders.AsNoTracking().Where(o => o.Status == PurchaseOrderStatus.Completed && o.SeasonId == seasonId);
        if (mode == HarvestModes.Planned)
        {
            var round = row.RoundNo!.Value;
            orders = orders.Where(o => o.HarvestRound == round);
        }

        var households = await (
                from o in orders
                join h in db.Households.AsNoTracking() on o.HouseholdId equals h.Id into joined
                from h in joined.DefaultIfEmpty()
                group o by new { o.HouseholdId, Code = h == null ? null : h.Code, Name = h == null ? null : h.Name } into g
                orderby g.Key.Name, g.Key.HouseholdId
                select new HarvestHouseholdDto(g.Key.HouseholdId, g.Key.Code, g.Key.Name, g.Sum(x => x.Quantity), g.Count()))
            .ToListAsync(ct);

        return HarvestDetailDto.From(row, households);
    }

    // Dựng toàn bộ dòng của các mùa vụ đang xét theo chế độ — dùng chung cho danh sách và chi tiết.
    private async Task<List<HarvestDto>> BuildRowsAsync(IQueryable<Season> seasonQuery, string mode, DateOnly today, CancellationToken ct)
    {
        var seasons = await (
                from s in seasonQuery
                join g in db.ProductionGroups.AsNoTracking() on s.ProductionGroupId equals g.Id into groups
                from g in groups.DefaultIfEmpty()
                join pr in db.AgriProducts.AsNoTracking() on s.MainProductId equals (Guid?)pr.Id into products
                from pr in products.DefaultIfEmpty()
                select new SeasonInfo(s.Id, s.Name, s.ProductionGroupId, g == null ? null : g.Name, s.HarvestFrom, s.HarvestTo, pr == null ? null : pr.Unit))
            .ToListAsync(ct);

        var seasonIds = seasons.Select(s => s.Id).ToList();

        var periods = await db.YieldForecastPeriods.AsNoTracking()
            .Where(p => seasonIds.Contains(p.SeasonId))
            .Select(p => new PeriodInfo(p.Id, p.SeasonId, p.Name, p.StartDate, p.EndDate, p.IsClosed))
            .ToListAsync(ct);

        var entrySums = (await db.YieldForecastEntries.AsNoTracking()
                .GroupBy(e => e.PeriodId)
                .Select(g => new EntrySum(g.Key, g.Count(), g.Sum(x => x.Quantity)))
                .ToListAsync(ct))
            .ToDictionary(x => x.PeriodId);

        var purchases = await db.PurchaseOrders.AsNoTracking()
            .Where(o => o.Status == PurchaseOrderStatus.Completed && seasonIds.Contains(o.SeasonId))
            .GroupBy(o => new { o.SeasonId, o.HarvestRound })
            .Select(g => new PurchaseSum(g.Key.SeasonId, g.Key.HarvestRound, g.Sum(x => x.Quantity)))
            .ToListAsync(ct);

        return mode == HarvestModes.Planned
            ? PlannedRows(seasons, periods, entrySums, purchases, today)
            : await OtherRowsAsync(seasons, periods, entrySums, purchases, today, ct);
    }

    // Theo kế hoạch: mỗi kỳ dự báo là một LẦN thu hoạch; số thứ tự theo (ngày bắt đầu, id) trong mùa vụ. Tổng nông hộ = số hộ có dòng dự báo của kỳ; "số lần thu hoạch" = số kỳ của mùa vụ.
    private static List<HarvestDto> PlannedRows(
        List<SeasonInfo> seasons, List<PeriodInfo> periods, Dictionary<Guid, EntrySum> entrySums, List<PurchaseSum> purchases, DateOnly today)
    {
        var rows = new List<HarvestDto>();
        foreach (var season in seasons)
        {
            var seasonPeriods = periods.Where(p => p.SeasonId == season.Id).OrderBy(p => p.StartDate).ThenBy(p => p.Id).ToList();
            for (var i = 0; i < seasonPeriods.Count; i++)
            {
                var period = seasonPeriods[i];
                var round = i + 1;
                entrySums.TryGetValue(period.Id, out var entries);
                var bought = purchases.Where(p => p.SeasonId == season.Id && p.HarvestRound == round).Sum(p => p.Sum);

                rows.Add(new HarvestDto(
                    HarvestModes.Planned, period.Id, season.ProductionGroupId, season.GroupName, season.Id, season.Name, round, period.Name,
                    period.StartDate, period.EndDate, entries?.Count ?? 0, seasonPeriods.Count, entries?.Sum, bought, season.Unit,
                    StatusOf(period.StartDate, period.EndDate, period.IsClosed, today)));
            }
        }

        return rows;
    }

    // Khác: mỗi mùa vụ một dòng, thời gian là khoảng thu hoạch dự kiến của mùa vụ; tổng nông hộ = số hộ có vườn trong mùa vụ (theo phạm vi người xem).
    private async Task<List<HarvestDto>> OtherRowsAsync(
        List<SeasonInfo> seasons, List<PeriodInfo> periods, Dictionary<Guid, EntrySum> entrySums, List<PurchaseSum> purchases, DateOnly today, CancellationToken ct)
    {
        var seasonIds = seasons.Select(s => s.Id).ToList();
        var pairs = await db.SeasonPlots.AsNoTracking()
            .Where(sp => seasonIds.Contains(sp.SeasonId))
            .Select(sp => new { sp.SeasonId, sp.HouseholdId })
            .Distinct()
            .ToListAsync(ct);
        var householdCounts = pairs.GroupBy(p => p.SeasonId).ToDictionary(g => g.Key, g => g.Count());

        var rows = new List<HarvestDto>();
        foreach (var season in seasons)
        {
            var seasonPeriods = periods.Where(p => p.SeasonId == season.Id).ToList();
            var forecasts = seasonPeriods.Where(p => entrySums.ContainsKey(p.Id)).Select(p => entrySums[p.Id].Sum).ToList();

            rows.Add(new HarvestDto(
                HarvestModes.Other, season.Id, season.ProductionGroupId, season.GroupName, season.Id, season.Name, null, null,
                season.HarvestFrom, season.HarvestTo, householdCounts.GetValueOrDefault(season.Id), seasonPeriods.Count,
                forecasts.Count == 0 ? null : forecasts.Sum(), purchases.Where(p => p.SeasonId == season.Id).Sum(p => p.Sum), season.Unit,
                StatusOf(season.HarvestFrom, season.HarvestTo, false, today)));
        }

        return rows;
    }

    private static List<HarvestDto> Filter(List<HarvestDto> rows, HarvestSearchCriteria criteria)
    {
        var filtered = rows.AsEnumerable();

        if (criteria.Statuses.Count > 0)
            filtered = filtered.Where(r => criteria.Statuses.Contains(r.Status));

        // Khoảng ngày của dòng GIAO khoảng lọc (TH-AC-01.3).
        if (criteria.From is { } from)
            filtered = filtered.Where(r => r.EndDate >= from);

        if (criteria.To is { } to)
            filtered = filtered.Where(r => r.StartDate <= to);

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var needle = TextFolding.Fold(criteria.SearchText.Trim());
            filtered = filtered.Where(r => TextFolding.Fold(r.SeasonName).Contains(needle, StringComparison.Ordinal)
                                           || TextFolding.Fold(r.RoundName).Contains(needle, StringComparison.Ordinal));
        }

        return [.. filtered];
    }

    private static List<HarvestDto> Order(List<HarvestDto> rows, HarvestSearchCriteria criteria)
    {
        IOrderedEnumerable<HarvestDto> ordered = (criteria.SortBy, criteria.SortDescending) switch
        {
            ("endDate", false) => rows.OrderBy(r => r.EndDate),
            ("endDate", true) => rows.OrderByDescending(r => r.EndDate),
            ("seasonName", false) => rows.OrderBy(r => r.SeasonName, StringComparer.CurrentCultureIgnoreCase),
            ("seasonName", true) => rows.OrderByDescending(r => r.SeasonName, StringComparer.CurrentCultureIgnoreCase),
            ("productionGroupName", false) => rows.OrderBy(r => r.ProductionGroupName, StringComparer.CurrentCultureIgnoreCase),
            ("productionGroupName", true) => rows.OrderByDescending(r => r.ProductionGroupName, StringComparer.CurrentCultureIgnoreCase),
            ("roundNo", false) => rows.OrderBy(r => r.RoundNo),
            ("roundNo", true) => rows.OrderByDescending(r => r.RoundNo),
            ("householdCount", false) => rows.OrderBy(r => r.HouseholdCount),
            ("householdCount", true) => rows.OrderByDescending(r => r.HouseholdCount),
            ("forecastQuantity", false) => rows.OrderBy(r => r.ForecastQuantity),
            ("forecastQuantity", true) => rows.OrderByDescending(r => r.ForecastQuantity),
            ("purchasedQuantity", false) => rows.OrderBy(r => r.PurchasedQuantity),
            ("purchasedQuantity", true) => rows.OrderByDescending(r => r.PurchasedQuantity),
            ("status", false) => rows.OrderBy(r => r.Status, StringComparer.Ordinal),
            ("status", true) => rows.OrderByDescending(r => r.Status, StringComparer.Ordinal),
            (_, false) => rows.OrderBy(r => r.StartDate),
            _ => rows.OrderByDescending(r => r.StartDate),
        };

        return [.. ordered.ThenBy(r => r.Id)];
    }

    private static string StatusOf(DateOnly start, DateOnly end, bool closed, DateOnly today)
        => closed || today > end ? HarvestStatus.Completed : today < start ? HarvestStatus.Upcoming : HarvestStatus.Running;
}
