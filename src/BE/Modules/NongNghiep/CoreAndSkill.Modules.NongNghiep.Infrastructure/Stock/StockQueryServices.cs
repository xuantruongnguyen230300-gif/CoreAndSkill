using System.Globalization;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Attachments;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Stock;

internal static class StockQueryHelpers
{
    // Ngày hôm nay theo giờ Việt Nam (SeasonLaunching là internal của Application nên module tính lại bằng cùng độ lệch).
    public static DateOnly Today(TimeProvider time) => DateOnly.FromDateTime(time.GetUtcNow().ToOffset(SeasonRules.LocalOffset).DateTime);

    public static string VersionText(uint version) => version.ToString(CultureInfo.InvariantCulture);

    public static IQueryable<TEntity> Page<TEntity>(IQueryable<TEntity> query, int page, int pageSize) => query.Skip((page - 1) * pageSize).Take(pageSize);
}

// Tên phân loại sản phẩm (và tên mục cha) theo id — MỘT truy vấn cho cả trang; nút đã xoá mềm vẫn hiện tên (chứng từ cũ giữ nguyên).
internal static class StockGradeNames
{
    public static async Task<IReadOnlyDictionary<Guid, (string Name, string? ParentName)>> LoadAsync(NongNghiepDbContext db, IEnumerable<Guid?> ids, CancellationToken ct)
    {
        var wanted = ids.OfType<Guid>().Distinct().ToList();
        if (wanted.Count == 0)
            return new Dictionary<Guid, (string, string?)>();

        var nodes = await db.ProductClassifications.AsNoTracking().IgnoreQueryFilters().Where(g => wanted.Contains(g.Id)).Select(g => new { g.Id, g.Name, g.ParentId }).ToListAsync(ct);
        var parentIds = nodes.Select(n => n.ParentId).OfType<Guid>().Distinct().ToList();
        var parents = parentIds.Count == 0
            ? []
            : await db.ProductClassifications.AsNoTracking().IgnoreQueryFilters().Where(g => parentIds.Contains(g.Id)).ToDictionaryAsync(g => g.Id, g => g.Name, ct);
        return nodes.ToDictionary(n => n.Id, n => (n.Name, n.ParentId is { } p ? parents.GetValueOrDefault(p) : null));
    }

    public static (string? Name, string? Parent) Of(IReadOnlyDictionary<Guid, (string Name, string? ParentName)> names, Guid? id)
        => id is { } g && names.TryGetValue(g, out var found) ? (found.Name, found.ParentName) : (null, null);
}

