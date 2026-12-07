using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.PriceBank;

// KHÔNG SaveChanges: giao dịch do TransactionBehavior quyết (docs/quy-uoc/be-cqrs-handler.md §3.1). Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
internal sealed class EfPriceBankRepository(NongNghiepDbContext db) : IPriceBankRepository
{
    public async Task AddAsync(PriceBankItem item, CancellationToken ct)
        => await db.PriceBankItems.AddAsync(item, ct);

    public Task<PriceBankItem?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.PriceBankItems.FirstOrDefaultAsync(p => p.Id == id, ct);

    public void SetExpectedVersion(PriceBankItem item, uint version)
    {
        var entry = db.Entry(item);
        entry.Property(p => p.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        // Đánh dấu updated_at đổi để lượt sửa luôn UPDATE dòng (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(p => p.UpdatedAt).IsModified = true;
    }

    public Task<bool> HasPriceAsync(string materialGroup, Guid materialId, CancellationToken ct)
        => db.PriceBankItems.AsNoTracking().AnyAsync(p => p.MaterialType == materialGroup && p.MaterialId == materialId, ct);
}

// Tra vật tư đa hình của Ngân hàng giá qua truy vấn một nhóm (PriceMaterialRows).
internal sealed class EfPriceMaterialReader(NongNghiepDbContext db) : IPriceMaterialReader
{
    public async Task<PriceMaterialRef?> FindAsync(string materialGroup, Guid materialId, CancellationToken ct)
    {
        var row = await PriceMaterialRows.Query(db, materialGroup)
            .Where(m => m.Id == materialId)
            .Select(m => new { m.Id, m.IsActive })
            .SingleOrDefaultAsync(ct);

        return row is null ? null : new PriceMaterialRef(row.Id, row.IsActive);
    }

    public async Task<PriceMaterialRef?> FindByCodeAsync(string materialGroup, string code, CancellationToken ct)
    {
        // So theo CodeKey — cùng hàm với entity, nên "không phân biệt hoa thường, bỏ khoảng trắng hai đầu" khớp đúng chỉ mục duy nhất của danh mục.
        var key = CatalogEntity.ToCodeKey(code.Trim());
        var row = await PriceMaterialRows.Query(db, materialGroup)
            .Where(m => m.CodeKey == key)
            .Select(m => new { m.Id, m.IsActive })
            .SingleOrDefaultAsync(ct);

        return row is null ? null : new PriceMaterialRef(row.Id, row.IsActive);
    }
}

internal sealed class EfPriceBankUsage(NongNghiepDbContext db) : IPriceBankUsage
{
    public Task<int> CountAsync(string materialGroup, Guid materialId, CancellationToken ct)
        => db.PriceBankItems.AsNoTracking().CountAsync(p => p.MaterialType == materialGroup && p.MaterialId == materialId, ct);
}
