using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.DiseaseLocations;

// Hiện thực IDiseaseLocationQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL nên ánh xạ sau khi lấy về).
// Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext. `Field` không có cột: luôn `CROP` (VTG-BR-01).
internal sealed class EfDiseaseLocationQueryService(NongNghiepDbContext db) : IDiseaseLocationQueryService
{
    public async Task<PagedList<DiseaseLocationDto>> SearchAsync(CatalogSearchCriteria criteria, CancellationToken ct)
    {
        var locations = FilterAndOrder(criteria);

        var totalCount = await locations.CountAsync(ct);
        var rows = await locations.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<DiseaseLocationDto>
        {
            Items = rows.Select(ToDto).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    // Đếm và duyệt CÙNG một FilterAndOrder với SearchAsync: xuất tệp theo đúng bộ lọc đang xem (docs/contracts/exports.md §1).
    public Task<int> CountAsync(CatalogSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<DiseaseLocationDto> StreamAsync(CatalogSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<DiseaseLocationDto>(
            maxRows,
            async (skip, take, token) => (await ordered.Skip(skip).Take(take).ToListAsync(token)).Select(ToDto).ToList(),
            ct);
    }

    public async Task<DiseaseLocationDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var location = await db.DiseaseLocations.AsNoTracking().SingleOrDefaultAsync(l => l.Id == id, ct);
        return location is null ? null : ToDto(location);
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Page/PageSize không đọc ở đây. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<DiseaseLocation> FilterAndOrder(CatalogSearchCriteria criteria)
    {
        var locations = CatalogQueryFilters.Apply(db.DiseaseLocations.AsNoTracking(), criteria);

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => locations.OrderBy(l => l.Name).ThenBy(l => l.Id),
            ("name", true) => locations.OrderByDescending(l => l.Name).ThenBy(l => l.Id),
            ("source", false) => locations.OrderBy(l => l.Source).ThenBy(l => l.Code).ThenBy(l => l.Id),
            ("source", true) => locations.OrderByDescending(l => l.Source).ThenBy(l => l.Code).ThenBy(l => l.Id),
            ("isActive", false) => locations.OrderBy(l => l.IsActive).ThenBy(l => l.Code).ThenBy(l => l.Id),
            ("isActive", true) => locations.OrderByDescending(l => l.IsActive).ThenBy(l => l.Code).ThenBy(l => l.Id),
            (_, true) => locations.OrderByDescending(l => l.Code).ThenBy(l => l.Id),
            _ => locations.OrderBy(l => l.Code).ThenBy(l => l.Id),
        };
    }

    private static DiseaseLocationDto ToDto(DiseaseLocation l)
        => new(
            l.Id, l.Code, l.Name, CatalogUnits.FieldCrop, l.Description, l.IsActive, l.Source, l.LibraryKey,
            l.CreatedAt, l.CreatedBy, l.UpdatedAt, l.UpdatedBy, l.Version.ToString(CultureInfo.InvariantCulture));
}
