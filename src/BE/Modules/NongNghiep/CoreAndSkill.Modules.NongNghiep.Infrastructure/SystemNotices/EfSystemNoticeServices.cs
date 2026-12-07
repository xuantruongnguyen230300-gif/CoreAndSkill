using System.Globalization;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Modules.NongNghiep.Application.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Application.SystemNotices;
using CoreAndSkill.Modules.NongNghiep.Domain.Notices;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.SystemNotices;

// Hiện thực ISystemNoticeRepository. Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext. KHÔNG SaveChanges.
internal sealed class EfSystemNoticeRepository(NongNghiepDbContext db, ITenantContext tenant) : EfCatalogRepository<SystemNotice>(db), ISystemNoticeRepository
{
    protected override IQueryable<SystemNotice> ForWrite() => Db.SystemNotices.Include(n => n.Recipients);

    // ADR-0181 quyết định 2.1: khoá dòng `FOR UPDATE` với điều kiện đơn vị tường minh (luật M6), RỒI nạp bằng EF. Phải chạy trong giao dịch của lệnh (TransactionBehavior): khoá giữ tới commit, nên lượt Gửi thứ hai
    // chờ ở đây, và khi vào được thì đọc lại thấy `SENT` (READ COMMITTED đọc lại dòng sau khi chờ khoá).
    public async Task<SystemNotice?> FindForSendAsync(Guid id, CancellationToken ct)
    {
        var tenantId = tenant.TenantId ?? throw new InvalidOperationException("Gửi thông báo cần ngữ cảnh đơn vị.");

        await Db.Database.ExecuteSqlInterpolatedAsync(
            $"SELECT id FROM nong_nghiep.system_notice WHERE id = {id} AND tenant_id = {tenantId} AND is_deleted = false FOR UPDATE",
            ct);

        return await ForWrite().FirstOrDefaultAsync(n => n.Id == id, ct);
    }

    public async Task AddLogsAsync(IReadOnlyCollection<NoticeLog> logs, CancellationToken ct)
        => await Db.NoticeLogs.AddRangeAsync(logs, ct);
}

// Hiện thực ISystemNoticeQueryService — chỉ đọc. Tên người nhận đọc qua seam IRoleQueryService, IUserQueryService của Core (module không đụng bảng của Core).
internal sealed class EfSystemNoticeQueryService(NongNghiepDbContext db, IUserQueryService users, IRoleQueryService roles) : ISystemNoticeQueryService
{
    private sealed record Row(
        Guid Id,
        string Code,
        string Title,
        string Content,
        string RecipientType,
        int RecipientCount,
        string Status,
        DateTimeOffset? SentAt,
        bool IsActive,
        DateTimeOffset? CreatedAt,
        string? CreatedBy,
        DateTimeOffset? UpdatedAt,
        string? UpdatedBy,
        uint Version);

    public async Task<PagedList<SystemNoticeDto>> SearchAsync(SystemNoticeSearchCriteria criteria, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        var totalCount = await ordered.CountAsync(ct);
        var page = await Project(ordered.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize)).ToListAsync(ct);

