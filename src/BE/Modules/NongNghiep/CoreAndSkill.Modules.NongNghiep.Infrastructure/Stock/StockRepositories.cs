using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseDiaries;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Stock;

// Repository của lõi kho — KHÔNG SaveChanges. Bộ lọc đơn vị, xoá mềm, phạm vi nhóm/nông hộ áp tự động qua DbContext.
internal static class VersionGuard
{
    // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua UPDATE và phép so token mất — đánh dấu updated_at đổi để luôn UPDATE.
    public static void Expect<TEntity>(NongNghiepDbContext db, TEntity entity, uint version, System.Linq.Expressions.Expression<Func<TEntity, uint>> versionProperty)
        where TEntity : class, CoreAndSkill.Core.Domain.Common.IAuditableEntity
    {
        var entry = db.Entry(entity);
        entry.Property(versionProperty).OriginalValue = version;
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }
}

internal sealed class EfWarehouseRepository(NongNghiepDbContext db) : IWarehouseRepository
{
    public async Task AddAsync(Warehouse warehouse, CancellationToken ct) => await db.Warehouses.AddAsync(warehouse, ct);

    public Task<Warehouse?> FindByIdAsync(string itemKind, Guid id, CancellationToken ct)
        => db.Warehouses.FirstOrDefaultAsync(w => w.Id == id && w.ItemKind == itemKind, ct);

    public void SetExpectedVersion(Warehouse warehouse, uint version) => VersionGuard.Expect(db, warehouse, version, w => w.Version);

    public Task<bool> CodeTakenAsync(string itemKind, string code, Guid? excludeId, CancellationToken ct)
    {
        var key = CatalogEntity.ToCodeKey(code.Trim());
        return db.Warehouses.AsNoTracking()
            .IgnoreQueryFilters([HouseholdScopeFilters.FilterKey]) // phép kiểm trùng mã kho phải nhìn toàn đơn vị, không chỉ nhóm của người gọi
            .AnyAsync(w => w.ItemKind == itemKind && w.CodeKey == key && (excludeId == null || w.Id != excludeId), ct);
    }

    public async Task<(int BalanceCount, int DocumentLineCount)> CountUsageAsync(Guid warehouseId, CancellationToken ct)
    {
        var balances = await db.StockBalances.AsNoTracking().CountAsync(b => b.WarehouseId == warehouseId, ct);
        var lines = await db.StockDocumentLines.AsNoTracking().CountAsync(l => l.WarehouseId == warehouseId || l.CounterWarehouseId == warehouseId, ct);
        return (balances, lines);
    }
}

internal sealed class EfStockDocumentRepository(NongNghiepDbContext db) : IStockDocumentRepository
{
    public async Task AddAsync(StockDocument document, CancellationToken ct) => await db.StockDocuments.AddAsync(document, ct);

    public Task<StockDocument?> FindByIdAsync(string itemKind, string docType, Guid id, CancellationToken ct)
        => db.StockDocuments.Include(d => d.Lines).FirstOrDefaultAsync(d => d.Id == id && d.ItemKind == itemKind && d.DocType == docType, ct);

    public void SetExpectedVersion(StockDocument document, uint version) => VersionGuard.Expect(db, document, version, d => d.Version);
}

internal sealed class EfOpeningStockRepository(NongNghiepDbContext db) : IOpeningStockRepository
{
    public async Task AddAsync(OpeningBalance opening, CancellationToken ct) => await db.OpeningBalances.AddAsync(opening, ct);

    public Task<OpeningBalance?> FindByIdAsync(string itemKind, Guid id, CancellationToken ct)
        => db.OpeningBalances.Include(o => o.Lines).FirstOrDefaultAsync(o => o.Id == id && o.ItemKind == itemKind, ct);

    public void SetExpectedVersion(OpeningBalance opening, uint version) => VersionGuard.Expect(db, opening, version, o => o.Version);

