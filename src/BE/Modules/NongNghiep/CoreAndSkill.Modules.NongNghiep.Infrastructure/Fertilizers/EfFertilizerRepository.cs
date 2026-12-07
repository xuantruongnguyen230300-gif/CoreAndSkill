using CoreAndSkill.Modules.NongNghiep.Application.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Domain.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Fertilizers;

internal sealed class EfFertilizerRepository(NongNghiepDbContext db) : EfCatalogRepository<Fertilizer>(db), IFertilizerRepository
{
    // Phân bón kèm bảng thành phần (bộ lọc xoá mềm áp cho cả dòng con) — để Update thay danh sách và Remove xoá mềm cả dòng con.
    protected override IQueryable<Fertilizer> ForWrite() => Db.Fertilizers.Include(f => f.Ingredients);
}
