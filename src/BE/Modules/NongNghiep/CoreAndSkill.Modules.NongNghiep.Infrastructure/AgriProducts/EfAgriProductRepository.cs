using CoreAndSkill.Modules.NongNghiep.Application.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Domain.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.AgriProducts;

internal sealed class EfAgriProductRepository(NongNghiepDbContext db) : EfCatalogRepository<AgriProduct>(db), IAgriProductRepository
{
    // Nhóm sản xuất chưa xoá lấy sản phẩm làm Sản phẩm chính. Nhìn TOÀN đơn vị: tài khoản liên kết nông hộ chỉ thấy nhóm của mình, đếm theo phạm vi sẽ cho xoá sản phẩm còn nhóm
    // khác dùng (ADR-0179 quyết định 4.4).
    public Task<int> CountProductionGroupsAsync(Guid productId, CancellationToken ct)
        => Db.ProductionGroups
            .AsNoTracking()
            .IgnoreQueryFilters([HouseholdScopeFilters.FilterKey])
            .CountAsync(g => g.MainProductId == productId, ct);
}
