using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.NoticeHistory;
using CoreAndSkill.Modules.NongNghiep.Domain.Notices;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.NoticeHistory;

// Hiện thực INoticeHistoryQueryService — chỉ đọc (LSTB-BR-01). Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext. Ngày lọc là ngày giờ Việt Nam (UTC+7), hai đầu đều gồm.
internal sealed class EfNoticeHistoryQueryService(NongNghiepDbContext db) : INoticeHistoryQueryService
{
    private static readonly TimeSpan VietnamOffset = TimeSpan.FromHours(7);

    public async Task<PagedList<NoticeLogDto>> SearchAsync(NoticeHistorySearchCriteria criteria, CancellationToken ct)
    {
        var logs = FilterAndOrder(criteria);

        var totalCount = await logs.CountAsync(ct);
        var rows = await Project(logs.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize)).ToListAsync(ct);

        return new PagedList<NoticeLogDto>
        {
            Items = rows,
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<NoticeLogSummaryDto> SummarizeAsync(NoticeHistorySearchCriteria criteria, CancellationToken ct)
    {
        // Ba thẻ: chỉ khoảng thời gian, kênh, loại — không trạng thái, không ô tìm (LSTB-AC-01.1, 01.4).
        var logs = ApplyFilters(db.NoticeLogs.AsNoTracking(), criteria with { SearchText = null, Status = null });

        var success = await logs.CountAsync(l => l.Status == NoticeLogValues.StatusSuccess, ct);
        var failed = await logs.CountAsync(l => l.Status == NoticeLogValues.StatusFailed, ct);
        return new NoticeLogSummaryDto(success + failed, success, failed);
    }

    public Task<NoticeLogDto?> FindByIdAsync(Guid id, CancellationToken ct)
        => Project(db.NoticeLogs.AsNoTracking().Where(l => l.Id == id)).FirstOrDefaultAsync(ct);

    private IQueryable<NoticeLog> FilterAndOrder(NoticeHistorySearchCriteria criteria)
    {
        var logs = ApplyFilters(db.NoticeLogs.AsNoTracking(), criteria);

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("title", false) => logs.OrderBy(l => l.Title).ThenBy(l => l.Id),
            ("title", true) => logs.OrderByDescending(l => l.Title).ThenBy(l => l.Id),
            ("recipientName", false) => logs.OrderBy(l => l.RecipientName).ThenBy(l => l.Id),
            ("recipientName", true) => logs.OrderByDescending(l => l.RecipientName).ThenBy(l => l.Id),
            ("channel", false) => logs.OrderBy(l => l.Channel).ThenBy(l => l.Id),
            ("channel", true) => logs.OrderByDescending(l => l.Channel).ThenBy(l => l.Id),
            ("status", false) => logs.OrderBy(l => l.Status).ThenBy(l => l.Id),
            ("status", true) => logs.OrderByDescending(l => l.Status).ThenBy(l => l.Id),
            (_, false) => logs.OrderBy(l => l.SentAt).ThenBy(l => l.Id),
            _ => logs.OrderByDescending(l => l.SentAt).ThenBy(l => l.Id),
        };
    }

    private static IQueryable<NoticeLog> ApplyFilters(IQueryable<NoticeLog> logs, NoticeHistorySearchCriteria criteria)
    {
        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            logs = logs.Where(l =>
                EF.Functions.ILike(EF.Functions.Unaccent(l.Title), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(l.RecipientName), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        if (criteria.From is { } from)
        {
            var start = new DateTimeOffset(from.ToDateTime(TimeOnly.MinValue), VietnamOffset);
            logs = logs.Where(l => l.SentAt >= start);
        }

        if (criteria.To is { } to)
        {
            var end = new DateTimeOffset(to.AddDays(1).ToDateTime(TimeOnly.MinValue), VietnamOffset);
            logs = logs.Where(l => l.SentAt < end);
        }

        if (criteria.Channel is { } channel)
            logs = logs.Where(l => l.Channel == channel);

        if (criteria.NoticeType is { } type)
            logs = logs.Where(l => l.NoticeType == type);

        if (criteria.Status is { } status)
            logs = logs.Where(l => l.Status == status);

        return logs;
    }

    private static IQueryable<NoticeLogDto> Project(IQueryable<NoticeLog> logs)
        => logs.Select(l => new NoticeLogDto(l.Id, l.SystemNoticeId, l.NoticeType, l.Channel, l.RecipientUserId, l.RecipientName, l.Title, l.Status, l.ErrorReason, l.SentAt));
}
