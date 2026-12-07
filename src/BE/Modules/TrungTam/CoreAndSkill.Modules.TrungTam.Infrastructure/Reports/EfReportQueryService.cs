using System.Data;
using CoreAndSkill.Modules.TrungTam.Application.Receivables;
using CoreAndSkill.Modules.TrungTam.Application.Reports;
using CoreAndSkill.Modules.TrungTam.Domain.Attendances;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Reports;

// Hiện thực IReportQueryService — chỉ đọc, không bảng riêng (TC-BR-01). Các câu truy vấn của trang chủ doanh thu chạy trong MỘT giao dịch chỉ đọc,
// REPEATABLE READ (PostgreSQL: một ảnh chụp dữ liệu cho cả giao dịch) — một lượt ghi chen giữa không làm các khối lệch nhau (TC-BR-02). Giao dịch phải
// bọc trong chiến lược thực thi của Core: DbContext có chiến lược thử lại thì mở giao dịch ngoài CreateExecutionStrategy().ExecuteAsync là ném lúc chạy.
// IUnitOfWork không dùng được ở đây — nó chạy READ COMMITTED và dành cho lệnh ghi. Điều kiện giữ cách này (nhật ký quyết định 2026-11-27): bọc trong chiến lược thực thi; SET TRANSACTION READ ONLY là câu đầu;
// CHỈ gọi từ handler truy vấn — trong một lệnh, IUnitOfWork đã giữ giao dịch trên kết nối dùng chung nên mở thêm là ném.
//
// Mọi khối nối khoản phải thu → ghi danh → học sinh → lớp (→ môn) bằng INNER JOIN như màn Học phí (EfReceivableQueryService.JoinedQuery), nên số của
// tháng M ở mọi khối bằng số của màn Học phí. Bộ lọc đơn vị và xoá mềm áp tự động trên mọi bảng, kể cả giao dịch thu đã huỷ (không vào tổng).
internal sealed class EfReportQueryService(TrungTamDbContext db) : IReportQueryService
{
    private sealed record MoneyRow(DateOnly Month, decimal Amount, decimal Paid, decimal Remaining);

    private sealed record AttendanceRow(DateOnly Date, int Present, int Total);

    private sealed record ClassPaidRow(Guid ClassId, string ClassName, Guid SubjectId, decimal Paid);

    // Một giao dịch thu chưa huỷ, đã nối tới lớp của ghi danh.
    private sealed class PaymentItem
    {
        public Guid ClassId { get; init; }
        public string ClassName { get; init; } = string.Empty;
        public Guid SubjectId { get; init; }
        public decimal Amount { get; init; }
    }

    public async Task<ReportOverviewDto> GetOverviewAsync(DateOnly month, CancellationToken ct)
    {
        var windowStart = month.AddMonths(-(ReportRules.MonthsInWindow - 1));
        var windowEnd = ReceivableRules.LastDayOfMonth(month);

        var strategy = db.Database.CreateExecutionStrategy();

        return await strategy.ExecuteAsync(async () =>
        {
            await using var transaction = await db.Database.BeginTransactionAsync(IsolationLevel.RepeatableRead, ct);

            // Phải đứng TRƯỚC câu truy vấn đầu tiên của giao dịch.
            await db.Database.ExecuteSqlRawAsync("SET TRANSACTION READ ONLY", ct);

            var studying = await db.Students.AsNoTracking().CountAsync(s => s.Status == StudentStatus.Studying, ct);
            var money = await ReadMoneyAsync(windowStart, month, ct);
            var attendance = await ReadAttendanceAsync(windowStart, windowEnd, ct);
            var bySubject = await ReadPaidBySubjectAsync(month, ct);
            var topClasses = await ReadTopClassesAsync(month, ct);
            var subjectNames = await ReadSubjectNamesAsync(topClasses.Select(c => c.SubjectId), ct);
            var subjects = await ReadSubjectsAsync(ct);

            await transaction.CommitAsync(ct);

            return Assemble(month, windowStart, studying, money, attendance, bySubject, topClasses, subjectNames, subjects);
        });
    }

