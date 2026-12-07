using CoreAndSkill.Modules.NongNghiep.Application.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ProductionGroups;

// Hiện thực IProductionGroupRepository — KHÔNG SaveChanges. Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext. Phép kiểm trùng mã và đếm nơi dùng phải nhìn
// TOÀN đơn vị nên bỏ bộ lọc `HouseholdScope` (ADR-0179 quyết định 4.4) — mỗi chỗ một dòng chú thích.
internal sealed class EfProductionGroupRepository(NongNghiepDbContext db) : IProductionGroupRepository
{
    public async Task AddAsync(ProductionGroup group, CancellationToken ct)
        => await db.ProductionGroups.AddAsync(group, ct);

    public Task<ProductionGroup?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.ProductionGroups.FirstOrDefaultAsync(g => g.Id == id, ct);

    public void SetExpectedVersion(ProductionGroup group, uint version)
    {
        var entry = db.Entry(group);
        entry.Property(e => e.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        // Đánh dấu updated_at đổi để lượt sửa luôn UPDATE dòng (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public Task<bool> CodeTakenAsync(string code, Guid? excludeId, CancellationToken ct)
    {
        var key = CatalogEntity.ToCodeKey(code.Trim());
        return db.ProductionGroups
            .AsNoTracking()
            .IgnoreQueryFilters([HouseholdScopeFilters.FilterKey]) // phép kiểm trùng phải nhìn toàn đơn vị
            .AnyAsync(g => g.CodeKey == key && (excludeId == null || g.Id != excludeId), ct);
    }

    public Task<MainProductState?> FindMainProductAsync(Guid productId, CancellationToken ct)
        => db.AgriProducts
            .AsNoTracking()
            .Where(p => p.Id == productId)
            .Select(p => new MainProductState(p.CropSpeciesId, p.IsActive))
            .SingleOrDefaultAsync(ct);

    public Task<int> CountHouseholdsAsync(Guid groupId, CancellationToken ct)
        => db.Households
            .AsNoTracking()
            .IgnoreQueryFilters([HouseholdScopeFilters.FilterKey]) // đếm nơi dùng phải nhìn toàn đơn vị
            .CountAsync(h => h.ProductionGroupId == groupId, ct);
}
