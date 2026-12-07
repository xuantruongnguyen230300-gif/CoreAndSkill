using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.QuestionSets;
using CoreAndSkill.Modules.NongNghiep.Domain.Questions;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.QuestionSets;

// Hiện thực IQuestionSetRepository. Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext (kể cả dòng nhóm, câu của bộ). KHÔNG SaveChanges.
internal sealed class EfQuestionSetRepository(NongNghiepDbContext db) : EfCatalogRepository<QuestionSet>(db), IQuestionSetRepository
{
    // Bộ kèm cây nhóm → câu (bộ lọc xoá mềm áp cho cả dòng con) — để Update thay cây và Remove xoá mềm cả cây.
    protected override IQueryable<QuestionSet> ForWrite() => Db.QuestionSets.Include(s => s.Groups).ThenInclude(g => g.Items);

    public async Task<QuestionSetUsage> GetUsageAsync(Guid questionSetId, CancellationToken ct)
    {
        // Kế hoạch chưa xoá trỏ tới bộ — kể cả kế hoạch Mới, Hủy (BCH-AC-04.3).
        var plans = Db.ControlPlans.AsNoTracking().Where(p => p.QuestionSetId == questionSetId);

        var count = await plans.CountAsync(ct);
        var names = await plans.OrderBy(p => p.Code).Select(p => p.Name).Take(5).ToListAsync(ct);
        return new QuestionSetUsage(count, names);
    }

    public Task<bool> IsLockedAsync(Guid questionSetId, CancellationToken ct)
        => Db.ControlPlans.AsNoTracking().AnyAsync(p => p.QuestionSetId == questionSetId && p.LockedAt != null, ct);

    public async Task<IReadOnlyDictionary<Guid, ReferenceState>> FindGroupStatesAsync(IReadOnlyCollection<Guid> groupIds, CancellationToken ct)
    {
        if (groupIds.Count == 0)
            return new Dictionary<Guid, ReferenceState>();

        var rows = await Db.QuestionGroups.AsNoTracking().Where(g => groupIds.Contains(g.Id)).Select(g => new { g.Id, g.Code, g.IsActive }).ToListAsync(ct);
        return rows.ToDictionary(r => r.Id, r => new ReferenceState(r.Code, r.IsActive, false));
    }

    public async Task<IReadOnlyDictionary<Guid, ReferenceState>> FindQuestionStatesAsync(IReadOnlyCollection<Guid> questionIds, CancellationToken ct)
    {
        if (questionIds.Count == 0)
            return new Dictionary<Guid, ReferenceState>();

        var rows = await Db.Questions.AsNoTracking()
            .Where(q => questionIds.Contains(q.Id))
            .Select(q => new { q.Id, q.Code, q.IsActive, q.Type, q.HasCorrectAnswer })
            .ToListAsync(ct);

        // Chấm được điểm: thang điểm, hay loại chọn có bật đáp án đúng (cùng định nghĩa Question.IsScorable).
        return rows.ToDictionary(
            r => r.Id,
            r => new ReferenceState(r.Code, r.IsActive, r.Type == QuestionTypes.Scale || (QuestionTypes.IsChoice(r.Type) && r.HasCorrectAnswer)));
    }

    public async Task<string> SuggestCodeAsync(CancellationToken ct)
    {
        // Đếm CẢ bộ đã xoá: số thứ tự không dùng lại (cùng khuôn mã vườn). Chỉ bỏ bộ lọc xoá mềm — bộ lọc đơn vị vẫn áp.
        var next = await Db.QuestionSets.AsNoTracking().IgnoreQueryFilters(["SoftDelete"]).CountAsync(ct) + 1;

        while (true)
        {
            var code = QuestionSetRules.CodePrefix + next.ToString("D4", CultureInfo.InvariantCulture);
            if (!await CodeTakenAsync(code, null, ct))
                return code;

            next++;
        }
    }
}

// Hiện thực IQuestionSetQueryService — chỉ đọc. Danh sách, đếm và xuất tệp đi qua MỘT chỗ dựng truy vấn (FilterAndOrder). Số nhóm, số câu là số TÍNH khi đọc (BCH-BR-05).
internal sealed class EfQuestionSetQueryService(NongNghiepDbContext db) : IQuestionSetQueryService
{
    private sealed record Row(
        Guid Id,
        string Code,
        string Name,
        string ControlType,
        int PassThreshold,
        string ScoringMethod,
        string? Note,
        bool IsActive,
        int GroupCount,
        int QuestionCount,
        DateTimeOffset? CreatedAt,
        string? CreatedBy,
        DateTimeOffset? UpdatedAt,
        string? UpdatedBy,
        uint Version);

    public async Task<PagedList<QuestionSetDto>> SearchAsync(QuestionSetSearchCriteria criteria, CancellationToken ct)
    {
        var sets = FilterAndOrder(criteria);

        var totalCount = await sets.CountAsync(ct);
        var page = await Project(sets.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize)).ToListAsync(ct);