    // Ba số tiền của từng tháng học phí trong cửa sổ: cộng trên cùng hình dạng nối với màn Học phí (khoản + giao dịch thu GOM THEO KHOẢN, LEFT JOIN).
    private async Task<List<MoneyRow>> ReadMoneyAsync(DateOnly first, DateOnly last, CancellationToken ct)
    {
        var paidByReceivable = db.Payments
            .AsNoTracking()
            .GroupBy(p => p.ReceivableId)
            .Select(g => new { ReceivableId = g.Key, Paid = g.Sum(p => p.Amount) });

        var joined =
            from r in db.Receivables.AsNoTracking()
            where r.BillingMonth >= first && r.BillingMonth <= last
            join e in db.Enrollments.AsNoTracking() on r.EnrollmentId equals e.Id
            join s in db.Students.AsNoTracking() on e.StudentId equals s.Id
            join c in db.Classes.AsNoTracking() on e.ClassId equals c.Id
            join p in paidByReceivable on r.Id equals p.ReceivableId into paidGroup
            from p in paidGroup.DefaultIfEmpty()
            select new { r.BillingMonth, r.Amount, Paid = (decimal?)p.Paid ?? 0m };

        return await joined
            .GroupBy(x => x.BillingMonth)
            .Select(g => new MoneyRow(
                g.Key,
                g.Sum(x => x.Amount),
                g.Sum(x => x.Paid),
                g.Sum(x => x.Amount > x.Paid ? x.Amount - x.Paid : 0m)))
            .ToListAsync(ct);
    }

    // Lượt điểm danh của mọi buổi có ngày trong cửa sổ, gom theo ngày buổi (tối đa vài trăm dòng); cộng về tháng ở bộ nhớ.
    private async Task<List<AttendanceRow>> ReadAttendanceAsync(DateOnly first, DateOnly last, CancellationToken ct)
        => await (
                from a in db.Attendances.AsNoTracking()
                join s in db.ClassSessions.AsNoTracking() on a.SessionId equals s.Id
                where s.SessionDate >= first && s.SessionDate <= last
                group a by s.SessionDate into g
                select new AttendanceRow(g.Key, g.Count(x => x.Status == AttendanceStatus.Present), g.Count()))
            .ToListAsync(ct);

    // Giao dịch thu chưa huỷ của các khoản thuộc tháng `month`, nối tới lớp.
    private IQueryable<PaymentItem> PaymentsOfMonth(DateOnly month)
        => from p in db.Payments.AsNoTracking()
           join r in db.Receivables.AsNoTracking() on p.ReceivableId equals r.Id
           where r.BillingMonth == month
           join e in db.Enrollments.AsNoTracking() on r.EnrollmentId equals e.Id
           join s in db.Students.AsNoTracking() on e.StudentId equals s.Id
           join c in db.Classes.AsNoTracking() on e.ClassId equals c.Id
           select new PaymentItem { ClassId = c.Id, ClassName = c.Name, SubjectId = c.SubjectId, Amount = p.Amount };

    // Q-61: nhóm theo môn HIỆN TẠI của lớp (theo id môn, không theo tên); chỉ phần > 0; giảm dần, hoà thì tên rồi id. Tên môn mang collation core.vi_vn.
    private async Task<List<ReportSubjectPaidDto>> ReadPaidBySubjectAsync(DateOnly month, CancellationToken ct)
        => await (
                from x in PaymentsOfMonth(month)
                join sb in db.Subjects.AsNoTracking() on x.SubjectId equals sb.Id
                group x by new { sb.Id, sb.Name } into g
                select new { g.Key.Id, g.Key.Name, Paid = g.Sum(v => v.Amount) })
            .Where(x => x.Paid > 0)
            .OrderByDescending(x => x.Paid).ThenBy(x => x.Name).ThenBy(x => x.Id)
            .Select(x => new ReportSubjectPaidDto(x.Id, x.Name, x.Paid))
            .ToListAsync(ct);

