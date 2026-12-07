using CoreAndSkill.Modules.NongNghiep.Domain.Scope;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore.Metadata;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;

// Bộ dò mô hình của ca a (ADR-0179 quyết định 7): entity có thuộc tính `HouseholdId` mang IHouseholdOwned; entity có `ProductionGroupId` mà không có `HouseholdId`
// mang IProductionGroupOwned — hay có trong danh sách miễn của chính ca test, kèm lý do; mọi entity mang interface và hai ca riêng (bảng nông hộ, nhóm sản xuất)
// có bộ lọc khoá `HouseholdScope`. Bảng của pha sau quên interface thì ca này đỏ. Hàm thuần trên IModel — dùng được trên mô hình thật lẫn mô hình canary.
internal static class HouseholdScopeModelScanner
{
    public static int CountScannedEntities(IModel model) => model.GetEntityTypes().Count(t => !t.IsOwned());

    public static IReadOnlyList<string> FindViolations(
        IModel model,
        IReadOnlyCollection<Type> exempt,
        IReadOnlyCollection<Type>? householdRoots = null,
        IReadOnlyCollection<Type>? productionGroupRoots = null)
    {
        var violations = new List<string>();

        foreach (var entity in model.GetEntityTypes().Where(t => !t.IsOwned()))
        {
            var clr = entity.ClrType;
            if (exempt.Contains(clr))
                continue;

            var hasHousehold = clr.GetProperty("HouseholdId") is not null;
            var hasGroup = clr.GetProperty("ProductionGroupId") is not null;
            var household = typeof(IHouseholdOwned).IsAssignableFrom(clr);
            var group = typeof(IProductionGroupOwned).IsAssignableFrom(clr);

            if (hasHousehold && !household)
                violations.Add($"{clr.Name} có thuộc tính HouseholdId nhưng không mang IHouseholdOwned.");

            // Hai ca riêng (bảng nông hộ, nhóm sản xuất) lọc theo `Id`, không theo cột nhóm — nông hộ có `ProductionGroupId` là cột liên kết nhóm, không phải chủ thể nhóm.
            var isRoot = (householdRoots?.Contains(clr) ?? false) || (productionGroupRoots?.Contains(clr) ?? false);
            if (hasGroup && !hasHousehold && !group && !isRoot)
                violations.Add($"{clr.Name} có ProductionGroupId mà không có HouseholdId nhưng không mang IProductionGroupOwned.");

            var mustHaveFilter = household || group
                || (householdRoots?.Contains(clr) ?? false)
                || (productionGroupRoots?.Contains(clr) ?? false);

            if (mustHaveFilter && !entity.GetDeclaredQueryFilters().Any(f => f.Key == HouseholdScopeFilters.FilterKey))
                violations.Add($"{clr.Name} thuộc phạm vi nông hộ nhưng không có bộ lọc khoá '{HouseholdScopeFilters.FilterKey}'.");
        }

        return violations;
    }
}
