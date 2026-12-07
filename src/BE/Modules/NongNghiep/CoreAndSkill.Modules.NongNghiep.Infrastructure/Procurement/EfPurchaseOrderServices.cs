using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Attachments;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Procurement;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Procurement;

// Hiện thực IPurchaseOrderRepository — KHÔNG SaveChanges. Phiếu là bản ghi cấp nông hộ (bộ lọc IHouseholdOwned); tài khoản liên kết bị chặn ghi ở handler nên mọi đường ghi ở đây là của nhân viên (không giới hạn).
internal sealed class EfPurchaseOrderRepository(NongNghiepDbContext db) : IPurchaseOrderRepository
{
    public async Task AddAsync(PurchaseOrder order, CancellationToken ct) => await db.PurchaseOrders.AddAsync(order, ct);

    public Task<PurchaseOrder?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.PurchaseOrders.FirstOrDefaultAsync(o => o.Id == id, ct);

    public void SetExpectedVersion(PurchaseOrder order, uint version)
    {
        var entry = db.Entry(order);
        entry.Property(e => e.Version).OriginalValue = version;

        // Lệnh không đổi cột nào (PUT y hệt bản đang lưu) thì EF bỏ qua câu UPDATE và phép so token cũng mất. Đánh dấu updated_at đổi để lượt ghi luôn UPDATE dòng.
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public async Task<IReadOnlyList<PurchaseOrderSubProduct>> FindSubProductsAsync(Guid orderId, CancellationToken ct)
        => await db.PurchaseOrderSubProducts.Where(l => l.PurchaseOrderId == orderId).OrderBy(l => l.SortOrder).ThenBy(l => l.Id).ToListAsync(ct);

    public async Task AddSubProductAsync(PurchaseOrderSubProduct line, CancellationToken ct) => await db.PurchaseOrderSubProducts.AddAsync(line, ct);
}

// Hiện thực IPurchaseOrderQueryService — chỉ đọc. Bên bán đọc ghép từ hồ sơ nông hộ. Tài khoản liên kết nông hộ: bộ lọc HouseholdScope giữ phiếu của hộ mình, `Visible` thêm điều kiện CHỈ phiếu Hoàn thành (PTM-AC-04.3).
internal sealed class EfPurchaseOrderQueryService(NongNghiepDbContext db, IHouseholdScope scope, IDocumentAttachments attachments) : IPurchaseOrderQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string Kind { get; init; } = string.Empty;
        public string Status { get; init; } = string.Empty;
        public Guid SeasonId { get; init; }
        public string? SeasonName { get; init; }
        public Guid ProductionGroupId { get; init; }
        public string? ProductionGroupName { get; init; }
        public Guid HouseholdId { get; init; }
        public string? HouseholdCode { get; init; }
        public string? HouseholdName { get; init; }
        public string? HouseholdPhone { get; init; }
        public string? HouseholdEmail { get; init; }
        public string? AddressDetail { get; init; }
        public string? WardName { get; init; }
        public string? ProvinceName { get; init; }
        public Guid? ProcurementPlanId { get; init; }
        public string? ProcurementPlanName { get; init; }
        public Guid? ProcurementPeriodId { get; init; }
        public string? ProcurementPeriodName { get; init; }
        public int HarvestRound { get; init; }
        public Guid? PlotId { get; init; }
        public string? PlotName { get; init; }
        public Guid AgriProductId { get; init; }
        public string? AgriProductName { get; init; }
        public string? Unit { get; init; }
        public decimal Quantity { get; init; }
        public decimal UnitPrice { get; init; }
        public decimal TotalAmount { get; init; }
        public decimal DebtAmount { get; init; }
        public DateOnly ExpiryDate { get; init; }
        public DateOnly PurchaseDate { get; init; }
        public DateOnly? CompletedDate { get; init; }
        public DateTimeOffset? CompletedAt { get; init; }
        public decimal? QualityPassRate { get; init; }
        public string? Note { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
        public List<Guid> AttachmentFileIds { get; init; } = [];
    }

