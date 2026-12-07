using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Stock;

// Các câu tra của handler lõi kho — đọc qua DbContext nên bộ lọc đơn vị, xoá mềm, phạm vi nông hộ/nhóm áp tự động (ADR-0180 quyết định 10).
internal sealed class EfStockLookup(NongNghiepDbContext db) : IStockLookup
{
    public async Task<IReadOnlyDictionary<(string ItemType, Guid Id), StockItemRef>> FindItemsAsync(
        string itemKind, IReadOnlyCollection<(string ItemType, Guid Id)> items, CancellationToken ct)
    {
        var result = new Dictionary<(string, Guid), StockItemRef>();

        List<Guid> IdsOf(string type) => [.. items.Where(i => i.ItemType == type).Select(i => i.Id)];
        if (items.Count == 0)
            return result;

        if (itemKind == StockItemKinds.Produce)
        {
            // Kho nông sản: mặt hàng là sản phẩm nông nghiệp (AGRI_PRODUCT); đơn vị gốc là đơn vị tính của sản phẩm.
            var products = IdsOf(StockItemTypes.AgriProduct);
            if (products.Count > 0)
            {
                foreach (var row in await db.AgriProducts.AsNoTracking().Where(v => products.Contains(v.Id))
                             .Select(v => new StockItemRef(StockItemTypes.AgriProduct, v.Id, v.Code, v.Name, v.Unit, v.IsActive)).ToListAsync(ct))
                {
                    result[(row.ItemType, row.Id)] = row;
                }
            }

            return result;
        }

        if (itemKind != StockItemKinds.Material)
            return result;

        var varieties = IdsOf(StockItemTypes.CropVariety);
        if (varieties.Count > 0)
        {
            foreach (var row in await db.CropVarieties.AsNoTracking().Where(v => varieties.Contains(v.Id))
                         .Select(v => new StockItemRef(StockItemTypes.CropVariety, v.Id, v.Code, v.Name, v.Unit, v.IsActive)).ToListAsync(ct))
            {
                result[(row.ItemType, row.Id)] = row;
            }
        }

        var pesticides = IdsOf(StockItemTypes.Pesticide);
        if (pesticides.Count > 0)
        {
            foreach (var row in await db.Pesticides.AsNoTracking().Where(v => pesticides.Contains(v.Id))
                         .Select(v => new StockItemRef(StockItemTypes.Pesticide, v.Id, v.Code, v.Name, v.Unit, v.IsActive)).ToListAsync(ct))
            {
                result[(row.ItemType, row.Id)] = row;
            }
        }

        var fertilizers = IdsOf(StockItemTypes.Fertilizer);
        if (fertilizers.Count > 0)
        {
            foreach (var row in await db.Fertilizers.AsNoTracking().Where(v => fertilizers.Contains(v.Id))
                         .Select(v => new StockItemRef(StockItemTypes.Fertilizer, v.Id, v.Code, v.Name, v.Unit, v.IsActive)).ToListAsync(ct))
            {
                result[(row.ItemType, row.Id)] = row;
            }
        }

        var equipment = IdsOf(StockItemTypes.Equipment);
        if (equipment.Count > 0)
        {
            foreach (var row in await db.EquipmentItems.AsNoTracking().Where(v => equipment.Contains(v.Id))
                         .Select(v => new StockItemRef(StockItemTypes.Equipment, v.Id, v.Code, v.Name, v.Unit, v.IsActive)).ToListAsync(ct))
            {
                result[(row.ItemType, row.Id)] = row;
            }
        }

        return result;
    }

    public async Task<IReadOnlyDictionary<Guid, WarehouseRef>> FindWarehousesAsync(string itemKind, IReadOnlyCollection<Guid> ids, CancellationToken ct)
    {
        if (ids.Count == 0)
            return new Dictionary<Guid, WarehouseRef>();

        var wanted = ids.ToList();
        return await db.Warehouses.AsNoTracking()
            .Where(w => w.ItemKind == itemKind && wanted.Contains(w.Id))
            .Select(w => new WarehouseRef(w.Id, w.Code, w.Name, w.ItemKind, w.WarehouseType, w.IsActive, w.ProductionGroupId))
            .ToDictionaryAsync(w => w.Id, ct);
    }

