using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Core.Application.Users;

// Luật chung cho roleIds của cả hai lệnh mang danh sách vai trò — §5 tạo người dùng, §6 sửa người dùng (docs/contracts/users.md §7).
// Một chỗ cho cả hai: hai lệnh lệch nhau ở đây là lệch hợp đồng.
internal static class UserRoleAssignmentRules
{
    // Trần số phần tử của roleIds — docs/contracts/users.md "Ghi chú — trần 50 phần tử của roleIds": hàng rào KỸ THUẬT (kích
    // thước payload, khối lượng của phép kiểm leo thang đặc quyền theo tập), không phải luật nghiệp vụ.
    public const int MaxRoleIds = 50;

    // roleIds trùng là 400 CORE.USER.DUPLICATE_ROLE_ENTRY, không phải "tự lọc trùng" — docs/contracts/users.md §7. Kiểm ở
    // HANDLER, trước khi chạm dữ liệu, không ở validator: ValidationBehavior bọc mọi lỗi validator thành mã gốc
    // CORE.VALIDATION.FAILED, còn hợp đồng đòi mã gốc DUPLICATE_ROLE_ENTRY.
    // "Tối thiểu một vai trò" với đích không mang cờ (luật S34) khi kiểm ở handler: cùng hình dạng lỗi mà validator của lệnh tạo sinh
    // ra — mã gốc CORE.VALIDATION.FAILED, fieldErrors["RoleIds"] mã CORE.VALIDATION.REQUIRED (users.md §6). Dựng từ catalog chung, không
    // khai thêm mã.
    public static Error RoleIdsRequired()
        => CommonErrors.ValidationFailed.WithFieldErrors(new Dictionary<string, IReadOnlyList<FieldError>>(StringComparer.Ordinal)
        {
            ["RoleIds"] = [new FieldError(CommonErrors.Required.Code, CommonErrors.Required.Params)],
        });

    public static Result EnsureNoDuplicateRoleIds(IReadOnlyCollection<Guid> roleIds)
        => roleIds.Distinct().Count() != roleIds.Count
            ? Result.Failure(UserErrors.DuplicateRoleEntry)
            : Result.Success();
}
