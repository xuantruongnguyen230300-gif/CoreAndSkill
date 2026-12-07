using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Diseases;
using CoreAndSkill.Modules.NongNghiep.Domain.Diseases;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Diseases;

// Hiện thực IDiseaseQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL nên ánh xạ sau khi lấy về).
// Ghép tác nhân và vị trí lúc truy vấn (tên hiện hành; nối ngoài vì cả hai đều tuỳ chọn). Tên loài của cả trang đọc bằng MỘT truy vấn thứ hai, không N+1.
// Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext — cho cả dòng con.
internal sealed class EfDiseaseQueryService(NongNghiepDbContext db) : IDiseaseQueryService
{
    // Lớp (không phải record có constructor) để chiếu bằng khởi tạo thành viên — nhờ đó OrderBy sau Select vẫn dịch được sang SQL.
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string? ScientificName { get; init; }
        public string Field { get; init; } = string.Empty;
        public Guid? PathogenId { get; init; }
        public string? PathogenCode { get; init; }
        public string? PathogenName { get; init; }
        public string? PathogenGroup { get; init; }
        public bool? PathogenIsActive { get; init; }
        public Guid? DiseaseLocationId { get; init; }
        public string? DiseaseLocationCode { get; init; }
        public string? DiseaseLocationName { get; init; }
        public bool? DiseaseLocationIsActive { get; init; }
        public string? LegalCategory { get; init; }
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

    public async Task<PagedList<DiseaseDto>> SearchAsync(DiseaseSearchCriteria criteria, CancellationToken ct)
    {
        var rows = FilterAndOrder(criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Base.Page - 1) * criteria.Base.PageSize).Take(criteria.Base.PageSize).ToListAsync(ct);

