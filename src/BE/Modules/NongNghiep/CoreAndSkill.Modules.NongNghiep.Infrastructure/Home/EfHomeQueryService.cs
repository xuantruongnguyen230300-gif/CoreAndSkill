using CoreAndSkill.Modules.NongNghiep.Application.Home;
using CoreAndSkill.Modules.NongNghiep.Application.Tasks;
using CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Home;

// Hiện thực IHomeQueryService — card docs/contracts/du-an/home.md. Chỉ ĐỌC (AsNoTracking), mỗi phương thức MỘT câu gom nhóm hay đếm ở SQL — không nạp bản ghi lên bộ nhớ để đếm.
// Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext: tài khoản liên kết một hộ chỉ đếm bản ghi của hộ mình.
//
// Định nghĩa "quá hạn" của công việc là của pha 2 (CV-BR-07, TC-BR-05): `status ∈ {NOT_STARTED, REWORK}` và ngày kết thúc dự kiến < hôm nay — cùng biểu thức với EfTaskQueryService;
// ca test TheOverdueCountOfTheHome_EqualsTheOverdueCountOfTasksSummary giữ hai nơi không lệch.
internal sealed class EfHomeQueryService(NongNghiepDbContext db) : IHomeQueryService
{
    public async Task<HomeSeasonStatusDto> CountSeasonsByStatusAsync(bool participatingOnly, CancellationToken ct)
    {
        var seasons = db.Seasons.AsNoTracking();

        // Mùa vụ là bản ghi CẤP NHÓM (IProductionGroupOwned): tài khoản liên kết "tham gia" khi có vườn của hộ mình trong mùa vụ — SeasonPlot mang bộ lọc nông hộ nên Any đã là phép kiểm theo hộ.
        if (participatingOnly)
            seasons = seasons.Where(s => db.SeasonPlots.Any(sp => sp.SeasonId == s.Id));

        var rows = await seasons
            .GroupBy(s => s.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync(ct);

        int Of(string status) => rows.Where(r => r.Status == status).Select(r => r.Count).FirstOrDefault();

        return new HomeSeasonStatusDto(Of(SeasonStatus.Created), Of(SeasonStatus.InSeason), Of(SeasonStatus.Completed), Of(SeasonStatus.Cancelled));
    }

    public async Task<HomeTaskStatusDto> CountTasksByStatusAsync(DateOnly today, CancellationToken ct)
    {
        // Năm phần LOẠI NHAU: việc quá hạn tách khỏi Chưa thực hiện và Yêu cầu làm lại, nên tổng năm phần bằng số công việc.
        var counts = await db.SeasonTasks
            .AsNoTracking()
            .GroupBy(_ => 1)
            .Select(g => new
            {
                NotStarted = g.Count(t => t.Status == SeasonTaskStatus.NotStarted && t.PlannedEndDate >= today),
                Pending = g.Count(t => t.Status == SeasonTaskStatus.PendingApproval || t.Status == SeasonTaskStatus.PendingExtra),
                Rework = g.Count(t => t.Status == SeasonTaskStatus.Rework && t.PlannedEndDate >= today),
                Overdue = g.Count(t => (t.Status == SeasonTaskStatus.NotStarted || t.Status == SeasonTaskStatus.Rework) && t.PlannedEndDate < today),
                Completed = g.Count(t => t.Status == SeasonTaskStatus.Completed),
            })
            .SingleOrDefaultAsync(ct);

        return counts is null
            ? new HomeTaskStatusDto(0, 0, 0, 0, 0)
            : new HomeTaskStatusDto(counts.NotStarted, counts.Pending, counts.Rework, counts.Overdue, counts.Completed);
    }

    public async Task<IReadOnlyList<HomeOverdueTaskDto>> ListOverdueTasksAsync(DateOnly today, int take, CancellationToken ct)
    {
        // Số ngày quá hạn giảm dần = ngày kết thúc dự kiến tăng dần; hoà thì Id (luật E28). Cắt trước rồi mới ghép tên để chỉ ghép tối đa `take` dòng.
        var page = db.SeasonTasks
            .AsNoTracking()
            .Where(t => (t.Status == SeasonTaskStatus.NotStarted || t.Status == SeasonTaskStatus.Rework) && t.PlannedEndDate < today)
            .OrderBy(t => t.PlannedEndDate)
            .ThenBy(t => t.Id)
            .Take(take);

        var rows = await (
                from t in page
                join s in db.Seasons.AsNoTracking() on t.SeasonId equals s.Id into seasons
                from s in seasons.DefaultIfEmpty()
                join p in db.Plots.AsNoTracking() on t.PlotId equals p.Id into plots
                from p in plots.DefaultIfEmpty()
                join h in db.Households.AsNoTracking() on t.HouseholdId equals h.Id into households
                from h in households.DefaultIfEmpty()
                orderby t.PlannedEndDate, t.Id
                select new
                {
                    t.Id,
                    t.Name,
                    t.SeasonId,
                    SeasonName = s == null ? null : s.Name,
                    t.PlotId,
                    PlotName = p == null ? null : p.Name,
                    t.HouseholdId,
                    HouseholdName = h == null ? null : h.Name,
                    t.PlannedEndDate,
                })
            .ToListAsync(ct);

        return [.. rows.Select(r => new HomeOverdueTaskDto(
            r.Id, r.Name, r.SeasonId, r.SeasonName ?? string.Empty, r.PlotId, r.PlotName ?? string.Empty, r.HouseholdId, r.HouseholdName ?? string.Empty,
            r.PlannedEndDate, today.DayNumber - r.PlannedEndDate.DayNumber))];
    }

    public Task<int> CountPendingRequisitionsAsync(CancellationToken ct)
        => db.MaterialRequisitions.AsNoTracking().CountAsync(r => r.Status == RequisitionStatusCodes.Pending, ct);

    public Task<int> CountPendingProduceReceiptsAsync(CancellationToken ct)
        => db.StockDocuments.AsNoTracking().CountAsync(
            d => d.ItemKind == StockItemKinds.Produce && d.DocType == StockDocTypes.Receipt && d.Status == StockDocStatuses.PendingReceipt, ct);

    public async Task<HomeHouseholdsDto> CountActiveHouseholdsAsync(CancellationToken ct)
    {
        var active = db.Households.AsNoTracking().Where(h => h.IsActive);

        var count = await active.CountAsync(ct);

        // Nhóm KHÁC NHAU của các hộ đang hoạt động; hộ đã bị Loại bỏ khỏi nhóm (không nhóm) không góp.
        var groups = await active.Where(h => h.ProductionGroupId != null).Select(h => h.ProductionGroupId).Distinct().CountAsync(ct);

        return new HomeHouseholdsDto(count, groups);
    }

    public async Task<HomePlotsDto> SumActivePlotsAsync(CancellationToken ct)
    {
        var totals = await db.Plots
            .AsNoTracking()
            .Where(p => p.IsActive)
            .GroupBy(_ => 1)
            .Select(g => new { Count = g.Count(), AreaHa = g.Sum(p => p.AreaHa) })
            .SingleOrDefaultAsync(ct);

        return totals is null ? new HomePlotsDto(0, 0m) : new HomePlotsDto(totals.Count, totals.AreaHa);
    }

    public async Task<IReadOnlyDictionary<DateOnly, int>> CountDiariesByMonthAsync(DateOnly from, DateOnly toExclusive, CancellationToken ct)
    {
        var rows = await db.DiseaseDiaries
            .AsNoTracking()
            .Where(d => d.RecordedDate >= from && d.RecordedDate < toExclusive)
            .GroupBy(d => new { d.RecordedDate.Year, d.RecordedDate.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Count = g.Count() })
            .ToListAsync(ct);

        return rows.ToDictionary(r => new DateOnly(r.Year, r.Month, 1), r => r.Count);
    }

    public async Task<HomeHouseholdDto?> FindHouseholdAsync(Guid householdId, CancellationToken ct)
    {
        // Nhóm của hộ qua bộ lọc phạm vi: hộ đã bị Loại bỏ khỏi nhóm thì không có nhóm (ProductionGroupId null).
        var row = await (
                from h in db.Households.AsNoTracking()
                where h.Id == householdId
                join g in db.ProductionGroups.AsNoTracking() on h.ProductionGroupId equals (Guid?)g.Id into groups
                from g in groups.DefaultIfEmpty()
                select new { h.Id, h.Code, h.Name, h.IsActive, h.ProductionGroupId, GroupName = g == null ? null : g.Name })
            .SingleOrDefaultAsync(ct);

        return row is null ? null : new HomeHouseholdDto(row.Id, row.Code, row.Name, row.IsActive, row.ProductionGroupId, row.GroupName);
    }

    public async Task<IReadOnlyList<HomeTodoTaskDto>> ListTodoTasksAsync(DateOnly today, int take, CancellationToken ct)
    {
        // Việc cần làm: Chưa thực hiện + Yêu cầu làm lại. Ngày dự kiến tăng dần nên việc quá hạn tự đứng đầu.
        var page = db.SeasonTasks
            .AsNoTracking()
            .Where(t => t.Status == SeasonTaskStatus.NotStarted || t.Status == SeasonTaskStatus.Rework)
            .OrderBy(t => t.PlannedEndDate)
            .ThenBy(t => t.Id)
            .Take(take);

        var rows = await (
                from t in page
                join s in db.Seasons.AsNoTracking() on t.SeasonId equals s.Id into seasons
                from s in seasons.DefaultIfEmpty()
                join p in db.Plots.AsNoTracking() on t.PlotId equals p.Id into plots
                from p in plots.DefaultIfEmpty()
                orderby t.PlannedEndDate, t.Id
                select new
                {
                    t.Id,
                    t.Name,
                    t.SeasonId,
                    SeasonName = s == null ? null : s.Name,
                    t.PlotId,
                    PlotName = p == null ? null : p.Name,
                    t.PlannedEndDate,
                    t.Status,
                })
            .ToListAsync(ct);

        return [.. rows.Select(r => new HomeTodoTaskDto(
            r.Id, r.Name, r.SeasonId, r.SeasonName ?? string.Empty, r.PlotId, r.PlotName ?? string.Empty, r.PlannedEndDate, r.Status,
            r.PlannedEndDate < today ? TaskRules.DisplayOverdue : r.Status))];
    }

    public async Task<IReadOnlyList<HomeAssessmentDto>> ListRecentAssessmentsAsync(int take, CancellationToken ct)
    {
        // Phiếu đã hoàn thành, mới nhất trước; ControlPlan không có bộ lọc nhóm nên phép nối trong không làm mất dòng.
        var rows = await (
                from a in db.ControlAssessments.AsNoTracking()
                where a.Status == AssessmentStatus.Completed
                join p in db.ControlPlans.AsNoTracking() on a.ControlPlanId equals p.Id
                orderby a.CompletedAt descending, a.Id
                select new { a.Id, a.ControlPlanId, PlanName = p.Name, a.CompletedAt, a.ScorePercent, a.Passed })
            .Take(take)
            .ToListAsync(ct);

        return [.. rows.Select(r => new HomeAssessmentDto(r.Id, r.ControlPlanId, r.PlanName, r.CompletedAt, r.ScorePercent, r.Passed))];
    }
}
