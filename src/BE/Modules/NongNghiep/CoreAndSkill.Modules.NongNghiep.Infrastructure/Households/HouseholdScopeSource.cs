using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Households;

// Nguồn dữ liệu THẬT của phép nạp phạm vi nông hộ (ADR-0179 quyết định 2.2) — thay lớp tạm NoHouseholdScopeSource của lượt nền.
//
// Truy vấn: nông hộ chưa xoá của đơn vị hiện hành có `user_id` bằng người đó. Giữ bộ lọc đơn vị và xoá mềm; BỎ bộ lọc `HouseholdScope` — chính truy vấn này quyết phạm vi
// nên không thể chịu phạm vi (quyết định 4.4: chỗ bỏ lọc thứ nhất). Chỉ mục duy nhất `(tenant_id, user_id)` bảo đảm tối đa một dòng.
//
// NongNghiepDbContext nhận IHouseholdScope qua constructor, mà HouseholdScope nhận nguồn này — nên lấy DbContext LƯỜI qua IServiceProvider bên trong FindByUserAsync,
// không qua constructor, để không tạo vòng phụ thuộc. IServiceProvider được tiêm vào dịch vụ scoped chính là provider của scope hiện hành, nên DbContext lấy ra là
// DbContext dùng chung của request.
internal sealed class HouseholdScopeSource(IServiceProvider services) : IHouseholdScopeSource
{
    public async Task<HouseholdScopeSnapshot?> FindByUserAsync(Guid userId, CancellationToken ct)
    {
        var db = services.GetRequiredService<NongNghiepDbContext>();

        var row = await db.Households
            .AsNoTracking()
            .IgnoreQueryFilters([HouseholdScopeFilters.FilterKey]) // quyết phạm vi nên không chịu phạm vi
            .Where(h => h.UserId == userId)
            .Select(h => new { h.Id, h.ProductionGroupId })
            .FirstOrDefaultAsync(ct);

        return row is null ? null : new HouseholdScopeSnapshot(row.Id, row.ProductionGroupId);
    }
}

// Đọc hồ sơ tóm tắt của hộ trong phạm vi cho `GET me/household` (card me-household.md). Nhóm là null khi hộ bị *Loại bỏ khỏi nhóm* — nối trái. Truy vấn đi qua bộ lọc
// phạm vi như mọi truy vấn khác: phiên đã bị giới hạn theo đúng hộ này nên khớp.
internal sealed class EfMyHouseholdReader(NongNghiepDbContext db) : IMyHouseholdReader
{
    public async Task<MyHouseholdDto?> FindAsync(Guid householdId, CancellationToken ct)
    {
        var row = await (
                from h in db.Households.AsNoTracking()
                where h.Id == householdId
                join g in db.ProductionGroups.AsNoTracking() on h.ProductionGroupId equals (Guid?)g.Id into groups
                from g in groups.DefaultIfEmpty()
                select new { h.Id, h.Code, h.Name, h.ProductionGroupId, GroupName = g == null ? null : g.Name })
            .SingleOrDefaultAsync(ct);

        return row is null ? null : new MyHouseholdDto(row.Id, row.Code, row.Name, row.ProductionGroupId, row.GroupName);
    }
}
