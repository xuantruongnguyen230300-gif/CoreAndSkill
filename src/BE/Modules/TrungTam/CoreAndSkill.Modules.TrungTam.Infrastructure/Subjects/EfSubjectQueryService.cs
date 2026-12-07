using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.TrungTam.Application.Subjects;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Text;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Subjects;

// Hiện thực ISubjectQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL nên
// ánh xạ sau khi lấy về). Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
internal sealed class EfSubjectQueryService(TrungTamDbContext db) : ISubjectQueryService
{
    private sealed record Row(Guid Id, string Name, DateTimeOffset? CreatedAt, uint Version);

    public async Task<PagedList<SubjectDto>> SearchAsync(SubjectSearchCriteria criteria, CancellationToken ct)
    {
        var subjects = db.Subjects.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = SqlLike.ContainsPattern(criteria.SearchText.Trim());
            subjects = subjects.Where(s => EF.Functions.ILike(
                EF.Functions.Unaccent(s.Name), EF.Functions.Unaccent(pattern), SqlLike.EscapeCharacter));
        }

        // Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
        subjects = criteria.SortDescending
            ? subjects.OrderByDescending(s => s.Name).ThenBy(s => s.Id)
            : subjects.OrderBy(s => s.Name).ThenBy(s => s.Id);

        var totalCount = await subjects.CountAsync(ct);

        var rows = await subjects
            .Skip((criteria.Page - 1) * criteria.PageSize)
            .Take(criteria.PageSize)
            .Select(s => new Row(s.Id, s.Name, s.CreatedAt, s.Version))
            .ToListAsync(ct);

        return new PagedList<SubjectDto>
        {
            Items = rows.Select(ToDto).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<SubjectDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await db.Subjects
            .AsNoTracking()
            .Where(s => s.Id == id)
            .Select(s => new Row(s.Id, s.Name, s.CreatedAt, s.Version))
            .SingleOrDefaultAsync(ct);

        return row is null ? null : ToDto(row);
    }

    private static SubjectDto ToDto(Row r)
        => new(r.Id, r.Name, r.CreatedAt, r.Version.ToString(CultureInfo.InvariantCulture));
}