// Hiện thực IWarehouseQueryService — chỉ đọc. Người phụ trách đọc bằng MỘT lần FindByIdsAsync cho cả trang (như EfHouseholdQueryService).
internal sealed class EfWarehouseQueryService(
    NongNghiepDbContext db, IAdministrativeUnitCatalog catalog, IUserLookupService users, IStockLookup lookup, TimeProvider time) : IWarehouseQueryService
{
    public async Task<PagedList<WarehouseDto>> SearchAsync(WarehouseSearchCriteria criteria, CancellationToken ct)
    {
        var query = db.Warehouses.AsNoTracking().Where(w => w.ItemKind == criteria.ItemKind);

        if (criteria.IsActive is { } active)
            query = query.Where(w => w.IsActive == active);

        if (criteria.ResponsibleUserId is { } user)
            query = query.Where(w => w.ResponsibleUserId == user);

        if (criteria.ProductionGroupId is { } group)
            query = query.Where(w => w.ProductionGroupId == group);

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            query = query.Where(w =>
                EF.Functions.ILike(EF.Functions.Unaccent(w.Code), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(w.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        query = (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => query.OrderBy(w => w.Name).ThenBy(w => w.Id),
            ("name", true) => query.OrderByDescending(w => w.Name).ThenBy(w => w.Id),
            ("isActive", false) => query.OrderBy(w => w.IsActive).ThenBy(w => w.Id),
            ("isActive", true) => query.OrderByDescending(w => w.IsActive).ThenBy(w => w.Id),
            ("createdAt", false) => query.OrderBy(w => w.CreatedAt).ThenBy(w => w.Id),
            ("createdAt", true) => query.OrderByDescending(w => w.CreatedAt).ThenBy(w => w.Id),
            (_, false) => query.OrderBy(w => w.Code).ThenBy(w => w.Id),
            _ => query.OrderByDescending(w => w.Code).ThenBy(w => w.Id),
        };

        var totalCount = await query.CountAsync(ct);
        var page = await StockQueryHelpers.Page(query, criteria.Page, criteria.PageSize).ToListAsync(ct);

        return new PagedList<WarehouseDto>
        {
            Items = await ToDtosAsync(page, ct),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<WarehouseDto?> FindByIdAsync(string itemKind, Guid id, CancellationToken ct)
    {
        var warehouse = await db.Warehouses.AsNoTracking().FirstOrDefaultAsync(w => w.Id == id && w.ItemKind == itemKind, ct);
        return warehouse is null ? null : (await ToDtosAsync([warehouse], ct))[0];
    }

    private async Task<IReadOnlyList<WarehouseDto>> ToDtosAsync(IReadOnlyList<Warehouse> warehouses, CancellationToken ct)
    {
        if (warehouses.Count == 0)
            return [];

        var ids = warehouses.Select(w => w.Id).ToList();
        var userIds = warehouses.Select(w => w.ResponsibleUserId).OfType<Guid>().Distinct().ToList();
        var groupIds = warehouses.Select(w => w.ProductionGroupId).OfType<Guid>().Distinct().ToList();

        var userNames = userIds.Count == 0 ? [] : (await users.FindByIdsAsync(userIds, ct)).ToDictionary(u => u.Id, u => u.FullName);
        var groupNames = groupIds.Count == 0 ? [] : await db.ProductionGroups.AsNoTracking().Where(g => groupIds.Contains(g.Id)).ToDictionaryAsync(g => g.Id, g => g.Name, ct);
        var withStock = (await db.StockBalances.AsNoTracking().Where(b => ids.Contains(b.WarehouseId) && b.Quantity != 0).Select(b => b.WarehouseId).Distinct().ToListAsync(ct)).ToHashSet();

        return [.. warehouses.Select(w => new WarehouseDto(
            w.Id,
            w.ItemKind,
            w.Code,
            w.Name,
            w.WarehouseType,
            w.ProductionGroupId,
            w.ProductionGroupId is { } g && groupNames.TryGetValue(g, out var groupName) ? groupName : null,
            w.ProvinceCode is null
                ? null
                : AddressResolver.ToDto(CoreAndSkill.Modules.NongNghiep.Domain.Addresses.AdministrativeAddress.Create(w.ProvinceCode, w.ProvinceName, w.WardCode, w.WardName, w.AddressDetail).Value, catalog),
            w.ResponsibleUserId,
            w.ResponsibleUserId is { } u && userNames.TryGetValue(u, out var userName) ? userName : null,
            w.AreaM2,
            w.CapacityTons,
            w.Description,
            w.IsActive,
            withStock.Contains(w.Id),
            w.CreatedAt,
            w.CreatedBy,
            w.UpdatedAt,
            w.UpdatedBy,
            StockQueryHelpers.VersionText(w.Version)))];
    }

    public async Task<IReadOnlyList<StockBalanceDto>?> ListBalancesAsync(
        string itemKind, Guid warehouseId, string? itemType, Guid? itemId, string? lotNo, Guid? seasonId, Guid? gradeId, bool positiveOnly, CancellationToken ct)
    {
        if (!await db.Warehouses.AsNoTracking().AnyAsync(w => w.Id == warehouseId && w.ItemKind == itemKind, ct))
            return null;

        var query = db.StockBalances.AsNoTracking().Where(b => b.WarehouseId == warehouseId);
        if (itemType is not null)
            query = query.Where(b => b.ItemType == itemType);

        if (itemId is { } item)
            query = query.Where(b => b.ItemId == item);

        if (!string.IsNullOrWhiteSpace(lotNo))
        {
            var lot = lotNo.Trim();
            query = query.Where(b => b.LotNo == lot);
        }

        if (seasonId is { } season)
            query = query.Where(b => b.SeasonId == season);

        if (gradeId is { } grade)
            query = query.Where(b => b.GradeId == grade);

        query = positiveOnly ? query.Where(b => b.Quantity > 0) : query.Where(b => b.Quantity != 0);

        var rows = await query.OrderBy(b => b.ItemId).ThenBy(b => b.LotNo).Take(StockRules.BalanceMaxRows).ToListAsync(ct);
        var gradeNames = await StockGradeNames.LoadAsync(db, rows.Select(r => r.GradeId), ct);
        var items = await lookup.FindItemsAsync(itemKind, [.. rows.Select(r => (r.ItemType, r.ItemId)).Distinct()], ct);
        var config = await db.WarehouseConfigs.AsNoTracking().FirstOrDefaultAsync(c => c.ItemKind == itemKind, ct);
        var soonLimit = config is { TrackExpiry: true, ExpiryWarningDays: { } days } ? StockQueryHelpers.Today(time).AddDays(days) : (DateOnly?)null;

        return [.. rows
            .Select(r =>
            {
                items.TryGetValue((r.ItemType, r.ItemId), out var item1);
                var (gradeName, gradeParent) = StockGradeNames.Of(gradeNames, r.GradeId);
                return new StockBalanceDto(
                    r.WarehouseId, r.ItemType, r.ItemId, item1?.Code ?? string.Empty, item1?.Name ?? string.Empty, item1?.BaseUnit ?? string.Empty, r.LotNo, r.ExpiryDate,
                    soonLimit is { } limit && r.ExpiryDate is { } expiry && expiry <= limit, r.SeasonId, r.Quantity, r.GradeId, gradeName, gradeParent);
            })
            .OrderBy(b => b.ItemCode, StringComparer.OrdinalIgnoreCase)
            .ThenBy(b => b.LotNo, StringComparer.Ordinal)];
    }

    public async Task<IReadOnlyList<StocktakeBookLineDto>?> ListBookDataAsync(string itemKind, Guid warehouseId, string? itemType, CancellationToken ct)
    {
        var balances = await ListBalancesAsync(itemKind, warehouseId, itemType, null, null, null, null, positiveOnly: false, ct);
        return balances?.Select(b => new StocktakeBookLineDto(b.ItemType, b.ItemId, b.ItemCode, b.ItemName, b.BaseUnit, b.LotNo, b.ExpiryDate, b.SeasonId, b.Quantity, b.GradeId, b.GradeName, b.GradeParentName)).ToList();
    }
}

internal sealed class EfStockDocumentQueryService(NongNghiepDbContext db, ICurrentUser currentUser, IUserLookupService users, IDocumentAttachments attachments) : IStockDocumentQueryService
{
    public async Task<PagedList<StockDocumentDto>> SearchAsync(StockDocumentSearchCriteria criteria, CancellationToken ct)
    {
        var query = db.StockDocuments.AsNoTracking().Where(d => d.ItemKind == criteria.ItemKind && d.DocType == criteria.DocType);

        if (criteria.BusinessTypes.Count > 0)
        {
            var types = criteria.BusinessTypes;
            query = query.Where(d => types.Contains(d.BusinessType));
        }

        if (criteria.Statuses.Count > 0)
        {
            var statuses = criteria.Statuses;
            query = query.Where(d => statuses.Contains(d.Status));
        }

        if (criteria.DocDateFrom is { } from)
            query = query.Where(d => d.DocDate >= from);

        if (criteria.DocDateTo is { } to)
            query = query.Where(d => d.DocDate <= to);

        if (criteria.IsSystemGenerated is { } system)
            query = query.Where(d => d.IsSystemGenerated == system);

        if (criteria.WarehouseId is { } warehouse)
            query = query.Where(d => db.StockDocumentLines.Any(l => l.StockDocumentId == d.Id && (l.WarehouseId == warehouse || l.CounterWarehouseId == warehouse)));

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            query = query.Where(d => EF.Functions.ILike(d.DocNo, pattern, CatalogQueryFilters.EscapeCharacter));
        }

        query = (criteria.SortBy, criteria.SortDescending) switch
        {
            ("docNo", false) => query.OrderBy(d => d.DocNo).ThenBy(d => d.Id),
            ("docNo", true) => query.OrderByDescending(d => d.DocNo).ThenBy(d => d.Id),
            ("businessType", false) => query.OrderBy(d => d.BusinessType).ThenBy(d => d.Id),
            ("businessType", true) => query.OrderByDescending(d => d.BusinessType).ThenBy(d => d.Id),
            ("status", false) => query.OrderBy(d => d.Status).ThenBy(d => d.Id),
            ("status", true) => query.OrderByDescending(d => d.Status).ThenBy(d => d.Id),
            ("lineCount", false) => query.OrderBy(d => db.StockDocumentLines.Count(l => l.StockDocumentId == d.Id)).ThenBy(d => d.Id),
            ("lineCount", true) => query.OrderByDescending(d => db.StockDocumentLines.Count(l => l.StockDocumentId == d.Id)).ThenBy(d => d.Id),
            ("createdAt", false) => query.OrderBy(d => d.CreatedAt).ThenBy(d => d.Id),
            ("createdAt", true) => query.OrderByDescending(d => d.CreatedAt).ThenBy(d => d.Id),
            (_, false) => query.OrderBy(d => d.DocDate).ThenBy(d => d.DocNo).ThenBy(d => d.Id),
            _ => query.OrderByDescending(d => d.DocDate).ThenByDescending(d => d.DocNo).ThenBy(d => d.Id),
        };

        var totalCount = await query.CountAsync(ct);
        var page = await StockQueryHelpers.Page(query, criteria.Page, criteria.PageSize).ToListAsync(ct);

        return new PagedList<StockDocumentDto>
        {
            Items = await ToDtosAsync(page, includeLines: false, ct),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<StockDocumentDto?> FindByIdAsync(string itemKind, string docType, Guid id, CancellationToken ct)
    {
        var document = await db.StockDocuments.AsNoTracking().FirstOrDefaultAsync(d => d.Id == id && d.ItemKind == itemKind && d.DocType == docType, ct);
        return document is null ? null : (await ToDtosAsync([document], includeLines: true, ct))[0];
    }

    private async Task<IReadOnlyList<StockDocumentDto>> ToDtosAsync(IReadOnlyList<StockDocument> documents, bool includeLines, CancellationToken ct)
    {
        if (documents.Count == 0)
            return [];

        var ids = documents.Select(d => d.Id).ToList();
        var counts = await db.StockDocumentLines.AsNoTracking().Where(l => ids.Contains(l.StockDocumentId)).GroupBy(l => l.StockDocumentId).Select(g => new { Id = g.Key, Count = g.Count() }).ToDictionaryAsync(x => x.Id, x => x.Count, ct);

        var sourceIds = documents.Select(d => d.SourceDocumentId).OfType<Guid>().Distinct().ToList();
        var sourceNos = sourceIds.Count == 0 ? [] : await db.StockDocuments.AsNoTracking().Where(d => sourceIds.Contains(d.Id)).ToDictionaryAsync(d => d.Id, d => d.DocNo, ct);

        var groupIds = documents.Where(d => d.RecipientType == StockRecipientTypes.ProductionGroup).Select(d => d.RecipientId).OfType<Guid>().Distinct().ToList();
        var householdIds = documents.Where(d => d.RecipientType == StockRecipientTypes.Household).Select(d => d.RecipientId).OfType<Guid>().Distinct().ToList();
        var groupNames = groupIds.Count == 0 ? [] : await db.ProductionGroups.AsNoTracking().Where(g => groupIds.Contains(g.Id)).ToDictionaryAsync(g => g.Id, g => g.Name, ct);
        var householdNames = householdIds.Count == 0 ? [] : await db.Households.AsNoTracking().Where(h => householdIds.Contains(h.Id)).ToDictionaryAsync(h => h.Id, h => h.Name, ct);

        // Đầu phiếu: tổng khối lượng, đơn vị chung, kho đầu phiếu (một kho duy nhất của các dòng) và người phụ trách hiện tại của kho đó.
        var lineStats = await db.StockDocumentLines.AsNoTracking().Where(l => ids.Contains(l.StockDocumentId))
            .Select(l => new { l.StockDocumentId, l.BaseQuantity, l.BaseUnit, l.WarehouseId })
            .ToListAsync(ct);
        var stats = lineStats.GroupBy(l => l.StockDocumentId).ToDictionary(
            g => g.Key,
            g =>
            {
                var units = g.Select(l => l.BaseUnit).Distinct().ToList();
                var warehouseIds = g.Select(l => l.WarehouseId).Distinct().ToList();
                return (Total: g.Sum(l => l.BaseQuantity), Unit: units.Count == 1 ? units[0] : null, Warehouse: warehouseIds.Count == 1 ? warehouseIds[0] : null);
            });
        var headerIds = stats.Values.Select(v => v.Warehouse).OfType<Guid>().Distinct().ToList();
        var headerWarehouses = headerIds.Count == 0
            ? []
            : await db.Warehouses.AsNoTracking().Where(w => headerIds.Contains(w.Id)).ToDictionaryAsync(w => w.Id, w => (w.Code, w.Name, w.ResponsibleUserId), ct);
        var responsibleIds = headerWarehouses.Values.Select(w => w.ResponsibleUserId).OfType<Guid>().Distinct().ToList();
        var responsibleNames = responsibleIds.Count == 0 ? [] : (await users.FindByIdsAsync(responsibleIds, ct)).ToDictionary(u => u.Id, u => u.FullName);
        var anyPending = documents.Any(d => d.DocType == StockDocTypes.Receipt && d.Status == StockDocStatuses.PendingReceipt);
        var bypass = anyPending && currentUser.UserId is { } callerId && await users.HasPermissionBypassAsync(callerId, ct);

        Dictionary<Guid, List<StockDocumentLine>> lines = [];
        Dictionary<Guid, (string Code, string Name)> warehouses = [];
        Dictionary<StockDimension, decimal> available = [];
        Dictionary<Guid, List<GeneratedDocumentDto>> generated = [];
        Dictionary<Guid, IReadOnlyList<AttachmentDto>> described = [];
        IReadOnlyDictionary<Guid, (string Name, string? ParentName)> gradeNames = new Dictionary<Guid, (string, string?)>();

        if (includeLines)
        {
            var lineRows = await db.StockDocumentLines.AsNoTracking().Where(l => ids.Contains(l.StockDocumentId)).OrderBy(l => l.SortOrder).ToListAsync(ct);
            lines = lineRows.GroupBy(l => l.StockDocumentId).ToDictionary(g => g.Key, g => g.ToList());

            var warehouseIds = lineRows.SelectMany(l => new[] { l.WarehouseId, l.CounterWarehouseId }).OfType<Guid>().Distinct().ToList();
            warehouses = warehouseIds.Count == 0 ? [] : await db.Warehouses.AsNoTracking().Where(w => warehouseIds.Contains(w.Id)).ToDictionaryAsync(w => w.Id, w => (w.Code, w.Name), ct);

            // Cột Tồn kho của dòng xuất, điều chuyển còn nháp (đọc, không giữ chỗ).
            var needAvailable = documents.Where(d => d.Status == StockDocStatuses.Draft && d.DocType != StockDocTypes.Receipt).Select(d => d.Id).ToHashSet();
            var dimensions = lineRows.Where(l => needAvailable.Contains(l.StockDocumentId) && l.WarehouseId is not null).Select(l => l.Dimension(l.WarehouseId!.Value)).Distinct().ToList();
            if (dimensions.Count > 0)
            {
                var whIds = dimensions.Select(d => d.WarehouseId).Distinct().ToList();
                var itemIds = dimensions.Select(d => d.ItemId).Distinct().ToList();
                var balances = await db.StockBalances.AsNoTracking().Where(b => whIds.Contains(b.WarehouseId) && itemIds.Contains(b.ItemId)).ToListAsync(ct);
                available = balances.Where(b => dimensions.Contains(b.Dimension)).ToDictionary(b => b.Dimension, b => b.Quantity);
            }

            // Phiếu điều chuyển: hai chứng từ sinh kèm.
            var transferIds = documents.Where(d => d.DocType == StockDocTypes.Transfer).Select(d => d.Id).ToList();
            if (transferIds.Count > 0)
            {
                var children = await db.StockDocuments.AsNoTracking().Where(d => d.SourceDocumentId != null && transferIds.Contains(d.SourceDocumentId.Value)).OrderBy(d => d.DocType).ToListAsync(ct);
                generated = children.GroupBy(c => c.SourceDocumentId!.Value).ToDictionary(g => g.Key, g => g.Select(c => new GeneratedDocumentDto(c.Id, c.DocType, c.DocNo, c.Status)).ToList());
            }

            // Phiếu nhập bị từ chối: phiếu nhập hoàn hàng về kho xuất.
            var rejectedIds = documents.Where(d => d.DocType == StockDocTypes.Receipt && d.Status == StockDocStatuses.Rejected).Select(d => d.Id).ToList();
            if (rejectedIds.Count > 0)
            {
                var returns = await db.StockDocuments.AsNoTracking().Where(d => d.SourceDocumentId != null && rejectedIds.Contains(d.SourceDocumentId.Value)).OrderBy(d => d.DocNo).ToListAsync(ct);
                foreach (var group in returns.GroupBy(c => c.SourceDocumentId!.Value))
                    generated[group.Key] = [.. group.Select(c => new GeneratedDocumentDto(c.Id, c.DocType, c.DocNo, c.Status))];
            }

            gradeNames = await StockGradeNames.LoadAsync(db, lineRows.Select(l => l.GradeId), ct);

            // Tệp đính kèm chỉ ở chi tiết; chứng từ do hệ thống sinh luôn không tệp (card document-attachments.md §4).
            foreach (var document in documents)
                described[document.Id] = document.IsSystemGenerated ? [] : await attachments.DescribeAsync(document.AttachmentFileIds, ct);
        }

        return [.. documents.Select(d =>
        {
            stats.TryGetValue(d.Id, out var stat);
            (Guid Id, string Code, string Name, Guid? ResponsibleUserId)? header = null;
            if (stat.Warehouse is { } headerId && headerWarehouses.TryGetValue(headerId, out var hw))
                header = (headerId, hw.Code, hw.Name, hw.ResponsibleUserId);

            IReadOnlyList<StockDocumentLineDto>? lineDtos = null;
            if (includeLines)
            {
                lineDtos = [.. (lines.TryGetValue(d.Id, out var own) ? own : []).Select(l =>
                {
                    (string Code, string Name) w = l.WarehouseId is { } wid && warehouses.TryGetValue(wid, out var found) ? found : default;
                    (string Code, string Name) c = l.CounterWarehouseId is { } cid && warehouses.TryGetValue(cid, out var found2) ? found2 : default;
                    decimal? avail = l.WarehouseId is { } wh && d.Status == StockDocStatuses.Draft && d.DocType != StockDocTypes.Receipt
                        ? available.GetValueOrDefault(l.Dimension(wh))
                        : null;
                    var (gradeName, gradeParent) = StockGradeNames.Of(gradeNames, l.GradeId);
                    return new StockDocumentLineDto(
                        l.Id, l.SortOrder, l.WarehouseId, w.Code, w.Name, l.CounterWarehouseId, c.Code, c.Name, l.ItemType, l.ItemId, l.ItemCode, l.ItemName, l.BaseUnit, l.Unit,
                        l.Quantity, l.BaseQuantity, l.LotNo, l.ExpiryDate, l.SeasonId, l.Reason, avail, l.GradeId, gradeName, gradeParent);
                })];
            }

            string? recipientName = null;
            if (d.RecipientId is { } rid)
            {
                recipientName = d.RecipientType == StockRecipientTypes.ProductionGroup
                    ? groupNames.GetValueOrDefault(rid)
                    : householdNames.GetValueOrDefault(rid);
            }

            return new StockDocumentDto(
                d.Id, d.ItemKind, d.DocType, d.BusinessType, d.Status, d.DocNo, d.DocDate, d.Note, d.IsSystemGenerated, d.SourceDocumentId,
                d.SourceDocumentId is { } sid ? sourceNos.GetValueOrDefault(sid) : null, d.OriginType, d.OriginId, d.RecipientType, d.RecipientId, recipientName,
                counts.GetValueOrDefault(d.Id), d.PostedAt, d.PostedBy, d.CreatedAt, d.CreatedBy, d.UpdatedAt, d.UpdatedBy, StockQueryHelpers.VersionText(d.Version), lineDtos,
                includeLines && (d.DocType == StockDocTypes.Transfer || d.Status == StockDocStatuses.Rejected) ? generated.GetValueOrDefault(d.Id) ?? [] : null,
                d.SourceParty,
                d.RejectReason,
                header?.Id,
                header?.Code,
                header?.Name,
                header?.ResponsibleUserId,
                header?.ResponsibleUserId is { } ru ? responsibleNames.GetValueOrDefault(ru) : null,
                d.DocType == StockDocTypes.Receipt && d.Status == StockDocStatuses.PendingReceipt
                    && currentUser.UserId is { } me && (bypass || header?.ResponsibleUserId == me),
                stat.Total,
                stat.Unit,
                includeLines ? described.GetValueOrDefault(d.Id) ?? [] : null);
        })];
    }
}

internal sealed class EfOpeningStockQueryService(NongNghiepDbContext db, IUserLookupService users, IDocumentAttachments attachments) : IOpeningStockQueryService
{
    private sealed class Row
    {
        public OpeningBalance Opening { get; init; } = null!;
        public string? WarehouseCode { get; init; }
        public string? WarehouseName { get; init; }
        public Guid? ResponsibleUserId { get; init; }
        public int LineCount { get; init; }
    }

    public async Task<PagedList<OpeningStockDto>> SearchAsync(OpeningStockSearchCriteria criteria, CancellationToken ct)
    {
        var rows = from o in db.OpeningBalances.AsNoTracking()
                   where o.ItemKind == criteria.ItemKind
                   join w in db.Warehouses.AsNoTracking() on o.WarehouseId equals w.Id into warehouses
                   from w in warehouses.DefaultIfEmpty()
                   select new Row
                   {
                       Opening = o,
                       WarehouseCode = w == null ? null : w.Code,
                       WarehouseName = w == null ? null : w.Name,
                       ResponsibleUserId = w == null ? null : w.ResponsibleUserId,
                       LineCount = db.OpeningBalanceLines.Count(l => l.OpeningBalanceId == o.Id),
                   };

        if (criteria.FiscalYear is { } year)
            rows = rows.Where(r => r.Opening.FiscalYear == year);

        if (criteria.Origins.Count > 0)
        {
            var origins = criteria.Origins;
            rows = rows.Where(r => origins.Contains(r.Opening.Origin));
        }

        if (criteria.Statuses.Count > 0)
        {
            var statuses = criteria.Statuses;
            rows = rows.Where(r => statuses.Contains(r.Opening.Status));
        }

        if (criteria.WarehouseId is { } warehouse)
            rows = rows.Where(r => r.Opening.WarehouseId == warehouse);

        if (criteria.ResponsibleUserId is { } user)
            rows = rows.Where(r => r.ResponsibleUserId == user);

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            rows = rows.Where(r =>
                (r.WarehouseCode != null && EF.Functions.ILike(EF.Functions.Unaccent(r.WarehouseCode), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter))
                || (r.WarehouseName != null && EF.Functions.ILike(EF.Functions.Unaccent(r.WarehouseName), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)));
        }

        rows = (criteria.SortBy, criteria.SortDescending) switch
        {
            ("warehouseCode", false) => rows.OrderBy(r => r.WarehouseCode).ThenBy(r => r.Opening.Id),
            ("warehouseCode", true) => rows.OrderByDescending(r => r.WarehouseCode).ThenBy(r => r.Opening.Id),
            ("warehouseName", false) => rows.OrderBy(r => r.WarehouseName).ThenBy(r => r.Opening.Id),
            ("warehouseName", true) => rows.OrderByDescending(r => r.WarehouseName).ThenBy(r => r.Opening.Id),
            ("origin", false) => rows.OrderBy(r => r.Opening.Origin).ThenBy(r => r.Opening.Id),
            ("origin", true) => rows.OrderByDescending(r => r.Opening.Origin).ThenBy(r => r.Opening.Id),
            ("status", false) => rows.OrderBy(r => r.Opening.Status).ThenBy(r => r.Opening.Id),
            ("status", true) => rows.OrderByDescending(r => r.Opening.Status).ThenBy(r => r.Opening.Id),
            ("declaredAt", false) => rows.OrderBy(r => r.Opening.DeclaredAt).ThenBy(r => r.Opening.Id),
            ("declaredAt", true) => rows.OrderByDescending(r => r.Opening.DeclaredAt).ThenBy(r => r.Opening.Id),
            ("lineCount", false) => rows.OrderBy(r => r.LineCount).ThenBy(r => r.Opening.Id),
            ("lineCount", true) => rows.OrderByDescending(r => r.LineCount).ThenBy(r => r.Opening.Id),
            (_, false) => rows.OrderBy(r => r.Opening.FiscalYear).ThenBy(r => r.WarehouseCode).ThenBy(r => r.Opening.Id),
            _ => rows.OrderByDescending(r => r.Opening.FiscalYear).ThenBy(r => r.WarehouseCode).ThenBy(r => r.Opening.Id),
        };

        var totalCount = await rows.CountAsync(ct);
        var page = await StockQueryHelpers.Page(rows, criteria.Page, criteria.PageSize).ToListAsync(ct);

        return new PagedList<OpeningStockDto>
        {
            Items = await ToDtosAsync(page, null, ct),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<OpeningStockDto?> FindByIdAsync(string itemKind, Guid id, CancellationToken ct)
    {
        var opening = await db.OpeningBalances.AsNoTracking().Include(o => o.Lines).FirstOrDefaultAsync(o => o.Id == id && o.ItemKind == itemKind, ct);
        if (opening is null)
            return null;

        var warehouse = await db.Warehouses.AsNoTracking().Where(w => w.Id == opening.WarehouseId).Select(w => new { w.Code, w.Name, w.ResponsibleUserId }).FirstOrDefaultAsync(ct);
        var row = new Row { Opening = opening, WarehouseCode = warehouse?.Code, WarehouseName = warehouse?.Name, ResponsibleUserId = warehouse?.ResponsibleUserId, LineCount = opening.ActiveLines.Count };
        return (await ToDtosAsync([row], opening.ActiveLines, ct, await attachments.DescribeAsync(opening.AttachmentFileIds, ct)))[0];
    }

    public async Task<CarryForwardPreview> PreviewCarryForwardAsync(string itemKind, int fromYear, CancellationToken ct)
    {
        var closed = await db.OpeningBalances.AsNoTracking().Where(o => o.ItemKind == itemKind && o.FiscalYear == fromYear && o.Status == OpeningStatuses.Closed).Select(o => o.WarehouseId).ToListAsync(ct);
        var yearClosed = await db.FiscalYearCloses.AsNoTracking().Where(f => f.ItemKind == itemKind && f.FiscalYear == fromYear).Select(f => f.WarehouseId).ToListAsync(ct);
        var drafts = await db.OpeningBalances.AsNoTracking().Where(o => o.ItemKind == itemKind && o.FiscalYear == fromYear && o.Status == OpeningStatuses.Draft).Select(o => o.WarehouseId).Distinct().CountAsync(ct);

        var eligible = await db.Warehouses.AsNoTracking()
            .Where(w => w.ItemKind == itemKind && closed.Contains(w.Id) && !yearClosed.Contains(w.Id))
            .OrderBy(w => w.Id)
            .Select(w => new CarryForwardEligibleWarehouse(w.Id, w.Code, w.Name))
            .ToListAsync(ct);

        return new CarryForwardPreview(eligible, drafts, yearClosed.Count);
    }

    private async Task<IReadOnlyList<OpeningStockDto>> ToDtosAsync(
        IReadOnlyList<Row> rows, IReadOnlyList<OpeningBalanceLine>? lines, CancellationToken ct, IReadOnlyList<AttachmentDto>? attachmentDtos = null)
    {
        var userIds = rows.Select(r => r.ResponsibleUserId).OfType<Guid>().Distinct().ToList();
        var gradeNames = await StockGradeNames.LoadAsync(db, lines?.Select(l => l.GradeId) ?? [], ct);
        var names = userIds.Count == 0 ? [] : (await users.FindByIdsAsync(userIds, ct)).ToDictionary(u => u.Id, u => u.FullName);

        return [.. rows.Select(r => new OpeningStockDto(
            r.Opening.Id, r.Opening.DocNo, r.Opening.WarehouseId, r.WarehouseCode, r.WarehouseName, r.ResponsibleUserId,
            r.ResponsibleUserId is { } u ? names.GetValueOrDefault(u) : null,
            r.Opening.FiscalYear, r.Opening.Origin, r.Opening.Status, r.Opening.DeclaredAt, r.Opening.ClosedAt, r.Opening.ClosedBy, r.Opening.Note, r.LineCount, r.Opening.StockDocumentId,
            r.Opening.CreatedAt, r.Opening.CreatedBy, r.Opening.UpdatedAt, r.Opening.UpdatedBy, StockQueryHelpers.VersionText(r.Opening.Version),
            lines?.Select(l => OpeningLine(l, gradeNames)).ToList(),
            attachmentDtos))];
    }

    private static OpeningStockLineDto OpeningLine(OpeningBalanceLine l, IReadOnlyDictionary<Guid, (string Name, string? ParentName)> gradeNames)
    {
        var (gradeName, gradeParent) = StockGradeNames.Of(gradeNames, l.GradeId);
        return new OpeningStockLineDto(l.Id, l.SortOrder, l.ItemType, l.ItemId, l.ItemCode, l.ItemName, l.BaseUnit, l.Unit, l.Quantity, l.LotNo, l.ExpiryDate, l.SeasonId, l.GradeId, gradeName, gradeParent);
    }
}

internal sealed class EfStocktakeQueryService(NongNghiepDbContext db, IUserLookupService users, IDocumentAttachments attachments) : IStocktakeQueryService
{
    private sealed class Row
    {
        public Stocktake Stocktake { get; init; } = null!;
        public string? WarehouseCode { get; init; }
        public string? WarehouseName { get; init; }
        public Guid? ResponsibleUserId { get; init; }
        public int LineCount { get; init; }
    }

    public async Task<PagedList<StocktakeDto>> SearchAsync(StocktakeSearchCriteria criteria, CancellationToken ct)
    {
        var rows = from s in db.Stocktakes.AsNoTracking()
                   where s.ItemKind == criteria.ItemKind
                   join w in db.Warehouses.AsNoTracking() on s.WarehouseId equals w.Id into warehouses
                   from w in warehouses.DefaultIfEmpty()
                   select new Row
                   {
                       Stocktake = s,
                       WarehouseCode = w == null ? null : w.Code,
                       WarehouseName = w == null ? null : w.Name,
                       ResponsibleUserId = w == null ? null : w.ResponsibleUserId,
                       LineCount = db.StocktakeLines.Count(l => l.StocktakeId == s.Id),
                   };

        if (criteria.WarehouseIds.Count > 0)
        {
            var ids = criteria.WarehouseIds;
            rows = rows.Where(r => ids.Contains(r.Stocktake.WarehouseId));
        }

        if (criteria.Statuses.Count > 0)
        {
            var statuses = criteria.Statuses;
            rows = rows.Where(r => statuses.Contains(r.Stocktake.Status));
        }

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            rows = rows.Where(r =>
                EF.Functions.ILike(r.Stocktake.DocNo, pattern, CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(r.Stocktake.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        rows = (criteria.SortBy, criteria.SortDescending) switch
        {
            ("docNo", false) => rows.OrderBy(r => r.Stocktake.DocNo).ThenBy(r => r.Stocktake.Id),
            ("docNo", true) => rows.OrderByDescending(r => r.Stocktake.DocNo).ThenBy(r => r.Stocktake.Id),
            ("name", false) => rows.OrderBy(r => r.Stocktake.Name).ThenBy(r => r.Stocktake.Id),
            ("name", true) => rows.OrderByDescending(r => r.Stocktake.Name).ThenBy(r => r.Stocktake.Id),
            ("warehouseName", false) => rows.OrderBy(r => r.WarehouseName).ThenBy(r => r.Stocktake.Id),
            ("warehouseName", true) => rows.OrderByDescending(r => r.WarehouseName).ThenBy(r => r.Stocktake.Id),
            ("status", false) => rows.OrderBy(r => r.Stocktake.Status).ThenBy(r => r.Stocktake.Id),
            ("status", true) => rows.OrderByDescending(r => r.Stocktake.Status).ThenBy(r => r.Stocktake.Id),
            ("lineCount", false) => rows.OrderBy(r => r.LineCount).ThenBy(r => r.Stocktake.Id),
            ("lineCount", true) => rows.OrderByDescending(r => r.LineCount).ThenBy(r => r.Stocktake.Id),
            ("createdAt", false) => rows.OrderBy(r => r.Stocktake.CreatedAt).ThenBy(r => r.Stocktake.Id),
            ("createdAt", true) => rows.OrderByDescending(r => r.Stocktake.CreatedAt).ThenBy(r => r.Stocktake.Id),
            (_, false) => rows.OrderBy(r => r.Stocktake.StocktakeAt).ThenBy(r => r.Stocktake.Id),
            _ => rows.OrderByDescending(r => r.Stocktake.StocktakeAt).ThenBy(r => r.Stocktake.Id),
        };

        var totalCount = await rows.CountAsync(ct);
        var page = await StockQueryHelpers.Page(rows, criteria.Page, criteria.PageSize).ToListAsync(ct);
        var names = await ResponsibleNamesAsync(page.Select(r => r.ResponsibleUserId), ct);

        return new PagedList<StocktakeDto>
        {
            Items = [.. page.Select(r => ToDto(r, null, null, names))],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<StocktakeDto?> FindByIdAsync(string itemKind, Guid id, CancellationToken ct)
    {
        var stocktake = await db.Stocktakes.AsNoTracking().Include(s => s.Lines).FirstOrDefaultAsync(s => s.Id == id && s.ItemKind == itemKind, ct);
        if (stocktake is null)
            return null;

        var warehouse = await db.Warehouses.AsNoTracking().Where(w => w.Id == stocktake.WarehouseId).Select(w => new { w.Code, w.Name, w.ResponsibleUserId }).FirstOrDefaultAsync(ct);
        var generated = await db.StockDocuments.AsNoTracking()
            .Where(d => d.OriginType == StockOriginTypes.Stocktake && d.OriginId == id)
            .OrderBy(d => d.DocType)
            .Select(d => new GeneratedDocumentDto(d.Id, d.DocType, d.DocNo, d.Status))
            .ToListAsync(ct);

        var gradeNames = await StockGradeNames.LoadAsync(db, stocktake.ActiveLines.Select(l => l.GradeId), ct);
        var lines = stocktake.ActiveLines
            .Select(l =>
            {
                var (gradeName, gradeParent) = StockGradeNames.Of(gradeNames, l.GradeId);
                return new StocktakeLineDto(l.Id, l.SortOrder, l.ItemType, l.ItemId, l.ItemCode, l.ItemName, l.BaseUnit, l.LotNo, l.ExpiryDate, l.SeasonId, l.BookQuantity, l.ActualQuantity, l.Difference, l.Reason, l.GradeId, gradeName, gradeParent);
            })
            .ToList();

        var names = await ResponsibleNamesAsync([warehouse?.ResponsibleUserId], ct);
        var attachmentDtos = await attachments.DescribeAsync(stocktake.AttachmentFileIds, ct);
        return ToDto(
            new Row { Stocktake = stocktake, WarehouseCode = warehouse?.Code, WarehouseName = warehouse?.Name, ResponsibleUserId = warehouse?.ResponsibleUserId, LineCount = lines.Count },
            lines, generated, names, attachmentDtos);
    }

    private async Task<IReadOnlyDictionary<Guid, string>> ResponsibleNamesAsync(IEnumerable<Guid?> ids, CancellationToken ct)
    {
        var wanted = ids.OfType<Guid>().Distinct().ToList();
        return wanted.Count == 0 ? new Dictionary<Guid, string>() : (await users.FindByIdsAsync(wanted, ct)).ToDictionary(u => u.Id, u => u.FullName);
    }

    private static StocktakeDto ToDto(
        Row r, IReadOnlyList<StocktakeLineDto>? lines, IReadOnlyList<GeneratedDocumentDto>? generated, IReadOnlyDictionary<Guid, string> names, IReadOnlyList<AttachmentDto>? attachmentDtos = null)
        => new(
            r.Stocktake.Id, r.Stocktake.DocNo, r.Stocktake.Name, r.Stocktake.WarehouseId, r.WarehouseCode, r.WarehouseName, r.Stocktake.StocktakeAt, r.Stocktake.Note, r.Stocktake.Status,
            r.LineCount, r.Stocktake.BalancedAt, r.Stocktake.BalancedBy, r.Stocktake.CreatedAt, r.Stocktake.CreatedBy, r.Stocktake.UpdatedAt, r.Stocktake.UpdatedBy,
            StockQueryHelpers.VersionText(r.Stocktake.Version), lines, generated, r.ResponsibleUserId, r.ResponsibleUserId is { } u ? names.GetValueOrDefault(u) : null, attachmentDtos);
}

internal sealed class EfRequisitionQueryService(NongNghiepDbContext db) : IRequisitionQueryService
{
    private sealed class Row
    {
        public MaterialRequisition Requisition { get; init; } = null!;
        public string? HouseholdCode { get; init; }
        public string? HouseholdName { get; init; }
        public int LineCount { get; init; }
    }

    public async Task<PagedList<RequisitionDto>> SearchAsync(RequisitionSearchCriteria criteria, CancellationToken ct)
    {
        var rows = from r in db.MaterialRequisitions.AsNoTracking()
                   join h in db.Households.AsNoTracking() on r.HouseholdId equals h.Id into households
                   from h in households.DefaultIfEmpty()
                   select new Row
                   {
                       Requisition = r,
                       HouseholdCode = h == null ? null : h.Code,
                       HouseholdName = h == null ? null : h.Name,
                       LineCount = db.MaterialRequisitionLines.Count(l => l.RequisitionId == r.Id),
                   };

        if (criteria.Statuses.Count > 0)
        {
            var statuses = criteria.Statuses;
            rows = rows.Where(r => statuses.Contains(r.Requisition.Status));
        }

        if (criteria.HouseholdId is { } household)
            rows = rows.Where(r => r.Requisition.HouseholdId == household);

        if (criteria.RequestDateFrom is { } from)
            rows = rows.Where(r => r.Requisition.RequestDate >= from);

        if (criteria.RequestDateTo is { } to)
            rows = rows.Where(r => r.Requisition.RequestDate <= to);

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            rows = rows.Where(r =>
                EF.Functions.ILike(r.Requisition.DocNo, pattern, CatalogQueryFilters.EscapeCharacter)
                || (r.HouseholdName != null && EF.Functions.ILike(EF.Functions.Unaccent(r.HouseholdName), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)));
        }

        rows = (criteria.SortBy, criteria.SortDescending) switch
        {
            ("docNo", false) => rows.OrderBy(r => r.Requisition.DocNo).ThenBy(r => r.Requisition.Id),
            ("docNo", true) => rows.OrderByDescending(r => r.Requisition.DocNo).ThenBy(r => r.Requisition.Id),
            ("householdName", false) => rows.OrderBy(r => r.HouseholdName).ThenBy(r => r.Requisition.Id),
            ("householdName", true) => rows.OrderByDescending(r => r.HouseholdName).ThenBy(r => r.Requisition.Id),
            ("status", false) => rows.OrderBy(r => r.Requisition.Status).ThenBy(r => r.Requisition.Id),
            ("status", true) => rows.OrderByDescending(r => r.Requisition.Status).ThenBy(r => r.Requisition.Id),
            ("lineCount", false) => rows.OrderBy(r => r.LineCount).ThenBy(r => r.Requisition.Id),
            ("lineCount", true) => rows.OrderByDescending(r => r.LineCount).ThenBy(r => r.Requisition.Id),
            ("createdAt", false) => rows.OrderBy(r => r.Requisition.CreatedAt).ThenBy(r => r.Requisition.Id),
            ("createdAt", true) => rows.OrderByDescending(r => r.Requisition.CreatedAt).ThenBy(r => r.Requisition.Id),
            (_, false) => rows.OrderBy(r => r.Requisition.RequestDate).ThenBy(r => r.Requisition.Id),
            _ => rows.OrderByDescending(r => r.Requisition.RequestDate).ThenBy(r => r.Requisition.Id),
        };

        var totalCount = await rows.CountAsync(ct);
        var page = await StockQueryHelpers.Page(rows, criteria.Page, criteria.PageSize).ToListAsync(ct);
        var issueNos = await IssueNosAsync(page, ct);

        return new PagedList<RequisitionDto>
        {
            Items = [.. page.Select(r => ToDto(r, null, issueNos))],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<RequisitionDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var requisition = await db.MaterialRequisitions.AsNoTracking().Include(r => r.Lines).FirstOrDefaultAsync(r => r.Id == id, ct);
        if (requisition is null)
            return null;

        var household = await db.Households.AsNoTracking().Where(h => h.Id == requisition.HouseholdId).Select(h => new { h.Code, h.Name }).FirstOrDefaultAsync(ct);
        var lines = requisition.ActiveLines.Select(l => new RequisitionLineDto(l.Id, l.SortOrder, l.ItemType, l.ItemId, l.ItemCode, l.ItemName, l.Unit, l.Quantity)).ToList();
        var row = new Row { Requisition = requisition, HouseholdCode = household?.Code, HouseholdName = household?.Name, LineCount = lines.Count };
        return ToDto(row, lines, await IssueNosAsync([row], ct));
    }

    private async Task<Dictionary<Guid, string>> IssueNosAsync(IReadOnlyList<Row> rows, CancellationToken ct)
    {
        var ids = rows.Select(r => r.Requisition.IssueDocumentId).OfType<Guid>().Distinct().ToList();
        return ids.Count == 0 ? [] : await db.StockDocuments.AsNoTracking().Where(d => ids.Contains(d.Id)).ToDictionaryAsync(d => d.Id, d => d.DocNo, ct);
    }

    private static RequisitionDto ToDto(Row r, IReadOnlyList<RequisitionLineDto>? lines, Dictionary<Guid, string> issueNos)
        => new(
            r.Requisition.Id, r.Requisition.DocNo, r.Requisition.HouseholdId, r.HouseholdCode, r.HouseholdName, r.Requisition.RequestDate, r.Requisition.Status, r.Requisition.Note,
            r.Requisition.DiseaseDiaryId, r.LineCount, r.Requisition.ApprovedBy, r.Requisition.ApprovedAt, r.Requisition.RejectReason, r.Requisition.IssueDocumentId,
            r.Requisition.IssueDocumentId is { } issue ? issueNos.GetValueOrDefault(issue) : null, r.Requisition.CreatedAt, r.Requisition.CreatedBy, r.Requisition.UpdatedAt, r.Requisition.UpdatedBy, lines);
}
