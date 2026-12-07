using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Stock;

// Repository và dịch vụ truy vấn riêng của kho nông sản (pha 5). KHÔNG SaveChanges ở repository. Bộ lọc đơn vị, xoá mềm áp tự động qua DbContext.

internal sealed class EfProductClassificationRepository(NongNghiepDbContext db) : IProductClassificationRepository
{
    public async Task AddAsync(ProductClassification node, CancellationToken ct) => await db.ProductClassifications.AddAsync(node, ct);

    public Task<ProductClassification?> FindByIdAsync(Guid id, CancellationToken ct) => db.ProductClassifications.FirstOrDefaultAsync(g => g.Id == id, ct);

    public void SetExpectedVersion(ProductClassification node, uint version) => VersionGuard.Expect(db, node, version, g => g.Version);

    public Task<bool> NameTakenAsync(Guid? parentId, string nameKey, Guid? excludeId, CancellationToken ct)
        => db.ProductClassifications.AsNoTracking().AnyAsync(g => g.ParentId == parentId && g.NameKey == nameKey && (excludeId == null || g.Id != excludeId), ct);

    public async Task<int> NextSortOrderAsync(Guid? parentId, CancellationToken ct)
    {
        var max = await db.ProductClassifications.AsNoTracking().Where(g => g.ParentId == parentId).MaxAsync(g => (int?)g.SortOrder, ct);
        return (max ?? 0) + ProductClassification.SortStep;
    }

    public async Task<IReadOnlyList<ProductClassification>> ListChildrenAsync(Guid parentId, CancellationToken ct)
        => await db.ProductClassifications.Where(g => g.ParentId == parentId).ToListAsync(ct);

    public async Task<(int BalanceCount, int DocumentLineCount)> CountUsageAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct)
    {
        var wanted = ids.ToList();
        var balances = await db.StockBalances.AsNoTracking().CountAsync(b => b.GradeId != null && wanted.Contains(b.GradeId.Value), ct);
        var lines = await db.StockDocumentLines.AsNoTracking().CountAsync(l => l.GradeId != null && wanted.Contains(l.GradeId.Value), ct);
        lines += await db.StocktakeLines.AsNoTracking().CountAsync(l => l.GradeId != null && wanted.Contains(l.GradeId.Value), ct);
        lines += await db.OpeningBalanceLines.AsNoTracking().CountAsync(l => l.GradeId != null && wanted.Contains(l.GradeId.Value), ct);
        return (balances, lines);
    }
}

internal sealed class EfProductClassificationQueryService(NongNghiepDbContext db) : IProductClassificationQueryService
{
    public async Task<IReadOnlyList<ProductClassificationDto>> ListAsync(bool activeOnly, bool leafOnly, CancellationToken ct)
    {
        var nodes = await db.ProductClassifications.AsNoTracking().ToListAsync(ct);
        var parentsWithChildren = nodes.Where(n => n.ParentId is not null).Select(n => n.ParentId!.Value).ToHashSet();
        var names = nodes.ToDictionary(n => n.Id, n => n.Name);

        var usedBalances = (await db.StockBalances.AsNoTracking().Where(b => b.GradeId != null).Select(b => b.GradeId!.Value).Distinct().ToListAsync(ct)).ToHashSet();
        var usedLines = (await db.StockDocumentLines.AsNoTracking().Where(l => l.GradeId != null).Select(l => l.GradeId!.Value).Distinct().ToListAsync(ct)).ToHashSet();
        usedLines.UnionWith(await db.StocktakeLines.AsNoTracking().Where(l => l.GradeId != null).Select(l => l.GradeId!.Value).Distinct().ToListAsync(ct));
        usedLines.UnionWith(await db.OpeningBalanceLines.AsNoTracking().Where(l => l.GradeId != null).Select(l => l.GradeId!.Value).Distinct().ToListAsync(ct));
        var used = usedBalances.Union(usedLines).ToHashSet();

        // Cây cha đứng trước con; trong cấp theo sortOrder rồi tên. Nút con mồ côi (cha đã xoá) không xuất hiện.
        var roots = nodes.Where(n => n.ParentId is null).OrderBy(n => n.SortOrder).ThenBy(n => n.Name, StringComparer.CurrentCultureIgnoreCase).ToList();
        var result = new List<ProductClassificationDto>();
        foreach (var root in roots)
        {
            var children = nodes.Where(n => n.ParentId == root.Id).OrderBy(n => n.SortOrder).ThenBy(n => n.Name, StringComparer.CurrentCultureIgnoreCase).ToList();
            foreach (var node in new[] { root }.Concat(children))
            {
                var isLeaf = !parentsWithChildren.Contains(node.Id);
                if ((activeOnly && !node.IsActive) || (leafOnly && !isLeaf))
                    continue;

                result.Add(new ProductClassificationDto(
                    node.Id,
                    node.ParentId,
                    node.ParentId is { } parent ? names.GetValueOrDefault(parent) : null,
                    node.Level,
                    node.Name,
                    node.IsActive,
                    node.SortOrder,
                    isLeaf,
                    used.Contains(node.Id),
                    node.CreatedAt,
                    node.CreatedBy,
                    node.UpdatedAt,
                    node.UpdatedBy,
                    StockQueryHelpers.VersionText(node.Version)));
            }
        }

        return result;
    }
}

