using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.TrungTam.Application.Classes;
using CoreAndSkill.Modules.TrungTam.Application.Receivables;
using CoreAndSkill.Modules.TrungTam.Domain.Receivables;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Receivables;

internal sealed class EfReceivableRepository(TrungTamDbContext db) : IReceivableRepository
{
    // Ngoại lệ có tên của luật "repository không tự SaveChanges" (be-performance.md §2.1): lưu sớm, trong transaction của UnitOfWork, để hai lượt cùng tạo
    // phiếu thu một tháng — lượt thua vướng ux_receivable_tenant_enrollment_month_active — nhận false thay vì 500 ở commit. Vướng chỉ mục khác (mã
    // tham chiếu) đi tiếp ra 500.
    public async Task<bool> AddRangeAsync(IReadOnlyCollection<Receivable> receivables, CancellationToken ct)
    {
        db.Receivables.AddRange(receivables);
        return await UniqueViolations.TrySaveAsync(db, UniqueViolations.ReceivableMonthKey, ct);
    }

    // Bộ lọc đơn vị và xoá mềm áp tự động.
    public Task<Receivable?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.Receivables.FirstOrDefaultAsync(r => r.Id == id, ct);

    public void SetExpectedVersion(Receivable receivable, uint version)
    {
        var entry = db.Entry(receivable);
        entry.Property(r => r.Version).OriginalValue = version;
        entry.Property(r => r.UpdatedAt).IsModified = true;
    }

    // Khi chỉ giao dịch thu đổi (ghi nhận, đánh dấu, huỷ), dòng receivable không có cột nào đổi, EF bỏ qua câu UPDATE và phép so token xmin cũng mất.
    // Đánh dấu updated_at đổi để lượt ghi luôn UPDATE dòng khoản (và AuditInterceptor ghi lại người sửa, giờ sửa): hai lượt đọc cùng một phiên bản
    // khoản thì lượt commit sau nhận DbUpdateConcurrencyException thay vì cùng vượt số còn lại.
    public void GuardAgainstConcurrentWrite(Receivable receivable)
        => db.Entry(receivable).Property(r => r.UpdatedAt).IsModified = true;

    public async Task<decimal> GetPaidTotalAsync(Guid receivableId, CancellationToken ct)
        => await db.Payments
            .AsNoTracking()
            .Where(p => p.ReceivableId == receivableId)
            .SumAsync(p => (decimal?)p.Amount, ct) ?? 0m;

    public Task<int> CountPaymentsAsync(Guid receivableId, CancellationToken ct)
        => db.Payments.AsNoTracking().CountAsync(p => p.ReceivableId == receivableId, ct);

    public async Task AddPaymentAsync(Payment payment, CancellationToken ct)
        => await db.Payments.AddAsync(payment, ct);

    public Task<Payment?> FindPaymentAsync(Guid receivableId, Guid paymentId, CancellationToken ct)
        => db.Payments.FirstOrDefaultAsync(p => p.Id == paymentId && p.ReceivableId == receivableId, ct);

    public Task<bool> ClassExistsAsync(Guid classId, CancellationToken ct)
        => db.Classes.AsNoTracking().AnyAsync(c => c.Id == classId, ct);

    // Hiệu lực trong tháng M = ngày vào <= ngày cuối tháng M và (chưa có ngày ra hoặc ngày ra >= ngày đầu tháng M). Cờ HasReceivable là một phép
    // EXISTS gắn vào cùng câu truy vấn — không N+1.
    public async Task<IReadOnlyList<BillingEnrollment>> GetBillingEnrollmentsAsync(DateOnly month, Guid? classId, CancellationToken ct)
    {
        var first = new DateOnly(month.Year, month.Month, 1);
        var last = new DateOnly(month.Year, month.Month, DateTime.DaysInMonth(month.Year, month.Month));

        var enrollments = db.Enrollments
            .AsNoTracking()
            .Where(e => e.StartDate <= last && (e.EndDate == null || e.EndDate >= first));

        if (classId is { } id)
            enrollments = enrollments.Where(e => e.ClassId == id);

        return await enrollments
            .OrderBy(e => e.Id)
            .Select(e => new BillingEnrollment(
                e.Id,
                e.ClassId,
                db.Receivables.Any(r => r.EnrollmentId == e.Id && r.BillingMonth == first)))
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyList<BillingClass>> GetBillingClassesAsync(IReadOnlyCollection<Guid> classIds, CancellationToken ct)
    {
        if (classIds.Count == 0)
            return [];

        var ids = classIds.ToList();

        var classes = await db.Classes
            .AsNoTracking()
            .Where(c => ids.Contains(c.Id))
            .OrderBy(c => c.Name).ThenBy(c => c.Id)
            .Select(c => new { c.Id, c.Name, c.StartDate, c.EndDate })
            .ToListAsync(ct);

        var fees = (await db.ClassFees
                .AsNoTracking()
                .Where(f => ids.Contains(f.ClassId))
                .Select(f => new { f.ClassId, f.FeeMonth, f.Amount })
                .ToListAsync(ct))
            .ToLookup(f => f.ClassId, f => new ClassFeeDto(f.FeeMonth, f.Amount));

        return classes
            .Select(c => new BillingClass(c.Id, c.Name, c.StartDate, c.EndDate, fees[c.Id].ToList()))
            .ToList();
    }

    // HP-BR-10: mã của khoản đã xoá mềm vẫn tính là đã dùng — chỉ bỏ bộ lọc xoá mềm, GIỮ bộ lọc đơn vị (unique của index là theo đơn vị).
    public async Task<IReadOnlySet<string>> GetUsedReferenceCodesAsync(IReadOnlyCollection<string> codes, CancellationToken ct)
    {
        var list = codes.ToList();

        var used = await db.Receivables
            .AsNoTracking()
            .IgnoreQueryFilters([CoreQueryFilters.SoftDeleteKey])
            .Where(r => list.Contains(r.ReferenceCode))
            .Select(r => r.ReferenceCode)
            .ToListAsync(ct);

        return used.ToHashSet(StringComparer.Ordinal);
    }
}
