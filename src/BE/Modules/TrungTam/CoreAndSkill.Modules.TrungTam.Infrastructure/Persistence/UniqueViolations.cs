using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;

// Nhận ra vi phạm khoá duy nhất của PostgreSQL (23505) trên MỘT ràng buộc đã biết, bằng TÊN RÀNG BUỘC (so Ordinal), không bằng câu thông báo
// (ADR-0089). Ràng buộc khác, mã lỗi khác, hay lỗi không phải của PostgreSQL thì trả false để ngoại lệ đi tiếp ra 500 — kể cả
// DbUpdateConcurrencyException (lệch token). Core có UniqueViolations riêng nhưng internal; module tự giữ bản của mình, không sửa Core.
//
// Chỉ dùng ở ba repository có tên trong ngoại lệ của be-performance.md §2.1: lưu sớm, trong transaction của UnitOfWork, để lượt thua một ca đua nhận
// Result thất bại ngay trong handler thay vì 500 ở bước commit. Ba điều kiện của ngoại lệ: không INoTransaction (commit/rollback vẫn do
// TransactionBehavior); chỉ bắt đúng MỘT chỉ mục nêu tên; lượt hỏng gỡ bộ theo dõi và handler trả Result thất bại NGAY, không ghi gì sau đó (E19).
internal static class UniqueViolations
{
    // Tên khai ở EnrollmentConfiguration / ClassSessionConfiguration / ReceivableConfiguration. Chưa có test đối chiếu với mô hình EF (module chưa có
    // project test) — đổi tên chỉ mục mà quên sửa hằng thì ca đua quay về 500.
    public const string EnrollmentOpenKey = "ux_enrollment_tenant_student_class_active";
    public const string ClassSessionDateKey = "ux_class_session_tenant_class_date_active";
    public const string ReceivableMonthKey = "ux_receivable_tenant_enrollment_month_active";

    public static bool IsOn(DbUpdateException exception, string constraintName)
        => exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation, ConstraintName: { } name }
           && string.Equals(name, constraintName, StringComparison.Ordinal);

    // true = đã lưu; false = lượt này thua một ca đua trên đúng chỉ mục `constraintName`. Lượt thua gỡ MỌI thay đổi chưa lưu của DbContext — kể cả
    // dòng nhật ký, sự kiện mà interceptor vừa thêm cho lượt hỏng (ADR-0092) — vì người gọi phải trả thất bại ngay và không lưu tiếp.
    public static async Task<bool> TrySaveAsync(DbContext db, string constraintName, CancellationToken ct)
    {
        try
        {
            await db.SaveChangesAsync(ct);
            return true;
        }
        catch (DbUpdateException ex) when (IsOn(ex, constraintName))
        {
            db.ChangeTracker.Clear();
            return false;
        }
    }
}