    public async Task<IReadOnlySet<Guid>> FindExistingSeasonsAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct)
    {
        if (ids.Count == 0)
            return new HashSet<Guid>();

        var wanted = ids.ToList();
        return (await db.Seasons.AsNoTracking().Where(s => wanted.Contains(s.Id)).Select(s => s.Id).ToListAsync(ct)).ToHashSet();
    }

    public Task<string?> FindProductionGroupNameAsync(Guid id, CancellationToken ct)
        => db.ProductionGroups.AsNoTracking().Where(g => g.Id == id).Select(g => (string?)g.Name).SingleOrDefaultAsync(ct);

    public async Task<IReadOnlyDictionary<StockDimension, DateOnly>> FindLotExpiriesAsync(IReadOnlyCollection<StockDimension> dimensions, CancellationToken ct)
    {
        var result = new Dictionary<StockDimension, DateOnly>();
        if (dimensions.Count == 0)
            return result;

        var warehouseIds = dimensions.Select(d => d.WarehouseId).Distinct().ToList();
        var itemIds = dimensions.Select(d => d.ItemId).Distinct().ToList();
        var rows = await db.StockBalances.AsNoTracking()
            .Where(b => warehouseIds.Contains(b.WarehouseId) && itemIds.Contains(b.ItemId) && b.ExpiryDate != null)
            .Select(b => new { b.WarehouseId, b.ItemType, b.ItemId, b.LotNo, b.SeasonId, b.GradeId, b.ExpiryDate })
            .ToListAsync(ct);

        var wanted = dimensions.ToHashSet();
        foreach (var row in rows)
        {
            var dimension = new StockDimension(row.WarehouseId, row.ItemType, row.ItemId, row.LotNo, row.SeasonId, row.GradeId);
            if (wanted.Contains(dimension))
                result[dimension] = row.ExpiryDate!.Value;
        }

        return result;
    }

    public async Task<IReadOnlySet<StockDimension>> FindNonZeroBalanceDimensionsAsync(Guid warehouseId, IReadOnlyCollection<Guid> itemIds, CancellationToken ct)
    {
        if (itemIds.Count == 0)
            return new HashSet<StockDimension>();

        var wanted = itemIds.ToList();
        var rows = await db.StockBalances.AsNoTracking()
            .Where(b => b.WarehouseId == warehouseId && wanted.Contains(b.ItemId) && b.Quantity != 0)
            .Select(b => new { b.WarehouseId, b.ItemType, b.ItemId, b.LotNo, b.SeasonId, b.GradeId })
            .ToListAsync(ct);
        return rows.Select(r => new StockDimension(r.WarehouseId, r.ItemType, r.ItemId, r.LotNo, r.SeasonId, r.GradeId)).ToHashSet();
    }

    public async Task<(int BalanceCount, int DocumentLineCount)> CountItemUsageAsync(string itemType, Guid itemId, CancellationToken ct)
    {
        var balances = await db.StockBalances.AsNoTracking().CountAsync(b => b.ItemType == itemType && b.ItemId == itemId, ct);
        var lines = await db.StockDocumentLines.AsNoTracking().CountAsync(l => l.ItemType == itemType && l.ItemId == itemId, ct);
        return (balances, lines);
    }

    public async Task<IReadOnlyDictionary<Guid, GradeRef>> FindGradesAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct)
    {
        if (ids.Count == 0)
            return new Dictionary<Guid, GradeRef>();

        var wanted = ids.ToList();
        var rows = await db.ProductClassifications.AsNoTracking()
            .Where(g => wanted.Contains(g.Id))
            .Select(g => new
            {
                g.Id,
                g.ParentId,
                g.Name,
                g.IsActive,
                HasChildren = db.ProductClassifications.Any(c => c.ParentId == g.Id),
            })
            .ToListAsync(ct);
        return rows.ToDictionary(r => r.Id, r => new GradeRef(r.Id, r.ParentId, r.Name, r.IsActive, !r.HasChildren));
    }

    public Task<bool> AnyActiveLeafGradeAsync(CancellationToken ct)
        => db.ProductClassifications.AsNoTracking().AnyAsync(g => g.IsActive && !db.ProductClassifications.Any(c => c.ParentId == g.Id), ct);

    public async Task<PurchaseSourceRef?> FindPurchaseSourceAsync(Guid id, CancellationToken ct)
    {
        var order = await db.PurchaseOrders.AsNoTracking()
            .Where(o => o.Id == id)
            .Select(o => new { o.Id, o.Code, o.Status, o.ExpiryDate, o.AgriProductId, o.Quantity })
            .FirstOrDefaultAsync(ct);
        if (order is null)
            return null;

        var subs = await db.PurchaseOrderSubProducts.AsNoTracking().Where(s => s.PurchaseOrderId == id).OrderBy(s => s.SortOrder).Select(s => new { s.AgriProductId, s.Quantity }).ToListAsync(ct);
        List<PurchaseSourceLine> lines = [new(order.AgriProductId, order.Quantity)];
        foreach (var sub in subs)
        {
            // Cùng một sản phẩm lặp ở chính và phụ thì cộng dồn số lượng nguồn.
            var existing = lines.FindIndex(l => l.AgriProductId == sub.AgriProductId);
            if (existing >= 0)
                lines[existing] = lines[existing] with { Quantity = lines[existing].Quantity + sub.Quantity };
            else
                lines.Add(new PurchaseSourceLine(sub.AgriProductId, sub.Quantity));
        }

        return new PurchaseSourceRef(order.Id, order.Code, order.Status == CoreAndSkill.Modules.NongNghiep.Domain.Procurement.PurchaseOrderStatus.Completed, order.ExpiryDate, lines);
    }

    public async Task<IReadOnlyDictionary<Guid, decimal>> SumReceivedFromPurchaseAsync(Guid purchaseOrderId, Guid? excludeDocumentId, CancellationToken ct)
    {
        var statuses = new[] { StockDocStatuses.Draft, StockDocStatuses.PendingReceipt, StockDocStatuses.Posted };
        var rows = await (from l in db.StockDocumentLines.AsNoTracking()
                          join d in db.StockDocuments.AsNoTracking() on l.StockDocumentId equals d.Id
                          where d.OriginType == StockOriginTypes.PurchaseOrder && d.OriginId == purchaseOrderId && statuses.Contains(d.Status) && d.Id != excludeDocumentId
                          select new { l.ItemId, l.BaseQuantity }).ToListAsync(ct);
        return rows.GroupBy(r => r.ItemId).ToDictionary(g => g.Key, g => g.Sum(r => r.BaseQuantity));
    }

    public Task<int> CountActivePhysicalWarehousesAsync(string itemKind, CancellationToken ct)
        => db.Warehouses.AsNoTracking().CountAsync(w => w.ItemKind == itemKind && w.IsActive && w.WarehouseType == WarehouseTypes.Physical, ct);
}

