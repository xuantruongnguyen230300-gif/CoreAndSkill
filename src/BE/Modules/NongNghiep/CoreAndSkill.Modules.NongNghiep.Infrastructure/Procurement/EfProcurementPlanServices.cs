using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Procurement;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Seasons;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Procurement;

// Hiện thực IProcurementLookup — chỉ đọc, dùng chung của kế hoạch thu mua, phiếu thu mua, yêu cầu bán hàng. Mọi truy vấn qua bộ lọc HouseholdScope của DbContext; mùa vụ qua PlanQueryParts.VisibleSeasons (tài khoản liên kết:
// chỉ mùa vụ có vườn của hộ mình). Thứ ngoài phạm vi trả null/false — như không tồn tại.
internal sealed class EfProcurementLookup(NongNghiepDbContext db, IHouseholdScope scope) : IProcurementLookup
{
    public Task<ProcurementSeasonState?> FindSeasonAsync(Guid seasonId, CancellationToken ct)
        => PlanQueryParts.VisibleSeasons(db, scope)
            .Where(s => s.Id == seasonId)
            .Select(s => new ProcurementSeasonState(s.Id, s.Name, s.Status, s.ProductionGroupId, s.MainProductId))
            .SingleOrDefaultAsync(ct);

    public async Task<Guid?> FindLatestForecastPeriodIdAsync(Guid seasonId, CancellationToken ct)
        => await db.YieldForecastPeriods.AsNoTracking()
            .Where(p => p.SeasonId == seasonId)
            .OrderByDescending(p => p.StartDate).ThenByDescending(p => p.Id)
            .Select(p => (Guid?)p.Id)
            .FirstOrDefaultAsync(ct);

    public Task<ProcurementHouseholdState?> FindHouseholdAsync(Guid householdId, CancellationToken ct)
        => db.Households.AsNoTracking()
            .Where(h => h.Id == householdId)
            .Select(h => new ProcurementHouseholdState(h.Id, h.Code, h.Name, h.ProductionGroupId))
            .SingleOrDefaultAsync(ct);

    public Task<ProcurementPlanState?> FindPlanAsync(Guid planId, CancellationToken ct)
        => db.ProcurementPlans.AsNoTracking()
            .Where(p => p.Id == planId)
            .Select(p => new ProcurementPlanState(p.Id, p.SeasonId, p.Name, p.Status, p.AgriProductId))
            .SingleOrDefaultAsync(ct);

    public Task<ProcurementPeriodState?> FindPeriodAsync(Guid periodId, CancellationToken ct)
        => db.ProcurementPeriods.AsNoTracking()
            .Where(p => p.Id == periodId)
            .Select(p => new ProcurementPeriodState(p.Id, p.ProcurementPlanId))
            .SingleOrDefaultAsync(ct);

    public async Task<IReadOnlyList<ProcurementProductState>> FindProductsAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct)
    {
        var distinct = ids.Distinct().ToList();
        return await db.AgriProducts.AsNoTracking()
            .Where(p => distinct.Contains(p.Id))
            .Select(p => new ProcurementProductState(p.Id, p.Name, p.Unit))
            .ToListAsync(ct);
    }

    public Task<bool> PlotInSeasonAsync(Guid seasonId, Guid householdId, Guid plotId, CancellationToken ct)
        => db.SeasonPlots.AsNoTracking().AnyAsync(sp => sp.SeasonId == seasonId && sp.HouseholdId == householdId && sp.PlotId == plotId, ct);

    public Task<int> CountPurchaseOrdersOfPlanAsync(Guid planId, CancellationToken ct)
        => db.PurchaseOrders.AsNoTracking().CountAsync(o => o.ProcurementPlanId == planId, ct);
}

// Hiện thực IProcurementPlanRepository — KHÔNG SaveChanges. Kế hoạch là bản ghi cấp nhóm (bộ lọc IProductionGroupOwned): tài khoản liên kết chỉ thấy kế hoạch của nhóm mình, và dù tìm thấy cũng bị chặn ghi ở handler.
internal sealed class EfProcurementPlanRepository(NongNghiepDbContext db) : IProcurementPlanRepository
{
    public async Task AddPlanAsync(ProcurementPlan plan, CancellationToken ct) => await db.ProcurementPlans.AddAsync(plan, ct);

    public Task<ProcurementPlan?> FindPlanByIdAsync(Guid id, CancellationToken ct)
        => db.ProcurementPlans.FirstOrDefaultAsync(p => p.Id == id, ct);

