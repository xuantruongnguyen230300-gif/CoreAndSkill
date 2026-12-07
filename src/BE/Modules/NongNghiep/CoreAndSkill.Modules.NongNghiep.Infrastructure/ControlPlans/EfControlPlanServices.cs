using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Modules.NongNghiep.Application.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ControlPlans;

// Hiện thực IControlPlanRepository. Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext. Bảng kế hoạch KHÔNG có cột nông hộ, nên với tài khoản liên kết kế hoạch chỉ thấy được khi có dòng
// `control_plan_household` CỦA HỘ MÌNH (bộ lọc HouseholdScope trên dòng đó) — mọi đường nạp kế hoạch đều qua PlanVisible. KHÔNG SaveChanges.
internal sealed class EfControlPlanRepository(NongNghiepDbContext db, IHouseholdScope scope) : IControlPlanRepository
{
    public async Task AddAsync(ControlPlan plan, CancellationToken ct)
        => await db.ControlPlans.AddAsync(plan, ct);

    public async Task<ControlPlan?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        if (scope.IsRestricted && !await db.ControlPlanHouseholds.AsNoTracking().AnyAsync(h => h.ControlPlanId == id, ct))
            return null;

        return await db.ControlPlans.Include(p => p.Assessors).Include(p => p.Households).FirstOrDefaultAsync(p => p.Id == id, ct);
    }

    public void SetExpectedVersion(ControlPlan plan, uint version)
    {
        var entry = db.Entry(plan);
        entry.Property(e => e.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public Task<bool> IsCodeTakenAsync(string code, CancellationToken ct)
    {
        // Xét CẢ kế hoạch đã xoá: chỉ bỏ bộ lọc xoá mềm — bộ lọc đơn vị vẫn áp.
        var key = ControlPlan.ToCodeKey(code);
        return db.ControlPlans.AsNoTracking().IgnoreQueryFilters(["SoftDelete"]).AnyAsync(p => p.CodeKey == key, ct);
    }

    public Task<QuestionSetState?> FindQuestionSetAsync(Guid questionSetId, CancellationToken ct)
        => db.QuestionSets.AsNoTracking()
            .Where(s => s.Id == questionSetId)
            .Select(s => new QuestionSetState(s.Id, s.Code, s.Name, s.IsActive))
            .FirstOrDefaultAsync(ct);

    public async Task<IReadOnlySet<Guid>> FindActiveHouseholdIdsAsync(IReadOnlyCollection<Guid> householdIds, CancellationToken ct)
    {
        if (householdIds.Count == 0)
            return new HashSet<Guid>();

        var ids = await db.Households.AsNoTracking().Where(h => householdIds.Contains(h.Id) && h.IsActive).Select(h => h.Id).ToListAsync(ct);
        return ids.ToHashSet();
    }

    public async Task AddAssessmentsAsync(IReadOnlyCollection<ControlAssessment> assessments, CancellationToken ct)
        => await db.ControlAssessments.AddRangeAsync(assessments, ct);
}

// Hiện thực IControlPlanQueryService — chỉ đọc. Số nông hộ, số phiếu hoàn thành đếm theo dòng nông hộ / phiếu trong PHẠM VI người xem (bộ lọc HouseholdScope tự áp): tài khoản liên kết chỉ thấy số của hộ mình. Tên người phụ trách đọc qua
// seam IUserQueryService của Core bằng MỘT truy vấn theo tập id.
internal sealed class EfControlPlanQueryService(NongNghiepDbContext db, IUserQueryService users, IHouseholdScope scope) : IControlPlanQueryService
{
    private sealed record Row(
        Guid Id,
        string Code,
        string Name,
        Guid QuestionSetId,
        string? QuestionSetCode,
        string? QuestionSetName,
        string Frequency,
        DateOnly StartDate,
        DateOnly EndDate,
        string Status,
        string? Note,
        int HouseholdCount,
        int CompletedCount,
        DateTimeOffset? LockedAt,
        DateTimeOffset? CompletedAt,
        DateTimeOffset? CancelledAt,
        DateTimeOffset? CreatedAt,
        string? CreatedBy,
        DateTimeOffset? UpdatedAt,
        string? UpdatedBy,
        uint Version);

    public async Task<PagedList<ControlPlanDto>> SearchAsync(ControlPlanSearchCriteria criteria, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        var totalCount = await ordered.CountAsync(ct);
        var page = await Project(ordered.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize)).ToListAsync(ct);

        var assessors = await LoadAssessorsAsync(page.Select(r => r.Id).ToList(), ct);
        return new PagedList<ControlPlanDto>
        {
            Items = page.Select(r => ToDto(r, assessors.GetValueOrDefault(r.Id) ?? [], null)).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<ControlPlanDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Project(db.ControlPlans.AsNoTracking().Where(p => p.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null || (scope.IsRestricted && row.HouseholdCount == 0))
            return null;

        var assessors = await LoadAssessorsAsync([id], ct);

        // Nông hộ của kế hoạch kèm nhóm sản xuất — dòng, nông hộ đều trong phạm vi người xem. Phiếu (nếu đã chốt) nạp bằng MỘT truy vấn riêng rồi ghép trong bộ nhớ.
        var rows = await (
            from ph in db.ControlPlanHouseholds.AsNoTracking()
            where ph.ControlPlanId == id
            join h in db.Households.AsNoTracking() on ph.HouseholdId equals h.Id
            orderby h.Code
            select new
            {
                h.Id,
                h.Code,
                h.Name,
                h.IsActive,
                h.ProductionGroupId,
                GroupName = db.ProductionGroups.Where(g => g.Id == h.ProductionGroupId).Select(g => g.Name).FirstOrDefault(),
                h.Phone,
                ProvinceName = h.Address.ProvinceName,
                WardName = h.Address.WardName,
                AddressDetail = h.Address.Detail,
                ph.PlannedDate,
            }).ToListAsync(ct);

        var assessmentRows = await db.ControlAssessments.AsNoTracking()
            .Where(a => a.ControlPlanId == id)
            .Select(a => new { a.Id, a.HouseholdId, a.Status, a.ScorePercent, a.Passed })
            .ToListAsync(ct);
        var byHousehold = assessmentRows.ToDictionary(a => a.HouseholdId);

        var households = rows.Select(r => byHousehold.TryGetValue(r.Id, out var a)
            ? new ControlPlanHouseholdDto(r.Id, r.Code, r.Name, r.IsActive, r.ProductionGroupId, r.GroupName, r.Phone, r.ProvinceName, r.WardName, r.AddressDetail, r.PlannedDate, a.Id, a.Status, a.ScorePercent, a.Passed)
            : new ControlPlanHouseholdDto(r.Id, r.Code, r.Name, r.IsActive, r.ProductionGroupId, r.GroupName, r.Phone, r.ProvinceName, r.WardName, r.AddressDetail, r.PlannedDate, null, null, null, null)).ToList();

        return ToDto(row, assessors.GetValueOrDefault(id) ?? [], households);
    }

    public async Task<PagedList<UserOptionDto>> SearchUserOptionsAsync(string? searchText, int page, int pageSize, CancellationToken ct)
    {
        var found = await users.SearchAsync(new UserSearchCriteria(page, pageSize, "userName", false, searchText, null, "active"), ct);
        return new PagedList<UserOptionDto>
        {
            Items = found.Items.Select(u => new UserOptionDto(u.Id, u.UserName, u.FullName)).ToList(),
            Page = found.Page,
            PageSize = found.PageSize,
            TotalCount = found.TotalCount,
        };
    }

    private async Task<Dictionary<Guid, List<ControlPlanAssessorDto>>> LoadAssessorsAsync(IReadOnlyCollection<Guid> planIds, CancellationToken ct)
    {
        var links = await db.ControlPlanAssessors.AsNoTracking()
            .Where(a => planIds.Contains(a.ControlPlanId))
            .Select(a => new { a.ControlPlanId, a.UserId })
            .ToListAsync(ct);
        if (links.Count == 0)
            return [];

        var userIds = links.Select(l => l.UserId).Distinct().ToList();
        var found = await users.SearchAsync(new UserSearchCriteria(1, Math.Max(userIds.Count, 1), "userName", false, null, null, null, userIds), ct);
        var byId = found.Items.ToDictionary(u => u.Id);

        return links
            .GroupBy(l => l.ControlPlanId)
            .ToDictionary(
                g => g.Key,
                g => g.Select(l => byId.TryGetValue(l.UserId, out var u)
                        ? new ControlPlanAssessorDto(u.Id, u.UserName, u.FullName)
                        : new ControlPlanAssessorDto(l.UserId, string.Empty, string.Empty))
                    .OrderBy(a => a.FullName, StringComparer.CurrentCulture)
                    .ToList());
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp. Sắp xếp TRÊN THỰC THỂ rồi mới chiếu (EF không dịch được OrderBy trên bản ghi chiếu có truy vấn con). Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<ControlPlan> FilterAndOrder(ControlPlanSearchCriteria criteria)
    {
        var plans = db.ControlPlans.AsNoTracking();

        // Tài khoản liên kết chỉ thấy kế hoạch có hộ mình (dòng nông hộ đã được bộ lọc HouseholdScope thu về đúng một hộ).
        if (scope.IsRestricted)
            plans = plans.Where(p => db.ControlPlanHouseholds.Any(h => h.ControlPlanId == p.Id));

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            plans = plans.Where(p =>
                EF.Functions.ILike(EF.Functions.Unaccent(p.Code), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(p.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        if (criteria.Status is { } status)
            plans = plans.Where(p => p.Status == status);

        // Khoảng thời gian của kế hoạch GIAO khoảng lọc (KS-AC-01.4, giả định).
        if (criteria.From is { } from)
            plans = plans.Where(p => p.EndDate >= from);

        if (criteria.To is { } to)
            plans = plans.Where(p => p.StartDate <= to);

        if (criteria.AssessorUserId is { } userId)
            plans = plans.Where(p => db.ControlPlanAssessors.Any(a => a.ControlPlanId == p.Id && a.UserId == userId));

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => plans.OrderBy(p => p.Name).ThenBy(p => p.Id),
            ("name", true) => plans.OrderByDescending(p => p.Name).ThenBy(p => p.Id),
            ("frequency", false) => plans.OrderBy(p => p.Frequency).ThenBy(p => p.Code).ThenBy(p => p.Id),
            ("frequency", true) => plans.OrderByDescending(p => p.Frequency).ThenBy(p => p.Code).ThenBy(p => p.Id),
            ("endDate", false) => plans.OrderBy(p => p.EndDate).ThenBy(p => p.Id),
            ("endDate", true) => plans.OrderByDescending(p => p.EndDate).ThenBy(p => p.Id),
            ("status", false) => plans.OrderBy(p => p.Status).ThenBy(p => p.Code).ThenBy(p => p.Id),
            ("status", true) => plans.OrderByDescending(p => p.Status).ThenBy(p => p.Code).ThenBy(p => p.Id),
            ("householdCount", false) => plans.OrderBy(p => db.ControlPlanHouseholds.Count(h => h.ControlPlanId == p.Id)).ThenBy(p => p.Code).ThenBy(p => p.Id),
            ("householdCount", true) => plans.OrderByDescending(p => db.ControlPlanHouseholds.Count(h => h.ControlPlanId == p.Id)).ThenBy(p => p.Code).ThenBy(p => p.Id),
            ("code", false) => plans.OrderBy(p => p.Code).ThenBy(p => p.Id),
            ("code", true) => plans.OrderByDescending(p => p.Code).ThenBy(p => p.Id),
            (_, true) => plans.OrderByDescending(p => p.StartDate).ThenBy(p => p.Code).ThenBy(p => p.Id),
            _ => plans.OrderBy(p => p.StartDate).ThenBy(p => p.Code).ThenBy(p => p.Id),
        };
    }

    private IQueryable<Row> Project(IQueryable<ControlPlan> plans)
        => plans.Select(p => new Row(
            p.Id,
            p.Code,
            p.Name,
            p.QuestionSetId,
            db.QuestionSets.Where(s => s.Id == p.QuestionSetId).Select(s => s.Code).FirstOrDefault(),
            db.QuestionSets.Where(s => s.Id == p.QuestionSetId).Select(s => s.Name).FirstOrDefault(),
            p.Frequency,
            p.StartDate,
            p.EndDate,
            p.Status,
            p.Note,
            db.ControlPlanHouseholds.Count(h => h.ControlPlanId == p.Id),
            db.ControlAssessments.Count(a => a.ControlPlanId == p.Id && a.Status == AssessmentStatus.Completed),
            p.LockedAt,
            p.CompletedAt,
            p.CancelledAt,
            p.CreatedAt,
            p.CreatedBy,
            p.UpdatedAt,
            p.UpdatedBy,
            p.Version));

    private static ControlPlanDto ToDto(Row r, IReadOnlyList<ControlPlanAssessorDto> assessors, IReadOnlyList<ControlPlanHouseholdDto>? households)
        => new(
            r.Id, r.Code, r.Name, r.QuestionSetId, r.QuestionSetCode, r.QuestionSetName, r.Frequency, r.StartDate, r.EndDate, r.Status, r.Note, r.HouseholdCount, r.CompletedCount,
            assessors, r.LockedAt, r.CompletedAt, r.CancelledAt, households, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture));
}