    public Task<bool> ExistsAsync(string itemKind, Guid warehouseId, int fiscalYear, CancellationToken ct)
        => db.OpeningBalances.AsNoTracking().AnyAsync(o => o.ItemKind == itemKind && o.WarehouseId == warehouseId && o.FiscalYear == fiscalYear, ct);

    public Task<bool> WarehouseHasPostedActivityAsync(Guid warehouseId, CancellationToken ct)
        => (from l in db.StockDocumentLines.AsNoTracking()
            join d in db.StockDocuments.AsNoTracking() on l.StockDocumentId equals d.Id
            where d.Status == StockDocStatuses.Posted && (l.WarehouseId == warehouseId || l.CounterWarehouseId == warehouseId)
            select l.Id).AnyAsync(ct);
}

internal sealed class EfStocktakeRepository(NongNghiepDbContext db) : IStocktakeRepository
{
    public async Task AddAsync(Stocktake stocktake, CancellationToken ct) => await db.Stocktakes.AddAsync(stocktake, ct);

    public Task<Stocktake?> FindByIdAsync(string itemKind, Guid id, CancellationToken ct)
        => db.Stocktakes.Include(s => s.Lines).FirstOrDefaultAsync(s => s.Id == id && s.ItemKind == itemKind, ct);

    public void SetExpectedVersion(Stocktake stocktake, uint version) => VersionGuard.Expect(db, stocktake, version, s => s.Version);

    public Task<string?> FindActiveDocNoAsync(Guid warehouseId, Guid? excludeId, CancellationToken ct)
        => db.Stocktakes.AsNoTracking()
            .Where(s => s.WarehouseId == warehouseId && s.Status == StocktakeStatuses.InProgress && (excludeId == null || s.Id != excludeId))
            .Select(s => (string?)s.DocNo)
            .FirstOrDefaultAsync(ct);
}

internal sealed class EfRequisitionRepository(NongNghiepDbContext db, ITenantContext tenant) : IRequisitionRepository
{
    public async Task AddAsync(MaterialRequisition requisition, CancellationToken ct) => await db.MaterialRequisitions.AddAsync(requisition, ct);

    // Khoá dòng phiếu rồi nạp (khoá TRƯỚC khi EF đọc nên đọc trạng thái đã commit mới nhất); điều kiện đơn vị tường minh (M6). Dòng khoá thuộc đơn vị hiện hành; phạm vi nông hộ áp ở câu nạp EF sau đó.
    public async Task<MaterialRequisition?> LockAndFindAsync(Guid id, CancellationToken ct)
    {
        if (db.Database.CurrentTransaction is null)
            throw new InvalidOperationException("Khoá phiếu yêu cầu cấp phát phải chạy trong giao dịch của lệnh (TransactionBehavior).");

        var tenantId = tenant.TenantId ?? throw new InvalidOperationException("Khoá phiếu khi chưa có đơn vị hiện hành — lỗi lập trình.");
        await db.Database.ExecuteSqlRawAsync("SET LOCAL lock_timeout = '5s'", ct);

        var locked = await db.Database
            .SqlQuery<Guid>($"SELECT id AS \"Value\" FROM nong_nghiep.material_requisition WHERE tenant_id = {tenantId} AND id = {id} AND is_deleted = false FOR UPDATE")
            .ToListAsync(ct);
        if (locked.Count == 0)
            return null;

        return await db.MaterialRequisitions.Include(r => r.Lines).FirstOrDefaultAsync(r => r.Id == id, ct);
    }

    public Task<RequisitionHouseholdState?> FindHouseholdAsync(Guid householdId, CancellationToken ct)
        => db.Households.AsNoTracking().Where(h => h.Id == householdId).Select(h => new RequisitionHouseholdState(h.Id, h.IsActive)).SingleOrDefaultAsync(ct);

    public Task<DiseaseDiary?> FindDiaryAsync(Guid diaryId, CancellationToken ct)
        => db.DiseaseDiaries.FirstOrDefaultAsync(d => d.Id == diaryId, ct);
}
