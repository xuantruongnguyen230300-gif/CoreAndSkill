using CoreAndSkill.Modules.TrungTam.Domain.Attendances;

namespace CoreAndSkill.Modules.TrungTam.Application.Attendances;

// Repository của ClassSession (kèm các dòng điểm danh) — KHÔNG SaveChanges: giao dịch do TransactionBehavior quyết
// (docs/quy-uoc/be-cqrs-handler.md §3.1).
public interface IAttendanceRepository
{
    // true = đã lưu (lưu sớm trong transaction, ngoại lệ có tên của be-performance.md §2.1); false = lượt này thua ca đua tạo buổi của cùng (lớp, ngày)
    // (index ux_class_session_tenant_class_date_active) — handler trả CORE.CONCURRENCY.CONFLICT NGAY, không ghi gì sau đó.
    Task<bool> AddAsync(ClassSession session, CancellationToken ct);

    // Đã áp bộ lọc đơn vị và xoá mềm; nạp kèm các dòng điểm danh còn hoạt động. Bản ghi được theo dõi để ghi.
    Task<ClassSession?> FindByIdAsync(Guid id, CancellationToken ct);

    // Đặt token đồng thời mà người dùng đang giữ làm giá trị gốc VÀ buộc dòng buổi vào lượt UPDATE — kể cả khi chỉ dòng điểm danh đổi, để
    // lượt so token không bị bỏ qua. Lệch với xmin thì lượt lưu ném DbUpdateConcurrencyException.
    void SetExpectedVersion(ClassSession session, uint version);

    Task<bool> ClassExistsAsync(Guid classId, CancellationToken ct);

    // Lớp đã có buổi vào ngày này chưa (mỗi lớp tối đa một buổi mỗi ngày — DD-BR-02).
    Task<bool> SessionExistsAsync(Guid classId, DateOnly sessionDate, CancellationToken ct);

    // Id ghi danh hiệu lực vào `date` của lớp (ngày vào <= date và chưa có ngày ra hoặc ngày ra >= date — spec Ghi danh §3). Chỉ ghi danh của
    // học sinh chưa xoá: cùng tập với bảng điểm danh ở IAttendanceQueryService.
    Task<IReadOnlyList<Guid>> GetRosterAsync(Guid classId, DateOnly date, CancellationToken ct);
}
