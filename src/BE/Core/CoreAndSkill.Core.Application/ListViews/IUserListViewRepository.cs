using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Domain.ListViews;

namespace CoreAndSkill.Core.Application.ListViews;

// Kho đọc/ghi chế độ xem — docs/contracts/list-views.md, ADR-0134. Mọi phương thức nhận userId tường minh và tra theo
// (đơn vị hiện hành, userId, listKey): đơn vị đến từ bộ lọc của DbContext, userId do handler lấy từ phiên (luật S32) —
// không phương thức nào tra theo khoá mà thiếu người dùng.
public interface IUserListViewRepository
{
    // Đọc thuần, không theo dõi. null khi chưa có dòng nào còn sống.
    Task<string?> FindDocumentAsync(Guid userId, string listKey, CancellationToken ct);

    // Đọc có theo dõi để ghi đè; lệnh ghi thật chạy khi UnitOfWork commit.
    Task<UserListView?> FindForUpdateAsync(Guid userId, string listKey, CancellationToken ct);

    // Số khoá danh sách còn sống của người dùng trong đơn vị hiện hành.
    Task<int> CountAsync(Guid userId, CancellationToken ct);

    // Thêm dòng ĐẦU TIÊN của một khoá và ghi NGAY, để hai lần ghi đầu tiên cùng lúc (ADR-0134 quyết định 4) vỡ ở đây chứ không
    // ở bước commit của TransactionBehavior: vi phạm chỉ mục duy nhất trả CORE.CONCURRENCY.CONFLICT, lượt thua không ghi gì.
    Task<Result> AddNewAsync(UserListView view, CancellationToken ct);
}
