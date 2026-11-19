using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Core.Application.Users;

// PUT /api/v1/core/users/{id} — docs/contracts/users.md §6. Sửa hồ sơ VÀ tập vai trò, một lần ghi (ADR-0159 quyết định 12).
// RoleIds: TOÀN BỘ tập vai trò đích — bắt buộc (null ⇒ 400): form quên gửi vai trò là lỗi 400, không thành lệnh gỡ. Rỗng chỉ
// hợp lệ với đích mang has_permission_bypass; đó là điều kiện phụ thuộc dữ liệu nên kiểm ở handler, không ở validator.
// Version: token của TÀI KHOẢN đích (docs/adr/0082-gan-vai-tro-dung-token-cua-tai-khoan.md). Không có luật validator cho
// nó: thiếu là 409 (null không bao giờ khớp), không phải 400.
public sealed record UpdateUserCommand(
    Guid Id, string Email, string FullName, IReadOnlyList<Guid> RoleIds, string? Version) : ICommand;
