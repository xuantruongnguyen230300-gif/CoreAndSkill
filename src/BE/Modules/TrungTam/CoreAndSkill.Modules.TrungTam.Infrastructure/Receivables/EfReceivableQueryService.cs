using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Modules.TrungTam.Application.Receivables;
using CoreAndSkill.Modules.TrungTam.Domain.Classes;
using CoreAndSkill.Modules.TrungTam.Domain.Receivables;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Text;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Receivables;

// Hiện thực IReceivableQueryService — chỉ đọc. "Đã thu", "còn nợ", "trạng thái" là số SUY RA (HP-BR-05, HP-BR-13): mọi truy vấn nối khoản với ghi
// danh, học sinh, lớp và một bảng tổng giao dịch thu GOM THEO KHOẢN (LEFT JOIN, khoản chưa có giao dịch thì Paid = 0) — một câu đếm, một câu lấy trang,
// một câu tổng, không N+1. Ba tổng của dải số liệu cộng trên CÙNG câu lọc nên luôn khớp danh sách. Bộ lọc đơn vị và xoá mềm áp tự động, kể cả trên
// các bảng join và bảng giao dịch (giao dịch đã huỷ không vào tổng).
internal sealed class EfReceivableQueryService(TrungTamDbContext db) : IReceivableQueryService
{
    // Hình dạng nối chung của mọi truy vấn: khoản + học sinh + lớp + tổng đã thu và số giao dịch của khoản.
    private sealed class Joined
    {
        public Receivable R { get; init; } = null!;
        public Student S { get; init; } = null!;
        public Class C { get; init; } = null!;
        public decimal Paid { get; init; }
        public int PaymentCount { get; init; }
    }

    private IQueryable<Joined> JoinedQuery()
    {
        var paidByReceivable = db.Payments
            .AsNoTracking()
            .GroupBy(p => p.ReceivableId)
            .Select(g => new { ReceivableId = g.Key, Paid = g.Sum(p => p.Amount), Count = g.Count() });

        return
            from r in db.Receivables.AsNoTracking()
            join e in db.Enrollments.AsNoTracking() on r.EnrollmentId equals e.Id
            join s in db.Students.AsNoTracking() on e.StudentId equals s.Id
            join c in db.Classes.AsNoTracking() on e.ClassId equals c.Id
            join p in paidByReceivable on r.Id equals p.ReceivableId into paidGroup
            from p in paidGroup.DefaultIfEmpty()
            select new Joined
            {
                R = r,
                S = s,
                C = c,
                Paid = (decimal?)p.Paid ?? 0m,
                PaymentCount = (int?)p.Count ?? 0,
            };
    }

    private IQueryable<Joined> Filtered(ReceivableFilter filter)
    {
        var query = JoinedQuery();

        if (filter.Month is { } month)
        {
            var first = new DateOnly(month.Year, month.Month, 1);
            query = query.Where(x => x.R.BillingMonth == first);
        }

        if (filter.ClassId is { } classId)
            query = query.Where(x => x.C.Id == classId);

        if (filter.StudentId is { } studentId)
            query = query.Where(x => x.S.Id == studentId);

        // Họ tên (không phân biệt hoa/thường và dấu) HOẶC mã tham chiếu (không phân biệt hoa/thường — HP-BR-10).
        if (!string.IsNullOrWhiteSpace(filter.SearchText))
        {
            var pattern = SqlLike.ContainsPattern(filter.SearchText.Trim());
            query = query.Where(x =>
                EF.Functions.ILike(EF.Functions.Unaccent(x.S.FullName), EF.Functions.Unaccent(pattern), SqlLike.EscapeCharacter)
                || EF.Functions.ILike(x.R.ReferenceCode, pattern, SqlLike.EscapeCharacter));
        }

        // Trạng thái suy ra (ReceivableRules.StatusOf): nhiều trạng thái là HOẶC; rỗng = không lọc.
        if (filter.Statuses.Count > 0)
        {
            var wantUnpaid = filter.Statuses.Contains(ReceivableRules.StatusUnpaid);
            var wantPartial = filter.Statuses.Contains(ReceivableRules.StatusPartial);
            var wantPaid = filter.Statuses.Contains(ReceivableRules.StatusPaid);

            query = query.Where(x =>
                (wantUnpaid && x.Paid < x.R.Amount && x.Paid <= 0)
                || (wantPartial && x.Paid > 0 && x.Paid < x.R.Amount)
                || (wantPaid && x.Paid >= x.R.Amount));
        }

        return query;
    }

