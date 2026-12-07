using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

// Nhận ra vi phạm khoá duy nhất của PostgreSQL (23505) trên MỘT ràng buộc đã biết, bằng TÊN RÀNG BUỘC (so Ordinal), không bằng câu thông báo
// (ADR-0089). Ràng buộc khác, mã lỗi khác, hay lỗi không phải của PostgreSQL thì trả false để ngoại lệ đi tiếp ra 500 — kể cả
// DbUpdateConcurrencyException (lệch token). Core có UniqueViolations riêng nhưng internal; module tự giữ bản của mình (khuôn UniqueViolations của trung-tam).
//
// Chỉ dùng ở EfLibraryStoreSession — ngoại lệ có tên của luật "repository không tự SaveChangesAsync" (docs/quy-uoc/be-performance.md §2.1), ghi ở ADR-0178
// quyết định 8. Điều kiện của ngoại lệ: lệnh chạy trong giao dịch của TransactionBehavior (không INoTransaction); chỉ bắt đúng chỉ mục nêu tên; lượt thua gỡ
// bộ theo dõi và handler trả Result thất bại NGAY, không ghi gì sau đó (E19).
internal static class UniqueViolations
{
    // Tên chỉ mục duy nhất `(tenant_id, library_key)` của MỌI bảng danh mục có thư viện — một khuôn, CatalogEntityConfiguration đặt tên theo đó.
    // Khớp theo khuôn thay vì liệt kê từng tên vì một lượt sao chép có thể chạm nhiều bảng (cha rồi con), và bảng mới không phải sửa hằng này.
    private const string LibraryKeyIndexPrefix = "ux_";
    private const string LibraryKeyIndexSuffix = "_tenant_library_key_active";

    // Tên các chỉ mục duy nhất của nông hộ và ban quản lý mà handler cần nhận ra khi hai lượt đua nhau (ADR-0179 quyết định 1.3): liên kết tài khoản, mã nông hộ, thành viên ban
    // quản lý. Khai ở HouseholdConfiguration / ManagementBoardMemberConfiguration — đổi tên chỉ mục mà quên sửa hằng thì ca đua quay về 500 (test e của ADR-0179 canh).
    public const string HouseholdUserKey = "ux_household_tenant_user_active";
    public const string HouseholdCodeKey = "ux_household_tenant_code_active";
    public const string BoardMemberKey = "ux_management_board_member_tenant_group_household_active";

    public static string LibraryKeyIndexName(string table) => $"{LibraryKeyIndexPrefix}{table}{LibraryKeyIndexSuffix}";

    public static bool IsOn(DbUpdateException exception, string constraintName)
        => exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation, ConstraintName: { } name }
           && string.Equals(name, constraintName, StringComparison.Ordinal);

    public static bool IsLibraryKeyIndex(DbUpdateException exception)
        => exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation, ConstraintName: { } name }
           && name.StartsWith(LibraryKeyIndexPrefix, StringComparison.Ordinal)
           && name.EndsWith(LibraryKeyIndexSuffix, StringComparison.Ordinal);

    // true = đã lưu; false = lượt này thua một ca đua trên chỉ mục library_key. Lượt thua gỡ MỌI thay đổi chưa lưu của DbContext — kể cả dòng nhật ký,
    // sự kiện mà interceptor vừa thêm cho lượt hỏng (ADR-0092) — vì người gọi phải trả thất bại ngay và không lưu tiếp.
    public static async Task<bool> TrySaveLibraryAsync(DbContext db, CancellationToken ct)
    {
        try
        {
            await db.SaveChangesAsync(ct);
            return true;
        }
        catch (DbUpdateException ex) when (IsLibraryKeyIndex(ex))
        {
            db.ChangeTracker.Clear();
            return false;
        }
    }

    // Lưu SỚM, trong giao dịch của TransactionBehavior, để lượt thua một ca đua trên MỘT trong các chỉ mục đã nêu nhận tên chỉ mục đó thay vì 500 ở bước commit. Cùng ngoại lệ
    // có tên của luật "repository không tự SaveChanges" (docs/quy-uoc/be-performance.md §2.1) như TrySaveLibraryAsync: không INoTransaction; chỉ bắt đúng các chỉ mục nêu tên;
    // lượt thua gỡ MỌI thay đổi chưa lưu của DbContext (kể cả dòng nhật ký, sự kiện interceptor vừa thêm — ADR-0092) và handler trả Result thất bại NGAY. Trả null = đã lưu.
    // Ràng buộc khác, lệch token (DbUpdateConcurrencyException) đi tiếp như cũ.
    public static async Task<string?> TrySaveAsync(DbContext db, IReadOnlyCollection<string> constraintNames, CancellationToken ct)
    {
        try
        {
            await db.SaveChangesAsync(ct);
            return null;
        }
        catch (DbUpdateException ex) when (ViolatedConstraint(ex, constraintNames) is not null)
        {
            var violated = ViolatedConstraint(ex, constraintNames);
            db.ChangeTracker.Clear();
            return violated;
        }
    }

    private static string? ViolatedConstraint(DbUpdateException exception, IReadOnlyCollection<string> constraintNames)
        => constraintNames.FirstOrDefault(name => IsOn(exception, name));
}
