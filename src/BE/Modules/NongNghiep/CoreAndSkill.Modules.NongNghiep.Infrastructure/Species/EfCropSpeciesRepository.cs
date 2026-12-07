using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Species;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Species;

internal sealed class EfCropSpeciesRepository(NongNghiepDbContext db) : EfCatalogRepository<CropSpecies>(db), ICropSpeciesRepository
{
    // Loài kèm giai đoạn (bộ lọc xoá mềm áp cho cả giai đoạn) — để Update thay danh sách và Remove xoá mềm cả giai đoạn.
    protected override IQueryable<CropSpecies> ForWrite() => Db.CropSpecies.Include(s => s.Stages);

    public async Task<ParentState?> FindCropGroupStateAsync(Guid cropGroupId, CancellationToken ct)
    {
        var active = await Db.CropGroups
            .AsNoTracking()
            .Where(g => g.Id == cropGroupId)
            .Select(g => (bool?)g.IsActive)
            .SingleOrDefaultAsync(ct);

        return active is null ? null : new ParentState(active.Value);
    }

    public async Task<CropSpeciesUsage> GetUsageAsync(Guid cropSpeciesId, CancellationToken ct)
    {
        // Giống và sản phẩm chưa xoá trỏ tới loài — kể cả bản Ngừng hoạt động.
        var varietyCount = await Db.CropVarieties.AsNoTracking().CountAsync(v => v.CropSpeciesId == cropSpeciesId, ct);
        var productCount = await Db.AgriProducts.AsNoTracking().CountAsync(p => p.CropSpeciesId == cropSpeciesId, ct);

        // Dịch bệnh chưa xoá có loài này ở bảng Loài mắc bệnh. Thuốc trỏ tới dịch bệnh đó KHÔNG đếm riêng: dịch bệnh đã chặn xoá loài, thuốc đã chặn xoá dịch bệnh.
        var diseaseCount = await Db.Diseases.AsNoTracking()
            .CountAsync(d => Db.DiseaseSpecies.Any(ds => ds.DiseaseId == d.Id && ds.CropSpeciesId == cropSpeciesId), ct);

        // Nhóm sản xuất chưa xoá của loài — nhìn TOÀN đơn vị: tài khoản liên kết nông hộ chỉ thấy nhóm của mình, đếm theo phạm vi sẽ cho xoá loài còn nhóm khác dùng (ADR-0179 quyết định 4.4).
        var groupCount = await Db.ProductionGroups.AsNoTracking()
            .IgnoreQueryFilters([HouseholdScopeFilters.FilterKey])
            .CountAsync(g => g.CropSpeciesId == cropSpeciesId, ct);

        // Quy trình sản xuất, quy định xử lý dịch bệnh (pha 2) chưa xoá của loài — hai bảng dữ liệu chung của đơn vị, không lọc phạm vi nông hộ.
        var processCount = await Db.ProductionProcesses.AsNoTracking().CountAsync(p => p.CropSpeciesId == cropSpeciesId, ct);
        var regulationCount = await Db.DiseaseRegulations.AsNoTracking().CountAsync(r => r.CropSpeciesId == cropSpeciesId, ct);

        return new CropSpeciesUsage(varietyCount, productCount, diseaseCount, groupCount, processCount, regulationCount);
    }
}

// Tra loài cha cho sản phẩm nông nghiệp và giống cây trồng (SPN-BR-01, GCT-BR-01).
internal sealed class EfCropSpeciesLookup(NongNghiepDbContext db) : ICropSpeciesLookup
{
    public async Task<ParentState?> FindAsync(Guid cropSpeciesId, CancellationToken ct)
    {
        var active = await db.CropSpecies
            .AsNoTracking()
            .Where(s => s.Id == cropSpeciesId)
            .Select(s => (bool?)s.IsActive)
            .SingleOrDefaultAsync(ct);

        return active is null ? null : new ParentState(active.Value);
    }
}