    public async Task<PagedList<ReceivableDto>> SearchAsync(ReceivableSearchCriteria criteria, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        var totalCount = await ordered.CountAsync(ct);

        var rows = await ordered
            .Skip((criteria.Page - 1) * criteria.PageSize)
            .Take(criteria.PageSize)
            .Select(Projection)
            .ToListAsync(ct);

        return new PagedList<ReceivableDto>
        {
            Items = rows.Select(ToDto).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    // Đếm và duyệt CÙNG một bộ lọc (Filtered) và thứ tự (FilterAndOrder) với SearchAsync: xuất danh sách nợ theo đúng bộ lọc đang xem
    // (docs/contracts/exports.md §1).
    public Task<int> CountAsync(ReceivableFilter filter, CancellationToken ct)
        => Filtered(filter).CountAsync(ct);

    public IAsyncEnumerable<ReceivableDto> StreamAsync(ReceivableSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return ExportBatches.ReadAsync<ReceivableDto>(
            maxRows,
            async (skip, take, token) => ExportBatch.Of<ReceivableDto>((await ordered
                .Skip(skip)
                .Take(take)
                .Select(Projection)
                .ToListAsync(token))
                .Select(ToDto)
                .ToList()),
            ct);
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách và xuất. Page/PageSize không đọc ở đây.
    private IQueryable<Joined> FilterAndOrder(ReceivableSearchCriteria criteria)
    {
        var filtered = Filtered(criteria.Filter);

        // Tiêu chí phụ ổn định kết thúc ở khoá duy nhất Id — luật E28. "remaining" sắp theo phần còn nợ không âm.
        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("student", false) => filtered.OrderBy(x => x.S.FullName).ThenByDescending(x => x.R.BillingMonth).ThenBy(x => x.R.Id),
            ("student", true) => filtered.OrderByDescending(x => x.S.FullName).ThenByDescending(x => x.R.BillingMonth).ThenBy(x => x.R.Id),
            ("amount", false) => filtered.OrderBy(x => x.R.Amount).ThenBy(x => x.S.FullName).ThenBy(x => x.R.Id),
            ("amount", true) => filtered.OrderByDescending(x => x.R.Amount).ThenBy(x => x.S.FullName).ThenBy(x => x.R.Id),
            ("remaining", false) => filtered
                .OrderBy(x => x.R.Amount > x.Paid ? x.R.Amount - x.Paid : 0m).ThenBy(x => x.S.FullName).ThenBy(x => x.R.Id),
            ("remaining", true) => filtered
                .OrderByDescending(x => x.R.Amount > x.Paid ? x.R.Amount - x.Paid : 0m).ThenBy(x => x.S.FullName).ThenBy(x => x.R.Id),
            (_, true) => filtered.OrderByDescending(x => x.R.BillingMonth).ThenBy(x => x.S.FullName).ThenBy(x => x.R.Id),
            _ => filtered.OrderBy(x => x.R.BillingMonth).ThenBy(x => x.S.FullName).ThenBy(x => x.R.Id),
        };
    }

    public async Task<ReceivableTotalsDto> GetTotalsAsync(ReceivableFilter filter, CancellationToken ct)
    {
        var totals = await Filtered(filter)
            .GroupBy(_ => 1)
            .Select(g => new
            {
                Count = g.Count(),
                Amount = g.Sum(x => x.R.Amount),
                Paid = g.Sum(x => x.Paid),
                Remaining = g.Sum(x => x.R.Amount > x.Paid ? x.R.Amount - x.Paid : 0m),
            })
            .SingleOrDefaultAsync(ct);

        return totals is null
            ? new ReceivableTotalsDto(0, 0m, 0m, 0m)
            : new ReceivableTotalsDto(totals.Count, totals.Amount, totals.Paid, totals.Remaining);
    }

    // Cộng dồn theo học sinh trên CÙNG hình dạng nối với danh sách (JoinedQuery), nên khoản đã xoá mềm, giao dịch đã huỷ không vào số (TC-AC-06.4).
    // Chỉ khoản còn nợ > 0 (HP-BR-13); học sinh đã đóng đủ mọi khoản không có dòng. Tên lớp lấy khi chỉ còn nợ MỘT lớp (Min trên một giá trị).
    public async Task<IReadOnlyList<TopDebtorDto>> GetTopDebtorsAsync(int limit, CancellationToken ct)
    {
        var rows = await JoinedQuery()
            .Where(x => x.R.Amount > x.Paid)
            .GroupBy(x => new { x.S.Id, x.S.FullName })
            .Select(g => new
            {
                StudentId = g.Key.Id,
                StudentName = g.Key.FullName,
                ClassCount = g.Select(x => x.C.Id).Distinct().Count(),
                ClassName = g.Min(x => x.C.Name),
                OldestMonth = g.Min(x => x.R.BillingMonth),
                MonthCount = g.Select(x => x.R.BillingMonth).Distinct().Count(),
                Remaining = g.Sum(x => x.R.Amount - x.Paid),
            })
            .OrderByDescending(x => x.Remaining).ThenBy(x => x.StudentName).ThenBy(x => x.StudentId)
            .Take(limit)
            .ToListAsync(ct);

        return rows
            .Select(x => new TopDebtorDto(
                x.StudentId,
                x.StudentName,
                x.ClassCount,
                x.ClassCount == 1 ? x.ClassName : null,
                x.OldestMonth,
                x.MonthCount,
                x.Remaining))
            .ToList();
    }

    public async Task<ReceivableDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await JoinedQuery()
            .Where(x => x.R.Id == id)
            .Select(Projection)
            .SingleOrDefaultAsync(ct);

        return row is null ? null : ToDto(row);
    }

    // Phân biệt "không có khoản" (null) với "khoản chưa có giao dịch" (rỗng) bằng một phép kiểm tồn tại.
    public async Task<IReadOnlyList<PaymentDto>?> GetPaymentsAsync(Guid receivableId, CancellationToken ct)
    {
        if (!await db.Receivables.AsNoTracking().AnyAsync(r => r.Id == receivableId, ct))
            return null;

        // Giao dịch đã huỷ (xoá mềm) không trả — chúng chỉ còn ở nhật ký hoạt động (HP-AC-02.6). Mới nhất trước; Id là khoá duy nhất cuối (E28).
        var rows = await db.Payments
            .AsNoTracking()
            .Where(p => p.ReceivableId == receivableId)
            .OrderByDescending(p => p.PaidAt).ThenByDescending(p => p.CreatedAt).ThenByDescending(p => p.Id)
            .Select(p => new { p.Id, p.Amount, p.PaidAt, p.Source, p.ExternalTxnId, p.Note, p.CreatedBy, p.CreatedAt })
            .ToListAsync(ct);

        return rows
            .Select(p => new PaymentDto(
                p.Id,
                p.Amount,
                p.PaidAt,
                ReceivableRules.PaidDateOf(p.PaidAt),
                PaymentSourceCodes.ToCode(p.Source),
                p.ExternalTxnId,
                p.Note,
                p.CreatedBy,
                p.CreatedAt))
            .ToList();
    }

    public async Task<IReadOnlyList<ReceivableClassOptionDto>> GetClassOptionsAsync(CancellationToken ct)
    {
        // Name mang collation core.vi_vn nên OrderBy sắp đúng tiếng Việt; trần ReceivableRules.ClassOptionsLimit chỉ là lưới an toàn.
        var classes = await db.Classes
            .AsNoTracking()
            .OrderBy(c => c.Name).ThenBy(c => c.Id)
            .Take(ReceivableRules.ClassOptionsLimit)
            .Select(c => new { c.Id, c.Name, c.SubjectId })
            .ToListAsync(ct);

        if (classes.Count == 0)
            return [];

        var subjectIds = classes.Select(c => c.SubjectId).Distinct().ToList();
        var subjectNames = await db.Subjects
            .AsNoTracking()
            .Where(s => subjectIds.Contains(s.Id))
            .Select(s => new { s.Id, s.Name })
            .ToDictionaryAsync(s => s.Id, s => s.Name, ct);

        return classes
            .Select(c => new ReceivableClassOptionDto(c.Id, c.Name, subjectNames.GetValueOrDefault(c.SubjectId, string.Empty)))
            .ToList();
    }

    public async Task<IReadOnlyList<ReceivableStudentOptionDto>> SearchStudentOptionsAsync(
        string? searchText, int limit, CancellationToken ct)
    {
        var students = db.Students.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(searchText))
        {
            var pattern = SqlLike.ContainsPattern(searchText.Trim());
            students = students.Where(s => EF.Functions.ILike(
                EF.Functions.Unaccent(s.FullName), EF.Functions.Unaccent(pattern), SqlLike.EscapeCharacter));
        }

        return await students
            .OrderBy(s => s.FullName).ThenBy(s => s.Id)
            .Take(limit)
            .Select(s => new ReceivableStudentOptionDto(s.Id, s.FullName, s.BirthDate, s.SchoolClass))
            .ToListAsync(ct);
    }