        return new PagedList<QuestionSetDto>
        {
            Items = page.Select(r => ToDto(r, null, null)).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public Task<int> CountAsync(QuestionSetSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<QuestionSetDto> StreamAsync(QuestionSetSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<QuestionSetDto>(
            maxRows,
            async (skip, take, token) => (await Project(ordered.Skip(skip).Take(take)).ToListAsync(token)).Select(r => ToDto(r, null, null)).ToList(),
            ct);
    }

    public async Task<QuestionSetDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Project(db.QuestionSets.AsNoTracking().Where(s => s.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        // Cây nhóm → câu: hai truy vấn (nhóm kèm tên, câu kèm nội dung), ghép trong bộ nhớ — không N+1.
        var groups = await db.QuestionSetGroups.AsNoTracking()
            .Where(g => g.QuestionSetId == id)
            .OrderBy(g => g.SortOrder)
            .Join(db.QuestionGroups, g => g.QuestionGroupId, qg => qg.Id, (g, qg) => new { g.Id, g.QuestionGroupId, g.SortOrder, g.Weight, qg.Code, qg.Name, qg.IsActive })
            .ToListAsync(ct);

        var groupIds = groups.Select(g => g.Id).ToList();
        var items = await db.QuestionSetItems.AsNoTracking()
            .Where(i => groupIds.Contains(i.QuestionSetGroupId))
            .OrderBy(i => i.SortOrder)
            .Join(db.Questions, i => i.QuestionId, q => q.Id, (i, q) => new { i.QuestionSetGroupId, i.QuestionId, i.Level, q.Code, q.Content, q.Type, q.HasCorrectAnswer, q.IsActive })
            .ToListAsync(ct);
        var byGroup = items.ToLookup(i => i.QuestionSetGroupId);

        var locked = await db.ControlPlans.AsNoTracking().AnyAsync(p => p.QuestionSetId == id && p.LockedAt != null, ct);

        var tree = groups.Select(g => new QuestionSetGroupDto(
            g.QuestionGroupId, g.Code, g.Name, g.IsActive, g.Weight,
            [.. byGroup[g.Id].Select(i => new QuestionSetItemDto(
                i.QuestionId, i.Code, i.Content, i.Type, i.Type == QuestionTypes.Scale || (QuestionTypes.IsChoice(i.Type) && i.HasCorrectAnswer), i.IsActive, i.Level))])).ToList();

        return ToDto(row, tree, locked);
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Sắp xếp TRÊN THỰC THỂ rồi mới chiếu (Project) — EF không dịch được OrderBy trên bản ghi chiếu có truy vấn con. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<QuestionSet> FilterAndOrder(QuestionSetSearchCriteria criteria)
    {
        var sets = db.QuestionSets.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            sets = sets.Where(s =>
                EF.Functions.ILike(EF.Functions.Unaccent(s.Code), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(s.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        if (criteria.ControlType is { } controlType)
            sets = sets.Where(s => s.ControlType == controlType);

        if (criteria.IsActive is { } isActive)
            sets = sets.Where(s => s.IsActive == isActive);

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => sets.OrderBy(s => s.Name).ThenBy(s => s.Id),
            ("name", true) => sets.OrderByDescending(s => s.Name).ThenBy(s => s.Id),
            ("controlType", false) => sets.OrderBy(s => s.ControlType).ThenBy(s => s.Code).ThenBy(s => s.Id),
            ("controlType", true) => sets.OrderByDescending(s => s.ControlType).ThenBy(s => s.Code).ThenBy(s => s.Id),
            ("questionCount", false) => sets.OrderBy(s => db.QuestionSetItems.Count(i => db.QuestionSetGroups.Any(g => g.Id == i.QuestionSetGroupId && g.QuestionSetId == s.Id))).ThenBy(s => s.Code).ThenBy(s => s.Id),
            ("questionCount", true) => sets.OrderByDescending(s => db.QuestionSetItems.Count(i => db.QuestionSetGroups.Any(g => g.Id == i.QuestionSetGroupId && g.QuestionSetId == s.Id))).ThenBy(s => s.Code).ThenBy(s => s.Id),
            ("createdAt", false) => sets.OrderBy(s => s.CreatedAt).ThenBy(s => s.Id),
            ("createdAt", true) => sets.OrderByDescending(s => s.CreatedAt).ThenBy(s => s.Id),
            ("isActive", false) => sets.OrderBy(s => s.IsActive).ThenBy(s => s.Code).ThenBy(s => s.Id),
            ("isActive", true) => sets.OrderByDescending(s => s.IsActive).ThenBy(s => s.Code).ThenBy(s => s.Id),
            (_, true) => sets.OrderByDescending(s => s.Code).ThenBy(s => s.Id),
            _ => sets.OrderBy(s => s.Code).ThenBy(s => s.Id),
        };
    }

    private IQueryable<Row> Project(IQueryable<QuestionSet> sets)
        => sets.Select(s => new Row(
            s.Id,
            s.Code,
            s.Name,
            s.ControlType,
            s.PassThreshold,
            s.ScoringMethod,
            s.Note,
            s.IsActive,
            db.QuestionSetGroups.Count(g => g.QuestionSetId == s.Id),
            db.QuestionSetItems.Count(i => db.QuestionSetGroups.Any(g => g.Id == i.QuestionSetGroupId && g.QuestionSetId == s.Id)),
            s.CreatedAt,
            s.CreatedBy,
            s.UpdatedAt,
            s.UpdatedBy,
            s.Version));

    private static QuestionSetDto ToDto(Row r, IReadOnlyList<QuestionSetGroupDto>? groups, bool? isLocked)
        => new(
            r.Id, r.Code, r.Name, r.ControlType, r.PassThreshold, r.ScoringMethod, r.Note, r.IsActive, r.GroupCount, r.QuestionCount, isLocked, groups,
            r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture));
}
