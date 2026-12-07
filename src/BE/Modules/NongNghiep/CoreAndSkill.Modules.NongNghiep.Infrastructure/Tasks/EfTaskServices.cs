using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Tasks;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Seasons;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Tasks;

// Hiện thực ITaskRepository — KHÔNG SaveChanges. Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext: công việc của hộ khác ngoài phạm vi "không tồn tại"; mùa vụ chỉ thấy khi (tài khoản liên kết) có vườn của hộ mình.
internal sealed class EfTaskRepository(NongNghiepDbContext db, IHouseholdScope scope) : ITaskRepository
{
    public Task<SeasonTask?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.SeasonTasks.FirstOrDefaultAsync(t => t.Id == id, ct);

    public void SetExpectedVersion(SeasonTask task, uint version)
    {
        var entry = db.Entry(task);
        entry.Property(e => e.Version).OriginalValue = version;

        // Lệnh không đổi cột nào (PUT y hệt bản đang lưu) thì EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng. Đánh dấu updated_at đổi để lượt ghi luôn UPDATE dòng.
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public async Task AddRangeAsync(IEnumerable<SeasonTask> tasks, CancellationToken ct)
        => await db.SeasonTasks.AddRangeAsync(tasks, ct);

    public Task<TaskSeasonState?> FindSeasonAsync(Guid seasonId, CancellationToken ct)
        => (from s in PlanQueryParts.VisibleSeasons(db, scope)
            where s.Id == seasonId
            join v in db.ProductionProcessVersions.AsNoTracking() on new { s.ProcessId, VersionNo = s.ProcessVersionNo } equals new { v.ProcessId, v.VersionNo } into versions
            from v in versions.DefaultIfEmpty()
            select new TaskSeasonState(s.Id, s.Name, s.Status, s.ProductionGroupId, v != null && v.RequireTaskApproval))
            .SingleOrDefaultAsync(ct);

    public async Task<IReadOnlyList<TaskPlotState>> FindSeasonPlotsAsync(Guid seasonId, IReadOnlyCollection<Guid> plotIds, CancellationToken ct)
    {
        if (plotIds.Count == 0)
            return [];

        return await (
                from sp in db.SeasonPlots.AsNoTracking()
                join p in db.Plots.AsNoTracking() on sp.PlotId equals p.Id
                join h in db.Households.AsNoTracking() on p.HouseholdId equals h.Id
                where sp.SeasonId == seasonId && plotIds.Contains(sp.PlotId)
                select new TaskPlotState(p.Id, p.Name, h.Id, h.IsActive))
            .ToListAsync(ct);
    }
}

// Hiện thực ITaskQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO. Mọi bảng cha nối NGOÀI: một công việc không được biến mất khỏi danh sách chỉ vì mùa vụ, hộ, vườn bị xoá mềm sau đó.
// Quá hạn, trạng thái hiển thị TÍNH khi đọc từ `today` (giờ Việt Nam, CV-BR-07). Danh sách chạy MỘT câu SQL (không N+1); số đếm một câu GROUP BY có điều kiện. Phạm vi nông hộ áp qua bộ lọc IHouseholdOwned của season_task:
// tài khoản liên kết thấy đúng việc của hộ mình; số đếm tự chỉ tính việc của hộ.
internal sealed class EfTaskQueryService(NongNghiepDbContext db) : ITaskQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public Guid SeasonId { get; init; }
        public string? SeasonName { get; init; }
        public string? SeasonStatus { get; init; }
        public Guid HouseholdId { get; init; }
        public string? HouseholdCode { get; init; }
        public string? HouseholdName { get; init; }
        public bool? HouseholdIsActive { get; init; }
        public Guid PlotId { get; init; }
        public string? PlotCode { get; init; }
        public string? PlotName { get; init; }
        public decimal PlotAreaHa { get; init; }
        public string Source { get; init; } = string.Empty;
        public string? Reason { get; init; }
        public string Name { get; init; } = string.Empty;
        public string? Instruction { get; init; }
        public bool IsRequired { get; init; }
        public bool NeedsTechnicalCheck { get; init; }
        public bool NeedsApproval { get; init; }
        public DateOnly PlannedStartDate { get; init; }
        public DateOnly PlannedEndDate { get; init; }
        public DateOnly? ActualDate { get; init; }
        public string Status { get; init; } = string.Empty;
        public string? ReportNote { get; init; }
        public string? ReportedBy { get; init; }
        public DateTimeOffset? ReportedAt { get; init; }
        public string? ApprovedBy { get; init; }
        public DateTimeOffset? ApprovedAt { get; init; }
        public string? ReworkReason { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
        public Guid? TemplateItemId { get; init; }
        public Guid CropSpeciesId { get; init; }
        public string? OwnLaborCostType { get; init; }
        public decimal? OwnLaborNorm { get; init; }
        public List<ProcessMaterial> OwnMaterials { get; init; } = [];
    }

