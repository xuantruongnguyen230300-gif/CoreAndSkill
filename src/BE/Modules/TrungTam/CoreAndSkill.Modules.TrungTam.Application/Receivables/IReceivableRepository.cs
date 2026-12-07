using CoreAndSkill.Modules.TrungTam.Application.Classes;
using CoreAndSkill.Modules.TrungTam.Domain.Receivables;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// Một lớp nhìn từ phía Tạo phiếu thu tháng: khoảng ngày chạy và các mức học phí đã đặt (để ClassFeeResolver suy ra mức hiệu lực — HP-BR-02).
public sealed record BillingClass(Guid Id, string Name, DateOnly StartDate, DateOnly? EndDate, IReadOnlyList<ClassFeeDto> Fees);

// Một ghi danh hiệu lực ít nhất một ngày trong tháng cần tạo, và nó đã có khoản của tháng đó chưa (HP-BR-01).
public sealed record BillingEnrollment(Guid EnrollmentId, Guid ClassId, bool HasReceivable);

// Repository của Receivable và Payment — KHÔNG SaveChanges: giao dịch do TransactionBehavior quyết (docs/quy-uoc/be-cqrs-handler.md §3.1).
// Giao dịch thu thuộc khoản nhưng KHÔNG nạp thành tập con của entity (một khoản có thể có nhiều giao dịch; tổng đã thu tính bằng SUM ở database).
public interface IReceivableRepository
{
    // true = đã lưu (lưu sớm trong transaction, ngoại lệ có tên của be-performance.md §2.1); false = lượt này thua ca đua tạo phiếu thu cùng (ghi danh, tháng)
    // (index ux_receivable_tenant_enrollment_month_active) — handler trả CORE.CONCURRENCY.CONFLICT NGAY, không ghi nhật ký, không ghi gì sau đó.
    Task<bool> AddRangeAsync(IReadOnlyCollection<Receivable> receivables, CancellationToken ct);

    // Đã áp bộ lọc đơn vị và xoá mềm. Bản ghi được theo dõi để ghi.
    Task<Receivable?> FindByIdAsync(Guid id, CancellationToken ct);

    // Đặt token đồng thời mà người dùng đang giữ làm giá trị gốc VÀ buộc dòng khoản vào lượt UPDATE (xem GuardAgainstConcurrentWrite).
    void SetExpectedVersion(Receivable receivable, uint version);

    // Lệnh ghi tiền KHÔNG nhận token từ người dùng (ghi nhận, đánh dấu, huỷ giao dịch, xoá khoản) vẫn phải chặn hai lượt đồng thời cùng vượt số còn
    // lại: đánh dấu dòng khoản đổi để lượt lưu luôn UPDATE nó, so token xmin đang giữ — lượt đến sau, đã đọc khoản trước lúc lượt kia commit, nhận
    // DbUpdateConcurrencyException (409) thay vì cùng ghi (docs/wiki-core/be/06-concurrency-control.md §3).
    void GuardAgainstConcurrentWrite(Receivable receivable);

    // Tổng giao dịch thu chưa xoá mềm của khoản (HP-BR-05); 0 khi chưa có.
    Task<decimal> GetPaidTotalAsync(Guid receivableId, CancellationToken ct);

    // Số giao dịch thu chưa xoá mềm của khoản (HP-BR-12).
    Task<int> CountPaymentsAsync(Guid receivableId, CancellationToken ct);

    Task AddPaymentAsync(Payment payment, CancellationToken ct);

    // Giao dịch chưa xoá mềm thuộc đúng khoản; được theo dõi để huỷ.
    Task<Payment?> FindPaymentAsync(Guid receivableId, Guid paymentId, CancellationToken ct);

    Task<bool> ClassExistsAsync(Guid classId, CancellationToken ct);

    // Ghi danh hiệu lực ít nhất một ngày trong tháng `month` (ngày vào <= ngày cuối tháng và chưa có ngày ra hoặc ngày ra >= ngày đầu tháng — spec
    // Học phí §5 quy tắc 2), của một lớp hoặc mọi lớp, kèm cờ đã có khoản của tháng đó chưa.
    Task<IReadOnlyList<BillingEnrollment>> GetBillingEnrollmentsAsync(DateOnly month, Guid? classId, CancellationToken ct);

    // Các lớp theo id, kèm mức học phí đã đặt, theo tên (collation core.vi_vn) rồi id — thứ tự của skippedClasses. Lớp không có (đã xoá) vắng khỏi kết quả.
    Task<IReadOnlyList<BillingClass>> GetBillingClassesAsync(IReadOnlyCollection<Guid> classIds, CancellationToken ct);

    // Trong `codes`, những mã đã được dùng — KỂ CẢ của khoản đã xoá mềm (mã không được cấp lại, HP-BR-10) — trong trung tâm hiện hành.
    Task<IReadOnlySet<string>> GetUsedReferenceCodesAsync(IReadOnlyCollection<string> codes, CancellationToken ct);
}
