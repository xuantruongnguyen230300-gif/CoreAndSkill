using CoreAndSkill.Modules.TrungTam.Application.Teachers;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Teachers;

internal sealed class EfTeacherRepository(TrungTamDbContext db) : ITeacherRepository
{
    public async Task AddAsync(Teacher teacher, CancellationToken ct)
        => await db.Teachers.AddAsync(teacher, ct);

    // Bộ lọc đơn vị và xoá mềm áp tự động, cả với các dòng môn dạy được nạp kèm.
    public Task<Teacher?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.Teachers.Include(t => t.Subjects).FirstOrDefaultAsync(t => t.Id == id, ct);

    public void SetExpectedVersion(Teacher teacher, uint version)
    {
        var entry = db.Entry(teacher);
        entry.Property(t => t.Version).OriginalValue = version;

        // Chỉ tập môn dạy đổi thì dòng teacher không có cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất. Đánh dấu
        // updated_at đổi để lượt sửa luôn UPDATE dòng giáo viên (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(t => t.UpdatedAt).IsModified = true;
    }

    public async Task<bool> AllSubjectsExistAsync(IReadOnlyCollection<Guid> subjectIds, CancellationToken ct)
    {
        if (subjectIds.Count == 0)
            return true;

        var ids = subjectIds.ToList();
        var found = await db.Subjects.AsNoTracking().CountAsync(s => ids.Contains(s.Id), ct);
        return found == ids.Distinct().Count();
    }

    // Bộ lọc đơn vị và xoá mềm áp tự động nên chỉ có môn chưa xoá của trung tâm. Khoá tên là chữ thường, so với lower(name) ở cơ sở dữ liệu.
    public async Task<IReadOnlyDictionary<string, IReadOnlyList<Guid>>> FindSubjectIdsByNameKeysAsync(
        IReadOnlyCollection<string> nameKeys, CancellationToken ct)
    {
        if (nameKeys.Count == 0)
            return new Dictionary<string, IReadOnlyList<Guid>>();

        var keys = nameKeys.Distinct().ToList();
        var rows = await db.Subjects
            .AsNoTracking()
            .Where(s => keys.Contains(s.Name.ToLower()))
            .Select(s => new { s.Id, s.Name })
            .ToListAsync(ct);

        return rows
            .GroupBy(r => TeacherImportSubjectNames.KeyOf(r.Name))
            .Where(g => keys.Contains(g.Key))
            .ToDictionary(g => g.Key, g => (IReadOnlyList<Guid>)g.Select(r => r.Id).ToList());
    }

    // Lớp đang gán giáo viên (GV-BR-04) — lớp đã xoá mềm không tính (query filter). Tên lớp lấy tối đa MaxClassNamesInUseMessage tên đầu
    // theo thứ tự tên (collation core.vi_vn), tiêu chí phụ Id.
    public async Task<TeacherUsage> GetUsageAsync(Guid teacherId, CancellationToken ct)
    {
        var classes = db.Classes.AsNoTracking().Where(c => c.TeacherId == teacherId);

        var classCount = await classes.CountAsync(ct);
        if (classCount == 0)
            return new TeacherUsage(0, []);

        var classNames = await classes
            .OrderBy(c => c.Name).ThenBy(c => c.Id)
            .Take(TeacherRules.MaxClassNamesInUseMessage)
            .Select(c => c.Name)
            .ToListAsync(ct);

        return new TeacherUsage(classCount, classNames);
    }
}
