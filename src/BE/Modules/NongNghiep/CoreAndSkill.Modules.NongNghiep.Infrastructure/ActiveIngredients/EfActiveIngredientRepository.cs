using CoreAndSkill.Modules.NongNghiep.Application.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ActiveIngredients;

internal sealed class EfActiveIngredientRepository(NongNghiepDbContext db) : EfCatalogRepository<ActiveIngredient>(db), IActiveIngredientRepository
{
    public async Task<ActiveIngredientUsage> GetUsageAsync(Guid activeIngredientId, CancellationToken ct)
    {
        // Thuốc và phân bón CHƯA XOÁ có dòng trỏ tới hoạt chất (dòng con xoá mềm theo cha nên bộ lọc xoá mềm của dòng đã đủ) — mỗi thuốc, phân bón đếm một lần.
        var pesticideCount = await Db.PesticideIngredients.AsNoTracking()
            .Where(row => row.ActiveIngredientId == activeIngredientId)
            .Select(row => row.PesticideId)
            .Distinct()
            .CountAsync(ct);

        var fertilizerCount = await Db.FertilizerIngredients.AsNoTracking()
            .Where(row => row.ActiveIngredientId == activeIngredientId)
            .Select(row => row.FertilizerId)
            .Distinct()
            .CountAsync(ct);

        return new ActiveIngredientUsage(pesticideCount, fertilizerCount);
    }
}

// Tra hoạt chất cho dòng của thuốc, phân bón (TBV-BR-03, PB-BR-03): một truy vấn cho cả lô id.
internal sealed class EfActiveIngredientLookup(NongNghiepDbContext db) : IActiveIngredientLookup
{
    public async Task<IReadOnlyDictionary<Guid, ParentState>> FindStatesAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct)
    {
        if (ids.Count == 0)
            return new Dictionary<Guid, ParentState>();

        var wanted = ids.ToList();
        var rows = await db.ActiveIngredients.AsNoTracking()
            .Where(e => wanted.Contains(e.Id))
            .Select(e => new { e.Id, e.IsActive })
            .ToListAsync(ct);

        return rows.ToDictionary(row => row.Id, row => new ParentState(row.IsActive));
    }
}
