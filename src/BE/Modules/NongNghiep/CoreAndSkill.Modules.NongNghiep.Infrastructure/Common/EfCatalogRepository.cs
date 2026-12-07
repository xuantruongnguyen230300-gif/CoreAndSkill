using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;

// Phần EF CHUNG của repository bảng danh mục — mỗi tài nguyên kế thừa và thêm câu hỏi riêng (đếm nơi dùng, nạp bảng con). Bộ lọc đơn vị và xoá mềm áp tự
// động qua DbContext: mọi truy vấn dưới đây chỉ thấy bản CHƯA XOÁ của đơn vị hiện hành. KHÔNG SaveChanges — giao dịch do TransactionBehavior quyết.
internal abstract class EfCatalogRepository<TEntity>(NongNghiepDbContext db) : ICatalogRepository<TEntity>
    where TEntity : CatalogEntity
{
    protected NongNghiepDbContext Db { get; } = db;

    // Truy vấn nạp bản ghi để GHI — lớp con thêm Include cho bảng con.
    protected virtual IQueryable<TEntity> ForWrite() => Db.Set<TEntity>();

    public async Task AddAsync(TEntity entity, CancellationToken ct)
        => await Db.Set<TEntity>().AddAsync(entity, ct);

    public Task<TEntity?> FindByIdAsync(Guid id, CancellationToken ct)
        => ForWrite().FirstOrDefaultAsync(e => e.Id == id, ct);

    public void SetExpectedVersion(TEntity entity, uint version)
    {
        var entry = Db.Entry(entity);
        entry.Property(e => e.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        // Đánh dấu updated_at đổi để lượt sửa luôn UPDATE dòng (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public Task<bool> CodeTakenAsync(string code, Guid? excludeId, CancellationToken ct)
    {
        // So theo CodeKey — cùng hàm với entity, nên "không phân biệt hoa thường, bỏ khoảng trắng hai đầu" khớp đúng chỉ mục duy nhất.
        var key = CatalogEntity.ToCodeKey(code.Trim());
        return Db.Set<TEntity>()
            .AsNoTracking()
            .AnyAsync(e => e.CodeKey == key && (excludeId == null || e.Id != excludeId), ct);
    }

    public async Task<IReadOnlyList<string>> FindTakenCodesAsync(IReadOnlyCollection<string> codes, CancellationToken ct)
    {
        if (codes.Count == 0)
            return [];

        var wantedKeys = codes.Select(code => CatalogEntity.ToCodeKey(code.Trim())).Distinct(StringComparer.Ordinal).ToList();

        var takenKeys = await Db.Set<TEntity>()
            .AsNoTracking()
            .Where(e => wantedKeys.Contains(e.CodeKey))
            .Select(e => e.CodeKey)
            .ToListAsync(ct);

        var taken = takenKeys.ToHashSet(StringComparer.Ordinal);
        return codes.Where(code => taken.Contains(CatalogEntity.ToCodeKey(code.Trim()))).ToList();
    }
}
