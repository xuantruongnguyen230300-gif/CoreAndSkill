using CoreAndSkill.Modules.TrungTam.Domain.Enrollments;
using CoreAndSkill.Modules.TrungTam.Domain.Students;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

// Khoảng ngày của một ghi danh đã có — đủ cho phép kiểm trùng / chồng (EnrollmentRules.CheckPlacement).
public sealed record EnrollmentSpan(Guid Id, DateOnly StartDate, DateOnly? EndDate);

// Học sinh nhìn từ phía ghi danh: họ tên (cho thông báo) và trạng thái (GD-BR-03).
public sealed record EnrollmentStudentBrief(string FullName, StudentStatus Status);

// Nơi đang dùng một ghi danh — đủ cho messageParams của EnrollmentErrors.InUse (GD-BR-06).
public sealed record EnrollmentUsage(int AttendanceCount, int ReceivableCount)
{
    public bool IsInUse => AttendanceCount > 0 || ReceivableCount > 0;
}

// Repository của Enrollment — KHÔNG SaveChanges: giao dịch do TransactionBehavior quyết (docs/quy-uoc/be-cqrs-handler.md §3.1).
public interface IEnrollmentRepository
{
    // true = đã lưu (lưu sớm trong transaction, ngoại lệ có tên của be-performance.md §2.1); false = lượt này thua ca đua ghi danh mở trùng
    // (index ux_enrollment_tenant_student_class_active) — handler trả DuplicateOpen NGAY, không ghi gì sau đó.
    Task<bool> AddAsync(Enrollment enrollment, CancellationToken ct);

    // Đã áp bộ lọc đơn vị và xoá mềm. Bản ghi được theo dõi để ghi.
    Task<Enrollment?> FindByIdAsync(Guid id, CancellationToken ct);

    // Đặt token đồng thời mà người dùng đang giữ làm giá trị gốc — lệch với xmin thì lượt lưu ném DbUpdateConcurrencyException.
    void SetExpectedVersion(Enrollment enrollment, uint version);

    // Học sinh chưa xoá của trung tâm hiện hành; null = không có.
    Task<EnrollmentStudentBrief?> GetStudentBriefAsync(Guid studentId, CancellationToken ct);

    Task<bool> ClassExistsAsync(Guid classId, CancellationToken ct);

    // Tên lớp chưa xoá; null = không có.
    Task<string?> GetClassNameAsync(Guid classId, CancellationToken ct);

    // Khoảng ngày của mọi ghi danh chưa xoá của (học sinh, lớp), trừ excludeId (chính ghi danh đang sửa).
    Task<IReadOnlyList<EnrollmentSpan>> GetSpansAsync(Guid studentId, Guid classId, Guid? excludeId, CancellationToken ct);

    // Lưu sớm ca MỞ LẠI ghi danh (ngoại lệ có tên của be-performance.md §2.1): true = đã lưu; false = lượt này thua ca đua mở lại / ghi danh mở trùng
    // (index ux_enrollment_tenant_student_class_active) — handler trả CORE.CONCURRENCY.CONFLICT NGAY, không đọc hay ghi gì sau đó. Lệch token vẫn ném
    // DbUpdateConcurrencyException như cũ.
    Task<bool> FlushReopenAsync(CancellationToken ct);

    // Mọi ghi danh MỞ (chưa có ngày ra) của học sinh — được theo dõi để đóng (HS-BR-04), cùng giao dịch với lệnh Sửa học sinh.
    Task<IReadOnlyList<Enrollment>> GetOpenByStudentAsync(Guid studentId, CancellationToken ct);

    // Số buổi ĐÃ ĐIỂM DANH của ghi danh (có dòng điểm danh chưa xoá) mà ngày buổi nằm NGOÀI [start, end] (end trống = mở) — luật chốt
    // 21/11/2026: đổi ngày vào / ngày ra không được bỏ rơi buổi đã điểm danh.
    Task<int> CountAttendedSessionsOutsideAsync(Guid enrollmentId, DateOnly start, DateOnly? end, CancellationToken ct);

    // Số lượt điểm danh và khoản phải thu của ghi danh (GD-BR-06). Cả hai đếm thật: lượt điểm danh (khối Điểm danh), khoản phải thu
    // chưa xoá (khối Học phí).
    Task<EnrollmentUsage> GetUsageAsync(Guid enrollmentId, CancellationToken ct);
}
