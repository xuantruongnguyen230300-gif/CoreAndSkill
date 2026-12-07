using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseDiaries;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseDiaries;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Seasons;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.DiseaseDiaries;

// Hiện thực IDiseaseDiaryRepository — KHÔNG SaveChanges. Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext: nhật ký của hộ khác ngoài phạm vi "không tồn tại"; mùa vụ chỉ thấy khi (tài khoản liên kết) có vườn của hộ mình.
internal sealed class EfDiseaseDiaryRepository(NongNghiepDbContext db, IHouseholdScope scope) : IDiseaseDiaryRepository
{
    public async Task AddAsync(DiseaseDiary diary, CancellationToken ct)
        => await db.DiseaseDiaries.AddAsync(diary, ct);

    public Task<DiseaseDiary?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.DiseaseDiaries.FirstOrDefaultAsync(d => d.Id == id, ct);

    public Task<DiarySeasonState?> FindSeasonAsync(Guid seasonId, CancellationToken ct)
        => PlanQueryParts.VisibleSeasons(db, scope)
            .Where(s => s.Id == seasonId)
            .Select(s => new DiarySeasonState(s.Id, s.Status, s.StartDate))
            .SingleOrDefaultAsync(ct);

    public Task<DiaryPlotState?> FindSeasonPlotAsync(Guid seasonId, Guid plotId, CancellationToken ct)
        => (from sp in db.SeasonPlots.AsNoTracking()
            join p in db.Plots.AsNoTracking() on sp.PlotId equals p.Id
            join h in db.Households.AsNoTracking() on p.HouseholdId equals h.Id
            where sp.SeasonId == seasonId && sp.PlotId == plotId
            select new DiaryPlotState(p.Id, h.Id, h.IsActive))
            .SingleOrDefaultAsync(ct);

    public Task<bool?> FindDiseaseIsActiveAsync(Guid diseaseId, CancellationToken ct)
        => db.Diseases.AsNoTracking().Where(d => d.Id == diseaseId).Select(d => (bool?)d.IsActive).SingleOrDefaultAsync(ct);
}

