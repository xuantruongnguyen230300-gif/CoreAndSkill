using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.PriceBank;

// Hiện thực IPriceBankQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL nên ánh xạ sau khi lấy về).
// Ghép dòng giá với vật tư qua MỘT truy vấn UNION năm danh mục (PriceMaterialRows) — mã, tên, phân loại, đơn vị tính, doanh nghiệp là của vật tư, đọc hiện hành (NHG-BR-04).
// Nối trong (inner): vật tư đang có giá không xoá được nên dòng giá luôn có vật tư. Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
internal sealed class EfPriceBankQueryService(NongNghiepDbContext db) : IPriceBankQueryService
{
    // Lớp (không phải record có constructor) để chiếu bằng khởi tạo thành viên — nhờ đó OrderBy sau Select vẫn dịch được sang SQL.
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string MaterialGroup { get; init; } = string.Empty;
        public Guid MaterialId { get; init; }
        public string MaterialCode { get; init; } = string.Empty;
        public string MaterialName { get; init; } = string.Empty;
        public string? MaterialClass { get; init; }
        public bool MaterialIsActive { get; init; }
        public string? Unit { get; init; }
        public Guid? SupplierId { get; init; }
        public string? SupplierCode { get; init; }
        public string? SupplierName { get; init; }
        public decimal UnitPrice { get; init; }
        public string? Note { get; init; }
        public bool IsActive { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<PriceBankItemDto>> SearchAsync(PriceBankSearchCriteria criteria, CancellationToken ct)
    {
        var rows = FilterAndOrder(criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<PriceBankItemDto>
        {
            Items = page.Select(ToDto).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    // Đếm và duyệt CÙNG một FilterAndOrder với SearchAsync: xuất tệp theo đúng bộ lọc đang xem (docs/contracts/exports.md §1).
    public Task<int> CountAsync(PriceBankSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<PriceBankItemDto> StreamAsync(PriceBankSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<PriceBankItemDto>(
            maxRows,
            async (skip, take, token) => (await ordered.Skip(skip).Take(take).ToListAsync(token)).Select(ToDto).ToList(),
            ct);
    }

    public async Task<PriceBankItemDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.PriceBankItems.AsNoTracking().Where(p => p.Id == id)).SingleOrDefaultAsync(ct);
        return row is null ? null : ToDto(row);
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Page/PageSize không đọc ở đây. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Row> FilterAndOrder(PriceBankSearchCriteria criteria)
    {
        var prices = db.PriceBankItems.AsNoTracking();

        if (criteria.IsActive is { } isActive)
            prices = prices.Where(p => p.IsActive == isActive);

        if (criteria.MaterialGroup is { } group)
            prices = prices.Where(p => p.MaterialType == group);

        var rows = Join(prices);

        if (criteria.MaterialClass is { } materialClass)
            rows = rows.Where(r => r.MaterialClass == materialClass);

        // CH-BR-09: tìm khớp Mã HOẶC Tên của vật tư, không phân biệt hoa thường và dấu.
        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            rows = rows.Where(r =>
                EF.Functions.ILike(EF.Functions.Unaccent(r.MaterialCode), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(r.MaterialName), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => rows.OrderBy(r => r.MaterialName).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.MaterialName).ThenBy(r => r.Id),
            ("materialGroup", false) => rows.OrderBy(r => r.MaterialGroup).ThenBy(r => r.MaterialCode).ThenBy(r => r.Id),
            ("materialGroup", true) => rows.OrderByDescending(r => r.MaterialGroup).ThenBy(r => r.MaterialCode).ThenBy(r => r.Id),
            ("materialClass", false) => rows.OrderBy(r => r.MaterialClass).ThenBy(r => r.MaterialCode).ThenBy(r => r.Id),
            ("materialClass", true) => rows.OrderByDescending(r => r.MaterialClass).ThenBy(r => r.MaterialCode).ThenBy(r => r.Id),
            ("unit", false) => rows.OrderBy(r => r.Unit).ThenBy(r => r.MaterialCode).ThenBy(r => r.Id),
            ("unit", true) => rows.OrderByDescending(r => r.Unit).ThenBy(r => r.MaterialCode).ThenBy(r => r.Id),
            ("unitPrice", false) => rows.OrderBy(r => r.UnitPrice).ThenBy(r => r.MaterialCode).ThenBy(r => r.Id),
            ("unitPrice", true) => rows.OrderByDescending(r => r.UnitPrice).ThenBy(r => r.MaterialCode).ThenBy(r => r.Id),
            ("isActive", false) => rows.OrderBy(r => r.IsActive).ThenBy(r => r.MaterialCode).ThenBy(r => r.Id),
            ("isActive", true) => rows.OrderByDescending(r => r.IsActive).ThenBy(r => r.MaterialCode).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.MaterialCode).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.MaterialCode).ThenBy(r => r.Id),
        };
    }

    // Nối dòng giá với vật tư theo (nhóm, id) — một câu SQL, không N+1.
    private IQueryable<Row> Join(IQueryable<Domain.PriceBank.PriceBankItem> prices)
        => from p in prices
           join m in PriceMaterialRows.All(db) on new { Type = p.MaterialType, Id = p.MaterialId } equals new { m.Type, m.Id }
           select new Row
           {
               Id = p.Id,
               MaterialGroup = p.MaterialType,
               MaterialId = p.MaterialId,
               MaterialCode = m.Code,
               MaterialName = m.Name,
               MaterialClass = m.Class,
               MaterialIsActive = m.IsActive,
               Unit = m.Unit,
               SupplierId = m.SupplierId,
               SupplierCode = m.SupplierCode,
               SupplierName = m.SupplierName,
               UnitPrice = p.UnitPrice,
               Note = p.Note,
               IsActive = p.IsActive,
               CreatedAt = p.CreatedAt,
               CreatedBy = p.CreatedBy,
               UpdatedAt = p.UpdatedAt,
               UpdatedBy = p.UpdatedBy,
               Version = p.Version,
           };

    private static PriceBankItemDto ToDto(Row r)
        => new(
            r.Id, r.MaterialGroup, r.MaterialId, r.MaterialCode, r.MaterialName, r.MaterialClass, r.MaterialIsActive, r.Unit,
            r.SupplierId, r.SupplierCode, r.SupplierName, r.UnitPrice, r.Note, r.IsActive,
            r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture));
}
