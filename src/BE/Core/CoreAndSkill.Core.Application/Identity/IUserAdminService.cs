using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Core.Application.Identity;

// Hành động quản trị người dùng — docs/quy-uoc/be-entity-domain.md §7.1, docs/contracts/users.md.
// Giữ AppUser/UserManager không rời Core.Infrastructure. Handler kiểm luật nghiệp vụ (trùng tên,
// leo thang đặc quyền…) TRƯỚC khi gọi seam này — seam chỉ làm đúng thao tác ghi đã được duyệt.
public sealed record CreateUserInput(string UserName, string Email, string FullName, string TempPassword);

// RoleIds: TOÀN BỘ tập vai trò đích (ngữ nghĩa THAY THẾ — docs/contracts/users.md §7). Có thể rỗng — chỉ với đích mang cờ
// has_permission_bypass; luật "tối thiểu một vai trò" và mọi luật leo thang đã duyệt Ở HANDLER.
public sealed record UpdateUserInput(string Email, string FullName, string? Version, IReadOnlyCollection<Guid> RoleIds);

public interface IUserAdminService
{
    Task<Result<Guid>> CreateAsync(CreateUserInput input, CancellationToken ct);

    // Sửa hồ sơ VÀ tập vai trò trong MỘT transaction (docs/contracts/users.md §6, §7; ADR-0159 quyết định 12). version là token của
    // TÀI KHOẢN đích (docs/adr/0082-gan-vai-tro-dung-token-cua-tai-khoan.md): câu UPDATE có điều kiện trên core.app_user chạy TRƯỚC
    // mọi thay đổi app_user_role, kể cả khi tập vai trò không đổi; lệch hoặc null ⇒ CORE.CONCURRENCY.CONFLICT, không ghi gì. Vai
    // trò được THÊM kiểm lại dưới khoá dòng, trong cùng transaction: vai trò đã bị xoá ⇒ CORE.USER.ROLE_NOT_FOUND — nợ E17.
    Task<Result> UpdateAsync(Guid userId, UpdateUserInput input, CancellationToken ct);

    // version: token nhận từ GET gần nhất của bản ghi ĐÍCH — 06-concurrency-control.md §6.3. Áp cho
    // CẢ hai thao tác — docs/contracts/users.md §8.
    Task<Result> LockAsync(Guid userId, string? version, CancellationToken ct);

    Task<Result> UnlockAsync(Guid userId, string? version, CancellationToken ct);

    Task<Result> ResetPasswordAsync(Guid userId, string tempPassword, string? version, CancellationToken ct);

    // Xoá MỀM — docs/contracts/users.md §10, ADR-0154 quyết định 2. Luật 6 đã duyệt ở handler. Không version: so trên trạng
    // thái hiện tại; một lượt ghi khác chen giữa lúc đọc và lúc ghi ⇒ CORE.CONCURRENCY.CONFLICT, không ghi gì. Trong CÙNG
    // transaction của người gọi: đặt is_deleted, gỡ mọi vai trò qua ChangeTracker (luật S21 sinh core.user.role_assign),
    // đổi security stamp, đặt email về null. Tài khoản không có hay đã xoá ⇒ CORE.USER.NOT_FOUND.
    Task<Result> DeleteAsync(Guid userId, CancellationToken ct);

    // Vai trò ban đầu của tài khoản VỪA tạo bằng CreateAsync trong cùng đơn vị công việc — docs/contracts/users.md §5.
    // Không token: chưa ai ngoài transaction này nhìn thấy tài khoản, nên không có bản chụp nào để lệch. Chỉ nhận
    // tài khoản do CreateAsync của cùng instance (Scoped) tạo — gọi cho một tài khoản đã có, kể cả một tài khoản vừa được
    // đọc trong phạm vi này, là lỗi lập trình (ném), không phải đường vòng qua phép so token của UpdateAsync.
    // Vai trò kiểm lại dưới khoá dòng như UpdateAsync — vai trò đã bị xoá ⇒ CORE.USER.ROLE_NOT_FOUND.
    Task<Result> GrantInitialRolesAsync(Guid newUserId, IReadOnlyCollection<Guid> roleIds, CancellationToken ct);
}
