using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Domain.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ActiveIngredients;

// Hiện thực IActiveIngredientQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL nên ánh xạ sau khi lấy về).
// Bảng không có bản cha để ghép nên sắp xếp trên chính entity. Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
internal sealed class EfActiveIngredientQueryService(NongNghiepDbContext db) : IActiveIngredientQueryService
{
    // Lớp (không phải record có constructor) để chiếu bằng khởi tạo thành viên.
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string? MaterialGroup { get; init; }
        public string? MaterialClass { get; init; }
        public string? Citation { get; init; }
        public string? ControlStatus { get; init; }
        public string? Description { get; init; }
        public bool IsActive { get; init; }
        public string Source { get; init; } = string.Empty;
        public string? LibraryKey { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<ActiveIngredientDto>> SearchAsync(ActiveIngredientSearchCriteria criteria, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        var totalCount = await ordered.CountAsync(ct);
        var page = await Project(ordered.Skip((criteria.Base.Page - 1) * criteria.Base.PageSize).Take(criteria.Base.PageSize)).ToListAsync(ct);

        return new PagedList<ActiveIngredientDto>
        {
            Items = page.Select(ToDto).ToList(),
            Page = criteria.Base.Page,
            PageSize = criteria.Base.PageSize,
            TotalCount = totalCount,
        };
    }

    // Đếm và duyệt CÙNG một FilterAndOrder với SearchAsync: xuất tệp theo đúng bộ lọc đang xem (docs/contracts/exports.md §1).
    public Task<int> CountAsync(ActiveIngredientSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<ActiveIngredientDto> StreamAsync(ActiveIngredientSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<ActiveIngredientDto>(
            maxRows,
            async (skip, take, token) => (await Project(ordered.Skip(skip).Take(take)).ToListAsync(token)).Select(ToDto).ToList(),
            ct);
    }

    public async Task<ActiveIngredientDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Project(db.ActiveIngredients.AsNoTracking().Where(e => e.Id == id)).SingleOrDefaultAsync(ct);
        return row is null ? null : ToDto(row);
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<ActiveIngredient> FilterAndOrder(ActiveIngredientSearchCriteria criteria)
    {
        var query = CatalogQueryFilters.Apply(db.ActiveIngredients.AsNoTracking(), criteria.Base);
        if (criteria.MaterialGroup is { } group)
            query = query.Where(e => e.MaterialGroup == group);

        if (criteria.MaterialClass is { } materialClass)
            query = query.Where(e => e.MaterialClass == materialClass);

        return (criteria.Base.SortBy, criteria.Base.SortDescending) switch
        {
            ("name", false) => query.OrderBy(e => e.Name).ThenBy(e => e.Id),
            ("name", true) => query.OrderByDescending(e => e.Name).ThenBy(e => e.Id),
            ("materialGroup", false) => query.OrderBy(e => e.MaterialGroup).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("materialGroup", true) => query.OrderByDescending(e => e.MaterialGroup).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("materialClass", false) => query.OrderBy(e => e.MaterialClass).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("materialClass", true) => query.OrderByDescending(e => e.MaterialClass).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("controlStatus", false) => query.OrderBy(e => e.ControlStatus).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("controlStatus", true) => query.OrderByDescending(e => e.ControlStatus).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("source", false) => query.OrderBy(e => e.Source).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("source", true) => query.OrderByDescending(e => e.Source).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("isActive", false) => query.OrderBy(e => e.IsActive).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("isActive", true) => query.OrderByDescending(e => e.IsActive).ThenBy(e => e.Code).ThenBy(e => e.Id),
            (_, true) => query.OrderByDescending(e => e.Code).ThenBy(e => e.Id),
            _ => query.OrderBy(e => e.Code).ThenBy(e => e.Id),
        };
    }

    private static IQueryable<Row> Project(IQueryable<ActiveIngredient> query)
        => query.Select(e => new Row
        {
            Id = e.Id,
            Code = e.Code,
            Name = e.Name,
            MaterialGroup = e.MaterialGroup,
            MaterialClass = e.MaterialClass,
            Citation = e.Citation,
            ControlStatus = e.ControlStatus,
            Description = e.Description,
            IsActive = e.IsActive,
            Source = e.Source,
            LibraryKey = e.LibraryKey,
            CreatedAt = e.CreatedAt,
            CreatedBy = e.CreatedBy,
            UpdatedAt = e.UpdatedAt,
            UpdatedBy = e.UpdatedBy,
            Version = e.Version,
        });

    private static ActiveIngredientDto ToDto(Row r)
        => new(
            r.Id, r.Code, r.Name, r.MaterialGroup, r.MaterialClass, r.Citation, r.ControlStatus, r.Description,
            r.IsActive, r.Source, r.LibraryKey, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy,
            r.Version.ToString(CultureInfo.InvariantCulture));
}
