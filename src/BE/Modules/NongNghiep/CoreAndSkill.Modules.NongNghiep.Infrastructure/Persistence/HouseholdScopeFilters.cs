using System.Linq.Expressions;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

// Ba thuộc tính mà bộ lọc `HouseholdScope` đọc MỖI LẦN truy vấn chạy (ADR-0179 quyết định 4.1) — cùng khuôn ITenantFilteredContext của Core:
// vế phải của bộ lọc trỏ vào INSTANCE DbContext, không chụp giá trị lúc dựng model (bẫy model cache, docs/wiki-core/be/17-multi-tenant.md §4).
// Đọc khi phạm vi chưa nạp thì NÉM (IHouseholdScope.IsRestricted) — truy vấn trên bảng mang bộ lọc nổ ngay lần chạy đầu, không rò dữ liệu.
public interface IHouseholdScopedContext
{
    bool HouseholdRestricted { get; }

    Guid? ScopeHouseholdId { get; }

    Guid? ScopeProductionGroupId { get; }
}

// Bộ lọc có tên `HouseholdScope` — ADR-0179 quyết định 4. MỘT vòng lặp trên model đã dựng, gọi ở CUỐI OnModelCreating SAU ApplyCoreQueryFilters; không khai lẻ
// ở từng IEntityTypeConfiguration<T> (cùng luật be-entity-domain.md §5.1 cho hai bộ lọc của Core).
//
//   IHouseholdOwned        → `!restricted || (Guid?)e.HouseholdId == ScopeHouseholdId`   (HouseholdId là Guid hay Guid?; dòng null bị ẩn khi giới hạn)
//   IProductionGroupOwned  → `!restricted || (Guid?)e.ProductionGroupId == ScopeProductionGroupId`
//   `householdRoot`        → `!restricted || e.Id == ScopeHouseholdId`            — chính bảng nông hộ (ca riêng, không interface)
//   `productionGroupRoot`  → `!restricted || e.Id == ScopeProductionGroupId`      — chính bảng nhóm sản xuất (ca riêng, không interface)
//
// Hai ca riêng nhận KIỂU qua tham số vì bảng nông hộ, nhóm sản xuất chưa tồn tại ở lượt nền; lượt Nhóm sản xuất và Nông hộ truyền typeof(...) vào
// NongNghiepDbContext. Bỏ bộ lọc CHỈ bằng tên: IgnoreQueryFilters(["HouseholdScope"]) (luật B6), mỗi chỗ một dòng chú thích nêu vì sao (quyết định 4.4).
public static class HouseholdScopeFilters
{
    public const string FilterKey = "HouseholdScope";

    public static void ApplyHouseholdScopeFilters<TContext>(
        this ModelBuilder modelBuilder,
        TContext context,
        Type? householdRoot = null,
        Type? productionGroupRoot = null)
        where TContext : DbContext, IHouseholdScopedContext
    {
        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            if (entityType.IsOwned())
                continue;

            var clrType = entityType.ClrType;
            var household = typeof(IHouseholdOwned).IsAssignableFrom(clrType);
            var group = typeof(IProductionGroupOwned).IsAssignableFrom(clrType);

            if (household && group)
            {
                throw new InvalidOperationException(
                    $"Entity {clrType.Name} mang cả IHouseholdOwned lẫn IProductionGroupOwned — ADR-0179 quyết định 4.2: entity có cả hai cột mang IHouseholdOwned.");
            }

            LambdaExpression? filter = null;
            if (household)
                filter = Build<TContext>(clrType, context, nameof(IHouseholdScopedContext.ScopeHouseholdId), "HouseholdId");
            else if (group)
                filter = Build<TContext>(clrType, context, nameof(IHouseholdScopedContext.ScopeProductionGroupId), "ProductionGroupId");
            else if (clrType == householdRoot)
                filter = Build<TContext>(clrType, context, nameof(IHouseholdScopedContext.ScopeHouseholdId), "Id");
            else if (clrType == productionGroupRoot)
                filter = Build<TContext>(clrType, context, nameof(IHouseholdScopedContext.ScopeProductionGroupId), "Id");

            if (filter is not null)
                modelBuilder.Entity(clrType).HasQueryFilter(FilterKey, filter);
        }
    }

    private static LambdaExpression Build<TContext>(Type entityClr, TContext context, string scopeProperty, string entityProperty)
        where TContext : DbContext, IHouseholdScopedContext
    {
        var property = entityClr.GetProperty(entityProperty)
            ?? throw new InvalidOperationException(
                $"Entity {entityClr.Name} được đánh dấu cho bộ lọc HouseholdScope nhưng không có thuộc tính '{entityProperty}' (ADR-0179 quyết định 4.2).");

        if (property.PropertyType != typeof(Guid) && property.PropertyType != typeof(Guid?))
        {
            throw new InvalidOperationException(
                $"{entityClr.Name}.{entityProperty} phải là Guid hay Guid? cho bộ lọc HouseholdScope, đang là {property.PropertyType.Name}.");
        }

        var e = Expression.Parameter(entityClr, "e");
        var contextConstant = Expression.Constant(context, typeof(TContext));

        // !ctx.HouseholdRestricted || (Guid?)e.<Prop> == ctx.<Scope…>
        var notRestricted = Expression.Not(Expression.Property(contextConstant, nameof(IHouseholdScopedContext.HouseholdRestricted)));
        var matches = Expression.Equal(
            Expression.Convert(Expression.Property(e, property), typeof(Guid?)),
            Expression.Property(contextConstant, scopeProperty));

        return Expression.Lambda(Expression.OrElse(notRestricted, matches), e);
    }
}
