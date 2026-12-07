using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Notifications;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Notices;
using FluentValidation;
using MediatR;
using ICoreNotificationPublisher = CoreAndSkill.Core.Application.Notifications.INotificationPublisher;

namespace CoreAndSkill.Modules.NongNghiep.Application.SystemNotices;

// POST /api/v1/nong-nghiep/system-notices — docs/contracts/du-an/system-notices.md §3. *Lưu nháp*: kênh luôn là Hệ thống; nội dung chữ thuần ≤ 1.000 (THT-BR-06). Với kiểu `ALL`, `RecipientIds` bị bỏ.
public sealed record CreateSystemNoticeCommand(
    string Code,
    string Title,
    string Content,
    string RecipientType,
    IReadOnlyList<Guid>? RecipientIds,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/system-notices/{id} — §4. Nháp: sửa mọi ô. Đã gửi: chỉ `IsActive` đổi được (THT-AC-04.1), ô khác đổi giá trị là ALREADY_SENT.
public sealed record UpdateSystemNoticeCommand(
    Guid Id,
    string Code,
    string Title,
    string Content,
    string RecipientType,
    IReadOnlyList<Guid>? RecipientIds,
    bool IsActive,
    string? Version) : ICommand;

// DELETE /api/v1/nong-nghiep/system-notices/{id} — §5. Chỉ bản nháp.
public sealed record DeleteSystemNoticeCommand(Guid Id) : ICommand;

// POST /api/v1/nong-nghiep/system-notices/{id}/send — §6. Gửi NGAY trong một giao dịch (ADR-0181 quyết định 2): hoặc mọi người nhận và mọi dòng lịch sử cùng có, hoặc không gì cả.
public sealed record SendSystemNoticeCommand(Guid Id) : ICommand<SendNoticeResultDto>;

public sealed record SendNoticeResultDto(int RecipientCount, DateTimeOffset SentAt);

internal static class SystemNoticeRowRules
{
    public static void Add<T>(
        AbstractValidator<T> validator,
        Func<T, string> code,
        Func<T, string> title,
        Func<T, string> content,
        Func<T, string> recipientType)
    {
        validator.RuleFor(x => code(x)).CodeRules().OverridePropertyName("Code");

        validator.RuleFor(x => title(x))
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(CatalogRules.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("Title");

        // THT-AC-02.6, THT-TB-02: nội dung bắt buộc, tối đa 1.000 ký tự (đo trên chuỗi như người dùng gửi).
        validator.RuleFor(x => content(x))
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(SystemNotice.ContentMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("Content");

        validator.RuleFor(x => recipientType(x))
            .Cascade(CascadeMode.Stop)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .Must(value => NoticeRecipientTypes.Choices.Contains(value)).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("RecipientType");
    }
}

internal sealed class CreateSystemNoticeCommandValidator : AbstractValidator<CreateSystemNoticeCommand>
{
    public CreateSystemNoticeCommandValidator() => SystemNoticeRowRules.Add(this, x => x.Code, x => x.Title, x => x.Content, x => x.RecipientType);
}

internal sealed class UpdateSystemNoticeCommandValidator : AbstractValidator<UpdateSystemNoticeCommand>
{
    public UpdateSystemNoticeCommandValidator() => SystemNoticeRowRules.Add(this, x => x.Code, x => x.Title, x => x.Content, x => x.RecipientType);
}

internal static class SystemNoticeChecks
{
    // Người nhận có thật trong đơn vị (THT-AC-02.3, 02.4): vai trò tồn tại; người dùng tồn tại VÀ đang Hoạt động. Mọi dữ liệu người dùng, vai trò đọc qua seam của Core — module không đụng bảng của Core.
    public static async Task<Error?> CheckRecipientsAsync(
        IUserQueryService users, IRoleQueryService roles, string? recipientType, IReadOnlyList<Guid>? recipientIds, CancellationToken ct)
    {
        if (!NoticeRecipientTypes.Choices.TryNormalize(recipientType, out var type) || type == NoticeRecipientTypes.All)
            return null;

        var ids = (recipientIds ?? []).Where(id => id != Guid.Empty).Distinct().ToList();
        if (ids.Count == 0 || ids.Count > SystemNotice.MaxRecipients)
            return null; // rỗng / quá trần: entity báo NO_RECIPIENT, CONTENT_INVALID

        if (type == NoticeRecipientTypes.Role)
        {
            var found = await roles.FindExistingIdsAsync(ids, ct);
            return found.Count == ids.Count ? null : SystemNoticeErrors.RecipientNotFound;
        }

        var activeUsers = await users.SearchAsync(new UserSearchCriteria(1, ids.Count, "userName", false, null, null, "active", ids), ct);
        return activeUsers.Items.Count == ids.Count ? null : SystemNoticeErrors.RecipientNotFound;
    }

    public static SystemNoticeContent ToContent(string? code, string? title, string? content, string? recipientType, IReadOnlyList<Guid>? ids, bool isActive)
        => new(code, title, content, recipientType, ids ?? [], isActive);
}

internal sealed class CreateSystemNoticeCommandHandler(ISystemNoticeRepository notices, IUserQueryService users, IRoleQueryService roles, IAuditTrail audit)
    : IRequestHandler<CreateSystemNoticeCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateSystemNoticeCommand command, CancellationToken ct)
    {
        var content = SystemNoticeChecks.ToContent(command.Code, command.Title, command.Content, command.RecipientType, command.RecipientIds, command.IsActive);
        var created = SystemNotice.Create(content);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(SystemNoticeRules.AtField(created.Error!));

        var missing = await SystemNoticeChecks.CheckRecipientsAsync(users, roles, command.RecipientType, command.RecipientIds, ct);
        if (missing is not null)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("RecipientIds", missing));

        var notice = created.Value;

        // CH-BR-05: mã duy nhất trong đơn vị trên các bản chưa xoá, không phân biệt hoa thường.
        if (await notices.CodeTakenAsync(notice.Code, null, ct))
            return Result.Failure<CreatedIdDto>(CatalogFailures.CodeTaken("Code", notice.Code));

        await notices.AddAsync(notice, ct);
        audit.Record(CatalogAudit.Of(SystemNoticeRules.AuditSlug, CatalogAudit.Create, notice.Id, notice.Code, new { code = notice.Code, title = notice.Title, recipientType = notice.RecipientType }));
        return Result.Success(new CreatedIdDto(notice.Id));
    }
}

