using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.QuestionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionGroups;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.QuestionGroups;

// Hiện thực IQuestionGroupRepository. Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext. KHÔNG SaveChanges.
internal sealed class EfQuestionGroupRepository(NongNghiepDbContext db) : EfCatalogRepository<QuestionGroup>(db), IQuestionGroupRepository
{
    public async Task<QuestionGroupUsage> GetUsageAsync(Guid questionGroupId, CancellationToken ct)
    {
        // Bộ câu hỏi chưa xoá chứa nhóm — kể cả bộ Ngừng hoạt động (bộ lọc xoá mềm áp cho cả dòng nhóm của bộ).
        var sets = Db.QuestionSets.AsNoTracking().Where(s => Db.QuestionSetGroups.Any(g => g.QuestionSetId == s.Id && g.QuestionGroupId == questionGroupId));

        var count = await sets.CountAsync(ct);
        var names = await sets.OrderBy(s => s.Code).Select(s => s.Name).Take(5).ToListAsync(ct);
        return new QuestionGroupUsage(count, names);
    }
}

// Hiện thực IQuestionGroupQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL nên ánh xạ sau khi lấy về).
internal sealed class EfQuestionGroupQueryService(NongNghiepDbContext db) : IQuestionGroupQueryService
{
    private sealed record Row(
        Guid Id,
        string Code,
        string Name,
        string? Description,
        bool IsActive,
        string Source,
        string? LibraryKey,
        DateTimeOffset? CreatedAt,
        string? CreatedBy,
        DateTimeOffset? UpdatedAt,
        string? UpdatedBy,
        uint Version);

    public async Task<PagedList<QuestionGroupDto>> SearchAsync(CatalogSearchCriteria criteria, CancellationToken ct)
    {
        var groups = FilterAndOrder(criteria);

        var totalCount = await groups.CountAsync(ct);
        var rows = await Project(groups.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize)).ToListAsync(ct);

        return new PagedList<QuestionGroupDto>
        {
            Items = rows.Select(ToDto).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public Task<int> CountAsync(CatalogSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<QuestionGroupDto> StreamAsync(CatalogSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<QuestionGroupDto>(
            maxRows,
            async (skip, take, token) => (await Project(ordered.Skip(skip).Take(take)).ToListAsync(token)).Select(ToDto).ToList(),
            ct);
    }

    public async Task<QuestionGroupDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Project(db.QuestionGroups.AsNoTracking().Where(g => g.Id == id)).SingleOrDefaultAsync(ct);
        return row is null ? null : ToDto(row);
    }

    // Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<QuestionGroup> FilterAndOrder(CatalogSearchCriteria criteria)
    {
        var groups = CatalogQueryFilters.Apply(db.QuestionGroups.AsNoTracking(), criteria);

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => groups.OrderBy(g => g.Name).ThenBy(g => g.Id),
            ("name", true) => groups.OrderByDescending(g => g.Name).ThenBy(g => g.Id),
            ("source", false) => groups.OrderBy(g => g.Source).ThenBy(g => g.Code).ThenBy(g => g.Id),
            ("source", true) => groups.OrderByDescending(g => g.Source).ThenBy(g => g.Code).ThenBy(g => g.Id),
            ("isActive", false) => groups.OrderBy(g => g.IsActive).ThenBy(g => g.Code).ThenBy(g => g.Id),
            ("isActive", true) => groups.OrderByDescending(g => g.IsActive).ThenBy(g => g.Code).ThenBy(g => g.Id),
            (_, true) => groups.OrderByDescending(g => g.Code).ThenBy(g => g.Id),
            _ => groups.OrderBy(g => g.Code).ThenBy(g => g.Id),
        };
    }

    private static IQueryable<Row> Project(IQueryable<QuestionGroup> groups)
        => groups.Select(g => new Row(
            g.Id, g.Code, g.Name, g.Description, g.IsActive, g.Source, g.LibraryKey, g.CreatedAt, g.CreatedBy, g.UpdatedAt, g.UpdatedBy, g.Version));

    private static QuestionGroupDto ToDto(Row r)
        => new(
            r.Id, r.Code, r.Name, r.Description, r.IsActive, r.Source, r.LibraryKey, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy,
            r.Version.ToString(CultureInfo.InvariantCulture));
}
