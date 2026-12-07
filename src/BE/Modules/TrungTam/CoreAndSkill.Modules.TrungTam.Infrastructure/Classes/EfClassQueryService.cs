using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Modules.TrungTam.Application.Classes;
using CoreAndSkill.Modules.TrungTam.Domain.Classes;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Text;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Classes;

// Hiện thực IClassQueryService — chỉ đọc. Một trang lớp là số câu truy vấn CỐ ĐỊNH (đếm, lớp của trang, rồi môn, giáo viên, lịch học của
// cả trang), không N+1 và không join: tên môn, giáo viên tra theo tập id của trang. Mã trạng thái, token, giờ là chuỗi — không dịch
// được sang SQL nên ánh xạ sau khi lấy về. Bộ lọc đơn vị và xoá mềm áp tự động.
internal sealed class EfClassQueryService(TrungTamDbContext db) : IClassQueryService
{
    private sealed record Row(
        Guid Id,
        string Name,
        Guid SubjectId,
        Guid? TeacherId,
        DateOnly StartDate,
        DateOnly? EndDate,
        string? Note,
        DateTimeOffset? CreatedAt,
        uint Version);

    public async Task<PagedList<ClassDto>> SearchAsync(ClassSearchCriteria criteria, CancellationToken ct)
    {
        var classes = FilterAndOrder(criteria);

        var totalCount = await classes.CountAsync(ct);

        var rows = await classes
            .Skip((criteria.Page - 1) * criteria.PageSize)
            .Take(criteria.PageSize)
            .Select(c => new Row(c.Id, c.Name, c.SubjectId, c.TeacherId, c.StartDate, c.EndDate, c.Note, c.CreatedAt, c.Version))
            .ToListAsync(ct);

        return new PagedList<ClassDto>
        {
            Items = await ToDtosAsync(rows, ct),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    // Đếm và duyệt CÙNG một FilterAndOrder với SearchAsync: xuất tệp theo đúng bộ lọc đang xem (docs/contracts/exports.md §1).
    public Task<int> CountAsync(ClassSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    // Mỗi lô là số câu truy vấn CỐ ĐỊNH (lớp của lô, rồi môn, giáo viên, lịch học của cả lô) — như một trang danh sách.
    public IAsyncEnumerable<ClassDto> StreamAsync(ClassSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return ExportBatches.ReadAsync<ClassDto>(
            maxRows,
            async (skip, take, token) =>
            {
                var rows = await ordered
                    .Skip(skip)
                    .Take(take)
                    .Select(c => new Row(c.Id, c.Name, c.SubjectId, c.TeacherId, c.StartDate, c.EndDate, c.Note, c.CreatedAt, c.Version))
                    .ToListAsync(token);

                return ExportBatch.Of(await ToDtosAsync(rows, token));
            },
            ct);
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Page/PageSize không đọc ở đây.
    private IQueryable<Class> FilterAndOrder(ClassSearchCriteria criteria)
    {
        var classes = db.Classes.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = SqlLike.ContainsPattern(criteria.SearchText.Trim());
            classes = classes.Where(c => EF.Functions.ILike(
                EF.Functions.Unaccent(c.Name), EF.Functions.Unaccent(pattern), SqlLike.EscapeCharacter));
        }

        // Tiêu chí phụ ổn định kết thúc ở khoá duy nhất Id — luật E28. Sắp theo ngày bắt đầu thì tên lớp là tiêu chí phụ.
        classes = (criteria.SortBy, criteria.SortDescending) switch
        {
            ("startDate", false) => classes.OrderBy(c => c.StartDate).ThenBy(c => c.Name).ThenBy(c => c.Id),
            ("startDate", true) => classes.OrderByDescending(c => c.StartDate).ThenBy(c => c.Name).ThenBy(c => c.Id),
            (_, true) => classes.OrderByDescending(c => c.Name).ThenBy(c => c.Id),
            _ => classes.OrderBy(c => c.Name).ThenBy(c => c.Id),
        };

        return classes;
    }

    public async Task<ClassDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await db.Classes
            .AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new Row(c.Id, c.Name, c.SubjectId, c.TeacherId, c.StartDate, c.EndDate, c.Note, c.CreatedAt, c.Version))
            .SingleOrDefaultAsync(ct);

        if (row is null)
            return null;

        return (await ToDtosAsync([row], ct))[0];
    }

    // Các mức đã đặt, tháng tăng dần. Phân biệt "không có lớp" (null) với "lớp chưa có mức nào" (rỗng) bằng một phép kiểm tồn tại.
    public async Task<IReadOnlyList<ClassFeeDto>?> GetFeesAsync(Guid classId, CancellationToken ct)
    {
        if (!await db.Classes.AsNoTracking().AnyAsync(c => c.Id == classId, ct))
            return null;

        return await db.ClassFees
            .AsNoTracking()
            .Where(f => f.ClassId == classId)
            .OrderBy(f => f.FeeMonth)
            .Select(f => new ClassFeeDto(f.FeeMonth, f.Amount))
            .ToListAsync(ct);
    }

    private async Task<IReadOnlyList<ClassDto>> ToDtosAsync(IReadOnlyList<Row> rows, CancellationToken ct)
    {
        if (rows.Count == 0)
            return [];

        var classIds = rows.Select(r => r.Id).ToList();
        var subjectIds = rows.Select(r => r.SubjectId).Distinct().ToList();
        var teacherIds = rows.Where(r => r.TeacherId is not null).Select(r => r.TeacherId!.Value).Distinct().ToList();

        var subjectNames = await db.Subjects
            .AsNoTracking()
            .Where(s => subjectIds.Contains(s.Id))
            .Select(s => new { s.Id, s.Name })
            .ToDictionaryAsync(s => s.Id, s => s.Name, ct);

        var teachers = await db.Teachers
            .AsNoTracking()
            .Where(t => teacherIds.Contains(t.Id))
            .Select(t => new { t.Id, t.FullName, t.Status })
            .ToDictionaryAsync(t => t.Id, ct);

        // Lịch học sắp theo thứ rồi giờ bắt đầu (khoá của dòng — không trùng trong một lớp).
        var schedules = (await db.ClassSchedules
                .AsNoTracking()
                .Where(s => classIds.Contains(s.ClassId))
                .OrderBy(s => s.DayOfWeek).ThenBy(s => s.StartTime)
                .Select(s => new { s.ClassId, s.DayOfWeek, s.StartTime, s.EndTime })
                .ToListAsync(ct))
            .ToLookup(
                s => s.ClassId,
                s => new ClassScheduleDto(s.DayOfWeek, ClassRules.FormatTime(s.StartTime), ClassRules.FormatTime(s.EndTime)));

        return rows
            .Select(r =>
            {
                teachers.TryGetValue(r.TeacherId ?? Guid.Empty, out var teacher);
                return new ClassDto(
                    r.Id,
                    r.Name,
                    r.SubjectId,
                    subjectNames.GetValueOrDefault(r.SubjectId, string.Empty),
                    r.TeacherId,
                    teacher?.FullName,
                    teacher is null ? null : TeacherStatusCodes.ToCode(teacher.Status),
                    r.StartDate,
                    r.EndDate,
                    r.Note,
                    schedules[r.Id].ToList(),
                    r.CreatedAt,
                    r.Version.ToString(CultureInfo.InvariantCulture));
            })
            .ToList();
    }
}
