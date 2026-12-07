using CoreAndSkill.Modules.NongNghiep.Application.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Domain.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Pathogens;

internal sealed class EfPathogenRepository(NongNghiepDbContext db) : EfCatalogRepository<Pathogen>(db), IPathogenRepository
{
    public async Task<PathogenUsage> GetUsageAsync(Guid pathogenId, CancellationToken ct)
    {
        // Dịch bệnh CHƯA XOÁ chọn tác nhân — kể cả dịch bệnh Ngừng hoạt động.
        var diseaseCount = await Db.Diseases.AsNoTracking().CountAsync(d => d.PathogenId == pathogenId, ct);
        return new PathogenUsage(diseaseCount);
    }
}
