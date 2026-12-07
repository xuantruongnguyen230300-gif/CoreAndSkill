using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Notices;

// Ba kiểu người nhận thống nhất (THT-BR-02, ADR-0181 quyết định 2.2): tất cả người dùng Hoạt động của đơn vị, theo vai trò, theo người dùng.
public static class NoticeRecipientTypes
{
    public const string All = "ALL";
    public const string Role = "ROLE";
    public const string User = "USER";

    public const int MaxLength = 10;

    public static readonly FixedChoices Choices = new((All, "tat ca nguoi dung cua don vi"), (Role, "theo vai tro"), (User, "theo nguoi dung"));
}

// Hai trạng thái, một chiều Nháp → Đã gửi (THT-BR-09).
public static class NoticeStatus
{
    public const string Draft = "DRAFT";
    public const string Sent = "SENT";

    public const int MaxLength = 10;

    public static readonly IReadOnlyList<string> All = [Draft, Sent];
}

// Kênh, loại, trạng thái của dòng lịch sử. Bản đầu chỉ `IN_APP` / `SYSTEM` / `SUCCESS` (ADR-0181 quyết định 7); `FAILED` dành cho kênh ngoài về sau.
public static class NoticeLogValues
{
    public const string ChannelInApp = "IN_APP";
    public const string TypeSystem = "SYSTEM";
    public const string TypeBusiness = "BUSINESS";
    public const string StatusSuccess = "SUCCESS";
    public const string StatusFailed = "FAILED";

    public static readonly IReadOnlyList<string> Channels = [ChannelInApp];
    public static readonly IReadOnlyList<string> Types = [TypeSystem, TypeBusiness];
    public static readonly IReadOnlyList<string> Statuses = [StatusSuccess, StatusFailed];
}

public sealed record SystemNoticeContent(string? Code, string? Title, string? Content, string? RecipientType, IReadOnlyList<Guid> RecipientIds, bool IsActive = true);

// Thông báo hệ thống — bảng nong_nghiep.system_notice kèm system_notice_recipient (spec/nong-nghiep/thong-bao-he-thong/business-rules.md §5; card docs/contracts/du-an/system-notices.md). Khuôn CatalogEntity: `Name` CHÍNH LÀ tiêu đề
// (≤ 200). Nội dung chữ thuần ≤ 1.000 (THT-BR-06). Nháp sửa, xoá được; đã gửi thì khoá nội dung và người nhận, không xoá, chỉ còn bật tắt Hoạt động (THT-BR-04, THT-AC-04.1). Việc dựng tập người nhận và gửi là của handler (ADR-0181).
public sealed class SystemNotice : CatalogEntity
{
    public const int ContentMaxLength = 1000;
    public const int MaxRecipients = 500;

    private readonly List<SystemNoticeRecipient> _recipients = [];

    public string Content { get; private set; } = string.Empty;

    public string RecipientType { get; private set; } = NoticeRecipientTypes.All;

    public string Status { get; private set; } = NoticeStatus.Draft;

    public DateTimeOffset? SentAt { get; private set; }

    // Chỉ các dòng CHƯA xoá có nghĩa. Rỗng khi người nhận là `ALL`.
    public IReadOnlyCollection<SystemNoticeRecipient> Recipients => _recipients;

    public string Title => Name;

    public bool IsSent => Status == NoticeStatus.Sent;

    private SystemNotice()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<SystemNotice> Create(SystemNoticeContent content)
    {
        var notice = new SystemNotice();
        var applied = notice.Apply(content);
        if (applied.IsFailure)
            return Result.Failure<SystemNotice>(applied.Error!);

        notice.SetActive(content.IsActive);
        return Result.Success(notice);
    }

    // Sửa bản nháp. Thất bại thì KHÔNG đổi gì.
    public Result UpdateDraft(SystemNoticeContent content)
    {
        if (IsSent)
            return Result.Failure(SystemNoticeDomainErrors.AlreadySent);

        var applied = Apply(content);
        if (applied.IsFailure)
            return applied;

        SetActive(content.IsActive);
        return Result.Success();
    }

    // Chữ ký nội dung KHOÁ được (mã, tiêu đề, nội dung, kiểu và tập người nhận) — thông báo đã gửi chỉ đổi được Hoạt động; PUT đổi ô khác là ALREADY_SENT (THT-AC-03.6).
    public string LockedSignature()
        => Signature(Code, Name, Content, RecipientType, _recipients.Where(r => !r.IsDeleted).Select(r => r.RoleId ?? r.UserId ?? Guid.Empty));

