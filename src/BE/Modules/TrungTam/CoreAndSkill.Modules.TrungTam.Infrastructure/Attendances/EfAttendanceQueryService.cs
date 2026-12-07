using System.Globalization;
using CoreAndSkill.Modules.TrungTam.Application.Attendances;
using CoreAndSkill.Modules.TrungTam.Application.Classes;
using CoreAndSkill.Modules.TrungTam.Domain.Attendances;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Attendances;

// Hiện thực IAttendanceQueryService — chỉ đọc. Bảng điểm danh là số câu truy vấn CỐ ĐỊNH (lớp, buổi, danh sách ghi danh hiệu lực kèm học
// sinh, các dòng điểm danh của buổi) rồi ghép trong bộ nhớ — không N+1. Mã trạng thái, token là chuỗi nên ánh xạ sau khi lấy về. Bộ lọc
// đơn vị và xoá mềm áp tự động, kể cả trên bảng join.
internal sealed class EfAttendanceQueryService(TrungTamDbContext db) : IAttendanceQueryService
{
    public async Task<AttendanceSheetDto?> GetSheetAsync(Guid classId, DateOnly date, CancellationToken ct)
    {
        var className = await db.Classes
            .AsNoTracking()
            .Where(c => c.Id == classId)
            .Select(c => c.Name)
            .SingleOrDefaultAsync(ct);

        if (className is null)
            return null;

        var session = await db.ClassSessions
            .AsNoTracking()
            .Where(s => s.ClassId == classId && s.SessionDate == date)
            .Select(s => new { s.Id, s.Note, s.Version })
            .SingleOrDefaultAsync(ct);

        // DD-BR-02: ghi danh hiệu lực vào ngày D = ngày vào <= D và (chưa có ngày ra hoặc ngày ra >= D). Sắp theo họ tên (collation
        // core.vi_vn của student.full_name), tiêu chí phụ ổn định kết thúc ở khoá duy nhất — luật E28.
        var roster = await (
                from e in db.Enrollments.AsNoTracking()
                join s in db.Students.AsNoTracking() on e.StudentId equals s.Id
                where e.ClassId == classId && e.StartDate <= date && (e.EndDate == null || e.EndDate >= date)
                orderby s.FullName, e.Id
                select new { EnrollmentId = e.Id, StudentId = s.Id, s.FullName, s.BirthDate })
            .ToListAsync(ct);

        var saved = session is null
            ? []
            : await db.Attendances
                .AsNoTracking()
                .Where(a => a.SessionId == session.Id)
                .Select(a => new { a.EnrollmentId, a.Status, a.Note })
                .ToDictionaryAsync(a => a.EnrollmentId, ct);

        var rows = roster
            .Select(r =>
            {
                var hasSaved = saved.TryGetValue(r.EnrollmentId, out var attendance);
                return new AttendanceRowDto(
                    r.EnrollmentId,
                    r.StudentId,
                    r.FullName,
                    r.BirthDate,
                    hasSaved ? AttendanceStatusCodes.ToCode(attendance!.Status) : null,
                    hasSaved ? attendance!.Note : null);
            })
            .ToList();

        var summary = new AttendanceSummaryDto(
            rows.Count,
            rows.Count(r => r.Status == AttendanceStatusCodes.Present),
            rows.Count(r => r.Status == AttendanceStatusCodes.Excused),
            rows.Count(r => r.Status == AttendanceStatusCodes.Unexcused),
            rows.Count(r => r.Status is null));

        return new AttendanceSheetDto(
            classId,
            className,
            date,
            session?.Id,
            session?.Version.ToString(CultureInfo.InvariantCulture),
            session?.Note,
            rows,
            summary);
    }

    public async Task<IReadOnlyList<AttendanceClassOptionDto>> GetClassOptionsAsync(CancellationToken ct)
    {
        // Name mang collation core.vi_vn nên OrderBy sắp đúng tiếng Việt; trần AttendanceRules.ClassOptionsLimit chỉ là lưới an toàn.
        var classes = await db.Classes
            .AsNoTracking()
            .OrderBy(c => c.Name).ThenBy(c => c.Id)
            .Take(AttendanceRules.ClassOptionsLimit)
            .Select(c => new { c.Id, c.Name, c.SubjectId, c.StartDate, c.EndDate })
            .ToListAsync(ct);

        if (classes.Count == 0)
            return [];

        var classIds = classes.Select(c => c.Id).ToList();
        var subjectIds = classes.Select(c => c.SubjectId).Distinct().ToList();

        var subjectNames = await db.Subjects
            .AsNoTracking()
            .Where(s => subjectIds.Contains(s.Id))
            .Select(s => new { s.Id, s.Name })
            .ToDictionaryAsync(s => s.Id, s => s.Name, ct);

        // Lịch học sắp theo thứ rồi giờ bắt đầu (khoá của dòng — không trùng trong một lớp), cùng cách của danh sách lớp.
        var schedules = (await db.ClassSchedules
                .AsNoTracking()
                .Where(s => classIds.Contains(s.ClassId))
                .OrderBy(s => s.DayOfWeek).ThenBy(s => s.StartTime)
                .Select(s => new { s.ClassId, s.DayOfWeek, s.StartTime, s.EndTime })
                .ToListAsync(ct))
            .ToLookup(
                s => s.ClassId,
                s => new ClassScheduleDto(s.DayOfWeek, ClassRules.FormatTime(s.StartTime), ClassRules.FormatTime(s.EndTime)));

        return classes
            .Select(c => new AttendanceClassOptionDto(
                c.Id,
                c.Name,
                subjectNames.GetValueOrDefault(c.SubjectId, string.Empty),
                c.StartDate,
                c.EndDate,
                schedules[c.Id].ToList()))
            .ToList();
    }
}
