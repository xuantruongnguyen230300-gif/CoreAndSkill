using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.DiseaseRegulations;

// Hiện thực IDiseaseRegulationQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL). Loài và dịch bệnh nối NGOÀI (left join) nên quy định
// vẫn hiện nếu loài hay dịch bệnh sau này bị xoá mềm. Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
internal sealed class EfDiseaseRegulationQueryService(NongNghiepDbContext db) : IDiseaseRegulationQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Name { get; init; } = string.Empty;
        public string Field { get; init; } = string.Empty;
        public Guid CropSpeciesId { get; init; }
        public string? CropSpeciesCode { get; init; }
        public string? CropSpeciesName { get; init; }
        public bool? CropSpeciesIsActive { get; init; }
        public Guid? DiseaseId { get; init; }
        public string? DiseaseCode { get; init; }
        public string? DiseaseName { get; init; }
        public bool? DiseaseIsActive { get; init; }
        public string? Standard { get; init; }
        public string Description { get; init; } = string.Empty;
        public bool IsActive { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<DiseaseRegulationDto>> SearchAsync(DiseaseRegulationSearchCriteria criteria, CancellationToken ct)
    {
        var rows = FilterAndOrder(criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<DiseaseRegulationDto>
        {
            Items = [.. page.Select(ToDto)],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<DiseaseRegulationDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.DiseaseRegulations.AsNoTracking().Where(r => r.Id == id)).SingleOrDefaultAsync(ct);
        return row is null ? null : ToDto(row);
    }

    // Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Row> FilterAndOrder(DiseaseRegulationSearchCriteria criteria)
    {
        var regulations = db.DiseaseRegulations.AsNoTracking();

        // Tìm một phần trên Tên, không phân biệt hoa thường và dấu.
        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            regulations = regulations.Where(r => EF.Functions.ILike(EF.Functions.Unaccent(r.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        if (criteria.CropSpeciesId is { } speciesId)
            regulations = regulations.Where(r => r.CropSpeciesId == speciesId);

        if (criteria.DiseaseId is { } diseaseId)
            regulations = regulations.Where(r => r.DiseaseId == diseaseId);

        if (criteria.Standard is { } standard)
            regulations = regulations.Where(r => r.Standard == standard);

        if (criteria.IsActive is { } isActive)
            regulations = regulations.Where(r => r.IsActive == isActive);

        var rows = Join(regulations);

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("cropSpeciesName", false) => rows.OrderBy(r => r.CropSpeciesName).ThenBy(r => r.Id),
            ("cropSpeciesName", true) => rows.OrderByDescending(r => r.CropSpeciesName).ThenBy(r => r.Id),
            ("diseaseName", false) => rows.OrderBy(r => r.DiseaseName).ThenBy(r => r.Id),
            ("diseaseName", true) => rows.OrderByDescending(r => r.DiseaseName).ThenBy(r => r.Id),
            ("standard", false) => rows.OrderBy(r => r.Standard).ThenBy(r => r.Id),
            ("standard", true) => rows.OrderByDescending(r => r.Standard).ThenBy(r => r.Id),
            ("updatedAt", false) => rows.OrderBy(r => r.UpdatedAt).ThenBy(r => r.Id),
            ("updatedAt", true) => rows.OrderByDescending(r => r.UpdatedAt).ThenBy(r => r.Id),
            ("isActive", false) => rows.OrderBy(r => r.IsActive).ThenBy(r => r.Name).ThenBy(r => r.Id),
            ("isActive", true) => rows.OrderByDescending(r => r.IsActive).ThenBy(r => r.Name).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
        };
    }

    private IQueryable<Row> Join(IQueryable<DiseaseRegulation> regulations)
        => from r in regulations
           join s in db.CropSpecies.AsNoTracking() on r.CropSpeciesId equals s.Id into species
           from s in species.DefaultIfEmpty()
           join d in db.Diseases.AsNoTracking() on r.DiseaseId equals d.Id into diseases
           from d in diseases.DefaultIfEmpty()
           select new Row
           {
               Id = r.Id,
               Name = r.Name,
               Field = r.Field,
               CropSpeciesId = r.CropSpeciesId,
               CropSpeciesCode = s == null ? null : s.Code,
               CropSpeciesName = s == null ? null : s.Name,
               CropSpeciesIsActive = s == null ? null : s.IsActive,
               DiseaseId = r.DiseaseId,
               DiseaseCode = d == null ? null : d.Code,
               DiseaseName = d == null ? null : d.Name,
               DiseaseIsActive = d == null ? null : d.IsActive,
               Standard = r.Standard,
               Description = r.Description,
               IsActive = r.IsActive,
               CreatedAt = r.CreatedAt,
               CreatedBy = r.CreatedBy,
               UpdatedAt = r.UpdatedAt,
               UpdatedBy = r.UpdatedBy,
               Version = r.Version,
           };

    private static DiseaseRegulationDto ToDto(Row r)
        => new(
            r.Id, r.Name, r.Field,
            r.CropSpeciesId, r.CropSpeciesCode ?? string.Empty, r.CropSpeciesName ?? string.Empty, r.CropSpeciesIsActive ?? false,
            r.DiseaseId, r.DiseaseCode, r.DiseaseName, r.DiseaseIsActive,
            r.Standard, r.Description, r.IsActive,
            r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture));
}