// Phiếu thu mua COMPLETED còn số lượng chưa nhập kho (card produce-receipts.md §8). Bản ghi cấp nông hộ: bộ lọc HouseholdScope tự áp qua DbContext (tài khoản liên kết chỉ thấy hộ mình).
internal sealed class EfPurchaseSourceQueryService(NongNghiepDbContext db) : IPurchaseSourceQueryService
{
    public async Task<PagedList<PurchaseSourceDto>> SearchAsync(PurchaseSourceSearchCriteria criteria, CancellationToken ct)
    {
        var query = db.PurchaseOrders.AsNoTracking().Where(o => o.Status == PurchaseOrderStatus.Completed);
        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            query = query.Where(o => EF.Functions.ILike(o.Code, pattern, CatalogQueryFilters.EscapeCharacter) || EF.Functions.ILike(o.Name, pattern, CatalogQueryFilters.EscapeCharacter));
        }

        // Phiếu đã nhập đủ thì loại — lọc trong bộ nhớ trên trang rộng vì số đã nhập tính từ chứng từ kho; trang hiển thị lấy sau lọc.
        var orders = await query.OrderByDescending(o => o.CompletedAt).ThenBy(o => o.Id).Take(StockRules.BalanceMaxRows).ToListAsync(ct);
        var ids = orders.Select(o => o.Id).ToList();

        var subs = await db.PurchaseOrderSubProducts.AsNoTracking().Where(s => ids.Contains(s.PurchaseOrderId)).OrderBy(s => s.SortOrder).ToListAsync(ct);
        var statuses = new[] { StockDocStatuses.Draft, StockDocStatuses.PendingReceipt, StockDocStatuses.Posted };
        var receivedRows = await (from l in db.StockDocumentLines.AsNoTracking()
                                  join d in db.StockDocuments.AsNoTracking() on l.StockDocumentId equals d.Id
                                  where d.OriginType == StockOriginTypes.PurchaseOrder && d.OriginId != null && ids.Contains(d.OriginId.Value) && statuses.Contains(d.Status)
                                  select new { OrderId = d.OriginId!.Value, l.ItemId, l.BaseQuantity }).ToListAsync(ct);
        var received = receivedRows.GroupBy(r => (r.OrderId, r.ItemId)).ToDictionary(g => g.Key, g => g.Sum(r => r.BaseQuantity));

        var productIds = orders.Select(o => o.AgriProductId).Concat(subs.Select(s => s.AgriProductId)).Distinct().ToList();
        var products = await db.AgriProducts.AsNoTracking().Where(p => productIds.Contains(p.Id)).Select(p => new { p.Id, p.Code, p.Name, p.Unit }).ToDictionaryAsync(p => p.Id, ct);
        var householdIds = orders.Select(o => o.HouseholdId).Distinct().ToList();
        var households = await db.Households.AsNoTracking().Where(h => householdIds.Contains(h.Id)).ToDictionaryAsync(h => h.Id, h => h.Name, ct);

        var all = new List<PurchaseSourceDto>();
        foreach (var order in orders)
        {
            var totals = new List<(Guid Product, decimal Quantity)> { (order.AgriProductId, order.Quantity) };
            foreach (var sub in subs.Where(s => s.PurchaseOrderId == order.Id))
            {
                var index = totals.FindIndex(t => t.Product == sub.AgriProductId);
                if (index >= 0)
                    totals[index] = (totals[index].Product, totals[index].Quantity + sub.Quantity);
                else
                    totals.Add((sub.AgriProductId, sub.Quantity));
            }

            var lines = totals
                .Select(t =>
                {
                    products.TryGetValue(t.Product, out var product);
                    var got = received.GetValueOrDefault((order.Id, t.Product));
                    return new PurchaseSourceLineDto(t.Product, product?.Code ?? string.Empty, product?.Name ?? string.Empty, product?.Unit ?? order.Unit, t.Quantity, got, Math.Max(0m, t.Quantity - got));
                })
                .ToList();

            if (lines.All(l => l.RemainingQuantity <= 0m))
                continue;

            all.Add(new PurchaseSourceDto(
                order.Id, order.Code, order.Name, order.PurchaseDate, order.CompletedAt, order.HouseholdId, households.GetValueOrDefault(order.HouseholdId), order.ExpiryDate, lines));
        }

        return new PagedList<PurchaseSourceDto>
        {
            Items = [.. all.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize)],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = all.Count,
        };
    }
}