// Cấu hình kho: đọc có mặc định (đơn vị chưa mở màn cấu hình), ghi lần đầu tạo dòng.
internal sealed class EfWarehouseConfigStore(NongNghiepDbContext db) : IWarehouseConfigStore
{
    public async Task<WarehouseConfigBundle> LoadAsync(string itemKind, CancellationToken ct)
    {
        var config = await db.WarehouseConfigs.FirstOrDefaultAsync(c => c.ItemKind == itemKind, ct);
        var persisted = config is not null;
        config ??= WarehouseConfig.CreateDefault(itemKind);

        var rows = await db.DocumentNumberings.Where(n => n.ItemKind == itemKind).ToListAsync(ct);
        var numbering = NumberingDocTypes.All
            .Select(type => rows.FirstOrDefault(r => r.DocType == type) ?? DocumentNumbering.CreateDefault(itemKind, type))
            .ToList();

        return new WarehouseConfigBundle(config, numbering, persisted);
    }

    public void Add(WarehouseConfig config) => db.WarehouseConfigs.Add(config);

    public void Add(DocumentNumbering numbering) => db.DocumentNumberings.Add(numbering);

    public void SetExpectedVersion(WarehouseConfig config, uint version)
    {
        var entry = db.Entry(config);
        entry.Property(e => e.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — đánh dấu updated_at đổi để luôn UPDATE (như EfProductionGroupRepository).
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public Task<bool> HasPostedDocumentsAsync(string itemKind, CancellationToken ct)
        => db.StockDocuments.AsNoTracking().AnyAsync(d => d.ItemKind == itemKind && d.Status == StockDocStatuses.Posted, ct);

    public Task<bool> HasWarehousesAsync(string itemKind, CancellationToken ct)
        => db.Warehouses.AsNoTracking().AnyAsync(w => w.ItemKind == itemKind, ct);

    // Kho cấp nhóm của loại hàng đã có dòng tồn hay dòng chứng từ (NSCH-AC-01.3). Nhìn TOÀN đơn vị: kho cấp nhóm là bản ghi cấp nhóm, nhưng điều kiện khoá không phụ thuộc người gọi thấy nhóm nào.
    public Task<bool> HasGroupWarehouseWithActivityAsync(string itemKind, CancellationToken ct)
        => db.Warehouses.AsNoTracking().IgnoreQueryFilters([HouseholdScopeFilters.FilterKey]).AnyAsync(
            w => w.ItemKind == itemKind && w.ProductionGroupId != null
                && (db.StockBalances.Any(b => b.WarehouseId == w.Id) || db.StockDocumentLines.Any(l => l.WarehouseId == w.Id || l.CounterWarehouseId == w.Id)),
            ct);
}

// Cấp số chứng từ — ADR-0180 quyết định 4: MỘT câu `INSERT … ON CONFLICT … DO UPDATE … RETURNING` trên bảng đếm, trong giao dịch của lệnh tạo chứng từ. Giá trị đi qua lỗ nội suy (luật S31); điều kiện đơn
// vị tường minh trong câu (luật M6: cả vế `WHERE` của DO UPDATE). SQL thô không qua interceptor của EF nên câu tự ghi id, tenant_id và năm cột kiểm toán. Kỳ tính theo NGÀY CẤP giờ Việt Nam.
internal sealed class StockNumbering(NongNghiepDbContext db, ITenantContext tenant, ICurrentUser user, TimeProvider time) : IStockNumbering
{
    public async Task<string> NextDocNoAsync(string itemKind, string numberingDocType, CancellationToken ct)
    {
        var row = await db.DocumentNumberings.AsNoTracking().FirstOrDefaultAsync(n => n.ItemKind == itemKind && n.DocType == numberingDocType, ct)
            ?? DocumentNumbering.CreateDefault(itemKind, numberingDocType);

        return await NextAsync(SequenceKeys.For(itemKind, numberingDocType), row.ToRule(), ct);
    }

    public Task<string> NextWarehouseCodeAsync(string itemKind, WarehouseConfig config, CancellationToken ct)
    {
        var rule = new NumberFormatRule(config.WarehouseCodePrefix ?? "KHO", config.WarehouseCodeSeparator, config.WarehouseCodeDigits, false, null, null, null);
        return NextAsync(SequenceKeys.For(itemKind, SequenceKeys.Warehouse), rule, ct);
    }

    public Task<string> NextYearlyAsync(string itemKind, string sequenceKind, string prefix, CancellationToken ct)
        => NextAsync(SequenceKeys.For(itemKind, sequenceKind), DocumentNumberFormat.DefaultYearly(prefix), ct);

    public Task<string> NextRunningAsync(string sequenceKey, string prefix, CancellationToken ct)
        => NextAsync(sequenceKey, new NumberFormatRule(prefix, "-", 4, false, null, null, null), ct);

    // Dùng chung cho dịch vụ ghi sổ (phiếu sinh kèm) — cùng một câu cấp số.
    internal async Task<string> NextAsync(string sequenceKey, NumberFormatRule rule, CancellationToken ct)
    {
        if (db.Database.CurrentTransaction is null)
            throw new InvalidOperationException("Cấp số chứng từ phải chạy trong giao dịch của lệnh tạo chứng từ (TransactionBehavior).");

        var tenantId = tenant.TenantId ?? throw new InvalidOperationException("Cấp số chứng từ khi chưa có đơn vị hiện hành — lỗi lập trình.");
        var today = StockQueryHelpers.Today(time);
        var periodKey = DocumentNumberFormat.PeriodKey(rule.ResetEnabled, rule.ResetPeriod, today);
        var id = Guid.CreateVersion7();
        var by = user.UserName ?? "system";

        var values = await db.Database
            .SqlQuery<long>(
                $"""
                INSERT INTO nong_nghiep.document_sequence (id, tenant_id, sequence_key, period_key, last_value, created_by, updated_by, created_at, updated_at, is_deleted)
                VALUES ({id}, {tenantId}, {sequenceKey}, {periodKey}, 1, {by}, {by}, now(), now(), false)
                ON CONFLICT (tenant_id, sequence_key, period_key) WHERE is_deleted = false
                DO UPDATE SET last_value = document_sequence.last_value + 1, updated_at = now(), updated_by = {by}
                WHERE document_sequence.tenant_id = {tenantId}
                RETURNING last_value AS "Value"
                """)
            .ToListAsync(ct);

        return DocumentNumberFormat.Format(rule, today, values.Single());
    }
}
