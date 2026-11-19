using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Core.Domain.ListViews;

// Chế độ xem đã lưu của MỘT danh sách cho MỘT người dùng — docs/database/schema-core.md §9.9, ADR-0134,
// docs/contracts/list-views.md. Mỗi bộ (TenantId, UserId, ListKey) còn sống có đúng một dòng.
//
// BE không đọc bên trong tài liệu (ADR-0134 quyết định 3): Document là văn bản JSON nguyên văn do FE gửi lên,
// và là jsonb ở database. Hình dạng, giới hạn độ dài, khuôn ListKey kiểm ở validator của Application — entity
// chỉ giữ giá trị.
//
// Không có token đồng thời (quyết định 4: người ghi sau thắng) và không vào nhật ký kiểm toán (quyết định 6).
public sealed class UserListView : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    // Chủ của tài liệu, lấy từ phiên — id trần, KHÔNG FK (người dùng không bị xoá cứng, schema-core.md §1.2).
    public Guid UserId { get; private set; }

    // Khoá danh sách do FE đặt, dạng `<khu>.<danh sách>`; BE không giữ allowlist (quyết định 5).
    public string ListKey { get; private set; } = string.Empty;

    public string Document { get; private set; } = string.Empty;

    private UserListView()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<UserListView> Create(Guid userId, string listKey, string document)
        => Result.Success(new UserListView
        {
            UserId = userId,
            ListKey = listKey,
            Document = document,
        });

    // Ghi đè là thay CẢ tài liệu (quyết định 2).
    public Result ReplaceDocument(string document)
    {
        Document = document;
        return Result.Success();
    }
}
