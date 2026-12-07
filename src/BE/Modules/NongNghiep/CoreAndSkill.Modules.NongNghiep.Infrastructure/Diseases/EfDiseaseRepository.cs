using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Diseases;
using CoreAndSkill.Modules.NongNghiep.Domain.Diseases;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Diseases;

internal sealed class EfDiseaseRepository(NongNghiepDbContext db) : EfCatalogRepository<Disease>(db), IDiseaseRepository
{
    // Dịch bệnh kèm bảng loài (bộ lọc xoá mềm áp cho cả dòng con) — để Update thay danh sách và Remove xoá mềm cả dòng con.
    protected override IQueryable<Disease> ForWrite() => Db.Diseases.Include(d => d.Species);

    public async Task<ParentState?> FindPathogenStateAsync(Guid pathogenId, CancellationToken ct)
    {
        var active = await Db.Pathogens.AsNoTracking().Where(p => p.Id == pathogenId).Select(p => (bool?)p.IsActive).SingleOrDefaultAsync(ct);
        return active is null ? null : new ParentState(active.Value);
    }

    public async Task<ParentState?> FindLocationStateAsync(Guid diseaseLocationId, CancellationToken ct)
    {
        var active = await Db.DiseaseLocations.AsNoTracking().Where(l => l.Id == diseaseLocationId).Select(l => (bool?)l.IsActive).SingleOrDefaultAsync(ct);
        return active is null ? null : new ParentState(active.Value);
    }

    public async Task<IReadOnlyDictionary<Guid, ParentState>> FindSpeciesStatesAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct)
    {
        var wanted = ids.ToList();
        var rows = await Db.CropSpecies.AsNoTracking().Where(s => wanted.Contains(s.Id)).Select(s => new { s.Id, s.IsActive }).ToListAsync(ct);
        return rows.ToDictionary(row => row.Id, row => new ParentState(row.IsActive));
    }

    public async Task<DiseaseUsage> GetUsageAsync(Guid diseaseId, CancellationToken ct)
    {
        // Thuốc CHƯA XOÁ có dòng đối tượng phòng trừ trỏ tới dịch bệnh (dòng con xoá mềm theo cha nên bộ lọc xoá mềm của dòng đã đủ) — mỗi thuốc đếm một lần.
        var pesticideCount = await Db.PesticideTargets.AsNoTracking()
            .Where(row => row.DiseaseId == diseaseId)
            .Select(row => row.PesticideId)
            .Distinct()
            .CountAsync(ct);

        // Quy định xử lý dịch bệnh (pha 2) chưa xoá chọn dịch bệnh này.
        var regulationCount = await Db.DiseaseRegulations.AsNoTracking().CountAsync(r => r.DiseaseId == diseaseId, ct);

        // Nhật ký dịch bệnh (pha 2) chưa xoá ghi dịch bệnh này. Bỏ bộ lọc phạm vi nông hộ: nhật ký của MỌI hộ đều là nơi dùng — đếm thiếu thì lệnh xoá vấp khoá ngoại thay vì báo IN_USE (ADR-0179 quyết định 4.4).
        var diaryCount = await Db.DiseaseDiaries.AsNoTracking().IgnoreQueryFilters([HouseholdScopeFilters.FilterKey]).CountAsync(d => d.DiseaseId == diseaseId, ct);

        return new DiseaseUsage(pesticideCount, regulationCount, diaryCount);
    }
}

// Tra dịch bệnh cho dòng đối tượng phòng trừ của thuốc bảo vệ thực vật.
internal sealed class EfDiseaseLookup(NongNghiepDbContext db) : IDiseaseLookup
{
    public async Task<IReadOnlyDictionary<Guid, ParentState>> FindStatesAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct)
    {
        var wanted = ids.ToList();
        var rows = await db.Diseases.AsNoTracking().Where(d => wanted.Contains(d.Id)).Select(d => new { d.Id, d.IsActive }).ToListAsync(ct);
        return rows.ToDictionary(row => row.Id, row => new ParentState(row.IsActive));
    }
}