internal sealed class UpdateSystemNoticeCommandHandler(ISystemNoticeRepository notices, IUserQueryService users, IRoleQueryService roles, IAuditTrail audit)
    : IRequestHandler<UpdateSystemNoticeCommand, Result>
{
    public async Task<Result> Handle(UpdateSystemNoticeCommand command, CancellationToken ct)
    {
        var notice = await notices.FindByIdAsync(command.Id, ct);
        if (notice is null)
            return Result.Failure(SystemNoticeErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        notices.SetExpectedVersion(notice, version);

        var content = SystemNoticeChecks.ToContent(command.Code, command.Title, command.Content, command.RecipientType, command.RecipientIds, command.IsActive);

        if (notice.IsSent)
        {
            // THT-BR-04, THT-AC-03.6: đã gửi thì khoá nội dung và người nhận; chỉ bật tắt Hoạt động.
            var requested = SystemNotice.SignatureOfContent(content);
            if (requested.IsFailure)
                return Result.Failure(SystemNoticeRules.AtField(requested.Error!));

            if (requested.Value != notice.LockedSignature())
                return Result.Failure(SystemNoticeDomainErrors.AlreadySent);

            notice.SetActive(command.IsActive);
        }
        else
        {
            var missing = await SystemNoticeChecks.CheckRecipientsAsync(users, roles, command.RecipientType, command.RecipientIds, ct);
            if (missing is not null)
                return Result.Failure(CatalogFailures.At("RecipientIds", missing));

            var updated = notice.UpdateDraft(content);
            if (updated.IsFailure)
                return Result.Failure(SystemNoticeRules.AtField(updated.Error!));

            if (await notices.CodeTakenAsync(notice.Code, notice.Id, ct))
                return Result.Failure(CatalogFailures.CodeTaken("Code", notice.Code));
        }

        audit.Record(CatalogAudit.Of(
            SystemNoticeRules.AuditSlug, CatalogAudit.Update, notice.Id, notice.Code, new { code = notice.Code, title = notice.Title, status = notice.Status, isActive = notice.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteSystemNoticeCommandHandler(ISystemNoticeRepository notices, IAuditTrail audit)
    : IRequestHandler<DeleteSystemNoticeCommand, Result>
{
    public async Task<Result> Handle(DeleteSystemNoticeCommand command, CancellationToken ct)
    {
        var notice = await notices.FindByIdAsync(command.Id, ct);
        if (notice is null)
            return Result.Failure(SystemNoticeErrors.NotFound);

        // THT-AC-04.2: thông báo đã gửi không xoá (còn Lịch sử), chỉ ngừng hoạt động.
        var removed = notice.RemoveDraft();
        if (removed.IsFailure)
            return removed;

        audit.Record(CatalogAudit.Of(SystemNoticeRules.AuditSlug, CatalogAudit.Delete, notice.Id, notice.Code, new { code = notice.Code, title = notice.Title }));
        return Result.Success();
    }
}

// Gửi thông báo — ADR-0181 quyết định 2. Lệnh chạy trong MỘT giao dịch của TransactionBehavior: khoá dòng, dựng tập người nhận, gọi bên gửi tập trung của Core, thêm dòng lịch sử, đánh dấu Đã gửi. Bên gửi trả lỗi thì
// handler trả lỗi đó nên cả giao dịch huỷ — không dòng thông báo của Core, không dòng lịch sử, thông báo vẫn là Nháp (THT-AC-03.7).
internal sealed class SendSystemNoticeCommandHandler(
    ISystemNoticeRepository notices,
    IUserQueryService users,
    ICoreNotificationPublisher publisher,
    TimeProvider time,
    IAuditTrail audit)
    : IRequestHandler<SendSystemNoticeCommand, Result<SendNoticeResultDto>>
{
    public async Task<Result<SendNoticeResultDto>> Handle(SendSystemNoticeCommand command, CancellationToken ct)
    {
        // 1. Khoá dòng FOR UPDATE rồi nạp lại: hai lượt Gửi đồng thời chỉ gửi một lần, lượt sau thấy Đã gửi (THT-AC-03.5).
        var notice = await notices.FindForSendAsync(command.Id, ct);
        if (notice is null)
            return Result.Failure<SendNoticeResultDto>(SystemNoticeErrors.NotFound);

        if (notice.IsSent)
            return Result.Failure<SendNoticeResultDto>(SystemNoticeDomainErrors.AlreadySent);

        // 2. Tập người nhận: người dùng Hoạt động của đơn vị theo kiểu người nhận (THT-BR-02), qua seam đọc của Core.
        var recipients = await ResolveRecipientsAsync(notice, ct);
        if (recipients.Count == 0)
            return Result.Failure<SendNoticeResultDto>(SystemNoticeDomainErrors.NoRecipient);

        // 3. Bên gửi tập trung: mã + tham số theo tên, kênh trong ứng dụng; câu hiển thị là việc của FE (ADR-0181 quyết định 4).
        var draft = new NotificationDraft(
            SystemNoticeRules.NotificationCode,
            new Dictionary<string, string> { [SystemNoticeRules.TitleParam] = notice.Title, [SystemNoticeRules.ContentParam] = notice.Content },
            [.. recipients.Keys],
            SystemNoticeRules.ModuleKey,
            NotificationChannels.InApp);

        var published = await publisher.PublishAsync(draft, ct);
        if (published.IsFailure)
            return Result.Failure<SendNoticeResultDto>(published.Error!);

        // 4. Mỗi người nhận một dòng lịch sử `IN_APP` / `SUCCESS` (THT-BR-05); đặt SentAt, khoá nội dung (THT-BR-04).
        var now = time.GetUtcNow();
        await notices.AddLogsAsync([.. recipients.Select(pair => NoticeLog.Success(notice.Id, pair.Key, pair.Value, notice.Title, now))], ct);

        var sent = notice.MarkSent(now);
        if (sent.IsFailure)
            return Result.Failure<SendNoticeResultDto>(sent.Error!);

        audit.Record(CatalogAudit.Of(SystemNoticeRules.AuditSlug, SystemNoticeRules.SendAction, notice.Id, notice.Code, new { code = notice.Code, recipientType = notice.RecipientType, recipients = recipients.Count }));
        return Result.Success(new SendNoticeResultDto(recipients.Count, now));
    }

    // id → họ tên của người nhận, không trùng. `ALL`: mọi người dùng Hoạt động; `ROLE`: người dùng Hoạt động mang MỘT TRONG các vai trò; `USER`: các người dùng được chọn mà còn Hoạt động (người đã bị khoá sau khi soạn bị bỏ).
    private async Task<Dictionary<Guid, string>> ResolveRecipientsAsync(SystemNotice notice, CancellationToken ct)
    {
        var result = new Dictionary<Guid, string>();
        var ids = notice.Recipients.Where(r => !r.IsDeleted).ToList();

        switch (notice.RecipientType)
        {
            case NoticeRecipientTypes.All:
                await Collect(new UserSearchCriteria(1, 1, "userName", false, null, null, "active"));
                break;

            case NoticeRecipientTypes.Role:
                foreach (var roleId in ids.Select(r => r.RoleId).OfType<Guid>().Distinct())
                    await Collect(new UserSearchCriteria(1, 1, "userName", false, null, roleId, "active"));

                break;

            case NoticeRecipientTypes.User:
                var wanted = ids.Select(r => r.UserId).OfType<Guid>().Distinct().ToList();
                if (wanted.Count > 0)
                {
                    var found = await users.SearchAsync(new UserSearchCriteria(1, wanted.Count, "userName", false, null, null, "active", wanted), ct);
                    foreach (var user in found.Items)
                        result[user.Id] = user.FullName;
                }

                break;
        }

        return result;

        async Task Collect(UserSearchCriteria criteria)
        {
            await foreach (var user in users.StreamAsync(criteria, SystemNoticeRules.MaxSendRecipients, ct))
                result[user.Id] = user.FullName;
        }
    }
}