    public void SetExpectedVersion(ProcurementPlan plan, uint version)
    {
        var entry = db.Entry(plan);
        entry.Property(e => e.Version).OriginalValue = version;

        // Lệnh không đổi cột nào (PUT y hệt bản đang lưu) thì EF bỏ qua câu UPDATE và phép so token cũng mất. Đánh dấu updated_at đổi để lượt ghi luôn UPDATE dòng.
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public async Task<IReadOnlyList<ProcurementPeriod>> FindPeriodsAsync(Guid planId, CancellationToken ct)
        => await db.ProcurementPeriods.Where(p => p.ProcurementPlanId == planId).OrderBy(p => p.SortOrder).ThenBy(p => p.Id).ToListAsync(ct);

    public async Task AddPeriodAsync(ProcurementPeriod period, CancellationToken ct) => await db.ProcurementPeriods.AddAsync(period, ct);
}

// Hiện thực IProcurementPlanQueryService — chỉ đọc. Tên mùa vụ, nhóm, sản phẩm, kỳ dự báo đọc ghép lúc truy vấn. Số đợt và số đợt chưa có đơn giá là truy vấn con trên procurement_period (đã qua bộ lọc nhóm).
internal sealed class EfProcurementPlanQueryService(NongNghiepDbContext db) : IProcurementPlanQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Name { get; init; } = string.Empty;
        public Guid SeasonId { get; init; }
        public string? SeasonName { get; init; }
        public Guid ProductionGroupId { get; init; }
        public string? ProductionGroupName { get; init; }
        public Guid AgriProductId { get; init; }
        public string? AgriProductName { get; init; }
        public string? Unit { get; init; }
        public Guid? ForecastPeriodId { get; init; }
        public string? ForecastPeriodName { get; init; }
        public DateOnly StartDate { get; init; }
        public DateOnly EndDate { get; init; }
        public int? DelayDays { get; init; }
        public string? Note { get; init; }
        public string Status { get; init; } = string.Empty;
        public DateTimeOffset? ConfirmedAt { get; init; }
        public DateTimeOffset? CompletedAt { get; init; }
        public int PeriodCount { get; init; }
        public int MissingPriceCount { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<ProcurementPlanDto>> SearchAsync(ProcurementPlanSearchCriteria criteria, CancellationToken ct)
    {
        var rows = Order(Join(Filtered(criteria)), criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<ProcurementPlanDto>
        {
            Items = [.. page.Select(r => ToDto(r, null))],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public Task<int> CountAsync(ProcurementPlanSearchCriteria criteria, CancellationToken ct) => Filtered(criteria).CountAsync(ct);

    public IAsyncEnumerable<ProcurementPlanDto> StreamAsync(ProcurementPlanSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = Order(Join(Filtered(criteria)), criteria);

        return CatalogQueryFilters.Stream<ProcurementPlanDto>(
            maxRows,
            async (skip, take, token) => (await ordered.Skip(skip).Take(take).ToListAsync(token)).Select(r => ToDto(r, null)).ToList(),
            ct);
    }

    public async Task<ProcurementPlanDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.ProcurementPlans.AsNoTracking().Where(p => p.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var periods = await db.ProcurementPeriods.AsNoTracking()
            .Where(p => p.ProcurementPlanId == id)
            .OrderBy(p => p.SortOrder).ThenBy(p => p.Id)
            .Select(p => new ProcurementPeriodDto(p.Id, p.Name, p.StartDate, p.EndDate, p.ForecastQuantity, p.PlannedQuantity, p.UnitPrice, p.ResponsibleUserId, null))
            .ToListAsync(ct);

        return ToDto(row, periods);
    }

    private IQueryable<ProcurementPlan> Filtered(ProcurementPlanSearchCriteria criteria)
    {
        var plans = db.ProcurementPlans.AsNoTracking();

        if (criteria.ProductionGroupId is { } groupId)
            plans = plans.Where(p => p.ProductionGroupId == groupId);

        if (criteria.SeasonId is { } seasonId)
            plans = plans.Where(p => p.SeasonId == seasonId);

        if (criteria.Statuses.Count > 0)
        {
            var statuses = criteria.Statuses;
            plans = plans.Where(p => statuses.Contains(p.Status));
        }

        // Khoảng ngày của kế hoạch GIAO khoảng lọc.
        if (criteria.From is { } from)
            plans = plans.Where(p => p.EndDate >= from);

        if (criteria.To is { } to)
            plans = plans.Where(p => p.StartDate <= to);

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            plans = plans.Where(p =>
                EF.Functions.ILike(EF.Functions.Unaccent(p.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || db.Seasons.Any(s => s.Id == p.SeasonId
                    && EF.Functions.ILike(EF.Functions.Unaccent(s.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter))
                || db.AgriProducts.Any(a => a.Id == p.AgriProductId
                    && EF.Functions.ILike(EF.Functions.Unaccent(a.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)));
        }

        return plans;
    }

    private IQueryable<Row> Join(IQueryable<ProcurementPlan> plans)
        => from p in plans
           join s in db.Seasons.AsNoTracking() on p.SeasonId equals s.Id into seasons
           from s in seasons.DefaultIfEmpty()
           join g in db.ProductionGroups.AsNoTracking() on p.ProductionGroupId equals g.Id into groups
           from g in groups.DefaultIfEmpty()
           join a in db.AgriProducts.AsNoTracking() on p.AgriProductId equals a.Id into products
           from a in products.DefaultIfEmpty()
           join f in db.YieldForecastPeriods.AsNoTracking() on p.ForecastPeriodId equals (Guid?)f.Id into forecasts
           from f in forecasts.DefaultIfEmpty()
           select new Row
           {
               Id = p.Id,
               Name = p.Name,
               SeasonId = p.SeasonId,
               SeasonName = s == null ? null : s.Name,
               ProductionGroupId = p.ProductionGroupId,
               ProductionGroupName = g == null ? null : g.Name,
               AgriProductId = p.AgriProductId,
               AgriProductName = a == null ? null : a.Name,
               Unit = a == null ? null : a.Unit,
               ForecastPeriodId = p.ForecastPeriodId,
               ForecastPeriodName = f == null ? null : f.Name,
               StartDate = p.StartDate,
               EndDate = p.EndDate,
               DelayDays = p.DelayDays,
               Note = p.Note,
               Status = p.Status,
               ConfirmedAt = p.ConfirmedAt,
               CompletedAt = p.CompletedAt,
               PeriodCount = db.ProcurementPeriods.Count(x => x.ProcurementPlanId == p.Id),
               // Cùng định nghĩa với ProcurementPeriod.HasPrice: trống hoặc 0 là chưa có giá (người dùng chốt 04/12/2026).
               MissingPriceCount = db.ProcurementPeriods.Count(x => x.ProcurementPlanId == p.Id && (x.UnitPrice == null || x.UnitPrice <= 0)),
               CreatedAt = p.CreatedAt,
               CreatedBy = p.CreatedBy,
               UpdatedAt = p.UpdatedAt,
               UpdatedBy = p.UpdatedBy,
               Version = p.Version,
           };

    private static IQueryable<Row> Order(IQueryable<Row> rows, ProcurementPlanSearchCriteria criteria)
        => (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("productionGroupName", false) => rows.OrderBy(r => r.ProductionGroupName).ThenBy(r => r.Id),
            ("productionGroupName", true) => rows.OrderByDescending(r => r.ProductionGroupName).ThenBy(r => r.Id),
            ("seasonName", false) => rows.OrderBy(r => r.SeasonName).ThenBy(r => r.Id),
            ("seasonName", true) => rows.OrderByDescending(r => r.SeasonName).ThenBy(r => r.Id),
            ("agriProductName", false) => rows.OrderBy(r => r.AgriProductName).ThenBy(r => r.Id),
            ("agriProductName", true) => rows.OrderByDescending(r => r.AgriProductName).ThenBy(r => r.Id),
            ("endDate", false) => rows.OrderBy(r => r.EndDate).ThenBy(r => r.Id),
            ("endDate", true) => rows.OrderByDescending(r => r.EndDate).ThenBy(r => r.Id),
            ("status", false) => rows.OrderBy(r => r.Status).ThenBy(r => r.Id),
            ("status", true) => rows.OrderByDescending(r => r.Status).ThenBy(r => r.Id),
            (_, false) => rows.OrderBy(r => r.StartDate).ThenBy(r => r.Id),
            _ => rows.OrderByDescending(r => r.StartDate).ThenBy(r => r.Id),
        };

    private static ProcurementPlanDto ToDto(Row r, IReadOnlyList<ProcurementPeriodDto>? periods)
        => new(
            r.Id, r.Name, r.SeasonId, r.SeasonName, r.ProductionGroupId, r.ProductionGroupName, r.AgriProductId, r.AgriProductName, r.Unit, r.ForecastPeriodId, r.ForecastPeriodName,
            r.StartDate, r.EndDate, r.DelayDays, r.Note, r.Status, r.ConfirmedAt, r.CompletedAt, r.PeriodCount, r.MissingPriceCount,
            r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture), periods);
}
