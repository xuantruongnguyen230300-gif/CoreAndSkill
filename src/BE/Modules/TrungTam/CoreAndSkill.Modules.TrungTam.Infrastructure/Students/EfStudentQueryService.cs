using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Modules.TrungTam.Application.Students;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Students;

// Hiện thực IStudentQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (mã trạng thái và token là chuỗi, không dịch
// được sang SQL nên ánh xạ sau khi lấy về). Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
internal sealed class EfStudentQueryService(TrungTamDbContext db) : IStudentQueryService
{
    // Ký tự thoát của ILIKE. % và _ là ký tự đại diện nên phải thoát, cùng chính ký tự thoát (thay TRƯỚC). Cùng khuôn LikePattern của
    // Core.Infrastructure — kiểu đó internal nên module giữ bản riêng.
    private const string EscapeCharacter = "\\";

    private sealed record Row(
        Guid Id,
        string FullName,
        DateOnly? BirthDate,
        string? SchoolClass,
        string? ParentName,
        string? ParentPhone,
        string? Note,
        StudentStatus Status,
        DateTimeOffset? CreatedAt,
        uint Version);

    public async Task<PagedList<StudentDto>> SearchAsync(StudentSearchCriteria criteria, CancellationToken ct)
    {
        var students = FilterAndOrder(criteria);

        var totalCount = await students.CountAsync(ct);

        var rows = await students
            .Skip((criteria.Page - 1) * criteria.PageSize)
            .Take(criteria.PageSize)
            .Select(s => new Row(
                s.Id, s.FullName, s.BirthDate, s.SchoolClass, s.ParentName, s.ParentPhone, s.Note,
                s.Status, s.CreatedAt, s.Version))
            .ToListAsync(ct);

        return new PagedList<StudentDto>
        {
            Items = rows.Select(ToDto).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    // Đếm và duyệt CÙNG một FilterAndOrder với SearchAsync: xuất tệp theo đúng bộ lọc đang xem (docs/contracts/exports.md §1).
    public Task<int> CountAsync(StudentSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<StudentDto> StreamAsync(StudentSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return ExportBatches.ReadAsync<StudentDto>(
            maxRows,
            async (skip, take, token) => ExportBatch.Of<StudentDto>((await ordered
                .Skip(skip)
                .Take(take)
                .Select(s => new Row(
                    s.Id, s.FullName, s.BirthDate, s.SchoolClass, s.ParentName, s.ParentPhone, s.Note,
                    s.Status, s.CreatedAt, s.Version))
                .ToListAsync(token))
                .Select(ToDto)
                .ToList()),
            ct);
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Page/PageSize không đọc ở đây.
    private IQueryable<Student> FilterAndOrder(StudentSearchCriteria criteria)
    {
        var students = db.Students.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = ContainsPattern(criteria.SearchText.Trim());
            students = students.Where(s => EF.Functions.ILike(
                EF.Functions.Unaccent(s.FullName), EF.Functions.Unaccent(pattern), EscapeCharacter));
        }

        if (criteria.Statuses.Count > 0)
        {
            var statuses = criteria.Statuses.ToList();
            students = students.Where(s => statuses.Contains(s.Status));
        }

        // Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
        students = (criteria.SortBy, criteria.SortDescending) switch
        {
            ("birthDate", false) => students.OrderBy(s => s.BirthDate).ThenBy(s => s.Id),
            ("birthDate", true) => students.OrderByDescending(s => s.BirthDate).ThenBy(s => s.Id),
            (_, false) => students.OrderBy(s => s.FullName).ThenBy(s => s.Id),
            (_, true) => students.OrderByDescending(s => s.FullName).ThenBy(s => s.Id),
        };

        return students;
    }

    public async Task<StudentDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await db.Students
            .AsNoTracking()
            .Where(s => s.Id == id)
            .Select(s => new Row(
                s.Id, s.FullName, s.BirthDate, s.SchoolClass, s.ParentName, s.ParentPhone, s.Note,
                s.Status, s.CreatedAt, s.Version))
            .SingleOrDefaultAsync(ct);

        return row is null ? null : ToDto(row);
    }

    private static StudentDto ToDto(Row r)
        => new(
            r.Id, r.FullName, r.BirthDate, r.SchoolClass, r.ParentName, r.ParentPhone, r.Note,
            StudentStatusCodes.ToCode(r.Status), r.CreatedAt, r.Version.ToString(CultureInfo.InvariantCulture));

    private static string ContainsPattern(string text)
        => "%" + text
            .Replace("\\", "\\\\", StringComparison.Ordinal)
            .Replace("%", "\\%", StringComparison.Ordinal)
            .Replace("_", "\\_", StringComparison.Ordinal) + "%";
}
