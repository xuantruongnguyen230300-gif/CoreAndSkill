using CoreAndSkill.Modules.TrungTam.Domain.Classes;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// Giáo viên có chọn được cho lớp không (GV-BR-02).
public enum TeacherAvailability
{
    NotFound,
    Inactive,
    Active,
}

// Repository của Class (kèm lịch học và các mức học phí) — KHÔNG SaveChanges: giao dịch do TransactionBehavior quyết
// (docs/quy-uoc/be-cqrs-handler.md §3.1).
public interface IClassRepository
{
    Task AddAsync(Class classEntity, CancellationToken ct);

    // Đã áp bộ lọc đơn vị và xoá mềm; nạp kèm dòng lịch và mức học phí còn hoạt động. Bản ghi được theo dõi để ghi.
    Task<Class?> FindByIdAsync(Guid id, CancellationToken ct);

    // Đặt token đồng thời mà người dùng đang giữ làm giá trị gốc VÀ buộc dòng lớp vào lượt UPDATE — kể cả khi chỉ lịch học đổi, để lượt
    // so token không bị bỏ qua. Lệch với xmin thì lượt lưu ném DbUpdateConcurrencyException.
    void SetExpectedVersion(Class classEntity, uint version);

    Task<bool> SubjectExistsAsync(Guid subjectId, CancellationToken ct);

    Task<TeacherAvailability> GetTeacherAvailabilityAsync(Guid teacherId, CancellationToken ct);

    // Số lượt ghi danh chưa huỷ của lớp, kể cả ghi danh đã có ngày ra (LH-BR-08).
    Task<int> CountEnrollmentsAsync(Guid classId, CancellationToken ct);
}
