using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.InputSuppliers;
using CoreAndSkill.Modules.NongNghiep.Domain.InputSuppliers;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.InputSuppliers;

internal sealed class EfInputSupplierRepository(NongNghiepDbContext db) : EfCatalogRepository<InputSupplier>(db), IInputSupplierRepository
{
    public async Task<InputSupplierUsage> GetUsageAsync(Guid supplierId, CancellationToken ct)
    {
        // Thuốc và phân bón chưa xoá trỏ tới doanh nghiệp — kể cả bản Ngừng hoạt động.
        var pesticideCount = await Db.Pesticides.AsNoTracking().CountAsync(p => p.SupplierId == supplierId, ct);
        var fertilizerCount = await Db.Fertilizers.AsNoTracking().CountAsync(f => f.SupplierId == supplierId, ct);

        return new InputSupplierUsage(pesticideCount, fertilizerCount);
    }
}

// Tra doanh nghiệp vật tư cha cho thuốc và phân bón (TBV-BR-02, PB-BR-02).
internal sealed class EfInputSupplierLookup(NongNghiepDbContext db) : IInputSupplierLookup
{
    public async Task<ParentState?> FindAsync(Guid supplierId, CancellationToken ct)
    {
        var active = await db.InputSuppliers
            .AsNoTracking()
            .Where(s => s.Id == supplierId)
            .Select(s => (bool?)s.IsActive)
            .SingleOrDefaultAsync(ct);

        return active is null ? null : new ParentState(active.Value);
    }
}
