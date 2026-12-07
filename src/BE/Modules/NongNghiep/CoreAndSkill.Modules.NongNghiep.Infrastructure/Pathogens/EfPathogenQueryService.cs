using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Domain.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Pathogens;

// Hiện thực IPathogenQueryService — chỉ đọc, ánh xạ sang DTO sau khi lấy về (token là chuỗi, không dịch được sang SQL). Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
internal sealed class EfPathogenQueryService(NongNghiepDbContext db) : IPathogenQueryService
{
    public async Task<PagedList<PathogenDto>> SearchAsync(PathogenSearchCriteria criteria, CancellationToken ct)
    {
        var pathogens = FilterAndOrder(criteria);

        var totalCount = await pathogens.CountAsync(ct);
        var rows = await pathogens.Skip((criteria.Base.Page - 1) * criteria.Base.PageSize).Take(criteria.Base.PageSize).ToListAsync(ct);

        return new PagedList<PathogenDto>
        {
            Items = rows.Select(ToDto).ToList(),
            Page = criteria.Base.Page,
            PageSize = criteria.Base.PageSize,
            TotalCount = totalCount,
        };
    }

    // Đếm và duyệt CÙNG một FilterAndOrder với SearchAsync: xuất tệp theo đúng bộ lọc đang xem (docs/contracts/exports.md §1).
    public Task<int> CountAsync(PathogenSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<PathogenDto> StreamAsync(PathogenSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<PathogenDto>(
            maxRows,
            async (skip, take, token) => (await ordered.Skip(skip).Take(take).ToListAsync(token)).Select(ToDto).ToList(),
            ct);
    }

    public async Task<PathogenDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var pathogen = await db.Pathogens.AsNoTracking().SingleOrDefaultAsync(p => p.Id == id, ct);
        return pathogen is null ? null : ToDto(pathogen);
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Page/PageSize không đọc ở đây. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Pathogen> FilterAndOrder(PathogenSearchCriteria criteria)
    {
        var pathogens = CatalogQueryFilters.Apply(db.Pathogens.AsNoTracking(), criteria.Base);
        if (criteria.PathogenGroup is { } group)
            pathogens = pathogens.Where(p => p.PathogenGroup == group);

        return (criteria.Base.SortBy, criteria.Base.SortDescending) switch
        {
            ("name", false) => pathogens.OrderBy(p => p.Name).ThenBy(p => p.Id),
            ("name", true) => pathogens.OrderByDescending(p => p.Name).ThenBy(p => p.Id),
            ("scientificName", false) => pathogens.OrderBy(p => p.ScientificName).ThenBy(p => p.Code).ThenBy(p => p.Id),
            ("scientificName", true) => pathogens.OrderByDescending(p => p.ScientificName).ThenBy(p => p.Code).ThenBy(p => p.Id),
            ("pathogenGroup", false) => pathogens.OrderBy(p => p.PathogenGroup).ThenBy(p => p.Code).ThenBy(p => p.Id),
            ("pathogenGroup", true) => pathogens.OrderByDescending(p => p.PathogenGroup).ThenBy(p => p.Code).ThenBy(p => p.Id),
            ("source", false) => pathogens.OrderBy(p => p.Source).ThenBy(p => p.Code).ThenBy(p => p.Id),
            ("source", true) => pathogens.OrderByDescending(p => p.Source).ThenBy(p => p.Code).ThenBy(p => p.Id),
            ("isActive", false) => pathogens.OrderBy(p => p.IsActive).ThenBy(p => p.Code).ThenBy(p => p.Id),
            ("isActive", true) => pathogens.OrderByDescending(p => p.IsActive).ThenBy(p => p.Code).ThenBy(p => p.Id),
            (_, true) => pathogens.OrderByDescending(p => p.Code).ThenBy(p => p.Id),
            _ => pathogens.OrderBy(p => p.Code).ThenBy(p => p.Id),
        };
    }

    private static PathogenDto ToDto(Pathogen p)
        => new(
            p.Id, p.Code, p.Name, p.ScientificName, p.Field, p.PathogenGroup, p.Citation, p.Description, p.IsActive, p.Source, p.LibraryKey,
            p.CreatedAt, p.CreatedBy, p.UpdatedAt, p.UpdatedBy, p.Version.ToString(CultureInfo.InvariantCulture));
}