    public static Result<string> SignatureOfContent(SystemNoticeContent content)
    {
        var normalized = Normalize(content);
        return normalized.IsFailure
            ? Result.Failure<string>(normalized.Error!)
            : Result.Success(Signature(normalized.Value.Code, normalized.Value.Title, normalized.Value.Content, normalized.Value.RecipientType, normalized.Value.RecipientIds));
    }

    // Đánh dấu đã gửi (ADR-0181 quyết định 2.4): Nháp → Đã gửi, đặt SentAt. Hai lần gọi là lỗi.
    public Result MarkSent(DateTimeOffset now)
    {
        if (IsSent)
            return Result.Failure(SystemNoticeDomainErrors.AlreadySent);

        Status = NoticeStatus.Sent;
        SentAt = now;
        return Result.Success();
    }

    // Đã gửi thì chỉ ngừng hoạt động, không xoá (THT-AC-04.2) — handler chặn; Remove chỉ cho nháp.
    public Result RemoveDraft()
    {
        if (IsSent)
            return Result.Failure(SystemNoticeDomainErrors.AlreadySent);

        Remove();
        foreach (var recipient in _recipients)
            recipient.IsDeleted = true;

        return Result.Success();
    }

    private static string Signature(string code, string title, string content, string type, IEnumerable<Guid> ids)
        => string.Join("|", [code, title, content, type, .. ids.Order().Select(id => id.ToString("N"))]);

    private sealed record Normalized(string Code, string Title, string Content, string RecipientType, IReadOnlyList<Guid> RecipientIds);

    private static Result<Normalized> Normalize(SystemNoticeContent input)
    {
        var code = TextNormalizer.TrimCode(input.Code);
        if (code.Length == 0)
            return Result.Failure<Normalized>(CatalogDomainErrors.CodeRequired);

        var title = TextNormalizer.CollapseWhitespace(input.Title);
        if (title.Length == 0)
            return Result.Failure<Normalized>(CatalogDomainErrors.NameRequired);

        // Chữ thuần: giữ nguyên chuỗi người dùng gõ (kể cả thẻ HTML — không dịch, không lọc; FE hiện như chữ, THT-AC-02.7), chỉ cắt khoảng trắng hai đầu.
        var content = input.Content?.Trim() ?? string.Empty;
        if (content.Length == 0)
            return Result.Failure<Normalized>(SystemNoticeDomainErrors.ContentRequired);

        if (content.Length > ContentMaxLength)
            return Result.Failure<Normalized>(SystemNoticeDomainErrors.ContentTooLong);

        if (!NoticeRecipientTypes.Choices.TryNormalize(input.RecipientType, out var type))
            return Result.Failure<Normalized>(SystemNoticeDomainErrors.RecipientTypeInvalid);

        var ids = input.RecipientIds.Where(id => id != Guid.Empty).Distinct().ToList();
        if (type != NoticeRecipientTypes.All && ids.Count == 0)
            return Result.Failure<Normalized>(SystemNoticeDomainErrors.NoRecipient);

        if (ids.Count > MaxRecipients)
            return Result.Failure<Normalized>(SystemNoticeDomainErrors.ContentInvalid);

        return Result.Success(new Normalized(code, title, content, type, type == NoticeRecipientTypes.All ? [] : ids));
    }

    private Result Apply(SystemNoticeContent input)
    {
        var normalized = Normalize(input);
        if (normalized.IsFailure)
            return Result.Failure(normalized.Error!);

        var n = normalized.Value;
        var named = SetCodeAndName(n.Code, n.Title);
        if (named.IsFailure)
            return named;

        Content = n.Content;
        RecipientType = n.RecipientType;

        // Đồng bộ theo KHOÁ (role / user id): dòng thừa xoá mềm, dòng thiếu thêm mới.
        var wanted = n.RecipientIds;
        foreach (var row in _recipients.Where(r => !r.IsDeleted && !wanted.Contains(r.RoleId ?? r.UserId ?? Guid.Empty)))
            row.IsDeleted = true;

        var present = _recipients.Where(r => !r.IsDeleted).Select(r => r.RoleId ?? r.UserId ?? Guid.Empty).ToHashSet();
        foreach (var id in wanted.Where(id => !present.Contains(id)))
            _recipients.Add(SystemNoticeRecipient.Create(Id, n.RecipientType == NoticeRecipientTypes.Role ? id : null, n.RecipientType == NoticeRecipientTypes.User ? id : null));

        return Result.Success();
    }
}

