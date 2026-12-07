using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Procurement;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Procurement;

// Hiện thực ISaleRequestRepository — KHÔNG SaveChanges. Phiếu là bản ghi cấp nông hộ: bộ lọc HouseholdScope giữ đúng phiếu của hộ mình cho tài khoản liên kết; phiếu của hộ khác như không tồn tại (YCBH-AC-01.10).
internal sealed class EfSaleRequestRepository(NongNghiepDbContext db) : ISaleRequestRepository
{
    public async Task AddAsync(SaleRequest request, CancellationToken ct) => await db.SaleRequests.AddAsync(request, ct);

    public Task<SaleRequest?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.SaleRequests.FirstOrDefaultAsync(r => r.Id == id, ct);

    public void SetExpectedVersion(SaleRequest request, uint version)
    {
        var entry = db.Entry(request);
        entry.Property(e => e.Version).OriginalValue = version;

        // Lệnh không đổi cột nào thì EF bỏ qua câu UPDATE và phép so token cũng mất. Đánh dấu updated_at đổi để lượt ghi luôn UPDATE dòng.
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }
}

// Hiện thực ISaleRequestQueryService — chỉ đọc. Tên mùa vụ, nhóm, nông hộ, vườn, sản phẩm đọc ghép lúc truy vấn. Tài khoản liên kết chỉ thấy phiếu của hộ mình qua bộ lọc HouseholdScope.
internal sealed class EfSaleRequestQueryService(NongNghiepDbContext db) : ISaleRequestQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string Status { get; init; } = string.Empty;
        public Guid SeasonId { get; init; }
        public string? SeasonName { get; init; }
        public Guid ProductionGroupId { get; init; }
        public string? ProductionGroupName { get; init; }
        public Guid HouseholdId { get; init; }
        public string? HouseholdCode { get; init; }
        public string? HouseholdName { get; init; }
        public Guid PlotId { get; init; }
        public string? PlotCode { get; init; }
        public string? PlotName { get; init; }
        public Guid AgriProductId { get; init; }
        public string? AgriProductName { get; init; }
        public string? Unit { get; init; }
        public decimal Quantity { get; init; }
        public DateOnly? ExpectedHarvestDate { get; init; }
        public string? Note { get; init; }
        public DateOnly SubmittedDate { get; init; }
        public string? HandledBy { get; init; }
        public DateTimeOffset? HandledAt { get; init; }
        public string? RejectReason { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<SaleRequestDto>> SearchAsync(SaleRequestSearchCriteria criteria, CancellationToken ct)
    {
        var rows = Order(Join(Filtered(criteria)), criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<SaleRequestDto>
        {
            Items = [.. page.Select(ToDto)],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<SaleRequestDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.SaleRequests.AsNoTracking().Where(r => r.Id == id)).SingleOrDefaultAsync(ct);
        return row is null ? null : ToDto(row);
    }

    private IQueryable<SaleRequest> Filtered(SaleRequestSearchCriteria criteria)
    {
        var requests = db.SaleRequests.AsNoTracking();

        if (criteria.Statuses.Count > 0)
        {
            var statuses = criteria.Statuses;
            requests = requests.Where(r => statuses.Contains(r.Status));
        }

        if (criteria.SeasonId is { } seasonId)
            requests = requests.Where(r => r.SeasonId == seasonId);

        if (criteria.ProductionGroupId is { } groupId)
            requests = requests.Where(r => r.ProductionGroupId == groupId);

        if (criteria.HouseholdId is { } householdId)
            requests = requests.Where(r => r.HouseholdId == householdId);

        if (criteria.SubmittedFrom is { } from)
            requests = requests.Where(r => r.SubmittedDate >= from);

        if (criteria.SubmittedTo is { } to)
            requests = requests.Where(r => r.SubmittedDate <= to);

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            requests = requests.Where(r =>
                EF.Functions.ILike(EF.Functions.Unaccent(r.Code), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(r.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || db.AgriProducts.Any(a => a.Id == r.AgriProductId
                    && EF.Functions.ILike(EF.Functions.Unaccent(a.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter))
                || db.ProductionGroups.Any(g => g.Id == r.ProductionGroupId
                    && EF.Functions.ILike(EF.Functions.Unaccent(g.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter))
                || db.Households.Any(h => h.Id == r.HouseholdId
                    && EF.Functions.ILike(EF.Functions.Unaccent(h.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter))
                || db.Plots.Any(p => p.Id == r.PlotId
                    && EF.Functions.ILike(EF.Functions.Unaccent(p.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)));
        }

        return requests;
    }

    private IQueryable<Row> Join(IQueryable<SaleRequest> requests)
        => from r in requests
           join s in db.Seasons.AsNoTracking() on r.SeasonId equals s.Id into seasons
           from s in seasons.DefaultIfEmpty()
           join g in db.ProductionGroups.AsNoTracking() on r.ProductionGroupId equals g.Id into groups
           from g in groups.DefaultIfEmpty()
           join h in db.Households.AsNoTracking() on r.HouseholdId equals h.Id into households
           from h in households.DefaultIfEmpty()
           join pt in db.Plots.AsNoTracking() on r.PlotId equals pt.Id into plots
           from pt in plots.DefaultIfEmpty()
           join a in db.AgriProducts.AsNoTracking() on r.AgriProductId equals a.Id into products
           from a in products.DefaultIfEmpty()
           select new Row
           {
               Id = r.Id,
               Code = r.Code,
               Name = r.Name,
               Status = r.Status,
               SeasonId = r.SeasonId,
               SeasonName = s == null ? null : s.Name,
               ProductionGroupId = r.ProductionGroupId,
               ProductionGroupName = g == null ? null : g.Name,
               HouseholdId = r.HouseholdId,
               HouseholdCode = h == null ? null : h.Code,
               HouseholdName = h == null ? null : h.Name,
               PlotId = r.PlotId,
               PlotCode = pt == null ? null : pt.Code,
               PlotName = pt == null ? null : pt.Name,
               AgriProductId = r.AgriProductId,
               AgriProductName = a == null ? null : a.Name,
               Unit = r.Unit,
               Quantity = r.Quantity,
               ExpectedHarvestDate = r.ExpectedHarvestDate,
               Note = r.Note,
               SubmittedDate = r.SubmittedDate,
               HandledBy = r.HandledBy,
               HandledAt = r.HandledAt,
               RejectReason = r.RejectReason,
               CreatedAt = r.CreatedAt,
               CreatedBy = r.CreatedBy,
               UpdatedAt = r.UpdatedAt,
               UpdatedBy = r.UpdatedBy,
               Version = r.Version,
           };

    private static IQueryable<Row> Order(IQueryable<Row> rows, SaleRequestSearchCriteria criteria)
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
            ("householdName", false) => rows.OrderBy(r => r.HouseholdName).ThenBy(r => r.Id),
            ("householdName", true) => rows.OrderByDescending(r => r.HouseholdName).ThenBy(r => r.Id),
            ("plotName", false) => rows.OrderBy(r => r.PlotName).ThenBy(r => r.Id),
            ("plotName", true) => rows.OrderByDescending(r => r.PlotName).ThenBy(r => r.Id),
            ("status", false) => rows.OrderBy(r => r.Status).ThenBy(r => r.Id),
            ("status", true) => rows.OrderByDescending(r => r.Status).ThenBy(r => r.Id),
            (_, false) => rows.OrderBy(r => r.SubmittedDate).ThenBy(r => r.Id),
            _ => rows.OrderByDescending(r => r.SubmittedDate).ThenBy(r => r.Id),
        };

    private static SaleRequestDto ToDto(Row r)
        => new(
            r.Id, r.Code, r.Name, r.Status, r.SeasonId, r.SeasonName, r.ProductionGroupId, r.ProductionGroupName, r.HouseholdId, r.HouseholdCode, r.HouseholdName,
            r.PlotId, r.PlotCode, r.PlotName, r.AgriProductId, r.AgriProductName, r.Unit, r.Quantity, r.ExpectedHarvestDate, r.Note, r.SubmittedDate,
            r.HandledBy, r.HandledAt, r.RejectReason, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture));
}