        return new PagedList<DiseaseDto>
        {
            Items = await ToDtosAsync(page, ct),
            Page = criteria.Base.Page,
            PageSize = criteria.Base.PageSize,
            TotalCount = totalCount,
        };
    }

    // Đếm và duyệt CÙNG một FilterAndOrder với SearchAsync: xuất tệp theo đúng bộ lọc đang xem (docs/contracts/exports.md §1).
    public Task<int> CountAsync(DiseaseSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<DiseaseDto> StreamAsync(DiseaseSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<DiseaseDto>(
            maxRows,
            async (skip, take, token) => await ToDtosAsync(await ordered.Skip(skip).Take(take).ToListAsync(token), token),
            ct);
    }

    public async Task<DiseaseDetailDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.Diseases.AsNoTracking().Where(d => d.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var species = await (
            from ds in db.DiseaseSpecies.AsNoTracking()
            where ds.DiseaseId == id
            join s in db.CropSpecies.AsNoTracking() on ds.CropSpeciesId equals s.Id
            join g in db.CropGroups.AsNoTracking() on s.CropGroupId equals g.Id
            orderby ds.SortOrder
            select new { s.Id, s.Code, s.Name, s.IsActive, GroupId = g.Id, GroupCode = g.Code, GroupName = g.Name }).ToListAsync(ct);

        return new DiseaseDetailDto(
            row.Id, row.Code, row.Name, row.ScientificName, row.Field,
            row.PathogenId, row.PathogenCode, row.PathogenName, row.PathogenGroup, row.PathogenIsActive,
            row.DiseaseLocationId, row.DiseaseLocationCode, row.DiseaseLocationName, row.DiseaseLocationIsActive,
            row.LegalCategory, row.Citation, row.Description,
            species.Select(s => new DiseaseSpeciesDto(s.Id, s.Code, s.Name, s.IsActive, s.GroupId, s.GroupCode, s.GroupName)).ToList(),
            row.IsActive, row.Source, row.LibraryKey, row.CreatedAt, row.CreatedBy, row.UpdatedAt, row.UpdatedBy,
            row.Version.ToString(CultureInfo.InvariantCulture));
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Page/PageSize không đọc ở đây. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Row> FilterAndOrder(DiseaseSearchCriteria criteria)
    {
        var diseases = CatalogQueryFilters.Apply(db.Diseases.AsNoTracking(), criteria.Base);

        if (criteria.PathogenId is { } pathogenId)
            diseases = diseases.Where(d => d.PathogenId == pathogenId);

        if (criteria.DiseaseLocationId is { } locationId)
            diseases = diseases.Where(d => d.DiseaseLocationId == locationId);

        if (criteria.LegalCategory is { } legalCategory)
            diseases = diseases.Where(d => d.LegalCategory == legalCategory);

        // Nhóm của tác nhân đang chọn (nhóm không lưu ở dịch bệnh).
        if (criteria.PathogenGroup is { } pathogenGroup)
            diseases = diseases.Where(d => db.Pathogens.Any(p => p.Id == d.PathogenId && p.PathogenGroup == pathogenGroup));

        // Có ÍT NHẤT một loài thuộc nhóm nuôi trồng.
        if (criteria.CropGroupId is { } groupId)
        {
            diseases = diseases.Where(d => db.DiseaseSpecies.Any(ds => ds.DiseaseId == d.Id
                && db.CropSpecies.Any(s => s.Id == ds.CropSpeciesId && s.CropGroupId == groupId)));
        }

        var rows = Join(diseases);

        return (criteria.Base.SortBy, criteria.Base.SortDescending) switch
        {
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("scientificName", false) => rows.OrderBy(r => r.ScientificName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("scientificName", true) => rows.OrderByDescending(r => r.ScientificName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("pathogenName", false) => rows.OrderBy(r => r.PathogenName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("pathogenName", true) => rows.OrderByDescending(r => r.PathogenName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("legalCategory", false) => rows.OrderBy(r => r.LegalCategory).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("legalCategory", true) => rows.OrderByDescending(r => r.LegalCategory).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("source", false) => rows.OrderBy(r => r.Source).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("source", true) => rows.OrderByDescending(r => r.Source).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isActive", false) => rows.OrderBy(r => r.IsActive).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isActive", true) => rows.OrderByDescending(r => r.IsActive).ThenBy(r => r.Code).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.Code).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.Code).ThenBy(r => r.Id),
        };
    }

    // Nối ngoài tác nhân và vị trí — một câu SQL, không N+1.
    private IQueryable<Row> Join(IQueryable<Disease> diseases)
        => from d in diseases
           join p in db.Pathogens.AsNoTracking() on d.PathogenId equals p.Id into pathogens
           from p in pathogens.DefaultIfEmpty()
           join l in db.DiseaseLocations.AsNoTracking() on d.DiseaseLocationId equals l.Id into locations
           from l in locations.DefaultIfEmpty()
           select new Row
           {
               Id = d.Id,
               Code = d.Code,
               Name = d.Name,
               ScientificName = d.ScientificName,
               Field = d.Field,
               PathogenId = d.PathogenId,
               PathogenCode = p == null ? null : p.Code,
               PathogenName = p == null ? null : p.Name,
               PathogenGroup = p == null ? null : p.PathogenGroup,
               PathogenIsActive = p == null ? null : p.IsActive,
               DiseaseLocationId = d.DiseaseLocationId,
               DiseaseLocationCode = l == null ? null : l.Code,
               DiseaseLocationName = l == null ? null : l.Name,
               DiseaseLocationIsActive = l == null ? null : l.IsActive,
               LegalCategory = d.LegalCategory,
               Citation = d.Citation,
               Description = d.Description,
               IsActive = d.IsActive,
               Source = d.Source,
               LibraryKey = d.LibraryKey,
               CreatedAt = d.CreatedAt,
               CreatedBy = d.CreatedBy,
               UpdatedAt = d.UpdatedAt,
               UpdatedBy = d.UpdatedBy,
               Version = d.Version,
           };

    // Tên loài của cả lô dịch bệnh bằng MỘT truy vấn (theo thứ tự dòng), rồi ánh xạ — không N+1.
    private async Task<List<DiseaseDto>> ToDtosAsync(IReadOnlyList<Row> rows, CancellationToken ct)
    {
        var ids = rows.Select(r => r.Id).ToList();
        var names = ids.Count == 0
            ? []
            : await (
                from ds in db.DiseaseSpecies.AsNoTracking()
                where ids.Contains(ds.DiseaseId)
                join s in db.CropSpecies.AsNoTracking() on ds.CropSpeciesId equals s.Id
                orderby ds.SortOrder
                select new { ds.DiseaseId, s.Name }).ToListAsync(ct);

        var byDisease = names.GroupBy(n => n.DiseaseId).ToDictionary(g => g.Key, g => (IReadOnlyList<string>)g.Select(n => n.Name).ToList());

        return rows.Select(r => new DiseaseDto(
            r.Id, r.Code, r.Name, r.ScientificName, r.Field,
            r.PathogenId, r.PathogenCode, r.PathogenName, r.PathogenGroup, r.PathogenIsActive,
            r.DiseaseLocationId, r.DiseaseLocationCode, r.DiseaseLocationName, r.DiseaseLocationIsActive,
            r.LegalCategory, r.Citation, r.Description,
            byDisease.GetValueOrDefault(r.Id, []),
            r.IsActive, r.Source, r.LibraryKey, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy,
            r.Version.ToString(CultureInfo.InvariantCulture))).ToList();
    }
}
