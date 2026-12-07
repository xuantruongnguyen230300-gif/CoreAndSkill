using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Domain.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Pesticides;

// Hiện thực IPesticideQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL nên ánh xạ sau khi lấy về).
// Ghép doanh nghiệp vật tư lúc truy vấn (tên hiện hành; nối ngoài vì bản kế thừa có thể chưa có doanh nghiệp). Tên hoạt chất của cả trang đọc bằng MỘT truy vấn thứ hai,
// không N+1. Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext — cho cả dòng con.
internal sealed class EfPesticideQueryService(NongNghiepDbContext db) : IPesticideQueryService
{
    // Lớp (không phải record có constructor) để chiếu bằng khởi tạo thành viên — nhờ đó OrderBy sau Select vẫn dịch được sang SQL.
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string Class { get; init; } = string.Empty;
        public string Unit { get; init; } = string.Empty;
        public string? DosageForm { get; init; }
        public string? PackageForm { get; init; }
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

    public async Task<PagedList<PesticideDto>> SearchAsync(PesticideSearchCriteria criteria, CancellationToken ct)
    {
        var rows = FilterAndOrder(criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Base.Page - 1) * criteria.Base.PageSize).Take(criteria.Base.PageSize).ToListAsync(ct);

        return new PagedList<PesticideDto>
        {
            Items = await ToDtosAsync(page, ct),
            Page = criteria.Base.Page,
            PageSize = criteria.Base.PageSize,
            TotalCount = totalCount,
        };
    }

    // Đếm và duyệt CÙNG một FilterAndOrder với SearchAsync: xuất tệp theo đúng bộ lọc đang xem (docs/contracts/exports.md §1).
    public Task<int> CountAsync(PesticideSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<PesticideDto> StreamAsync(PesticideSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<PesticideDto>(
            maxRows,
            async (skip, take, token) => await ToDtosAsync(await ordered.Skip(skip).Take(take).ToListAsync(token), token),
            ct);
    }

    public async Task<PesticideDetailDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.Pesticides.AsNoTracking().Where(p => p.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var ingredients = await (
            from i in db.PesticideIngredients.AsNoTracking()
            where i.PesticideId == id
            join a in db.ActiveIngredients.AsNoTracking() on i.ActiveIngredientId equals a.Id
            orderby i.SortOrder
            select new { i.ActiveIngredientId, a.Code, a.Name, a.IsActive, i.Content, i.Unit, i.IsMain }).ToListAsync(ct);

        var targets = await (
            from t in db.PesticideTargets.AsNoTracking()
            where t.PesticideId == id
            join g in db.CropGroups.AsNoTracking() on t.CropGroupId equals g.Id into groups
            from g in groups.DefaultIfEmpty()
            join s in db.CropSpecies.AsNoTracking() on t.CropSpeciesId equals s.Id into species
            from s in species.DefaultIfEmpty()
            join d in db.Diseases.AsNoTracking() on t.DiseaseId equals d.Id
            orderby t.SortOrder
            select new
            {
                t.CropGroupId,
                CropGroupCode = g == null ? null : g.Code,
                CropGroupName = g == null ? null : g.Name,
                t.CropSpeciesId,
                CropSpeciesCode = s == null ? null : s.Code,
                CropSpeciesName = s == null ? null : s.Name,
                t.DiseaseId,
                DiseaseCode = d.Code,
                DiseaseName = d.Name,
                DiseaseIsActive = d.IsActive,
                t.PreHarvestDays,
                t.ReentryDays,
            }).ToListAsync(ct);

        return new PesticideDetailDto(
            row.Id, row.Code, row.Name, row.Class, row.Unit, row.DosageForm, row.PackageForm, row.DistributionForm, row.OriginCountry,
            row.SupplierId, row.SupplierCode, row.SupplierName, row.SupplierIsActive, row.Citation, row.Description,
            ingredients.Select(i => new MaterialIngredientDto(i.ActiveIngredientId, i.Code, i.Name, i.IsActive, i.Content, i.Unit, i.IsMain)).ToList(),
            targets.Select(t => new PesticideTargetDto(
                t.CropGroupId, t.CropGroupCode, t.CropGroupName, t.CropSpeciesId, t.CropSpeciesCode, t.CropSpeciesName, t.DiseaseId,
                t.DiseaseCode, t.DiseaseName, t.DiseaseIsActive, t.PreHarvestDays, t.ReentryDays)).ToList(),
            row.IsActive, row.Source, row.LibraryKey, row.CreatedAt, row.CreatedBy, row.UpdatedAt, row.UpdatedBy,
            row.Version.ToString(CultureInfo.InvariantCulture));
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Page/PageSize không đọc ở đây. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Row> FilterAndOrder(PesticideSearchCriteria criteria)
    {
        var pesticides = CatalogQueryFilters.ApplyFlags(db.Pesticides.AsNoTracking(), criteria.Base);

        // TBV-BR-06: tìm khớp Mã, Tên HOẶC tên một hoạt chất của thuốc — không phân biệt hoa thường và dấu.
        if (!string.IsNullOrWhiteSpace(criteria.Base.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.Base.SearchText);
            pesticides = pesticides.Where(p =>
                EF.Functions.ILike(EF.Functions.Unaccent(p.Code), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(p.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || db.PesticideIngredients.Any(i => i.PesticideId == p.Id
                    && db.ActiveIngredients.Any(a => a.Id == i.ActiveIngredientId
                        && EF.Functions.ILike(EF.Functions.Unaccent(a.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter))));
        }

        if (criteria.Class is { } classCode)
            pesticides = pesticides.Where(p => p.Class == classCode);

        if (criteria.SupplierId is { } supplierId)
            pesticides = pesticides.Where(p => p.SupplierId == supplierId);

        if (criteria.DistributionForm is { } distributionForm)
            pesticides = pesticides.Where(p => p.DistributionForm == distributionForm);

        var rows = Join(pesticides);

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
    private IQueryable<Row> Join(IQueryable<Pesticide> pesticides)
        => from p in pesticides
           join s in db.InputSuppliers.AsNoTracking() on p.SupplierId equals s.Id into suppliers
           from s in suppliers.DefaultIfEmpty()
           select new Row
           {
               Id = p.Id,
               Code = p.Code,
               Name = p.Name,
               Class = p.Class,
               Unit = p.Unit,
               DosageForm = p.DosageForm,
               PackageForm = p.PackageForm,
               DistributionForm = p.DistributionForm,
               OriginCountry = p.OriginCountry,
               SupplierId = p.SupplierId,
               SupplierCode = s == null ? null : s.Code,
               SupplierName = s == null ? null : s.Name,
               SupplierIsActive = s == null ? null : s.IsActive,
               Citation = p.Citation,
               Description = p.Description,
               IsActive = p.IsActive,
               Source = p.Source,
               LibraryKey = p.LibraryKey,
               CreatedAt = p.CreatedAt,
               CreatedBy = p.CreatedBy,
               UpdatedAt = p.UpdatedAt,
               UpdatedBy = p.UpdatedBy,
               Version = p.Version,
           };

    // Tên hoạt chất của cả lô thuốc bằng MỘT truy vấn (theo thứ tự dòng), rồi ánh xạ — không N+1.
    private async Task<List<PesticideDto>> ToDtosAsync(IReadOnlyList<Row> rows, CancellationToken ct)
    {
        var ids = rows.Select(r => r.Id).ToList();
        var names = ids.Count == 0
            ? []
            : await (
                from i in db.PesticideIngredients.AsNoTracking()
                where ids.Contains(i.PesticideId)
                join a in db.ActiveIngredients.AsNoTracking() on i.ActiveIngredientId equals a.Id
                orderby i.SortOrder
                select new { i.PesticideId, a.Name }).ToListAsync(ct);

        var byPesticide = names.GroupBy(n => n.PesticideId).ToDictionary(g => g.Key, g => (IReadOnlyList<string>)g.Select(n => n.Name).ToList());

        return rows.Select(r => new PesticideDto(
            r.Id, r.Code, r.Name, r.Class, r.Unit, r.DosageForm, r.PackageForm, r.DistributionForm, r.OriginCountry,
            r.SupplierId, r.SupplierCode, r.SupplierName, r.SupplierIsActive, r.Citation, r.Description,
            byPesticide.GetValueOrDefault(r.Id, []),
            r.IsActive, r.Source, r.LibraryKey, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy,
            r.Version.ToString(CultureInfo.InvariantCulture))).ToList();
    }
}
