using CoreAndSkill.Modules.NongNghiep.Application.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Domain.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Pesticides;

internal sealed class EfPesticideRepository(NongNghiepDbContext db) : EfCatalogRepository<Pesticide>(db), IPesticideRepository
{
    // Thuốc kèm hai bảng con (bộ lọc xoá mềm áp cho cả dòng con) — để Update thay danh sách và Remove xoá mềm cả dòng con.
    protected override IQueryable<Pesticide> ForWrite() => Db.Pesticides.Include(p => p.Ingredients).Include(p => p.Targets);

    public async Task<IReadOnlySet<Guid>> FindExistingCropGroupIdsAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct)
    {
        var wanted = ids.ToList();
        var found = await Db.CropGroups.AsNoTracking().Where(g => wanted.Contains(g.Id)).Select(g => g.Id).ToListAsync(ct);
        return found.ToHashSet();
    }

    public async Task<IReadOnlyDictionary<Guid, Guid>> FindCropSpeciesGroupsAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct)
    {
        var wanted = ids.ToList();
        var rows = await Db.CropSpecies.AsNoTracking().Where(s => wanted.Contains(s.Id)).Select(s => new { s.Id, s.CropGroupId }).ToListAsync(ct);
        return rows.ToDictionary(row => row.Id, row => row.CropGroupId);
    }
}
