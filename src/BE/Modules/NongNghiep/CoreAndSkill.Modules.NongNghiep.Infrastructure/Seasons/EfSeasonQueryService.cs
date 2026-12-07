using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Seasons;

// Hiện thực ISeasonQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO. Mọi bảng cha nối NGOÀI (left join): một mùa vụ không được biến mất khỏi danh sách chỉ vì nhóm, quy trình… đã bị xoá mềm sau đó.
// Số nông hộ, vườn, diện tích TÍNH khi đọc bằng truy vấn con trên season_plot ⨝ plot — cả trang cùng MỘT câu SQL, không N+1. Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext:
// tài khoản liên kết thấy mùa vụ cấp nhóm CỦA NHÓM MÌNH (bộ lọc IProductionGroupOwned) và — theo MV-BR-12 — chỉ mùa vụ CÓ VƯỜN CỦA HỘ MÌNH (điều kiện thêm ở VisibleSeasons); số liệu cộng từ season_plot đã bị
// bộ lọc nông hộ giữ lại đúng vườn của hộ, nên "số nông hộ = 1, diện tích = diện tích vườn của hộ" tự đúng.
internal sealed class EfSeasonQueryService(NongNghiepDbContext db, IAdministrativeUnitCatalog catalog, IHouseholdScope scope) : ISeasonQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public Guid ProductionGroupId { get; init; }
        public string? ProductionGroupCode { get; init; }
        public string? ProductionGroupName { get; init; }
        public bool? ProductionGroupIsActive { get; init; }
        public string Name { get; init; } = string.Empty;
        public string Field { get; init; } = string.Empty;
        public Guid CropSpeciesId { get; init; }
        public string? CropSpeciesCode { get; init; }
        public string? CropSpeciesName { get; init; }
        public Guid? CropVarietyId { get; init; }
        public string? CropVarietyCode { get; init; }
        public string? CropVarietyName { get; init; }
        public bool? CropVarietyIsActive { get; init; }
        public string? ProvinceCode { get; init; }
        public string? SeasonType { get; init; }
        public Guid? MainProductId { get; init; }
        public string? MainProductCode { get; init; }
        public string? MainProductName { get; init; }
        public bool? MainProductIsActive { get; init; }
        public Guid ProcessId { get; init; }
        public string? ProcessName { get; init; }
        public string? ProcessStatus { get; init; }
        public int ProcessVersionNo { get; init; }
        public string Standard { get; init; } = string.Empty;
        public decimal? ProcessExpectedYield { get; init; }
        public string? ProcessYieldUnit { get; init; }
        public Guid? DiseaseRegulationId { get; init; }
        public string? DiseaseRegulationName { get; init; }
        public bool? DiseaseRegulationIsActive { get; init; }
        public DateOnly StartDate { get; init; }
        public DateOnly ExpectedEndDate { get; init; }
        public DateOnly HarvestFrom { get; init; }
        public DateOnly HarvestTo { get; init; }
        public DateOnly LastLaunchDate { get; init; }
        public string? Note { get; init; }
        public string Status { get; init; } = string.Empty;
        public DateTimeOffset? LaunchedAt { get; init; }
        public DateTimeOffset? CompletedAt { get; init; }
        public DateTimeOffset? CancelledAt { get; init; }
        public string? CancelReason { get; init; }
        public int HouseholdCount { get; init; }
        public int PlotCount { get; init; }
        public decimal AreaHa { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<SeasonDto>> SearchAsync(SeasonSearchCriteria criteria, CancellationToken ct)
    {
        var rows = Order(Join(Filtered(criteria)), criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<SeasonDto>
        {
            Items = [.. page.Select(r => ToDto(r, null, null, null, null, null, null))],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    // Dải tổng: kéo hàng nhẹ của MỌI mùa vụ khớp bộ lọc rồi cộng trong bộ nhớ — sản lượng cần năng suất của phiên bản đã ghim nhân diện tích từng dòng, và việc "cùng đơn vị tính hay không" khó diễn đạt trong một câu SQL.
    public async Task<SeasonSummaryDto> SummarizeAsync(SeasonSearchCriteria criteria, CancellationToken ct)
    {
        var rows = await (
                from s in Filtered(criteria)
                join ver in db.ProductionProcessVersions.AsNoTracking() on new { s.ProcessId, VersionNo = s.ProcessVersionNo } equals new { ver.ProcessId, ver.VersionNo } into versions
                from ver in versions.DefaultIfEmpty()
                select new
                {
                    HouseholdCount = db.SeasonPlots.Where(x => x.SeasonId == s.Id).Select(x => x.HouseholdId).Distinct().Count(),
                    PlotCount = db.SeasonPlots.Count(x => x.SeasonId == s.Id),
                    AreaHa = (from x in db.SeasonPlots join pl in db.Plots on x.PlotId equals pl.Id where x.SeasonId == s.Id select (decimal?)pl.AreaHa).Sum() ?? 0m,
                    ExpectedYield = ver == null ? null : ver.ExpectedYield,
                    YieldUnit = ver == null ? null : ver.YieldUnit,
                })
            .ToListAsync(ct);

        var yields = rows
            .Where(r => r is { ExpectedYield: not null, YieldUnit: not null } && r.PlotCount > 0)
            .Select(r => (Unit: r.YieldUnit!, Value: r.ExpectedYield!.Value * r.AreaHa))
            .ToList();
        var units = yields.Select(y => y.Unit).Distinct().ToList();

        decimal? total = units.Count == 1 ? decimal.Round(yields.Sum(y => y.Value), 4) : null;
        return new SeasonSummaryDto(
            rows.Count, rows.Sum(r => r.HouseholdCount), rows.Sum(r => r.AreaHa), total, units.Count == 1 ? units[0] : null, units.Count > 1);
    }

    public async Task<SeasonDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(VisibleSeasons().Where(s => s.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var plots = await (
                from sp in db.SeasonPlots.AsNoTracking()
                join p in db.Plots.AsNoTracking() on sp.PlotId equals p.Id
                join h in db.Households.AsNoTracking() on p.HouseholdId equals h.Id
                where sp.SeasonId == id
                orderby h.Code, p.Code, p.Id
                select new
                {
                    PlotId = p.Id,
                    PlotCode = p.Code,
                    PlotName = p.Name,
                    HouseholdId = h.Id,
                    HouseholdCode = h.Code,
                    HouseholdName = h.Name,
                    p.Address.ProvinceCode,
                    p.Address.ProvinceName,
                    p.Address.WardCode,
                    p.Address.WardName,
                    AddressDetail = p.Address.Detail,
                    p.AreaHa,
                })
            .ToListAsync(ct);

        var taskCount = await db.SeasonTasks.AsNoTracking().CountAsync(t => t.SeasonId == id, ct);
        var requiredOpen = await db.SeasonTasks.AsNoTracking().CountAsync(t => t.SeasonId == id && t.IsRequired && t.Status != SeasonTaskStatus.Completed, ct);
        var productionPlanId = await db.ProductionPlans.AsNoTracking().Where(p => p.SeasonId == id).Select(p => (Guid?)p.Id).FirstOrDefaultAsync(ct);
        var costPlanId = await db.CostPlans.AsNoTracking().Where(p => p.SeasonId == id).Select(p => (Guid?)p.Id).FirstOrDefaultAsync(ct);

        List<SeasonStatusEntryDto> history = [new(SeasonStatus.Created, row.CreatedAt, null)];
        if (row.LaunchedAt is not null)
            history.Add(new SeasonStatusEntryDto(SeasonStatus.InSeason, row.LaunchedAt, null));
        if (row.CompletedAt is not null)
            history.Add(new SeasonStatusEntryDto(SeasonStatus.Completed, row.CompletedAt, null));
        if (row.CancelledAt is not null)
            history.Add(new SeasonStatusEntryDto(SeasonStatus.Cancelled, row.CancelledAt, row.CancelReason));

        return ToDto(
            row,
            [.. plots.Select(p => new SeasonPlotDto(
                p.PlotId, p.PlotCode, p.PlotName, p.HouseholdId, p.HouseholdCode, p.HouseholdName,
                AddressResolver.ToDto(AdministrativeAddress.Create(p.ProvinceCode, p.ProvinceName, p.WardCode, p.WardName, p.AddressDetail).Value, catalog), p.AreaHa))],
            history,
            taskCount,
            requiredOpen,
            productionPlanId,
            costPlanId);
    }

    public async Task<PagedList<SeasonPlotOptionDto>> SearchPlotOptionsAsync(SeasonPlotOptionsCriteria criteria, CancellationToken ct)
    {
        var holds = Holds(criteria.StartDate, criteria.EndDate, criteria.SeasonId);

        var rows =
            from p in db.Plots.AsNoTracking()
            join h in db.Households.AsNoTracking() on p.HouseholdId equals h.Id
            where h.ProductionGroupId == criteria.ProductionGroupId
            select new
            {
                PlotId = p.Id,
                PlotCode = p.Code,
                PlotName = p.Name,
                p.AreaHa,
                PlotIsActive = p.IsActive,
                HouseholdId = h.Id,
                HouseholdCode = h.Code,
                HouseholdName = h.Name,
                HouseholdIsActive = h.IsActive,
                p.Address.ProvinceCode,
                p.Address.ProvinceName,
                p.Address.WardCode,
                p.Address.WardName,
                AddressDetail = p.Address.Detail,
                Held = holds.Any(x => x.PlotId == p.Id),
            };

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            rows = rows.Where(r =>
                EF.Functions.ILike(EF.Functions.Unaccent(r.PlotName), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(r.PlotCode), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(r.HouseholdName), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        if (criteria.Selectable is { } selectable)
            rows = rows.Where(r => (r.PlotIsActive && r.HouseholdIsActive && !r.Held) == selectable);

        var ordered = rows.OrderBy(r => r.HouseholdCode).ThenBy(r => r.PlotCode).ThenBy(r => r.PlotId);
        var totalCount = await ordered.CountAsync(ct);
        var page = await ordered.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        // Mùa vụ đang giữ của các vườn bị giữ trong trang: một câu cho cả trang; vườn bị nhiều mùa vụ giữ thì nêu mùa vụ kết thúc sớm nhất.
        var heldIds = page.Where(r => r.Held).Select(r => r.PlotId).ToList();
        var heldBy = heldIds.Count == 0
            ? []
            : (await holds.Where(x => heldIds.Contains(x.PlotId)).OrderBy(x => x.EndDate).ThenBy(x => x.SeasonId).ToListAsync(ct))
                .GroupBy(x => x.PlotId)
                .ToDictionary(g => g.Key, g => g.First());

        return new PagedList<SeasonPlotOptionDto>
        {
            Items = [.. page.Select(r =>
            {
                var reason = !r.HouseholdIsActive ? "HOUSEHOLD_INACTIVE" : !r.PlotIsActive ? "PLOT_INACTIVE" : r.Held ? "PLOT_HELD" : null;
                heldBy.TryGetValue(r.PlotId, out var hold);
                var address = AddressResolver.ToDto(AdministrativeAddress.Create(r.ProvinceCode, r.ProvinceName, r.WardCode, r.WardName, r.AddressDetail).Value, catalog);
                return new SeasonPlotOptionDto(
                    r.PlotId, r.PlotCode, r.PlotName, r.AreaHa, address, r.HouseholdId, r.HouseholdCode, r.HouseholdName,
                    reason is null, reason,
                    reason == "PLOT_HELD" ? hold?.SeasonId : null, reason == "PLOT_HELD" ? hold?.SeasonName : null, reason == "PLOT_HELD" ? hold?.EndDate : null);
            })],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    // Mùa vụ đang giữ vườn: chưa đóng, khoảng ngày giao [start, end] (kể cả ngày biên), không tính mùa vụ đang sửa. Thiếu một đầu khoảng thì không giữ vườn nào.
    private IQueryable<HoldRow> Holds(DateOnly? start, DateOnly? end, Guid? excludeSeasonId)
    {
        var holds =
            from sp in db.SeasonPlots.AsNoTracking()
            join s in db.Seasons.AsNoTracking() on sp.SeasonId equals s.Id
            where (s.Status == SeasonStatus.Created || s.Status == SeasonStatus.InSeason) && (excludeSeasonId == null || s.Id != excludeSeasonId)
            select new HoldRow { PlotId = sp.PlotId, SeasonId = s.Id, SeasonName = s.Name, StartDate = s.StartDate, EndDate = s.ExpectedEndDate };

        if (start is not { } from || end is not { } to)
            return holds.Where(_ => false);

        return holds.Where(h => h.StartDate <= to && h.EndDate >= from);
    }

    private sealed class HoldRow
    {
        public Guid PlotId { get; init; }
        public Guid SeasonId { get; init; }
        public string SeasonName { get; init; } = string.Empty;
        public DateOnly StartDate { get; init; }
        public DateOnly EndDate { get; init; }
    }

    // Mùa vụ nhìn thấy được: tài khoản liên kết nông hộ chỉ thấy mùa vụ CÓ VƯỜN CỦA HỘ MÌNH (MV-BR-12) — season_plot đã bị bộ lọc nông hộ giữ đúng dòng của hộ.
    private IQueryable<Season> VisibleSeasons()
    {
        var seasons = db.Seasons.AsNoTracking();
        return scope.IsRestricted ? seasons.Where(s => db.SeasonPlots.Any(sp => sp.SeasonId == s.Id)) : seasons;
    }

    private IQueryable<Season> Filtered(SeasonSearchCriteria criteria)
    {
        var seasons = VisibleSeasons();

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            seasons = seasons.Where(s => EF.Functions.ILike(EF.Functions.Unaccent(s.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        if (criteria.Statuses.Count > 0)
        {
            var statuses = criteria.Statuses;
            seasons = seasons.Where(s => statuses.Contains(s.Status));
        }

        if (criteria.ProductionGroupId is { } groupId)
            seasons = seasons.Where(s => s.ProductionGroupId == groupId);

        // Khoảng ngày của mùa vụ GIAO khoảng lọc (P2-Q46).
        if (criteria.From is { } from)
            seasons = seasons.Where(s => s.ExpectedEndDate >= from);

        if (criteria.To is { } to)
            seasons = seasons.Where(s => s.StartDate <= to);

        return seasons;
    }

    private static IQueryable<Row> Order(IQueryable<Row> rows, SeasonSearchCriteria criteria)
        => (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("productionGroupName", false) => rows.OrderBy(r => r.ProductionGroupName).ThenBy(r => r.Id),
            ("productionGroupName", true) => rows.OrderByDescending(r => r.ProductionGroupName).ThenBy(r => r.Id),
            ("cropSpeciesName", false) => rows.OrderBy(r => r.CropSpeciesName).ThenBy(r => r.Id),
            ("cropSpeciesName", true) => rows.OrderByDescending(r => r.CropSpeciesName).ThenBy(r => r.Id),
            ("processName", false) => rows.OrderBy(r => r.ProcessName).ThenBy(r => r.Id),
            ("processName", true) => rows.OrderByDescending(r => r.ProcessName).ThenBy(r => r.Id),
            ("expectedEndDate", false) => rows.OrderBy(r => r.ExpectedEndDate).ThenBy(r => r.Id),
            ("expectedEndDate", true) => rows.OrderByDescending(r => r.ExpectedEndDate).ThenBy(r => r.Id),
            ("householdCount", false) => rows.OrderBy(r => r.HouseholdCount).ThenBy(r => r.Id),
            ("householdCount", true) => rows.OrderByDescending(r => r.HouseholdCount).ThenBy(r => r.Id),
            ("areaHa", false) => rows.OrderBy(r => r.AreaHa).ThenBy(r => r.Id),
            ("areaHa", true) => rows.OrderByDescending(r => r.AreaHa).ThenBy(r => r.Id),
            ("status", false) => rows.OrderBy(r => r.Status).ThenBy(r => r.Id),
            ("status", true) => rows.OrderByDescending(r => r.Status).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.StartDate).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.StartDate).ThenBy(r => r.Id),
        };

    private IQueryable<Row> Join(IQueryable<Season> seasons)
        => from s in seasons
           join g in db.ProductionGroups.AsNoTracking() on s.ProductionGroupId equals g.Id into groups
           from g in groups.DefaultIfEmpty()
           join sp in db.CropSpecies.AsNoTracking() on s.CropSpeciesId equals sp.Id into speciesRows
           from sp in speciesRows.DefaultIfEmpty()
           join v in db.CropVarieties.AsNoTracking() on s.CropVarietyId equals v.Id into varieties
           from v in varieties.DefaultIfEmpty()
           join pr in db.AgriProducts.AsNoTracking() on s.MainProductId equals pr.Id into products
           from pr in products.DefaultIfEmpty()
           join p in db.ProductionProcesses.AsNoTracking() on s.ProcessId equals p.Id into processes
           from p in processes.DefaultIfEmpty()
           join ver in db.ProductionProcessVersions.AsNoTracking() on new { s.ProcessId, VersionNo = s.ProcessVersionNo } equals new { ver.ProcessId, ver.VersionNo } into versions
           from ver in versions.DefaultIfEmpty()
           join r in db.DiseaseRegulations.AsNoTracking() on s.DiseaseRegulationId equals r.Id into regulations
           from r in regulations.DefaultIfEmpty()
           select new Row
           {
               Id = s.Id,
               ProductionGroupId = s.ProductionGroupId,
               ProductionGroupCode = g == null ? null : g.Code,
               ProductionGroupName = g == null ? null : g.Name,
               ProductionGroupIsActive = g == null ? null : g.IsActive,
               Name = s.Name,
               Field = s.Field,
               CropSpeciesId = s.CropSpeciesId,
               CropSpeciesCode = sp == null ? null : sp.Code,
               CropSpeciesName = sp == null ? null : sp.Name,
               CropVarietyId = s.CropVarietyId,
               CropVarietyCode = v == null ? null : v.Code,
               CropVarietyName = v == null ? null : v.Name,
               CropVarietyIsActive = v == null ? null : v.IsActive,
               ProvinceCode = s.ProvinceCode,
               SeasonType = s.SeasonType,
               MainProductId = s.MainProductId,
               MainProductCode = pr == null ? null : pr.Code,
               MainProductName = pr == null ? null : pr.Name,
               MainProductIsActive = pr == null ? null : pr.IsActive,
               ProcessId = s.ProcessId,
               ProcessName = p == null ? null : p.Name,
               ProcessStatus = p == null ? null : p.Status,
               ProcessVersionNo = s.ProcessVersionNo,
               Standard = s.Standard,
               ProcessExpectedYield = ver == null ? null : ver.ExpectedYield,
               ProcessYieldUnit = ver == null ? null : ver.YieldUnit,
               DiseaseRegulationId = s.DiseaseRegulationId,
               DiseaseRegulationName = r == null ? null : r.Name,
               DiseaseRegulationIsActive = r == null ? null : r.IsActive,
               StartDate = s.StartDate,
               ExpectedEndDate = s.ExpectedEndDate,
               HarvestFrom = s.HarvestFrom,
               HarvestTo = s.HarvestTo,
               LastLaunchDate = s.LastLaunchDate,
               Note = s.Note,
               Status = s.Status,
               LaunchedAt = s.LaunchedAt,
               CompletedAt = s.CompletedAt,
               CancelledAt = s.CancelledAt,
               CancelReason = s.CancelReason,
               HouseholdCount = db.SeasonPlots.Where(x => x.SeasonId == s.Id).Select(x => x.HouseholdId).Distinct().Count(),
               PlotCount = db.SeasonPlots.Count(x => x.SeasonId == s.Id),
               AreaHa = (from x in db.SeasonPlots join pl in db.Plots on x.PlotId equals pl.Id where x.SeasonId == s.Id select (decimal?)pl.AreaHa).Sum() ?? 0m,
               CreatedAt = s.CreatedAt,
               CreatedBy = s.CreatedBy,
               UpdatedAt = s.UpdatedAt,
               UpdatedBy = s.UpdatedBy,
               Version = s.Version,
           };

    private SeasonDto ToDto(
        Row r,
        IReadOnlyList<SeasonPlotDto>? plots,
        IReadOnlyList<SeasonStatusEntryDto>? history,
        int? taskCount,
        int? requiredOpen,
        Guid? productionPlanId,
        Guid? costPlanId)
    {
        var province = r.ProvinceCode is null ? null : catalog.FindProvince(r.ProvinceCode);

        // Sản lượng dự kiến = năng suất/ha của phiên bản đã ghim × tổng diện tích các vườn (P2-Q09); chưa có năng suất hay chưa có vườn thì không có.
        decimal? expectedYield = r.ProcessExpectedYield is { } perHa && r.ProcessYieldUnit is not null && r.PlotCount > 0 ? decimal.Round(perHa * r.AreaHa, 4) : null;

        return new SeasonDto(
            r.Id, r.ProductionGroupId, r.ProductionGroupCode, r.ProductionGroupName, r.ProductionGroupIsActive,
            r.Name, r.Field, r.CropSpeciesId, r.CropSpeciesCode, r.CropSpeciesName,
            r.CropVarietyId, r.CropVarietyCode, r.CropVarietyName, r.CropVarietyIsActive,
            r.ProvinceCode, province?.Name, r.SeasonType,
            r.MainProductId, r.MainProductCode, r.MainProductName, r.MainProductIsActive,
            r.ProcessId, r.ProcessName, r.ProcessStatus, r.ProcessVersionNo, r.Standard,
            r.DiseaseRegulationId, r.DiseaseRegulationName, r.DiseaseRegulationIsActive,
            r.StartDate, r.ExpectedEndDate, r.HarvestFrom, r.HarvestTo, r.LastLaunchDate, r.Note,
            r.Status, r.LaunchedAt, r.CompletedAt, r.CancelledAt, r.CancelReason,
            r.HouseholdCount, r.PlotCount, r.AreaHa, expectedYield, expectedYield is null ? null : r.ProcessYieldUnit,
            r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture),
            plots, history, taskCount, requiredOpen, productionPlanId, costPlanId);
    }
}
