using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Notices;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.NoticeHistory;

// Một dòng lịch sử gửi (LSTB-US-01): một người nhận, một kênh. Bản đầu chỉ `IN_APP` / `SYSTEM` / `SUCCESS` (ADR-0181 quyết định 7).
public sealed record NoticeLogDto(
    Guid Id,
    Guid? SystemNoticeId,
    string NoticeType,
    string Channel,
    Guid RecipientUserId,
    string RecipientName,
    string Title,
    string Status,
    string? ErrorReason,
    DateTimeOffset SentAt);

// Ba thẻ số (LSTB-BR-03): Đã gửi = Thành công + Thất bại, tính trên các dòng khớp khoảng thời gian đang áp. Thất bại luôn 0 ở bản đầu.
public sealed record NoticeLogSummaryDto(int Sent, int Success, int Failed);

public static class NoticeHistoryErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.NOTICE_LOG.NOT_FOUND", "Không tìm thấy dòng lịch sử thông báo.", ErrorType.NotFound);
}

public static class NoticeHistoryRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist = ["sentAt", "title", "recipientName", "channel", "status"];

    public const string DefaultSortBy = "sentAt";

    public const int SearchTextMaxLength = 100;
}

// Tiêu chí đã qua kiểm. `From`/`To`: ngày (giờ Việt Nam) đầu, cuối của khoảng thời gian gửi; hai đầu đều gồm.
public sealed record NoticeHistorySearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    DateOnly? From,
    DateOnly? To,
    string? Channel,
    string? NoticeType,
    string? Status);

public interface INoticeHistoryQueryService
{
    Task<PagedList<NoticeLogDto>> SearchAsync(NoticeHistorySearchCriteria criteria, CancellationToken ct);

    // Ba thẻ: chỉ áp khoảng thời gian (và kênh, loại) — KHÔNG áp bộ lọc trạng thái, ô tìm (LSTB-AC-01.1, 01.4).
    Task<NoticeLogSummaryDto> SummarizeAsync(NoticeHistorySearchCriteria criteria, CancellationToken ct);

    Task<NoticeLogDto?> FindByIdAsync(Guid id, CancellationToken ct);
}

// GET /api/v1/nong-nghiep/notice-history — docs/contracts/du-an/notice-history.md §1. Chỉ đọc (LSTB-BR-01).
public sealed record GetNoticeHistoryListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = true,
    string? SearchText = null,
    DateOnly? From = null,
    DateOnly? To = null,
    string? Channel = null,
    string? NoticeType = null,
    string? Status = null) : IQuery<PagedList<NoticeLogDto>>;

// GET /api/v1/nong-nghiep/notice-history/summary — §2. Ba thẻ số.
public sealed record GetNoticeHistorySummaryQuery(DateOnly? From = null, DateOnly? To = null, string? Channel = null, string? NoticeType = null) : IQuery<NoticeLogSummaryDto>;

// GET /api/v1/nong-nghiep/notice-history/{id} — §3.
public sealed record GetNoticeLogByIdQuery(Guid Id) : IQuery<NoticeLogDto>;

internal static class NoticeHistoryRuleSet
{
    public static void AddFilters<T>(
        AbstractValidator<T> validator, Func<T, DateOnly?> from, Func<T, DateOnly?> to, Func<T, string?> channel, Func<T, string?> noticeType)
    {
        validator.RuleFor(x => to(x))
            .Must((model, value) => value is null || from(model) is not { } start || value >= start).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("To");
        validator.RuleFor(x => channel(x))
            .Must(value => value is null || NoticeLogValues.Channels.Contains(value)).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("Channel");
        validator.RuleFor(x => noticeType(x))
            .Must(value => value is null || NoticeLogValues.Types.Contains(value)).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("NoticeType");
    }
}

internal sealed class GetNoticeHistoryListQueryValidator : AbstractValidator<GetNoticeHistoryListQuery>
{
    public GetNoticeHistoryListQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SortBy).Must(sortBy => sortBy is null || NoticeHistoryRules.SortByAllowlist.Contains(sortBy)).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(NoticeHistoryRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.Status).Must(status => status is null || NoticeLogValues.Statuses.Contains(status)).WithErrorCode(CommonErrors.Format.Code);
        NoticeHistoryRuleSet.AddFilters(this, x => x.From, x => x.To, x => x.Channel, x => x.NoticeType);
    }
}

internal sealed class GetNoticeHistorySummaryQueryValidator : AbstractValidator<GetNoticeHistorySummaryQuery>
{
    public GetNoticeHistorySummaryQueryValidator() => NoticeHistoryRuleSet.AddFilters(this, x => x.From, x => x.To, x => x.Channel, x => x.NoticeType);
}

internal sealed class GetNoticeHistoryListQueryHandler(INoticeHistoryQueryService history)
    : IRequestHandler<GetNoticeHistoryListQuery, Result<PagedList<NoticeLogDto>>>
{
    public async Task<Result<PagedList<NoticeLogDto>>> Handle(GetNoticeHistoryListQuery query, CancellationToken ct)
        => Result.Success(await history.SearchAsync(
            new NoticeHistorySearchCriteria(
                query.Page, query.PageSize, query.SortBy ?? NoticeHistoryRules.DefaultSortBy, query.SortDescending, query.SearchText, query.From, query.To, query.Channel, query.NoticeType, query.Status),
            ct));
}

internal sealed class GetNoticeHistorySummaryQueryHandler(INoticeHistoryQueryService history)
    : IRequestHandler<GetNoticeHistorySummaryQuery, Result<NoticeLogSummaryDto>>
{
    public async Task<Result<NoticeLogSummaryDto>> Handle(GetNoticeHistorySummaryQuery query, CancellationToken ct)
        => Result.Success(await history.SummarizeAsync(
            new NoticeHistorySearchCriteria(1, 1, NoticeHistoryRules.DefaultSortBy, true, null, query.From, query.To, query.Channel, query.NoticeType, null),
            ct));
}

internal sealed class GetNoticeLogByIdQueryHandler(INoticeHistoryQueryService history)
    : IRequestHandler<GetNoticeLogByIdQuery, Result<NoticeLogDto>>
{
    public async Task<Result<NoticeLogDto>> Handle(GetNoticeLogByIdQuery query, CancellationToken ct)
    {
        var log = await history.FindByIdAsync(query.Id, ct);
        return log is null ? Result.Failure<NoticeLogDto>(NoticeHistoryErrors.NotFound) : Result.Success(log);
    }
}
