using CoreAndSkill.Modules.TrungTam.Domain.Subjects;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

// Nơi đang dùng một môn — đủ cho messageParams của SubjectErrors.InUse.
public sealed record SubjectUsage(int ClassCount, int TeacherCount)
{
    public bool IsInUse => ClassCount > 0 || TeacherCount > 0;
}

// Repository của Subject — KHÔNG SaveChanges: giao dịch do TransactionBehavior quyết (docs/quy-uoc/be-cqrs-handler.md §3.1).
public interface ISubjectRepository
{
    Task AddAsync(Subject subject, CancellationToken ct);

    // Đã áp bộ lọc đơn vị và xoá mềm. Bản ghi được theo dõi để ghi.
    Task<Subject?> FindByIdAsync(Guid id, CancellationToken ct);

    // Đặt token đồng thời mà người dùng đang giữ làm giá trị gốc — lệch với xmin thì lượt lưu ném DbUpdateConcurrencyException.
    void SetExpectedVersion(Subject subject, uint version);

    // Số lớp và số giáo viên đang dùng môn (MH-BR-03).
    Task<SubjectUsage> GetUsageAsync(Guid subjectId, CancellationToken ct);
}
