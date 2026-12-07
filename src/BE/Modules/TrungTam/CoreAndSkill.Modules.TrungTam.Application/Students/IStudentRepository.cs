using CoreAndSkill.Modules.TrungTam.Domain.Students;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// Repository của Student — KHÔNG SaveChanges: giao dịch do TransactionBehavior quyết (docs/quy-uoc/be-cqrs-handler.md §3.1).
public interface IStudentRepository
{
    Task AddAsync(Student student, CancellationToken ct);

    // Đã áp bộ lọc đơn vị và xoá mềm: học sinh của trung tâm khác hay đã xoá đều là "không có". Bản ghi được theo dõi để ghi.
    Task<Student?> FindByIdAsync(Guid id, CancellationToken ct);

    // Đặt token đồng thời mà người dùng đang giữ làm giá trị gốc — lệch với xmin trong database thì lượt lưu ném
    // DbUpdateConcurrencyException (409 qua IExceptionHandler). Chạy trên bản ghi do FindByIdAsync trả.
    void SetExpectedVersion(Student student, uint version);

    // Số lượt ghi danh chưa huỷ của học sinh, KỂ CẢ ghi danh đã có ngày ra (HS-BR-03).
    Task<int> CountEnrollmentsAsync(Guid studentId, CancellationToken ct);
}
