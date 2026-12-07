using CoreAndSkill.Modules.NongNghiep.Application.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.CropGroups;

internal sealed class EfCropGroupRepository(NongNghiepDbContext db) : EfCatalogRepository<CropGroup>(db), ICropGroupRepository
{
    public async Task<CropGroupUsage> GetUsageAsync(Guid cropGroupId, CancellationToken ct)
    {
        // Loài chưa xoá thuộc nhóm — kể cả loài Ngừng hoạt động (bộ lọc xoá mềm áp tự động).
        var speciesCount = await Db.CropSpecies.AsNoTracking().CountAsync(s => s.CropGroupId == cropGroupId, ct);

        // Sản phẩm chưa xoá của các loài đó — sản phẩm trỏ tới loài, nhóm suy từ loài (SPN-BR-01).
        var productCount = await Db.AgriProducts
            .AsNoTracking()
            .CountAsync(p => Db.CropSpecies.Any(s => s.Id == p.CropSpeciesId && s.CropGroupId == cropGroupId), ct);

        // Dịch bệnh chưa xoá có ít nhất một loài mắc bệnh thuộc nhóm (qua loài) — NNT "dịch bệnh mắc nhóm". Đếm dịch bệnh, không đếm dòng loài mắc bệnh.
        var diseaseCount = await Db.Diseases
            .AsNoTracking()
            .CountAsync(
                d => Db.DiseaseSpecies.Any(ds => ds.DiseaseId == d.Id && Db.CropSpecies.Any(s => s.Id == ds.CropSpeciesId && s.CropGroupId == cropGroupId)),
                ct);

        return new CropGroupUsage(speciesCount, productCount, diseaseCount);
    }
}