    private sealed record Row(
        Guid Id,
        Guid EnrollmentId,
        Guid StudentId,
        string StudentName,
        Guid ClassId,
        string ClassName,
        DateOnly BillingMonth,
        decimal Amount,
        decimal Paid,
        string ReferenceCode,
        int PaymentCount,
        string? Note,
        DateTimeOffset? CreatedAt,
        uint Version);

    private static readonly System.Linq.Expressions.Expression<Func<Joined, Row>> Projection = x => new Row(
        x.R.Id,
        x.R.EnrollmentId,
        x.S.Id,
        x.S.FullName,
        x.C.Id,
        x.C.Name,
        x.R.BillingMonth,
        x.R.Amount,
        x.Paid,
        x.R.ReferenceCode,
        x.PaymentCount,
        x.R.Note,
        x.R.CreatedAt,
        x.R.Version);

    private static ReceivableDto ToDto(Row r)
        => new(
            r.Id,
            r.EnrollmentId,
            r.StudentId,
            r.StudentName,
            r.ClassId,
            r.ClassName,
            r.BillingMonth,
            r.Amount,
            r.Paid,
            ReceivableRules.RemainingOf(r.Amount, r.Paid),
            ReceivableRules.StatusOf(r.Amount, r.Paid),
            r.ReferenceCode,
            r.PaymentCount,
            r.Note,
            r.CreatedAt,
            r.Version.ToString(CultureInfo.InvariantCulture));
}
