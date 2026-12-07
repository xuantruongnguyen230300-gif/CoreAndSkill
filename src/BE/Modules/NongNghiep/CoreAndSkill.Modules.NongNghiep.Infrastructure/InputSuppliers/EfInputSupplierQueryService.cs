using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.InputSuppliers;
using CoreAndSkill.Modules.NongNghiep.Domain.InputSuppliers;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.InputSuppliers;

// Hiện thực IInputSupplierQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL). Không có bản cha để ghép.
// Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
internal sealed class EfInputSupplierQueryService(NongNghiepDbContext db) : IInputSupplierQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string? Address { get; init; }
        public string? Phone { get; init; }
        public string? TaxCode { get; init; }
        public bool IsActive { get; init; }
        public string Source { get; init; } = string.Empty;
        public string? LibraryKey { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<InputSupplierDto>> SearchAsync(CatalogSearchCriteria criteria, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        var totalCount = await ordered.CountAsync(ct);
        var page = await Project(ordered.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize)).ToListAsync(ct);

        return new PagedList<InputSupplierDto>
        {
            Items = page.Select(ToDto).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public Task<int> CountAsync(CatalogSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<InputSupplierDto> StreamAsync(CatalogSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<InputSupplierDto>(
            maxRows,
            async (skip, take, token) => (await Project(ordered.Skip(skip).Take(take)).ToListAsync(token)).Select(ToDto).ToList(),
            ct);
    }

    public async Task<InputSupplierDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Project(db.InputSuppliers.AsNoTracking().Where(e => e.Id == id)).SingleOrDefaultAsync(ct);
        return row is null ? null : ToDto(row);
    }

    // Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<InputSupplier> FilterAndOrder(CatalogSearchCriteria criteria)
    {
        var query = CatalogQueryFilters.Apply(db.InputSuppliers.AsNoTracking(), criteria);

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => query.OrderBy(e => e.Name).ThenBy(e => e.Id),
            ("name", true) => query.OrderByDescending(e => e.Name).ThenBy(e => e.Id),
            ("address", false) => query.OrderBy(e => e.Address).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("address", true) => query.OrderByDescending(e => e.Address).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("phone", false) => query.OrderBy(e => e.Phone).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("phone", true) => query.OrderByDescending(e => e.Phone).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("source", false) => query.OrderBy(e => e.Source).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("source", true) => query.OrderByDescending(e => e.Source).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("isActive", false) => query.OrderBy(e => e.IsActive).ThenBy(e => e.Code).ThenBy(e => e.Id),
            ("isActive", true) => query.OrderByDescending(e => e.IsActive).ThenBy(e => e.Code).ThenBy(e => e.Id),
            (_, true) => query.OrderByDescending(e => e.Code).ThenBy(e => e.Id),
            _ => query.OrderBy(e => e.Code).ThenBy(e => e.Id),
        };
    }

    private static IQueryable<Row> Project(IQueryable<InputSupplier> query)
        => query.Select(e => new Row
        {
            Id = e.Id,
            Code = e.Code,
            Name = e.Name,
            Address = e.Address,
            Phone = e.Phone,
            TaxCode = e.TaxCode,
            IsActive = e.IsActive,
            Source = e.Source,
            LibraryKey = e.LibraryKey,
            CreatedAt = e.CreatedAt,
            CreatedBy = e.CreatedBy,
            UpdatedAt = e.UpdatedAt,
            UpdatedBy = e.UpdatedBy,
            Version = e.Version,
        });

    private static InputSupplierDto ToDto(Row r)
        => new(
            r.Id, r.Code, r.Name, r.Address, r.Phone, r.TaxCode,
            r.IsActive, r.Source, r.LibraryKey, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy,
            r.Version.ToString(CultureInfo.InvariantCulture));
}
