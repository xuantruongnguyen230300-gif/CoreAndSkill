using CoreAndSkill.Modules.NongNghiep.Application.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;

// Số tổng hợp của nông hộ và nhóm sản xuất — TÍNH KHI ĐỌC, một câu SQL gom nhóm cho cả trang (không N+1). Công thức ở PlotTotals (Application): năng lực = trung bình có trọng
// số diện tích của các vườn Hoạt động có nhập năng lực. Mọi truy vấn đi qua bộ lọc đơn vị, xoá mềm và phạm vi nông hộ — nên tài khoản liên kết chỉ cộng bản ghi của hộ mình
// (card production-groups.md §1, mục *Số tính ra của tài khoản liên kết nông hộ*).
internal sealed record OrganizationTotal(int Count, decimal AreaHa, decimal? Capacity);

internal static class OrganizationTotals
{
    // Mỗi nông hộ: số vườn Hoạt động, tổng diện tích, năng lực (NH-BR-03…05). Nông hộ không vườn không có mặt trong kết quả.
    public static async Task<IReadOnlyDictionary<Guid, OrganizationTotal>> ForHouseholdsAsync(
        NongNghiepDbContext db, IReadOnlyCollection<Guid> householdIds, CancellationToken ct)
    {
        if (householdIds.Count == 0)
            return new Dictionary<Guid, OrganizationTotal>();

        var rows = await db.Plots
            .AsNoTracking()
            .Where(p => p.IsActive && householdIds.Contains(p.HouseholdId))
            .GroupBy(p => p.HouseholdId)
            .Select(g => new
            {
                HouseholdId = g.Key,
                Count = g.Count(),
                Area = g.Sum(p => p.AreaHa),
                WeightedArea = g.Sum(p => p.ProductionCapacity != null ? p.AreaHa : 0m),
                WeightedSum = g.Sum(p => p.ProductionCapacity != null ? p.AreaHa * p.ProductionCapacity.Value : 0m),
            })
            .ToListAsync(ct);

        return rows.ToDictionary(r => r.HouseholdId, r => new OrganizationTotal(r.Count, r.Area, PlotTotals.Capacity(r.WeightedSum, r.WeightedArea)));
    }

    // Mỗi nhóm: số nông hộ Hoạt động, tổng diện tích các vườn Hoạt động của nông hộ Hoạt động, năng lực (NSX-BR-04…06). Nhóm không có gì không có mặt trong kết quả.
    public static async Task<IReadOnlyDictionary<Guid, OrganizationTotal>> ForGroupsAsync(
        NongNghiepDbContext db, IReadOnlyCollection<Guid> groupIds, CancellationToken ct)
    {
        if (groupIds.Count == 0)
            return new Dictionary<Guid, OrganizationTotal>();

        var householdCounts = await db.Households
            .AsNoTracking()
            .Where(h => h.IsActive && h.ProductionGroupId != null && groupIds.Contains(h.ProductionGroupId.Value))
            .GroupBy(h => h.ProductionGroupId!.Value)
            .Select(g => new { GroupId = g.Key, Count = g.Count() })
            .ToListAsync(ct);

        var plotRows = await (
                from p in db.Plots.AsNoTracking()
                join h in db.Households.AsNoTracking() on p.HouseholdId equals h.Id
                where p.IsActive && h.IsActive && h.ProductionGroupId != null && groupIds.Contains(h.ProductionGroupId.Value)
                select new { GroupId = h.ProductionGroupId!.Value, p.AreaHa, p.ProductionCapacity })
            .GroupBy(r => r.GroupId)
            .Select(g => new
            {
                GroupId = g.Key,
                Area = g.Sum(r => r.AreaHa),
                WeightedArea = g.Sum(r => r.ProductionCapacity != null ? r.AreaHa : 0m),
                WeightedSum = g.Sum(r => r.ProductionCapacity != null ? r.AreaHa * r.ProductionCapacity.Value : 0m),
            })
            .ToListAsync(ct);

        var counts = householdCounts.ToDictionary(r => r.GroupId, r => r.Count);
        var plots = plotRows.ToDictionary(r => r.GroupId);

        var result = new Dictionary<Guid, OrganizationTotal>();
        foreach (var id in counts.Keys.Union(plots.Keys))
        {
            var count = counts.GetValueOrDefault(id);
            if (plots.TryGetValue(id, out var plot))
                result[id] = new OrganizationTotal(count, plot.Area, PlotTotals.Capacity(plot.WeightedSum, plot.WeightedArea));
            else
                result[id] = new OrganizationTotal(count, 0m, null);
        }

        return result;
    }
}
