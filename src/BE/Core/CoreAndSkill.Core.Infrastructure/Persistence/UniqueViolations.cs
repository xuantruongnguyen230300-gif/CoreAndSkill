using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace CoreAndSkill.Core.Infrastructure.Persistence;

// Nhận ra vi phạm khoá duy nhất của PostgreSQL (23505) trên MỘT ràng buộc đã biết, bằng TÊN RÀNG BUỘC — không bằng câu
// thông báo, không gộp mọi DbUpdateException. Ràng buộc khác, mã lỗi khác, hay lỗi không phải của PostgreSQL thì trả false
// để người gọi để ngoại lệ đi tiếp (500). Cùng cách đọc với AppUserUniqueIndexes (ADR-0089). Tên so Ordinal: PostgreSQL
// giữ nguyên hoa thường của tên có nháy kép.
internal static class UniqueViolations
{
    // Tên khai ở TenantConfiguration / AppRoleConfiguration / UserListViewConfiguration; test đối chiếu từng tên với mô hình EF.
    public const string TenantCode = "uq_tenant_code";
    public const string NormalizedNameIndex = "RoleNameIndex";
    // docs/database/schema-core.md §9.9 — hai lần ghi đầu tiên cùng khoá danh sách vướng nó (ADR-0134 quyết định 4).
    public const string UserListViewKey = "ux_user_list_view_tenant_user_list_key_active";

    public static bool IsOn(DbUpdateException exception, string constraintName)
        => exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation, ConstraintName: { } name }
           && string.Equals(name, constraintName, StringComparison.Ordinal);
}