// Người nhận (vai trò hoặc người dùng) của thông báo — bảng nong_nghiep.system_notice_recipient. Id trần tới Core (không khoá ngoại). Đúng MỘT trong hai cột có giá trị.
public sealed class SystemNoticeRecipient : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid SystemNoticeId { get; private set; }

    public Guid? RoleId { get; private set; }

    public Guid? UserId { get; private set; }

    private SystemNoticeRecipient()
    {
        // EF Core cần ctor không tham số.
    }

    internal static SystemNoticeRecipient Create(Guid noticeId, Guid? roleId, Guid? userId)
        => new() { SystemNoticeId = noticeId, RoleId = roleId, UserId = userId };
}

// Một dòng lịch sử gửi — bảng nong_nghiep.notice_log (spec/nong-nghiep/lich-su-thong-bao/business-rules.md §5): MỘT dòng cho MỘT người nhận qua MỘT kênh (LSTB-BR-02). Chỉ đọc sau khi ghi (LSTB-BR-01).
// `RecipientName` là bản chụp họ tên lúc gửi — để tìm và hiện không phải đọc lại bảng người dùng của Core.
public sealed class NoticeLog : BaseEntity, ITenantScoped
{
    public const int TitleMaxLength = 200;
    public const int RecipientNameMaxLength = 200;
    public const int ErrorReasonMaxLength = 500;

    public Guid TenantId { get; init; }

    public Guid? SystemNoticeId { get; private set; }

    public string NoticeType { get; private set; } = NoticeLogValues.TypeSystem;

    public string Channel { get; private set; } = NoticeLogValues.ChannelInApp;

    public Guid RecipientUserId { get; private set; }

    public string RecipientName { get; private set; } = string.Empty;

    public string Title { get; private set; } = string.Empty;

    public string Status { get; private set; } = NoticeLogValues.StatusSuccess;

    public string? ErrorReason { get; private set; }

    public DateTimeOffset SentAt { get; private set; }

    private NoticeLog()
    {
        // EF Core cần ctor không tham số.
    }

    public static NoticeLog Success(Guid systemNoticeId, Guid recipientUserId, string recipientName, string title, DateTimeOffset sentAt)
        => new()
        {
            SystemNoticeId = systemNoticeId,
            RecipientUserId = recipientUserId,
            RecipientName = Truncate(recipientName, RecipientNameMaxLength),
            Title = Truncate(title, TitleMaxLength),
            SentAt = sentAt,
        };

    private static string Truncate(string value, int max) => value.Length <= max ? value : value[..max];
}

public static class SystemNoticeDomainErrors
{
    public static readonly Error ContentRequired = new(
        "NONGNGHIEP.SYSTEM_NOTICE.CONTENT_REQUIRED", "Nội dung thông báo không được để trống.", ErrorType.BusinessRule);

    // THT-TB-02.
    public static readonly Error ContentTooLong = new(
        "NONGNGHIEP.SYSTEM_NOTICE.CONTENT_TOO_LONG", "Nội dung thông báo tối đa 1.000 ký tự, hãy rút gọn.", ErrorType.BusinessRule);

    public static readonly Error ContentInvalid = new(
        "NONGNGHIEP.SYSTEM_NOTICE.CONTENT_INVALID", "Nội dung thông báo không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error RecipientTypeInvalid = new(
        "NONGNGHIEP.SYSTEM_NOTICE.RECIPIENT_TYPE_INVALID", "Đối tượng nhận không hợp lệ.", ErrorType.BusinessRule);

    // THT-TB-01 (lúc lưu: kiểu vai trò, người dùng mà chưa chọn ai).
    public static readonly Error NoRecipient = new(
        "NONGNGHIEP.SYSTEM_NOTICE.NO_RECIPIENT", "Chưa có người nhận. Hãy chọn lại người nhận.", ErrorType.BusinessRule);

    // THT-TB-03.
    public static readonly Error AlreadySent = new(
        "NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT", "Thông báo đã được gửi rồi nên không sửa, không gửi lại được.", ErrorType.BusinessRule);
}