// Hiện thực IDiseaseDiaryQueryService — chỉ đọc, MỘT câu SQL cho cả trang (nối ngoài mùa vụ, hộ, vườn, dịch bệnh). Phạm vi nông hộ áp qua bộ lọc IHouseholdOwned của disease_diary.
internal sealed class EfDiseaseDiaryQueryService(NongNghiepDbContext db) : IDiseaseDiaryQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public Guid SeasonId { get; init; }
        public string? SeasonName { get; init; }
        public Guid? SeasonRegulationId { get; init; }
        public Guid HouseholdId { get; init; }
        public string? HouseholdCode { get; init; }
        public string? HouseholdName { get; init; }
        public Guid PlotId { get; init; }
        public string? PlotCode { get; init; }
        public string? PlotName { get; init; }
        public Guid DiseaseId { get; init; }
        public string? DiseaseCode { get; init; }
        public string? DiseaseName { get; init; }
        public DateOnly RecordedDate { get; init; }
        public string? Description { get; init; }
        public string RequisitionStatus { get; init; } = string.Empty;
        public string? RequisitionRequestedBy { get; init; }
        public DateTimeOffset? RequisitionRequestedAt { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
    }

    public async Task<PagedList<DiseaseDiaryDto>> SearchAsync(DiseaseDiarySearchCriteria criteria, CancellationToken ct)
    {
        var rows = Order(Join(Filtered(criteria)), criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<DiseaseDiaryDto>
        {
            Items = [.. page.Select(r => ToDto(r, null))],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<DiseaseDiaryDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.DiseaseDiaries.AsNoTracking().Where(d => d.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        // Quy định của MÙA VỤ cùng bệnh với nhật ký, hoặc không gắn bệnh cụ thể (P2-Q25, P2-Q51); mùa vụ không chọn quy định thì rỗng.
        DiseaseDiaryRegulationDto? regulation = null;
        if (row.SeasonRegulationId is { } regulationId)
        {
            var diseaseId = row.DiseaseId;
            regulation = await db.DiseaseRegulations.AsNoTracking()
                .Where(r => r.Id == regulationId && (r.DiseaseId == null || r.DiseaseId == diseaseId))
                .Select(r => new DiseaseDiaryRegulationDto(r.Id, r.Name, r.Description, r.IsActive))
                .SingleOrDefaultAsync(ct);
        }

        return ToDto(row, regulation);
    }

    private IQueryable<DiseaseDiary> Filtered(DiseaseDiarySearchCriteria criteria)
    {
        var diaries = db.DiseaseDiaries.AsNoTracking();

        if (criteria.SeasonId is { } seasonId)
            diaries = diaries.Where(d => d.SeasonId == seasonId);

        if (criteria.HouseholdId is { } householdId)
            diaries = diaries.Where(d => d.HouseholdId == householdId);

        if (criteria.PlotId is { } plotId)
            diaries = diaries.Where(d => d.PlotId == plotId);

        if (criteria.DiseaseId is { } diseaseId)
            diaries = diaries.Where(d => d.DiseaseId == diseaseId);

        if (criteria.RequisitionStatuses.Count > 0)
        {
            var statuses = criteria.RequisitionStatuses;
            diaries = diaries.Where(d => statuses.Contains(d.RequisitionStatus));
        }

        if (criteria.RecordedFrom is { } from)
            diaries = diaries.Where(d => d.RecordedDate >= from);

        if (criteria.RecordedTo is { } to)
            diaries = diaries.Where(d => d.RecordedDate <= to);

        // Ô tìm khớp một trong ba: tên nông hộ, tên vườn, tên dịch bệnh (P2-Q51).
        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            diaries = diaries.Where(d =>
                db.Households.Any(h => h.Id == d.HouseholdId && EF.Functions.ILike(EF.Functions.Unaccent(h.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter))
                || db.Plots.Any(p => p.Id == d.PlotId && EF.Functions.ILike(EF.Functions.Unaccent(p.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter))
                || db.Diseases.Any(x => x.Id == d.DiseaseId && EF.Functions.ILike(EF.Functions.Unaccent(x.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)));
        }

        return diaries;
    }

    private IQueryable<Row> Join(IQueryable<DiseaseDiary> diaries)
        => from d in diaries
           join s in db.Seasons.AsNoTracking() on d.SeasonId equals s.Id into seasons
           from s in seasons.DefaultIfEmpty()
           join h in db.Households.AsNoTracking() on d.HouseholdId equals h.Id into households
           from h in households.DefaultIfEmpty()
           join p in db.Plots.AsNoTracking() on d.PlotId equals p.Id into plots
           from p in plots.DefaultIfEmpty()
           join x in db.Diseases.AsNoTracking() on d.DiseaseId equals x.Id into diseases
           from x in diseases.DefaultIfEmpty()
           select new Row
           {
               Id = d.Id,
               SeasonId = d.SeasonId,
               SeasonName = s == null ? null : s.Name,
               SeasonRegulationId = s == null ? null : s.DiseaseRegulationId,
               HouseholdId = d.HouseholdId,
               HouseholdCode = h == null ? null : h.Code,
               HouseholdName = h == null ? null : h.Name,
               PlotId = d.PlotId,
               PlotCode = p == null ? null : p.Code,
               PlotName = p == null ? null : p.Name,
               DiseaseId = d.DiseaseId,
               DiseaseCode = x == null ? null : x.Code,
               DiseaseName = x == null ? null : x.Name,
               RecordedDate = d.RecordedDate,
               Description = d.Description,
               RequisitionStatus = d.RequisitionStatus,
               RequisitionRequestedBy = d.RequisitionRequestedBy,
               RequisitionRequestedAt = d.RequisitionRequestedAt,
               CreatedAt = d.CreatedAt,
               CreatedBy = d.CreatedBy,
               UpdatedAt = d.UpdatedAt,
               UpdatedBy = d.UpdatedBy,
           };

    private static IQueryable<Row> Order(IQueryable<Row> rows, DiseaseDiarySearchCriteria criteria)
        => (criteria.SortBy, criteria.SortDescending) switch
        {
            ("householdName", false) => rows.OrderBy(r => r.HouseholdName).ThenBy(r => r.Id),
            ("householdName", true) => rows.OrderByDescending(r => r.HouseholdName).ThenBy(r => r.Id),
            ("diseaseName", false) => rows.OrderBy(r => r.DiseaseName).ThenBy(r => r.Id),
            ("diseaseName", true) => rows.OrderByDescending(r => r.DiseaseName).ThenBy(r => r.Id),
            ("plotName", false) => rows.OrderBy(r => r.PlotName).ThenBy(r => r.Id),
            ("plotName", true) => rows.OrderByDescending(r => r.PlotName).ThenBy(r => r.Id),
            ("seasonName", false) => rows.OrderBy(r => r.SeasonName).ThenBy(r => r.Id),
            ("seasonName", true) => rows.OrderByDescending(r => r.SeasonName).ThenBy(r => r.Id),
            ("requisitionStatus", false) => rows.OrderBy(r => r.RequisitionStatus).ThenBy(r => r.Id),
            ("requisitionStatus", true) => rows.OrderByDescending(r => r.RequisitionStatus).ThenBy(r => r.Id),
            (_, false) => rows.OrderBy(r => r.RecordedDate).ThenBy(r => r.Id),
            _ => rows.OrderByDescending(r => r.RecordedDate).ThenBy(r => r.Id),
        };

    private static DiseaseDiaryDto ToDto(Row r, DiseaseDiaryRegulationDto? regulation)
        => new(
            r.Id, r.SeasonId, r.SeasonName, r.HouseholdId, r.HouseholdCode, r.HouseholdName, r.PlotId, r.PlotCode, r.PlotName, r.DiseaseId, r.DiseaseCode, r.DiseaseName,
            r.RecordedDate, r.Description, r.RequisitionStatus, r.RequisitionRequestedBy, r.RequisitionRequestedAt, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, regulation);
}
