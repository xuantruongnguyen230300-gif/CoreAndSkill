using CoreAndSkill.Modules.NongNghiep.Application.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.DiseaseLocations;

internal sealed class EfDiseaseLocationRepository(NongNghiepDbContext db) : EfCatalogRepository<DiseaseLocation>(db), IDiseaseLocationRepository
{
    public async Task<DiseaseLocationUsage> GetUsageAsync(Guid diseaseLocationId, CancellationToken ct)
    {
        // Dịch bệnh CHƯA XOÁ chọn vị trí — kể cả dịch bệnh Ngừng hoạt động.
        var diseaseCount = await Db.Diseases.AsNoTracking().CountAsync(d => d.DiseaseLocationId == diseaseLocationId, ct);
        return new DiseaseLocationUsage(diseaseCount);
    }
}
