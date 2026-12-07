using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Domain.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Fertilizers;

// Hiện thực IFertilizerQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL). Ghép doanh nghiệp vật tư lúc truy vấn (nối ngoài vì
// bản kế thừa có thể chưa có doanh nghiệp). Tên thành phần của cả trang đọc bằng MỘT truy vấn thứ hai, không N+1. Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
internal sealed class EfFertilizerQueryService(NongNghiepDbContext db) : IFertilizerQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string Class { get; init; } = string.Empty;
        public string Unit { get; init; } = string.Empty;
        public string? DosageForm { get; init; }
        public string? Color { get; init; }
        public string DistributionForm { get; init; } = string.Empty;
        public string OriginCountry { get; init; } = string.Empty;
        public Guid? SupplierId { get; init; }
        public string? SupplierCode { get; init; }
        public string? SupplierName { get; init; }
        public bool? SupplierIsActive { get; init; }
        public string? Citation { get; init; }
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

    public async Task<PagedList<FertilizerDto>> SearchAsync(FertilizerSearchCriteria criteria, CancellationToken ct)
    {
        var rows = FilterAndOrder(criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Base.Page - 1) * criteria.Base.PageSize).Take(criteria.Base.PageSize).ToListAsync(ct);

        return new PagedList<FertilizerDto>
        {
            Items = await ToDtosAsync(page, ct),
            Page = criteria.Base.Page,
            PageSize = criteria.Base.PageSize,
            TotalCount = totalCount,
        };
    }

    public Task<int> CountAsync(FertilizerSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<FertilizerDto> StreamAsync(FertilizerSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<FertilizerDto>(
            maxRows,
            async (skip, take, token) => await ToDtosAsync(await ordered.Skip(skip).Take(take).ToListAsync(token), token),
            ct);
    }

    public async Task<FertilizerDetailDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.Fertilizers.AsNoTracking().Where(f => f.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var ingredients = await (
            from i in db.FertilizerIngredients.AsNoTracking()
            where i.FertilizerId == id
            join a in db.ActiveIngredients.AsNoTracking() on i.ActiveIngredientId equals a.Id
            orderby i.SortOrder
            select new { i.ActiveIngredientId, a.Code, a.Name, a.IsActive, i.Content, i.Unit, i.IsMain }).ToListAsync(ct);

        return new FertilizerDetailDto(
            row.Id, row.Code, row.Name, row.Class, row.Unit, row.DosageForm, row.Color, row.DistributionForm, row.OriginCountry,
            row.SupplierId, row.SupplierCode, row.SupplierName, row.SupplierIsActive, row.Citation, row.Description,
            ingredients.Select(i => new MaterialIngredientDto(i.ActiveIngredientId, i.Code, i.Name, i.IsActive, i.Content, i.Unit, i.IsMain)).ToList(),
            row.IsActive, row.Source, row.LibraryKey, row.CreatedAt, row.CreatedBy, row.UpdatedAt, row.UpdatedBy,
            row.Version.ToString(CultureInfo.InvariantCulture));
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Row> FilterAndOrder(FertilizerSearchCriteria criteria)
    {
        var fertilizers = CatalogQueryFilters.Apply(db.Fertilizers.AsNoTracking(), criteria.Base);

        if (criteria.Class is { } classCode)
            fertilizers = fertilizers.Where(f => f.Class == classCode);

        if (criteria.SupplierId is { } supplierId)
            fertilizers = fertilizers.Where(f => f.SupplierId == supplierId);

        if (criteria.DistributionForm is { } distributionForm)
            fertilizers = fertilizers.Where(f => f.DistributionForm == distributionForm);

        var rows = Join(fertilizers);

        return (criteria.Base.SortBy, criteria.Base.SortDescending) switch
        {
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("class", false) => rows.OrderBy(r => r.Class).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("class", true) => rows.OrderByDescending(r => r.Class).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("unit", false) => rows.OrderBy(r => r.Unit).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("unit", true) => rows.OrderByDescending(r => r.Unit).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("distributionForm", false) => rows.OrderBy(r => r.DistributionForm).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("distributionForm", true) => rows.OrderByDescending(r => r.DistributionForm).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("supplierName", false) => rows.OrderBy(r => r.SupplierName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("supplierName", true) => rows.OrderByDescending(r => r.SupplierName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("source", false) => rows.OrderBy(r => r.Source).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("source", true) => rows.OrderByDescending(r => r.Source).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isActive", false) => rows.OrderBy(r => r.IsActive).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isActive", true) => rows.OrderByDescending(r => r.IsActive).ThenBy(r => r.Code).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.Code).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.Code).ThenBy(r => r.Id),
        };
    }

    // Nối ngoài doanh nghiệp vật tư — một câu SQL, không N+1.
    private IQueryable<Row> Join(IQueryable<Fertilizer> fertilizers)
        => from f in fertilizers
           join s in db.InputSuppliers.AsNoTracking() on f.SupplierId equals s.Id into suppliers
           from s in suppliers.DefaultIfEmpty()
           select new Row
           {
               Id = f.Id,
               Code = f.Code,
               Name = f.Name,
               Class = f.Class,
               Unit = f.Unit,
               DosageForm = f.DosageForm,
               Color = f.Color,
               DistributionForm = f.DistributionForm,
               OriginCountry = f.OriginCountry,
               SupplierId = f.SupplierId,
               SupplierCode = s == null ? null : s.Code,
               SupplierName = s == null ? null : s.Name,
               SupplierIsActive = s == null ? null : s.IsActive,
               Citation = f.Citation,
               Description = f.Description,
               IsActive = f.IsActive,
               Source = f.Source,
               LibraryKey = f.LibraryKey,
               CreatedAt = f.CreatedAt,
               CreatedBy = f.CreatedBy,
               UpdatedAt = f.UpdatedAt,
               UpdatedBy = f.UpdatedBy,
               Version = f.Version,
           };

    // Tên thành phần của cả lô phân bón bằng MỘT truy vấn (theo thứ tự dòng), rồi ánh xạ — không N+1.
    private async Task<List<FertilizerDto>> ToDtosAsync(IReadOnlyList<Row> rows, CancellationToken ct)
    {
        var ids = rows.Select(r => r.Id).ToList();
        var names = ids.Count == 0
            ? []
            : await (
                from i in db.FertilizerIngredients.AsNoTracking()
                where ids.Contains(i.FertilizerId)
                join a in db.ActiveIngredients.AsNoTracking() on i.ActiveIngredientId equals a.Id
                orderby i.SortOrder
                select new { i.FertilizerId, a.Name }).ToListAsync(ct);

        var byFertilizer = names.GroupBy(n => n.FertilizerId).ToDictionary(g => g.Key, g => (IReadOnlyList<string>)g.Select(n => n.Name).ToList());

        return rows.Select(r => new FertilizerDto(
            r.Id, r.Code, r.Name, r.Class, r.Unit, r.DosageForm, r.Color, r.DistributionForm, r.OriginCountry,
            r.SupplierId, r.SupplierCode, r.SupplierName, r.SupplierIsActive, r.Citation, r.Description,
            byFertilizer.GetValueOrDefault(r.Id, []),
            r.IsActive, r.Source, r.LibraryKey, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy,
            r.Version.ToString(CultureInfo.InvariantCulture))).ToList();
    }
}
