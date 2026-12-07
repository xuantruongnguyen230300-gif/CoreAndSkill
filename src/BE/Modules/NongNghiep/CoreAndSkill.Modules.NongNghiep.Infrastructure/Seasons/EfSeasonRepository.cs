using CoreAndSkill.Modules.NongNghiep.Application.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Application.Plots;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Seasons;

// Hiện thực ISeasonRepository — KHÔNG SaveChanges. Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext: mùa vụ của nhóm khác, vườn của hộ khác ngoài phạm vi "không tồn tại".
// Mọi lệnh GHI của module bị chặn với tài khoản liên kết trước khi tới đây (ADR-0179), nên các truy vấn ghi thấy đủ dữ liệu của đơn vị.
internal sealed class EfSeasonRepository(NongNghiepDbContext db) : ISeasonRepository
{
    public async Task AddAsync(Season season, CancellationToken ct)
        => await db.Seasons.AddAsync(season, ct);

    public Task<Season?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.Seasons.FirstOrDefaultAsync(s => s.Id == id, ct);

    public void SetExpectedVersion(Season season, uint version)
    {
        var entry = db.Entry(season);
        entry.Property(e => e.Version).OriginalValue = version;

        // Lệnh không đổi cột nào (gán vườn, hay PUT y hệt bản đang lưu) thì EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        // Đánh dấu updated_at đổi để lượt ghi luôn UPDATE dòng (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public Task<bool> NameTakenAsync(Guid productionGroupId, string name, Guid? excludeId, CancellationToken ct)
    {
        var key = Season.NameKeyOf(name);
        return db.Seasons
            .AsNoTracking()
            .AnyAsync(s => s.ProductionGroupId == productionGroupId && s.NameKey == key && (excludeId == null || s.Id != excludeId), ct);
    }

    public Task<SeasonGroupState?> FindGroupAsync(Guid groupId, CancellationToken ct)
        => db.ProductionGroups
            .AsNoTracking()
            .Where(g => g.Id == groupId)
            .Select(g => new SeasonGroupState(g.Id, g.IsActive, g.CropSpeciesId))
            .SingleOrDefaultAsync(ct);

    public Task<SeasonSpeciesChildState?> FindVarietyAsync(Guid varietyId, CancellationToken ct)
        => db.CropVarieties
            .AsNoTracking()
            .Where(v => v.Id == varietyId)
            .Select(v => new SeasonSpeciesChildState(v.CropSpeciesId, v.IsActive))
            .SingleOrDefaultAsync(ct);

    public Task<SeasonSpeciesChildState?> FindProductAsync(Guid productId, CancellationToken ct)
        => db.AgriProducts
            .AsNoTracking()
            .Where(p => p.Id == productId)
            .Select(p => new SeasonSpeciesChildState(p.CropSpeciesId, p.IsActive))
            .SingleOrDefaultAsync(ct);

    public Task<SeasonProcessState?> FindProcessAsync(Guid processId, CancellationToken ct)
        => db.ProductionProcesses
            .AsNoTracking()
            .Where(p => p.Id == processId)
            .Select(p => new SeasonProcessState(p.Id, p.Status, p.PublishedVersionNo, p.CropSpeciesId))
            .SingleOrDefaultAsync(ct);

    public async Task<SeasonProcessVersionState?> FindProcessVersionAsync(Guid processId, int versionNo, CancellationToken ct)
    {
        var row = await db.ProductionProcessVersions
            .AsNoTracking()
            .Where(v => v.ProcessId == processId && v.VersionNo == versionNo)
            .Select(v => new { v.VersionNo, v.CropVarietyId, v.ProvinceCodes, v.Standard, v.ExpectedYield, v.YieldUnit })
            .SingleOrDefaultAsync(ct);

        return row is null ? null : new SeasonProcessVersionState(row.VersionNo, row.CropVarietyId, row.ProvinceCodes, row.Standard, row.ExpectedYield, row.YieldUnit);
    }

    public Task<string?> GetProcessNameAsync(Guid processId, CancellationToken ct)
        => db.ProductionProcesses
            .AsNoTracking()
            .Where(p => p.Id == processId)
            .Select(p => (string?)p.Name)
            .SingleOrDefaultAsync(ct);

    public Task<SeasonRegulationState?> FindRegulationAsync(Guid regulationId, CancellationToken ct)
        => db.DiseaseRegulations
            .AsNoTracking()
            .Where(r => r.Id == regulationId)
            .Select(r => new SeasonRegulationState(r.CropSpeciesId, r.IsActive))
            .SingleOrDefaultAsync(ct);

    public async Task<IReadOnlyList<SeasonPlotState>> FindPlotsAsync(IReadOnlyCollection<Guid> plotIds, CancellationToken ct)
    {
        if (plotIds.Count == 0)
            return [];

        return await (
                from p in db.Plots.AsNoTracking()
                join h in db.Households.AsNoTracking() on p.HouseholdId equals h.Id
                where plotIds.Contains(p.Id)
                select new SeasonPlotState(p.Id, p.Code, p.Name, p.AreaHa, p.IsActive, h.Id, h.IsActive, h.ProductionGroupId))
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyList<SeasonPlotState>> GetSeasonPlotsAsync(Guid seasonId, CancellationToken ct)
        => await (
                from sp in db.SeasonPlots.AsNoTracking()
                join p in db.Plots.AsNoTracking() on sp.PlotId equals p.Id
                join h in db.Households.AsNoTracking() on p.HouseholdId equals h.Id
                where sp.SeasonId == seasonId
                orderby h.Code, p.Code, p.Id
                select new SeasonPlotState(p.Id, p.Code, p.Name, p.AreaHa, p.IsActive, h.Id, h.IsActive, h.ProductionGroupId))
            .ToListAsync(ct);

    public async Task<IReadOnlyList<SeasonPlot>> GetSeasonPlotRowsAsync(Guid seasonId, CancellationToken ct)
        => await db.SeasonPlots.Where(sp => sp.SeasonId == seasonId).OrderBy(sp => sp.Id).ToListAsync(ct);

    public async Task AddPlotsAsync(IEnumerable<SeasonPlot> rows, CancellationToken ct)
        => await db.SeasonPlots.AddRangeAsync(rows, ct);

    public async Task<IReadOnlyList<PlotHold>> FindHoldsAsync(IReadOnlyCollection<Guid> plotIds, DateOnly start, DateOnly end, Guid? excludeSeasonId, CancellationToken ct)
    {
        if (plotIds.Count == 0)
            return [];

        // Hai khoảng giao nhau (kể cả ngày biên): bắt đầu ≤ end và kết thúc ≥ start. Mùa vụ giữ vườn khi chưa đóng (Khởi tạo hay Trong mùa vụ). Mỗi vườn chỉ trả MỘT mùa vụ giữ (mùa vụ kết thúc sớm nhất)
        // — đủ để nêu lý do; việc chọn xong sẽ gặp mùa vụ kế tiếp ở lượt kiểm sau.
        var rows = await (
                from sp in db.SeasonPlots.AsNoTracking()
                join s in db.Seasons.AsNoTracking() on sp.SeasonId equals s.Id
                where plotIds.Contains(sp.PlotId)
                    && (s.Status == SeasonStatus.Created || s.Status == SeasonStatus.InSeason)
                    && s.StartDate <= end
                    && s.ExpectedEndDate >= start
                    && (excludeSeasonId == null || s.Id != excludeSeasonId)
                orderby s.ExpectedEndDate, s.Id
                select new { sp.PlotId, SeasonId = s.Id, SeasonName = s.Name, s.ExpectedEndDate })
            .ToListAsync(ct);

        return [.. rows.GroupBy(r => r.PlotId).Select(g => g.First()).Select(r => new PlotHold(r.PlotId, r.SeasonId, r.SeasonName, r.ExpectedEndDate))];
    }

    public Task<int> CountOpenRequiredTasksAsync(Guid seasonId, CancellationToken ct)
        => db.SeasonTasks.CountAsync(t => t.SeasonId == seasonId && t.IsRequired && t.Status != SeasonTaskStatus.Completed, ct);
}

// Hiện thực ISeasonLaunchRepository — KHÔNG SaveChanges. Đọc công việc mẫu của phiên bản đã ghim (nút TASK, VersionNo = bản ghim, chưa xoá), đơn giá đang Hoạt động, và thêm công việc, kế hoạch, dòng dự toán.
internal sealed class EfSeasonLaunchRepository(NongNghiepDbContext db) : ISeasonLaunchRepository
{
    public async Task<IReadOnlyList<TemplateTaskInfo>> GetTemplateTasksAsync(Guid processId, int versionNo, CancellationToken ct)
    {
        var rows = await db.ProductionProcessItems
            .AsNoTracking()
            .Where(i => i.ProcessId == processId && i.VersionNo == versionNo && i.Kind == ProcessItemKind.Task)
            .OrderBy(i => i.StartDay).ThenBy(i => i.EndDay).ThenBy(i => i.SortOrder).ThenBy(i => i.Id)
            .ToListAsync(ct);

        return [.. rows.Select(i => new TemplateTaskInfo(
            i.Id, i.Name, i.Instruction, i.IsRequired, i.NeedsTechnicalCheck, i.NeedsApproval, i.StartDay, i.EndDay, i.LaborCostType, i.LaborNorm, [.. i.Materials]))];
    }

    public async Task<IReadOnlyDictionary<(string Group, Guid Id), decimal>> GetActivePricesAsync(IReadOnlyCollection<(string Group, Guid Id)> materials, CancellationToken ct)
    {
        if (materials.Count == 0)
            return new Dictionary<(string, Guid), decimal>();

        var ids = materials.Select(m => m.Id).Distinct().ToList();
        var rows = await db.PriceBankItems
            .AsNoTracking()
            .Where(p => p.IsActive && ids.Contains(p.MaterialId))
            .Select(p => new { p.MaterialType, p.MaterialId, p.UnitPrice })
            .ToListAsync(ct);

        var wanted = materials.ToHashSet();
        return rows
            .Where(r => wanted.Contains((r.MaterialType, r.MaterialId)))
            .ToDictionary(r => (r.MaterialType, r.MaterialId), r => r.UnitPrice);
    }

    public async Task AddTasksAsync(IEnumerable<SeasonTask> tasks, CancellationToken ct)
        => await db.SeasonTasks.AddRangeAsync(tasks, ct);

    public async Task AddProductionPlanAsync(ProductionPlan plan, CancellationToken ct)
        => await db.ProductionPlans.AddAsync(plan, ct);

    public async Task AddCostPlanAsync(CostPlan plan, IEnumerable<CostPlanLine> lines, CancellationToken ct)
    {
        await db.CostPlans.AddAsync(plan, ct);
        await db.CostPlanLines.AddRangeAsync(lines, ct);
    }
}

// Hôm nay KHÔNG có nguồn đơn giá giờ nhân công (thẻ Nhân công của Ngân hàng giá chưa làm — NHG-BR-06, P1-Q19): trả rỗng, nên mọi dòng nhân công của dự toán ghi "thiếu đơn giá".
// Khi người dùng nêu trường của thẻ Nhân công, thay hiện thực này bằng truy vấn thật; bộ tính và test công thức đã chạy sẵn (SeasonLaunchPlannerTests).
internal sealed class NoLaborRateSource : ILaborRateSource
{
    public Task<IReadOnlyDictionary<string, decimal>> LoadHourlyRatesAsync(CancellationToken ct)
        => Task.FromResult<IReadOnlyDictionary<string, decimal>>(new Dictionary<string, decimal>());
}

// Nơi dùng quy trình của mùa vụ — thay seam `NoSeasonYetProductionProcessUsage` của lượt nền pha 2 (card production-processes.md §10). Đếm mùa vụ CHƯA XOÁ (mọi trạng thái — mùa vụ đã đóng
// vẫn là lịch sử dùng quy trình) trỏ tới quy trình; tên tối đa 5 mùa vụ, sắp theo tên. Dừng hoạt động quy trình KHÔNG bị chặn (QT-AC-03.4) — chỉ xoá.
internal sealed class SeasonProductionProcessUsage(NongNghiepDbContext db) : IProductionProcessUsage
{
    public async Task<SeasonUsage> FindSeasonsAsync(Guid processId, CancellationToken ct)
    {
        var seasons = db.Seasons.AsNoTracking().Where(s => s.ProcessId == processId);
        var count = await seasons.CountAsync(ct);
        if (count == 0)
            return SeasonUsage.None;

        var names = await seasons.OrderBy(s => s.Name).ThenBy(s => s.Id).Select(s => s.Name).Take(ProductionProcessRules.MaxSeasonNamesInError).ToListAsync(ct);
        return new SeasonUsage(count, names);
    }
}

// Nơi dùng quy định xử lý dịch bệnh của mùa vụ — thay seam `NoSeasonYetDiseaseRegulationUsage` (card disease-regulations.md §6). Cùng cách đếm như trên; Ngừng hoạt động quy định không bị chặn (QD-AC-03.3).
internal sealed class SeasonDiseaseRegulationUsage(NongNghiepDbContext db) : IDiseaseRegulationUsage
{
    public async Task<SeasonUsage> FindSeasonsAsync(Guid regulationId, CancellationToken ct)
    {
        var seasons = db.Seasons.AsNoTracking().Where(s => s.DiseaseRegulationId == regulationId);
        var count = await seasons.CountAsync(ct);
        if (count == 0)
            return SeasonUsage.None;

        var names = await seasons.OrderBy(s => s.Name).ThenBy(s => s.Id).Select(s => s.Name).Take(ProductionProcessRules.MaxSeasonNamesInError).ToListAsync(ct);
        return new SeasonUsage(count, names);
    }
}

// Nơi dùng vườn của mùa vụ — chặn xoá vườn (VAC-BR-06, CH-BR-07; card gardens.md §5). Đếm mùa vụ chưa xoá có dòng vườn này, mọi trạng thái; vườn đã gỡ khỏi mùa vụ (dòng xoá mềm) không còn bị đếm.
// Chạy qua bộ lọc phạm vi: tài khoản liên kết xoá vườn của hộ mình thấy đúng dòng của hộ mình và mùa vụ của nhóm mình.
internal sealed class SeasonPlotUsage(NongNghiepDbContext db) : IPlotUsage
{
    public async Task<SeasonUsage> FindSeasonsAsync(Guid plotId, CancellationToken ct)
    {
        var seasons =
            from sp in db.SeasonPlots.AsNoTracking()
            join s in db.Seasons.AsNoTracking() on sp.SeasonId equals s.Id
            where sp.PlotId == plotId
            select s;

        var count = await seasons.CountAsync(ct);
        if (count == 0)
            return SeasonUsage.None;

        var names = await seasons.OrderBy(s => s.Name).ThenBy(s => s.Id).Select(s => s.Name).Take(ProductionProcessRules.MaxSeasonNamesInError).ToListAsync(ct);
        return new SeasonUsage(count, names);
    }
}