    public async Task<PagedList<PurchaseOrderDto>> SearchAsync(PurchaseOrderSearchCriteria criteria, CancellationToken ct)
    {
        var rows = Order(Join(Filtered(criteria)), criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<PurchaseOrderDto>
        {
            Items = [.. page.Select(r => ToDto(r, null))],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public Task<int> CountAsync(PurchaseOrderSearchCriteria criteria, CancellationToken ct) => Filtered(criteria).CountAsync(ct);

    public IAsyncEnumerable<PurchaseOrderDto> StreamAsync(PurchaseOrderSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = Order(Join(Filtered(criteria)), criteria);

        return CatalogQueryFilters.Stream<PurchaseOrderDto>(
            maxRows,
            async (skip, take, token) => (await ordered.Skip(skip).Take(take).ToListAsync(token)).Select(r => ToDto(r, null)).ToList(),
            ct);
    }

    public async Task<PurchaseOrderDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(Visible(db.PurchaseOrders.AsNoTracking().Where(o => o.Id == id))).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var lines = await (
                from l in db.PurchaseOrderSubProducts.AsNoTracking()
                where l.PurchaseOrderId == id
                join a in db.AgriProducts.AsNoTracking() on l.AgriProductId equals a.Id into products
                from a in products.DefaultIfEmpty()
                orderby l.SortOrder, l.Id
                select new PurchaseOrderSubProductDto(l.Id, l.AgriProductId, a == null ? null : a.Name, a == null ? null : a.Unit, l.Quantity, l.UnitPrice, l.Amount))
            .ToListAsync(ct);

        return ToDto(row, lines, await attachments.DescribeAsync(row.AttachmentFileIds, ct));
    }

    // Tài khoản liên kết chỉ thấy phiếu HOÀN THÀNH (và của hộ mình — bộ lọc HouseholdScope lo phần đó).
    private IQueryable<PurchaseOrder> Visible(IQueryable<PurchaseOrder> orders)
        => scope.IsRestricted ? orders.Where(o => o.Status == PurchaseOrderStatus.Completed) : orders;

    private IQueryable<PurchaseOrder> Filtered(PurchaseOrderSearchCriteria criteria)
    {
        var orders = Visible(db.PurchaseOrders.AsNoTracking());

        if (criteria.Kind is { } kind)
            orders = orders.Where(o => o.Kind == kind);

        if (criteria.Statuses.Count > 0)
        {
            var statuses = criteria.Statuses;
            orders = orders.Where(o => statuses.Contains(o.Status));
        }

        if (criteria.SeasonId is { } seasonId)
            orders = orders.Where(o => o.SeasonId == seasonId);

        if (criteria.ProductionGroupId is { } groupId)
            orders = orders.Where(o => o.ProductionGroupId == groupId);

        if (criteria.HouseholdId is { } householdId)
            orders = orders.Where(o => o.HouseholdId == householdId);

        if (criteria.ProcurementPlanId is { } planId)
            orders = orders.Where(o => o.ProcurementPlanId == planId);

        if (criteria.ProcurementPeriodId is { } periodId)
            orders = orders.Where(o => o.ProcurementPeriodId == periodId);

        if (criteria.HarvestRound is { } round)
            orders = orders.Where(o => o.HarvestRound == round);

        if (criteria.PurchaseFrom is { } purchaseFrom)
            orders = orders.Where(o => o.PurchaseDate >= purchaseFrom);

        if (criteria.PurchaseTo is { } purchaseTo)
            orders = orders.Where(o => o.PurchaseDate <= purchaseTo);

        // Phiếu nháp không có ngày hoàn thành nên không hiện khi lọc theo ngày hoàn thành (PTM-AC-03.2).
        if (criteria.CompletedFrom is { } completedFrom)
            orders = orders.Where(o => o.CompletedDate != null && o.CompletedDate >= completedFrom);

        if (criteria.CompletedTo is { } completedTo)
            orders = orders.Where(o => o.CompletedDate != null && o.CompletedDate <= completedTo);

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            orders = orders.Where(o =>
                EF.Functions.ILike(EF.Functions.Unaccent(o.Code), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(o.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || db.AgriProducts.Any(a => a.Id == o.AgriProductId
                    && EF.Functions.ILike(EF.Functions.Unaccent(a.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter))
                || db.ProductionGroups.Any(g => g.Id == o.ProductionGroupId
                    && EF.Functions.ILike(EF.Functions.Unaccent(g.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter))
                || db.Households.Any(h => h.Id == o.HouseholdId
                    && EF.Functions.ILike(EF.Functions.Unaccent(h.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)));
        }

        return orders;
    }

    private IQueryable<Row> Join(IQueryable<PurchaseOrder> orders)
        => from o in orders
           join s in db.Seasons.AsNoTracking() on o.SeasonId equals s.Id into seasons
           from s in seasons.DefaultIfEmpty()
           join g in db.ProductionGroups.AsNoTracking() on o.ProductionGroupId equals g.Id into groups
           from g in groups.DefaultIfEmpty()
           join h in db.Households.AsNoTracking() on o.HouseholdId equals h.Id into households
           from h in households.DefaultIfEmpty()
           join pl in db.ProcurementPlans.AsNoTracking() on o.ProcurementPlanId equals (Guid?)pl.Id into plans
           from pl in plans.DefaultIfEmpty()
           join pe in db.ProcurementPeriods.AsNoTracking() on o.ProcurementPeriodId equals (Guid?)pe.Id into periods
           from pe in periods.DefaultIfEmpty()
           join pt in db.Plots.AsNoTracking() on o.PlotId equals (Guid?)pt.Id into plots
           from pt in plots.DefaultIfEmpty()
           join a in db.AgriProducts.AsNoTracking() on o.AgriProductId equals a.Id into products
           from a in products.DefaultIfEmpty()
           select new Row
           {
               Id = o.Id,
               Code = o.Code,
               Name = o.Name,
               Kind = o.Kind,
               Status = o.Status,
               SeasonId = o.SeasonId,
               SeasonName = s == null ? null : s.Name,
               ProductionGroupId = o.ProductionGroupId,
               ProductionGroupName = g == null ? null : g.Name,
               HouseholdId = o.HouseholdId,
               HouseholdCode = h == null ? null : h.Code,
               HouseholdName = h == null ? null : h.Name,
               HouseholdPhone = h == null ? null : h.Phone,
               HouseholdEmail = h == null ? null : h.Email,
               AddressDetail = h == null ? null : h.Address.Detail,
               WardName = h == null ? null : h.Address.WardName,
               ProvinceName = h == null ? null : h.Address.ProvinceName,
               ProcurementPlanId = o.ProcurementPlanId,
               ProcurementPlanName = pl == null ? null : pl.Name,
               ProcurementPeriodId = o.ProcurementPeriodId,
               ProcurementPeriodName = pe == null ? null : pe.Name,
               HarvestRound = o.HarvestRound,
               PlotId = o.PlotId,
               PlotName = pt == null ? null : pt.Name,
               AgriProductId = o.AgriProductId,
               AgriProductName = a == null ? null : a.Name,
               Unit = o.Unit,
               Quantity = o.Quantity,
               UnitPrice = o.UnitPrice,
               TotalAmount = o.TotalAmount,
               DebtAmount = o.DebtAmount,
               ExpiryDate = o.ExpiryDate,
               PurchaseDate = o.PurchaseDate,
               CompletedDate = o.CompletedDate,
               CompletedAt = o.CompletedAt,
               QualityPassRate = o.QualityPassRate,
               Note = o.Note,
               CreatedAt = o.CreatedAt,
               CreatedBy = o.CreatedBy,
               UpdatedAt = o.UpdatedAt,
               UpdatedBy = o.UpdatedBy,
               Version = o.Version,
               AttachmentFileIds = o.AttachmentFileIds,
           };

    private static IQueryable<Row> Order(IQueryable<Row> rows, PurchaseOrderSearchCriteria criteria)
        => (criteria.SortBy, criteria.SortDescending) switch
        {
            ("code", false) => rows.OrderBy(r => r.Code).ThenBy(r => r.Id),
            ("code", true) => rows.OrderByDescending(r => r.Code).ThenBy(r => r.Id),
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("agriProductName", false) => rows.OrderBy(r => r.AgriProductName).ThenBy(r => r.Id),
            ("agriProductName", true) => rows.OrderByDescending(r => r.AgriProductName).ThenBy(r => r.Id),
            ("productionGroupName", false) => rows.OrderBy(r => r.ProductionGroupName).ThenBy(r => r.Id),
            ("productionGroupName", true) => rows.OrderByDescending(r => r.ProductionGroupName).ThenBy(r => r.Id),
            ("seasonName", false) => rows.OrderBy(r => r.SeasonName).ThenBy(r => r.Id),
            ("seasonName", true) => rows.OrderByDescending(r => r.SeasonName).ThenBy(r => r.Id),
            ("procurementPlanName", false) => rows.OrderBy(r => r.ProcurementPlanName).ThenBy(r => r.Id),
            ("procurementPlanName", true) => rows.OrderByDescending(r => r.ProcurementPlanName).ThenBy(r => r.Id),
            ("procurementPeriodName", false) => rows.OrderBy(r => r.ProcurementPeriodName).ThenBy(r => r.Id),
            ("procurementPeriodName", true) => rows.OrderByDescending(r => r.ProcurementPeriodName).ThenBy(r => r.Id),
            ("harvestRound", false) => rows.OrderBy(r => r.HarvestRound).ThenBy(r => r.Id),
            ("harvestRound", true) => rows.OrderByDescending(r => r.HarvestRound).ThenBy(r => r.Id),
            ("householdName", false) => rows.OrderBy(r => r.HouseholdName).ThenBy(r => r.Id),
            ("householdName", true) => rows.OrderByDescending(r => r.HouseholdName).ThenBy(r => r.Id),
            ("totalAmount", false) => rows.OrderBy(r => r.TotalAmount).ThenBy(r => r.Id),
            ("totalAmount", true) => rows.OrderByDescending(r => r.TotalAmount).ThenBy(r => r.Id),
            ("completedDate", false) => rows.OrderBy(r => r.CompletedDate).ThenBy(r => r.Id),
            ("completedDate", true) => rows.OrderByDescending(r => r.CompletedDate).ThenBy(r => r.Id),
            ("status", false) => rows.OrderBy(r => r.Status).ThenBy(r => r.Id),
            ("status", true) => rows.OrderByDescending(r => r.Status).ThenBy(r => r.Id),
            (_, false) => rows.OrderBy(r => r.PurchaseDate).ThenBy(r => r.Id),
            _ => rows.OrderByDescending(r => r.PurchaseDate).ThenBy(r => r.Id),
        };

    private static PurchaseOrderDto ToDto(Row r, IReadOnlyList<PurchaseOrderSubProductDto>? subProducts, IReadOnlyList<AttachmentDto>? attachmentDtos = null)
    {
        // Địa chỉ bên bán ghép từ chi tiết, xã, tỉnh của hồ sơ nông hộ (PTM-AC-01.3).
        var address = string.Join(", ", new[] { r.AddressDetail, r.WardName, r.ProvinceName }.Where(part => !string.IsNullOrWhiteSpace(part)));

        return new PurchaseOrderDto(
            r.Id, r.Code, r.Name, r.Kind, r.Status, r.SeasonId, r.SeasonName, r.ProductionGroupId, r.ProductionGroupName,
            r.HouseholdId, r.HouseholdCode, r.HouseholdName, r.HouseholdPhone, r.HouseholdEmail, address.Length == 0 ? null : address,
            r.ProcurementPlanId, r.ProcurementPlanName, r.ProcurementPeriodId, r.ProcurementPeriodName, r.HarvestRound, r.PlotId, r.PlotName,
            r.AgriProductId, r.AgriProductName, r.Unit, r.Quantity, r.UnitPrice, r.TotalAmount, r.DebtAmount, r.TotalAmount - r.DebtAmount,
            r.ExpiryDate, r.PurchaseDate, r.CompletedDate, r.CompletedAt, r.QualityPassRate, r.Note,
            r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture), subProducts, attachmentDtos);
    }
}
