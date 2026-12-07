using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.TrungTam.Application.Teachers;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Text;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Teachers;

// Hiện thực ITeacherQueryService — chỉ đọc. Hai câu truy vấn cho một trang (giáo viên của trang, rồi môn dạy của cả trang), không
// N+1. Mã trạng thái và token là chuỗi, không dịch được sang SQL nên ánh xạ sau khi lấy về. Bộ lọc đơn vị và xoá mềm áp tự động.
internal sealed class EfTeacherQueryService(TrungTamDbContext db) : ITeacherQueryService
{
    private sealed record Row(
        Guid Id,
        string FullName,
        string? Phone,
        TeacherStatus Status,
        string? Note,
        DateTimeOffset? CreatedAt,
        uint Version);

    private sealed record SubjectRow(Guid TeacherId, Guid SubjectId, string Name);

    public async Task<PagedList<TeacherDto>> SearchAsync(TeacherSearchCriteria criteria, CancellationToken ct)
    {
        var teachers = db.Teachers.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = SqlLike.ContainsPattern(criteria.SearchText.Trim());
            teachers = teachers.Where(t => EF.Functions.ILike(
                EF.Functions.Unaccent(t.FullName), EF.Functions.Unaccent(pattern), SqlLike.EscapeCharacter));
        }

        if (criteria.Statuses.Count > 0)
        {
            var statuses = criteria.Statuses.ToList();
            teachers = teachers.Where(t => statuses.Contains(t.Status));
        }

        // Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
        teachers = criteria.SortDescending
            ? teachers.OrderByDescending(t => t.FullName).ThenBy(t => t.Id)
            : teachers.OrderBy(t => t.FullName).ThenBy(t => t.Id);

        var totalCount = await teachers.CountAsync(ct);

        var rows = await teachers
            .Skip((criteria.Page - 1) * criteria.PageSize)
            .Take(criteria.PageSize)
            .Select(t => new Row(t.Id, t.FullName, t.Phone, t.Status, t.Note, t.CreatedAt, t.Version))
            .ToListAsync(ct);

        var subjectsByTeacher = await LoadSubjectsAsync(rows.Select(r => r.Id).ToList(), ct);

        return new PagedList<TeacherDto>
        {
            Items = rows.Select(r => ToDto(r, subjectsByTeacher)).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<TeacherDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await db.Teachers
            .AsNoTracking()
            .Where(t => t.Id == id)
            .Select(t => new Row(t.Id, t.FullName, t.Phone, t.Status, t.Note, t.CreatedAt, t.Version))
            .SingleOrDefaultAsync(ct);

        if (row is null)
            return null;

        var subjectsByTeacher = await LoadSubjectsAsync([row.Id], ct);
        return ToDto(row, subjectsByTeacher);
    }

    // Môn dạy của các giáo viên đã chọn, sắp theo tên môn (collation core.vi_vn) rồi id. Môn đã xoá mềm không có mặt (query filter).
    private async Task<ILookup<Guid, TeacherSubjectDto>> LoadSubjectsAsync(IReadOnlyCollection<Guid> teacherIds, CancellationToken ct)
    {
        if (teacherIds.Count == 0)
            return Enumerable.Empty<SubjectRow>().ToLookup(r => r.TeacherId, r => new TeacherSubjectDto(r.SubjectId, r.Name));

        var ids = teacherIds.ToList();
        // Sắp xếp TRƯỚC phép chiếu vào record: EF không dịch được truy cập thành viên của đối tượng dựng bằng constructor giữa chừng truy vấn.
        var subjects = await (
                from ts in db.TeacherSubjects.AsNoTracking()
                join s in db.Subjects.AsNoTracking() on ts.SubjectId equals s.Id
                where ids.Contains(ts.TeacherId)
                orderby s.Name, s.Id
                select new SubjectRow(ts.TeacherId, s.Id, s.Name))
            .ToListAsync(ct);

        return subjects.ToLookup(r => r.TeacherId, r => new TeacherSubjectDto(r.SubjectId, r.Name));
    }

    private static TeacherDto ToDto(Row r, ILookup<Guid, TeacherSubjectDto> subjectsByTeacher)
        => new(
            r.Id, r.FullName, r.Phone, TeacherStatusCodes.ToCode(r.Status), r.Note,
            subjectsByTeacher[r.Id].ToList(), r.CreatedAt, r.Version.ToString(CultureInfo.InvariantCulture));
}