    public async Task<PagedList<TaskDto>> SearchAsync(TaskSearchCriteria criteria, CancellationToken ct)
    {
        var rows = Order(Join(Filtered(criteria, true)), criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<TaskDto>
        {
            Items = [.. page.Select(r => ToDto(r, criteria.Today, null, null, null, null))],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<TaskSummaryDto> SummarizeAsync(TaskSearchCriteria criteria, CancellationToken ct)
    {
        var today = criteria.Today;
        var counts = await Filtered(criteria, false)
            .GroupBy(_ => 1)
            .Select(g => new
            {
                All = g.Count(),
                NotStarted = g.Count(t => t.Status == SeasonTaskStatus.NotStarted),
                Pending = g.Count(t => t.Status == SeasonTaskStatus.PendingApproval || t.Status == SeasonTaskStatus.PendingExtra),
                Rework = g.Count(t => t.Status == SeasonTaskStatus.Rework),
                Overdue = g.Count(t => (t.Status == SeasonTaskStatus.NotStarted || t.Status == SeasonTaskStatus.Rework) && t.PlannedEndDate < today),
                Completed = g.Count(t => t.Status == SeasonTaskStatus.Completed),
            })
            .SingleOrDefaultAsync(ct);

        return counts is null
            ? new TaskSummaryDto(0, 0, 0, 0, 0, 0)
            : new TaskSummaryDto(counts.All, counts.NotStarted, counts.Pending, counts.Rework, counts.Overdue, counts.Completed);
    }

    public async Task<TaskDto?> FindByIdAsync(Guid id, DateOnly today, CancellationToken ct)
    {
        var row = await Join(db.SeasonTasks.AsNoTracking().Where(t => t.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var baseUnit = await db.CropSpecies.AsNoTracking().Where(s => s.Id == row.CropSpeciesId).Select(s => s.BaseUnit).SingleOrDefaultAsync(ct);

        // Việc theo quy trình KHÔNG sao chép nhân công, vật tư: đọc lại từ công việc mẫu của phiên bản đã ghim; việc phát sinh dùng của chính nó.
        var laborType = row.OwnLaborCostType;
        var laborNorm = row.OwnLaborNorm;
        IReadOnlyList<ProcessMaterial> materials = row.OwnMaterials;
        if (row.TemplateItemId is { } templateId)
        {
            var template = await db.ProductionProcessItems.AsNoTracking()
                .Where(i => i.Id == templateId)
                .Select(i => new { i.LaborCostType, i.LaborNorm, i.Materials })
                .SingleOrDefaultAsync(ct);
            if (template is not null)
            {
                laborType = template.LaborCostType;
                laborNorm = template.LaborNorm;
                materials = template.Materials;
            }
        }

        var lookups = await ReadMaterialsAsync(materials, ct);
        return ToDto(row, today, baseUnit, laborType, laborNorm, [.. materials.Select(m => ToMaterialDto(m, row.PlotAreaHa, lookups))]);
    }

    private IQueryable<SeasonTask> Filtered(TaskSearchCriteria criteria, bool applyStatus)
    {
        var tasks = db.SeasonTasks.AsNoTracking();

        if (criteria.Source is { } source)
            tasks = tasks.Where(t => t.Source == source);

        if (criteria.SeasonId is { } seasonId)
            tasks = tasks.Where(t => t.SeasonId == seasonId);

        if (criteria.PlotId is { } plotId)
            tasks = tasks.Where(t => t.PlotId == plotId);

        if (criteria.HouseholdId is { } householdId)
            tasks = tasks.Where(t => t.HouseholdId == householdId);

        if (criteria.ProductionGroupId is { } groupId)
            tasks = tasks.Where(t => db.Seasons.Any(s => s.Id == t.SeasonId && s.ProductionGroupId == groupId));

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            tasks = tasks.Where(t =>
                EF.Functions.ILike(EF.Functions.Unaccent(t.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || db.Households.Any(h => h.Id == t.HouseholdId
                    && EF.Functions.ILike(EF.Functions.Unaccent(h.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)));
        }

        // Ngày dự kiến: khoảng của việc GIAO khoảng lọc; ngày thực hiện: nằm trong khoảng (việc chưa báo bị loại khi đặt một đầu).
        if (criteria.PlannedFrom is { } plannedFrom)
            tasks = tasks.Where(t => t.PlannedEndDate >= plannedFrom);

        if (criteria.PlannedTo is { } plannedTo)
            tasks = tasks.Where(t => t.PlannedStartDate <= plannedTo);

        if (criteria.DoneFrom is { } doneFrom)
            tasks = tasks.Where(t => t.ActualDate >= doneFrom);

        if (criteria.DoneTo is { } doneTo)
            tasks = tasks.Where(t => t.ActualDate <= doneTo);

        if (applyStatus && criteria.Statuses.Count > 0)
        {
            var today = criteria.Today;
            var wantNotStarted = criteria.Statuses.Contains(TaskRules.FilterNotStarted);
            var wantPending = criteria.Statuses.Contains(TaskRules.FilterPending);
            var wantRework = criteria.Statuses.Contains(TaskRules.FilterRework);
            var wantOverdue = criteria.Statuses.Contains(TaskRules.FilterOverdue);
            var wantCompleted = criteria.Statuses.Contains(TaskRules.FilterCompleted);

            tasks = tasks.Where(t =>
                (wantNotStarted && t.Status == SeasonTaskStatus.NotStarted)
                || (wantPending && (t.Status == SeasonTaskStatus.PendingApproval || t.Status == SeasonTaskStatus.PendingExtra))
                || (wantRework && t.Status == SeasonTaskStatus.Rework)
                || (wantOverdue && (t.Status == SeasonTaskStatus.NotStarted || t.Status == SeasonTaskStatus.Rework) && t.PlannedEndDate < today)
                || (wantCompleted && t.Status == SeasonTaskStatus.Completed));
        }

        return tasks;
    }

    private IQueryable<Row> Join(IQueryable<SeasonTask> tasks)
        => from t in tasks
           join s in db.Seasons.AsNoTracking() on t.SeasonId equals s.Id into seasons
           from s in seasons.DefaultIfEmpty()
           join h in db.Households.AsNoTracking() on t.HouseholdId equals h.Id into households
           from h in households.DefaultIfEmpty()
           join p in db.Plots.AsNoTracking() on t.PlotId equals p.Id into plots
           from p in plots.DefaultIfEmpty()
           select new Row
           {
               Id = t.Id,
               SeasonId = t.SeasonId,
               SeasonName = s == null ? null : s.Name,
               SeasonStatus = s == null ? null : s.Status,
               HouseholdId = t.HouseholdId,
               HouseholdCode = h == null ? null : h.Code,
               HouseholdName = h == null ? null : h.Name,
               HouseholdIsActive = h == null ? null : h.IsActive,
               PlotId = t.PlotId,
               PlotCode = p == null ? null : p.Code,
               PlotName = p == null ? null : p.Name,
               PlotAreaHa = p == null ? 0m : p.AreaHa,
               Source = t.Source,
               Reason = t.Reason,
               Name = t.Name,
               Instruction = t.Instruction,
               IsRequired = t.IsRequired,
               NeedsTechnicalCheck = t.NeedsTechnicalCheck,
               NeedsApproval = t.NeedsApproval,
               PlannedStartDate = t.PlannedStartDate,
               PlannedEndDate = t.PlannedEndDate,
               ActualDate = t.ActualDate,
               Status = t.Status,
               ReportNote = t.ReportNote,
               ReportedBy = t.ReportedBy,
               ReportedAt = t.ReportedAt,
               ApprovedBy = t.ApprovedBy,
               ApprovedAt = t.ApprovedAt,
               ReworkReason = t.ReworkReason,
               CreatedAt = t.CreatedAt,
               CreatedBy = t.CreatedBy,
               UpdatedAt = t.UpdatedAt,
               UpdatedBy = t.UpdatedBy,
               Version = t.Version,
               TemplateItemId = t.TemplateItemId,
               CropSpeciesId = s == null ? Guid.Empty : s.CropSpeciesId,
               OwnLaborCostType = t.LaborCostType,
               OwnLaborNorm = t.LaborNorm,
               OwnMaterials = t.Materials,
           };

    private static IQueryable<Row> Order(IQueryable<Row> rows, TaskSearchCriteria criteria)
        => (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("householdName", false) => rows.OrderBy(r => r.HouseholdName).ThenBy(r => r.Id),
            ("householdName", true) => rows.OrderByDescending(r => r.HouseholdName).ThenBy(r => r.Id),
            ("plotName", false) => rows.OrderBy(r => r.PlotName).ThenBy(r => r.Id),
            ("plotName", true) => rows.OrderByDescending(r => r.PlotName).ThenBy(r => r.Id),
            ("seasonName", false) => rows.OrderBy(r => r.SeasonName).ThenBy(r => r.Id),
            ("seasonName", true) => rows.OrderByDescending(r => r.SeasonName).ThenBy(r => r.Id),
            ("actualDate", false) => rows.OrderBy(r => r.ActualDate).ThenBy(r => r.Id),
            ("actualDate", true) => rows.OrderByDescending(r => r.ActualDate).ThenBy(r => r.Id),
            ("status", false) => rows.OrderBy(r => r.Status).ThenBy(r => r.Id),
            ("status", true) => rows.OrderByDescending(r => r.Status).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.PlannedEndDate).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.PlannedEndDate).ThenBy(r => r.Id),
        };

    // Tên, mã, đơn vị hiện hành của các vật tư — mỗi nhóm một câu. Vật tư đã xoá mềm vắng trong kết quả (DTO để null).
    private async Task<IReadOnlyDictionary<(string, Guid), MaterialRow>> ReadMaterialsAsync(IReadOnlyList<ProcessMaterial> materials, CancellationToken ct)
    {
        var result = new Dictionary<(string, Guid), MaterialRow>();
        foreach (var group in materials.GroupBy(m => m.MaterialGroup))
        {
            // Nhóm lạ (không thuộc năm nhóm) chỉ có thể do dữ liệu hỏng — bỏ qua thay vì làm hỏng cả chi tiết.
            if (!DiseaseChoices.PriceMaterialGroups.Contains(group.Key))
                continue;

            var ids = group.Select(m => m.MaterialId).Distinct().ToList();
            var found = await PriceMaterialRows.Query(db, group.Key).Where(m => ids.Contains(m.Id)).ToListAsync(ct);
            foreach (var material in found)
                result[(group.Key, material.Id)] = material;
        }

        return result;
    }

    private static TaskMaterialDto ToMaterialDto(ProcessMaterial material, decimal plotAreaHa, IReadOnlyDictionary<(string, Guid), MaterialRow> lookups)
    {
        lookups.TryGetValue((material.MaterialGroup, material.MaterialId), out var found);
        return new TaskMaterialDto(
            material.MaterialGroup, material.MaterialId, found?.Code, found?.Name, found?.IsActive, found?.Unit, material.Norm, decimal.Round(material.Norm * plotAreaHa, 4));
    }

    private static TaskDto ToDto(Row r, DateOnly today, string? baseUnit, string? laborType, decimal? laborNorm, IReadOnlyList<TaskMaterialDto>? materials)
    {
        var overdue = r.Status is SeasonTaskStatus.NotStarted or SeasonTaskStatus.Rework && r.PlannedEndDate < today;
        return new TaskDto(
            r.Id, r.SeasonId, r.SeasonName, r.SeasonStatus, r.HouseholdId, r.HouseholdCode, r.HouseholdName, r.HouseholdIsActive, r.PlotId, r.PlotCode, r.PlotName, r.PlotAreaHa,
            r.Source, r.Reason, r.Name, r.Instruction, r.IsRequired, r.NeedsTechnicalCheck, r.NeedsApproval, r.PlannedStartDate, r.PlannedEndDate, r.ActualDate,
            r.Status, overdue, overdue ? TaskRules.DisplayOverdue : r.Status,
            r.ReportNote, r.ReportedBy, r.ReportedAt, r.ApprovedBy, r.ApprovedAt, r.ReworkReason,
            r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture),
            baseUnit, laborType, laborNorm, materials);
    }
}
