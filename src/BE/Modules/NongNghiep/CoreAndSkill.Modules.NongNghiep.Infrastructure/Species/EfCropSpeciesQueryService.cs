using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.Species;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Species;

// Hiện thực ICropSpeciesQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL nên ánh xạ sau khi lấy về).
// Ghép nhóm cha lúc truy vấn (tên hiện hành của nhóm, không lưu lại). Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext — cho cả nhóm lẫn giai đoạn.
internal sealed class EfCropSpeciesQueryService(NongNghiepDbContext db) : ICropSpeciesQueryService
{
    // Lớp (không phải record có constructor) để chiếu bằng khởi tạo thành viên — nhờ đó OrderBy sau Select vẫn dịch được sang SQL.
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string? ScientificName { get; init; }
        public Guid CropGroupId { get; init; }
        public string CropGroupCode { get; init; } = string.Empty;
        public string CropGroupName { get; init; } = string.Empty;
        public bool CropGroupIsActive { get; init; }
        public string YieldUnit { get; init; } = string.Empty;
        public string BaseUnit { get; init; } = string.Empty;
        public int? GrowthDays { get; init; }
        public int? HarvestDays { get; init; }
        public int? RestDays { get; init; }
        public string? Citation { get; init; }
        public string? Description { get; init; }
        public int StageCount { get; init; }
        public bool IsActive { get; init; }
        public string Source { get; init; } = string.Empty;
        public string? LibraryKey { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<CropSpeciesDto>> SearchAsync(CropSpeciesSearchCriteria criteria, CancellationToken ct)
    {
        var rows = FilterAndOrder(criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Base.Page - 1) * criteria.Base.PageSize).Take(criteria.Base.PageSize).ToListAsync(ct);

        return new PagedList<CropSpeciesDto>
        {
            Items = page.Select(ToDto).ToList(),
            Page = criteria.Base.Page,
            PageSize = criteria.Base.PageSize,
            TotalCount = totalCount,
        };
    }

    // Đếm và duyệt CÙNG một FilterAndOrder với SearchAsync: xuất tệp theo đúng bộ lọc đang xem (docs/contracts/exports.md §1).
    public Task<int> CountAsync(CropSpeciesSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<CropSpeciesDto> StreamAsync(CropSpeciesSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<CropSpeciesDto>(
            maxRows,
            async (skip, take, token) => (await ordered.Skip(skip).Take(take).ToListAsync(token)).Select(ToDto).ToList(),
            ct);
    }

    public async Task<CropSpeciesDetailDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.CropSpecies.AsNoTracking().Where(s => s.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var stages = await db.CropSpeciesStages
            .AsNoTracking()
            .Where(stage => stage.CropSpeciesId == id)
            .OrderBy(stage => stage.SortOrder)
            .Select(stage => new { stage.SortOrder, stage.Name, stage.Description })
            .ToListAsync(ct);

        return new CropSpeciesDetailDto(
            row.Id, row.Code, row.Name, row.ScientificName, row.CropGroupId, row.CropGroupCode, row.CropGroupName, row.CropGroupIsActive,
            row.YieldUnit, row.BaseUnit, row.GrowthDays, row.HarvestDays, row.RestDays, row.Citation, row.Description,
            stages.Select(stage => new CropSpeciesStageDto(stage.SortOrder, stage.Name, stage.Description)).ToList(),
            row.IsActive, row.Source, row.LibraryKey, row.CreatedAt, row.CreatedBy, row.UpdatedAt, row.UpdatedBy,
            row.Version.ToString(CultureInfo.InvariantCulture));
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Page/PageSize không đọc ở đây. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Row> FilterAndOrder(CropSpeciesSearchCriteria criteria)
    {
        var species = CatalogQueryFilters.Apply(db.CropSpecies.AsNoTracking(), criteria.Base);
        if (criteria.CropGroupId is { } groupId)
            species = species.Where(s => s.CropGroupId == groupId);

        var rows = Join(species);

        return (criteria.Base.SortBy, criteria.Base.SortDescending) switch
        {
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("scientificName", false) => rows.OrderBy(r => r.ScientificName).ThenBy(r => r.Id),
            ("scientificName", true) => rows.OrderByDescending(r => r.ScientificName).ThenBy(r => r.Id),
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

    // Ghép nhóm cha và đếm giai đoạn chưa xoá — một câu SQL, không N+1.
    private IQueryable<Row> Join(IQueryable<CropSpecies> species)
        => from s in species
           join g in db.CropGroups.AsNoTracking() on s.CropGroupId equals g.Id
           select new Row
           {
               Id = s.Id,
               Code = s.Code,
               Name = s.Name,
               ScientificName = s.ScientificName,
               CropGroupId = g.Id,
               CropGroupCode = g.Code,
               CropGroupName = g.Name,
               CropGroupIsActive = g.IsActive,
               YieldUnit = s.YieldUnit,
               BaseUnit = s.BaseUnit,
               GrowthDays = s.GrowthDays,
               HarvestDays = s.HarvestDays,
               RestDays = s.RestDays,
               Citation = s.Citation,
               Description = s.Description,
               StageCount = db.CropSpeciesStages.Count(stage => stage.CropSpeciesId == s.Id),
               IsActive = s.IsActive,
               Source = s.Source,
               LibraryKey = s.LibraryKey,
               CreatedAt = s.CreatedAt,
               CreatedBy = s.CreatedBy,
               UpdatedAt = s.UpdatedAt,
               UpdatedBy = s.UpdatedBy,
               Version = s.Version,
           };

    private static CropSpeciesDto ToDto(Row r)
        => new(
            r.Id, r.Code, r.Name, r.ScientificName, r.CropGroupId, r.CropGroupCode, r.CropGroupName, r.CropGroupIsActive,
            r.YieldUnit, r.BaseUnit, r.GrowthDays, r.HarvestDays, r.RestDays, r.Citation, r.Description, r.StageCount,
            r.IsActive, r.Source, r.LibraryKey, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy,
            r.Version.ToString(CultureInfo.InvariantCulture));
}