        return new PagedList<SystemNoticeDto>
        {
            Items = page.Select(r => ToDto(r, [])).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<SystemNoticeDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Project(db.SystemNotices.AsNoTracking().Where(n => n.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var links = await db.SystemNoticeRecipients.AsNoTracking().Where(r => r.SystemNoticeId == id).Select(r => new { r.RoleId, r.UserId }).ToListAsync(ct);
        var recipients = new List<NoticeRecipientDto>();

        var roleIds = links.Select(l => l.RoleId).OfType<Guid>().ToHashSet();
        if (roleIds.Count > 0)
        {
            var found = await roles.SearchAsync(new RoleSearchCriteria(1, 200, "name", false, null), ct);
            recipients.AddRange(found.Items.Where(r => roleIds.Contains(r.Id)).Select(r => new NoticeRecipientDto(r.Id, r.Name)));
        }

        var userIds = links.Select(l => l.UserId).OfType<Guid>().ToList();
        if (userIds.Count > 0)
        {
            var found = await users.SearchAsync(new UserSearchCriteria(1, userIds.Count, "fullName", false, null, null, null, userIds), ct);
            recipients.AddRange(found.Items.Select(u => new NoticeRecipientDto(u.Id, u.FullName)));
        }

        return ToDto(row, recipients);
    }

    public async Task<PagedList<RoleOptionDto>> SearchRoleOptionsAsync(string? searchText, int page, int pageSize, CancellationToken ct)
    {
        var found = await roles.SearchAsync(new RoleSearchCriteria(page, pageSize, "name", false, searchText), ct);
        return new PagedList<RoleOptionDto>
        {
            Items = found.Items.Select(r => new RoleOptionDto(r.Id, r.Name)).ToList(),
            Page = found.Page,
            PageSize = found.PageSize,
            TotalCount = found.TotalCount,
        };
    }

    public async Task<PagedList<UserOptionDto>> SearchUserOptionsAsync(string? searchText, int page, int pageSize, CancellationToken ct)
    {
        var found = await users.SearchAsync(new UserSearchCriteria(page, pageSize, "userName", false, searchText, null, "active"), ct);
        return new PagedList<UserOptionDto>
        {
            Items = found.Items.Select(u => new UserOptionDto(u.Id, u.UserName, u.FullName)).ToList(),
            Page = found.Page,
            PageSize = found.PageSize,
            TotalCount = found.TotalCount,
        };
    }

    // Tìm một phần trên Mã HOẶC Tiêu đề, không phân biệt hoa thường và dấu (THT-AC-01.2). Sắp xếp TRÊN THỰC THỂ rồi mới chiếu (EF không dịch được OrderBy trên bản ghi chiếu có truy vấn con). Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<SystemNotice> FilterAndOrder(SystemNoticeSearchCriteria criteria)
    {
        var notices = db.SystemNotices.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            notices = notices.Where(n =>
                EF.Functions.ILike(EF.Functions.Unaccent(n.Code), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(n.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        if (criteria.Status is { } status)
            notices = notices.Where(n => n.Status == status);

        if (criteria.IsActive is { } isActive)
            notices = notices.Where(n => n.IsActive == isActive);

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("title", false) => notices.OrderBy(n => n.Name).ThenBy(n => n.Id),
            ("title", true) => notices.OrderByDescending(n => n.Name).ThenBy(n => n.Id),
            ("status", false) => notices.OrderBy(n => n.Status).ThenBy(n => n.Code).ThenBy(n => n.Id),
            ("status", true) => notices.OrderByDescending(n => n.Status).ThenBy(n => n.Code).ThenBy(n => n.Id),
            ("sentAt", false) => notices.OrderBy(n => n.SentAt).ThenBy(n => n.Id),
            ("sentAt", true) => notices.OrderByDescending(n => n.SentAt).ThenBy(n => n.Id),
            ("isActive", false) => notices.OrderBy(n => n.IsActive).ThenBy(n => n.Code).ThenBy(n => n.Id),
            ("isActive", true) => notices.OrderByDescending(n => n.IsActive).ThenBy(n => n.Code).ThenBy(n => n.Id),
            (_, true) => notices.OrderByDescending(n => n.Code).ThenBy(n => n.Id),
            _ => notices.OrderBy(n => n.Code).ThenBy(n => n.Id),
        };
    }

    private IQueryable<Row> Project(IQueryable<SystemNotice> notices)
        => notices.Select(n => new Row(
            n.Id,
            n.Code,
            n.Name,
            n.Content,
            n.RecipientType,
            db.SystemNoticeRecipients.Count(r => r.SystemNoticeId == n.Id),
            n.Status,
            n.SentAt,
            n.IsActive,
            n.CreatedAt,
            n.CreatedBy,
            n.UpdatedAt,
            n.UpdatedBy,
            n.Version));

    private static SystemNoticeDto ToDto(Row r, IReadOnlyList<NoticeRecipientDto> recipients)
        => new(
            r.Id, r.Code, r.Title, r.Content, r.RecipientType, r.RecipientCount, recipients, r.Status, r.SentAt, r.IsActive, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy,
            r.Version.ToString(CultureInfo.InvariantCulture));
}
