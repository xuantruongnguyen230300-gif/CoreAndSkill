using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.TrungTam.Application.Enrollments;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Text;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Enrollments;

// Hiện thực IEnrollmentQueryService — chỉ đọc. Danh sách join ghi danh với học sinh và lớp để lấy tên và sắp theo tên (một câu đếm, một
// câu lấy trang — không N+1). Token là chuỗi nên ánh xạ sau khi lấy về. Bộ lọc đơn vị và xoá mềm áp tự động, kể cả trên hai bảng join.
internal sealed class EfEnrollmentQueryService(TrungTamDbContext db) : IEnrollmentQueryService
{
    private sealed record Row(
        Guid Id,
        Guid StudentId,
        string StudentName,
        Guid ClassId,
        string ClassName,
        DateOnly StartDate,
        DateOnly? EndDate,
        string? Note,
        DateTimeOffset? CreatedAt,
        uint Version);

    public async Task<PagedList<EnrollmentDto>> SearchAsync(EnrollmentSearchCriteria criteria, CancellationToken ct)
    {
        var joined =
            from e in db.Enrollments.AsNoTracking()
            join s in db.Students.AsNoTracking() on e.StudentId equals s.Id
            join c in db.Classes.AsNoTracking() on e.ClassId equals c.Id
            select new { e, s, c };

        if (criteria.ClassId is { } classId)
            joined = joined.Where(x => x.e.ClassId == classId);

        if (criteria.StudentId is { } studentId)
            joined = joined.Where(x => x.e.StudentId == studentId);

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = SqlLike.ContainsPattern(criteria.SearchText.Trim());
            joined = joined.Where(x =>
                EF.Functions.ILike(EF.Functions.Unaccent(x.s.FullName), EF.Functions.Unaccent(pattern), SqlLike.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(x.c.Name), EF.Functions.Unaccent(pattern), SqlLike.EscapeCharacter));
        }

        // Tiêu chí phụ ổn định kết thúc ở khoá duy nhất Id — luật E28.
        var ordered = (criteria.SortBy, criteria.SortDescending) switch
        {
            ("studentName", false) => joined.OrderBy(x => x.s.FullName).ThenBy(x => x.e.StartDate).ThenBy(x => x.e.Id),
            ("studentName", true) => joined.OrderByDescending(x => x.s.FullName).ThenBy(x => x.e.StartDate).ThenBy(x => x.e.Id),
            ("className", false) => joined.OrderBy(x => x.c.Name).ThenBy(x => x.e.StartDate).ThenBy(x => x.e.Id),
            ("className", true) => joined.OrderByDescending(x => x.c.Name).ThenBy(x => x.e.StartDate).ThenBy(x => x.e.Id),
            (_, true) => joined.OrderByDescending(x => x.e.StartDate).ThenBy(x => x.s.FullName).ThenBy(x => x.e.Id),
            _ => joined.OrderBy(x => x.e.StartDate).ThenBy(x => x.s.FullName).ThenBy(x => x.e.Id),
        };

        var totalCount = await ordered.CountAsync(ct);

        var rows = await ordered
            .Skip((criteria.Page - 1) * criteria.PageSize)
            .Take(criteria.PageSize)
            .Select(x => new Row(
                x.e.Id, x.e.StudentId, x.s.FullName, x.e.ClassId, x.c.Name, x.e.StartDate, x.e.EndDate, x.e.Note,
                x.e.CreatedAt, x.e.Version))
            .ToListAsync(ct);

        return new PagedList<EnrollmentDto>
        {
            Items = rows.Select(ToDto).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<EnrollmentDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await (
                from e in db.Enrollments.AsNoTracking()
                join s in db.Students.AsNoTracking() on e.StudentId equals s.Id
                join c in db.Classes.AsNoTracking() on e.ClassId equals c.Id
                where e.Id == id
                select new Row(
                    e.Id, e.StudentId, s.FullName, e.ClassId, c.Name, e.StartDate, e.EndDate, e.Note, e.CreatedAt, e.Version))
            .SingleOrDefaultAsync(ct);

        return row is null ? null : ToDto(row);
    }

    // Phân biệt "không có học sinh" (null) với "học sinh không còn ghi danh mở" (rỗng) bằng một phép kiểm tồn tại.
    public async Task<IReadOnlyList<StudentOpenEnrollmentDto>?> GetOpenByStudentAsync(Guid studentId, CancellationToken ct)
    {
        if (!await db.Students.AsNoTracking().AnyAsync(s => s.Id == studentId, ct))
            return null;

        return await (
                from e in db.Enrollments.AsNoTracking()
                join c in db.Classes.AsNoTracking() on e.ClassId equals c.Id
                where e.StudentId == studentId && e.EndDate == null
                orderby e.StartDate, c.Name, e.Id
                select new StudentOpenEnrollmentDto(e.Id, e.ClassId, c.Name, e.StartDate))
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyList<EnrollmentStudentOptionDto>> SearchStudentOptionsAsync(
        string? searchText, int limit, CancellationToken ct)
    {
        var students = db.Students.AsNoTracking().Where(s => s.Status == StudentStatus.Studying);

        if (!string.IsNullOrWhiteSpace(searchText))
        {
            var pattern = SqlLike.ContainsPattern(searchText.Trim());
            students = students.Where(s => EF.Functions.ILike(
                EF.Functions.Unaccent(s.FullName), EF.Functions.Unaccent(pattern), SqlLike.EscapeCharacter));
        }

        return await students
            .OrderBy(s => s.FullName).ThenBy(s => s.Id)
            .Take(limit)
            .Select(s => new EnrollmentStudentOptionDto(s.Id, s.FullName, s.BirthDate, s.SchoolClass))
            .ToListAsync(ct);
    }

    private static EnrollmentDto ToDto(Row r)
        => new(
            r.Id, r.StudentId, r.StudentName, r.ClassId, r.ClassName, r.StartDate, r.EndDate, r.Note,
            EnrollmentRules.StatusOf(r.EndDate), r.CreatedAt, r.Version.ToString(CultureInfo.InvariantCulture));
}