    // Q-62: tối đa 10 lớp đã thu > 0; giảm dần, hoà thì tên lớp tăng dần rồi id.
    private async Task<List<ClassPaidRow>> ReadTopClassesAsync(DateOnly month, CancellationToken ct)
        => await PaymentsOfMonth(month)
            .GroupBy(x => new { x.ClassId, x.ClassName, x.SubjectId })
            .Select(g => new { g.Key.ClassId, g.Key.ClassName, g.Key.SubjectId, Paid = g.Sum(v => v.Amount) })
            .Where(x => x.Paid > 0)
            .OrderByDescending(x => x.Paid).ThenBy(x => x.ClassName).ThenBy(x => x.ClassId)
            .Take(ReportRules.TopClassesLimit)
            .Select(x => new ClassPaidRow(x.ClassId, x.ClassName, x.SubjectId, x.Paid))
            .ToListAsync(ct);

    // Mọi môn chưa xoá (bộ lọc xoá mềm và đơn vị tự áp), không theo tháng; tên theo collation core.vi_vn rồi id — thứ tự FE dùng để gán màu môn.
    private async Task<List<ReportSubjectDto>> ReadSubjectsAsync(CancellationToken ct)
        => await db.Subjects
            .AsNoTracking()
            .OrderBy(s => s.Name).ThenBy(s => s.Id)
            .Select(s => new ReportSubjectDto(s.Id, s.Name))
            .ToListAsync(ct);

    private async Task<Dictionary<Guid, string>> ReadSubjectNamesAsync(IEnumerable<Guid> subjectIds, CancellationToken ct)
    {
        var ids = subjectIds.Distinct().ToList();
        if (ids.Count == 0)
            return [];

        return await db.Subjects
            .AsNoTracking()
            .Where(s => ids.Contains(s.Id))
            .Select(s => new { s.Id, s.Name })
            .ToDictionaryAsync(s => s.Id, s => s.Name, ct);
    }

    // Dựng đủ 12 tháng — tháng không có dòng nào là 0 · 0 · 0 và "chưa có dữ liệu" (TC-AC-04.3, TC-AC-04.4).
    private static ReportOverviewDto Assemble(
        DateOnly month,
        DateOnly windowStart,
        int studying,
        List<MoneyRow> money,
        List<AttendanceRow> attendance,
        List<ReportSubjectPaidDto> bySubject,
        List<ClassPaidRow> topClasses,
        Dictionary<Guid, string> subjectNames,
        List<ReportSubjectDto> subjects)
    {
        var moneyByMonth = money.ToDictionary(m => m.Month);

        var attendanceByMonth = attendance
            .GroupBy(a => new DateOnly(a.Date.Year, a.Date.Month, 1))
            .ToDictionary(g => g.Key, g => (Present: g.Sum(a => a.Present), Total: g.Sum(a => a.Total)));

        var months = Enumerable.Range(0, ReportRules.MonthsInWindow)
            .Select(i =>
            {
                var m = windowStart.AddMonths(i);
                moneyByMonth.TryGetValue(m, out var row);
                attendanceByMonth.TryGetValue(m, out var att);

                return new ReportMonthDto(
                    m,
                    row?.Amount ?? 0m,
                    row?.Paid ?? 0m,
                    row?.Remaining ?? 0m,
                    att.Present,
                    att.Total,
                    ReportRules.AttendanceRateOf(att.Present, att.Total));
            })
            .ToList();

        var classes = topClasses
            .Select(c => new ReportClassPaidDto(
                c.ClassId, c.ClassName, c.SubjectId, subjectNames.GetValueOrDefault(c.SubjectId, string.Empty), c.Paid))
            .ToList();

        return new ReportOverviewDto(month, studying, months, bySubject, classes, subjects);
    }
}
