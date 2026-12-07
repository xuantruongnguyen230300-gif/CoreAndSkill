using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.CropGroups;

// Hiện thực ICropGroupQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL nên ánh xạ sau khi lấy về).
// Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
internal sealed class EfCropGroupQueryService(NongNghiepDbContext db) : ICropGroupQueryService
{
    private sealed record Row(
        Guid Id,
        string Code,
        string Name,
        string Field,
        string YieldUnit,
        string BaseUnit,
        string? Description,
        bool IsActive,
        string Source,
        string? LibraryKey,
        DateTimeOffset? CreatedAt,
        string? CreatedBy,
        DateTimeOffset? UpdatedAt,
        string? UpdatedBy,
        uint Version);

    public async Task<PagedList<CropGroupDto>> SearchAsync(CatalogSearchCriteria criteria, CancellationToken ct)
    {
        var groups = FilterAndOrder(criteria);

        var totalCount = await groups.CountAsync(ct);
        var rows = await Project(groups.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize)).ToListAsync(ct);

        return new PagedList<CropGroupDto>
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

    public IAsyncEnumerable<CropGroupDto> StreamAsync(CatalogSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<CropGroupDto>(
            maxRows,
            async (skip, take, token) => (await Project(ordered.Skip(skip).Take(take)).ToListAsync(token)).Select(ToDto).ToList(),
            ct);
    }

    public async Task<CropGroupDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Project(db.CropGroups.AsNoTracking().Where(g => g.Id == id)).SingleOrDefaultAsync(ct);
        return row is null ? null : ToDto(row);
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Page/PageSize không đọc ở đây. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<CropGroup> FilterAndOrder(CatalogSearchCriteria criteria)
    {
        var groups = CatalogQueryFilters.Apply(db.CropGroups.AsNoTracking(), criteria);

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => groups.OrderBy(g => g.Name).ThenBy(g => g.Id),
            ("name", true) => groups.OrderByDescending(g => g.Name).ThenBy(g => g.Id),
            ("source", false) => groups.OrderBy(g => g.Source).ThenBy(g => g.Code).ThenBy(g => g.Id),
            ("source", true) => groups.OrderByDescending(g => g.Source).ThenBy(g => g.Code).ThenBy(g => g.Id),
            ("isActive", false) => groups.OrderBy(g => g.IsActive).ThenBy(g => g.Code).ThenBy(g => g.Id),
            ("isActive", true) => groups.OrderByDescending(g => g.IsActive).ThenBy(g => g.Code).ThenBy(g => g.Id),
            (_, true) => groups.OrderByDescending(g => g.Code).ThenBy(g => g.Id),
            _ => groups.OrderBy(g => g.Code).ThenBy(g => g.Id),
        };
    }

    private static IQueryable<Row> Project(IQueryable<CropGroup> groups)
        => groups.Select(g => new Row(
            g.Id, g.Code, g.Name, g.Field, g.YieldUnit, g.BaseUnit, g.Description, g.IsActive, g.Source, g.LibraryKey,
            g.CreatedAt, g.CreatedBy, g.UpdatedAt, g.UpdatedBy, g.Version));

    private static CropGroupDto ToDto(Row r)
        => new(
            r.Id, r.Code, r.Name, r.Field, r.YieldUnit, r.BaseUnit, r.Description, r.IsActive, r.Source, r.LibraryKey,
            r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture));
}
