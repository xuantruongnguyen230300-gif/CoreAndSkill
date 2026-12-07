using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Domain.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.AgriProducts;

// Hiện thực IAgriProductQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL nên ánh xạ sau khi lấy về).
// Ghép loài rồi nhóm của loài lúc truy vấn (tên hiện hành, không lưu lại — SPN-BR-01). Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
internal sealed class EfAgriProductQueryService(NongNghiepDbContext db) : IAgriProductQueryService
{
    // Lớp (không phải record có constructor) để chiếu bằng khởi tạo thành viên — nhờ đó OrderBy sau Select vẫn dịch được sang SQL.
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string Unit { get; init; } = string.Empty;
        public Guid CropSpeciesId { get; init; }
        public string CropSpeciesCode { get; init; } = string.Empty;
        public string CropSpeciesName { get; init; } = string.Empty;
        public bool CropSpeciesIsActive { get; init; }
        public Guid CropGroupId { get; init; }
        public string CropGroupCode { get; init; } = string.Empty;
        public string CropGroupName { get; init; } = string.Empty;
        public bool CropGroupIsActive { get; init; }
        public string Field { get; init; } = string.Empty;
        public bool IsActive { get; init; }
        public string Source { get; init; } = string.Empty;
        public string? LibraryKey { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<AgriProductDto>> SearchAsync(AgriProductSearchCriteria criteria, CancellationToken ct)
    {
        var rows = FilterAndOrder(criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Base.Page - 1) * criteria.Base.PageSize).Take(criteria.Base.PageSize).ToListAsync(ct);

        return new PagedList<AgriProductDto>
        {
            Items = page.Select(ToDto).ToList(),
            Page = criteria.Base.Page,
            PageSize = criteria.Base.PageSize,
            TotalCount = totalCount,
        };
    }

    // Đếm và duyệt CÙNG một FilterAndOrder với SearchAsync: xuất tệp theo đúng bộ lọc đang xem (docs/contracts/exports.md §1).
    public Task<int> CountAsync(AgriProductSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<AgriProductDto> StreamAsync(AgriProductSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<AgriProductDto>(
            maxRows,
            async (skip, take, token) => (await ordered.Skip(skip).Take(take).ToListAsync(token)).Select(ToDto).ToList(),
            ct);
    }

    public async Task<AgriProductDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.AgriProducts.AsNoTracking().Where(p => p.Id == id)).SingleOrDefaultAsync(ct);
        return row is null ? null : ToDto(row);
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Page/PageSize không đọc ở đây. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Row> FilterAndOrder(AgriProductSearchCriteria criteria)
    {
        var products = CatalogQueryFilters.Apply(db.AgriProducts.AsNoTracking(), criteria.Base);
        if (criteria.CropSpeciesId is { } speciesId)
            products = products.Where(p => p.CropSpeciesId == speciesId);

        var rows = Join(products);
        if (criteria.CropGroupId is { } groupId)
            rows = rows.Where(r => r.CropGroupId == groupId);

        return (criteria.Base.SortBy, criteria.Base.SortDescending) switch
        {
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("unit", false) => rows.OrderBy(r => r.Unit).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("unit", true) => rows.OrderByDescending(r => r.Unit).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("cropSpeciesName", false) => rows.OrderBy(r => r.CropSpeciesName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("cropSpeciesName", true) => rows.OrderByDescending(r => r.CropSpeciesName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("cropGroupName", false) => rows.OrderBy(r => r.CropGroupName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("cropGroupName", true) => rows.OrderByDescending(r => r.CropGroupName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("source", false) => rows.OrderBy(r => r.Source).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("source", true) => rows.OrderByDescending(r => r.Source).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isActive", false) => rows.OrderBy(r => r.IsActive).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isActive", true) => rows.OrderByDescending(r => r.IsActive).ThenBy(r => r.Code).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.Code).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.Code).ThenBy(r => r.Id),
        };
    }

    // Ghép loài và nhóm của loài — một câu SQL, không N+1. Lĩnh vực là của nhóm.
    private IQueryable<Row> Join(IQueryable<AgriProduct> products)
        => from p in products
           join s in db.CropSpecies.AsNoTracking() on p.CropSpeciesId equals s.Id
           join g in db.CropGroups.AsNoTracking() on s.CropGroupId equals g.Id
           select new Row
           {
               Id = p.Id,
               Code = p.Code,
               Name = p.Name,
               Unit = p.Unit,
               CropSpeciesId = s.Id,
               CropSpeciesCode = s.Code,
               CropSpeciesName = s.Name,
               CropSpeciesIsActive = s.IsActive,
               CropGroupId = g.Id,
               CropGroupCode = g.Code,
               CropGroupName = g.Name,
               CropGroupIsActive = g.IsActive,
               Field = g.Field,
               IsActive = p.IsActive,
               Source = p.Source,
               LibraryKey = p.LibraryKey,
               CreatedAt = p.CreatedAt,
               CreatedBy = p.CreatedBy,
               UpdatedAt = p.UpdatedAt,
               UpdatedBy = p.UpdatedBy,
               Version = p.Version,
           };

    private static AgriProductDto ToDto(Row r)
        => new(
            r.Id, r.Code, r.Name, r.Unit, r.CropSpeciesId, r.CropSpeciesCode, r.CropSpeciesName, r.CropSpeciesIsActive,
            r.CropGroupId, r.CropGroupCode, r.CropGroupName, r.CropGroupIsActive, r.Field,
            r.IsActive, r.Source, r.LibraryKey, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy,
            r.Version.ToString(CultureInfo.InvariantCulture));
}
