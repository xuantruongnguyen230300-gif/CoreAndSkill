using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Domain.Notices;

namespace CoreAndSkill.Modules.NongNghiep.Application.SystemNotices;

public sealed record NoticeRecipientDto(Guid Id, string Name);

// Hình dạng một thông báo hệ thống trên dây (card docs/contracts/du-an/system-notices.md). Danh sách để `Recipients` rỗng và có `RecipientCount`; chi tiết có đủ danh sách người nhận (vai trò hay người dùng, tuỳ `RecipientType`) kèm tên.
public sealed record SystemNoticeDto(
    Guid Id,
    string Code,
    string Title,
    string Content,
    string RecipientType,
    int RecipientCount,
    IReadOnlyList<NoticeRecipientDto> Recipients,
    string Status,
    DateTimeOffset? SentAt,
    bool IsActive,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Một dòng của ô chọn vai trò (kiểu người nhận `ROLE`).
public sealed record RoleOptionDto(Guid Id, string Name);

public static class SystemNoticeErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.SYSTEM_NOTICE.NOT_FOUND", "Không tìm thấy thông báo hệ thống.", ErrorType.NotFound);

    // Vai trò hay người dùng được chọn không có thật / không thuộc đơn vị / người dùng không hoạt động. Gắn ở `RecipientIds`.
    public static readonly Error RecipientNotFound = new(
        "NONGNGHIEP.SYSTEM_NOTICE.RECIPIENT_NOT_FOUND", "Người nhận phải là vai trò hoặc người dùng đang hoạt động của đơn vị.", ErrorType.BusinessRule);
}

public static class SystemNoticeRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist = ["code", "title", "status", "sentAt", "isActive"];

    public const string DefaultSortBy = "code";

    public const string AuditSlug = "system-notice";

    public const string SendAction = "send";

    // Mã hành động của thông báo trong khu thông báo của Core, và khoá tham số theo PascalCase (docs/contracts/notifications.md §1; ADR-0181 quyết định 2, 4).
    public const string NotificationCode = "nong-nghiep.system-notice";
    public const string ModuleKey = "nong-nghiep";
    public const string TitleParam = "Title";
    public const string ContentParam = "Content";

    public const int SearchTextMaxLength = 100;

    // Trần số người dùng một lần gửi (giao dịch dài theo số người nhận — ADR-0181 hệ quả).
    public const int MaxSendRecipients = 10_000;

    public static Error AtField(Error error)
        => CatalogFailures.At(FieldOf(error), error);

    public static string FieldOf(Error error)
        => error.Code switch
        {
            "NONGNGHIEP.SYSTEM_NOTICE.CONTENT_REQUIRED" or "NONGNGHIEP.SYSTEM_NOTICE.CONTENT_TOO_LONG" or "NONGNGHIEP.SYSTEM_NOTICE.CONTENT_INVALID" => "Content",
            "NONGNGHIEP.SYSTEM_NOTICE.RECIPIENT_TYPE_INVALID" => "RecipientType",
            "NONGNGHIEP.SYSTEM_NOTICE.NO_RECIPIENT" => "RecipientIds",
            "NONGNGHIEP.CATALOG.CODE_REQUIRED" => "Code",
            _ => "Title",
        };
}

public sealed record SystemNoticeSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    string? Status,
    bool? IsActive);

public interface ISystemNoticeRepository : ICatalogRepository<SystemNotice>
{
    // Khoá dòng thông báo `FOR UPDATE` (điều kiện đơn vị tường minh, luật M6) rồi nạp lại bằng EF kèm người nhận — để hai lượt *Gửi* đồng thời chỉ gửi MỘT lần (ADR-0181 quyết định 2.1). Phải gọi TRONG giao dịch của lệnh.
    Task<SystemNotice?> FindForSendAsync(Guid id, CancellationToken ct);

    Task AddLogsAsync(IReadOnlyCollection<NoticeLog> logs, CancellationToken ct);
}

public interface ISystemNoticeQueryService
{
    Task<PagedList<SystemNoticeDto>> SearchAsync(SystemNoticeSearchCriteria criteria, CancellationToken ct);

    Task<SystemNoticeDto?> FindByIdAsync(Guid id, CancellationToken ct);

    // Ô chọn vai trò của đơn vị, tìm theo tên.
    Task<PagedList<RoleOptionDto>> SearchRoleOptionsAsync(string? searchText, int page, int pageSize, CancellationToken ct);

    Task<PagedList<UserOptionDto>> SearchUserOptionsAsync(string? searchText, int page, int pageSize, CancellationToken ct);
}
