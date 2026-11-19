using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Infrastructure.Identity;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Identity;

// Bộ lọc xoá mềm trên AppUser — ADR-0154 quyết định 2. AppUser KHÔNG kế thừa BaseEntity nên luật E3 (chỉ dò hậu duệ BaseEntity)
// không thấy nó; lớp này là chốt thay — ADR-0154 mục "Luật sinh ra". Mặt không cần Docker: mô hình EF thật và câu SQL sinh ra.
// Mặt dữ liệu thật — tài khoản đã xoá vắng ở danh sách, tệp xuất, đăng nhập — ở UserDeleteDatabaseTests (RequiresDocker).
public sealed class AppUserSoftDeleteFilterTests
{
    private static IEntityType Entity(CoreDbContext db) => db.Model.FindEntityType(typeof(AppUser)).ShouldNotBeNull();

    [Fact]
    public void AppUser_CarriesTheNamedSoftDeleteFilter_NextToTheTenantFilter()
    {
        using var db = OfflineCoreDbContext.Create(Guid.NewGuid());

        Entity(db).GetDeclaredQueryFilters().Select(f => f.Key).ShouldBe(
            [CoreQueryFilters.SoftDeleteKey, CoreQueryFilters.TenantKey], ignoreOrder: true);
    }

    // Tiền đề của nhánh AppUser trong vòng lặp: nó không phải hậu duệ BaseEntity — nếu một ngày AppUser kế thừa được BaseEntity thì
    // nhánh riêng thành thừa, và test này nói ra điều đó.
    [Fact]
    public void Premise_AppUser_IsNotABaseEntity_SoTheLoopNeedsItsOwnBranch()
    {
        typeof(BaseEntity).IsAssignableFrom(typeof(AppUser)).ShouldBeFalse();
        CoreQueryFilters.IsSoftDeletable(typeof(AppUser)).ShouldBeTrue();
    }

    // Đối chứng: nhánh mở rộng không kéo theo kiểu Identity khác — vai trò xoá CỨNG (schema-core.md §4.2), không có cột is_deleted.
    [Fact]
    public void AppRole_AndTheIdentityJoinTypes_HaveNoSoftDeleteFilter()
    {
        using var db = OfflineCoreDbContext.Create(Guid.NewGuid());

        foreach (var type in new[] { typeof(AppRole), typeof(AppUserRole), typeof(AppUserClaim), typeof(AppUserLogin), typeof(AppUserToken) })
        {
            CoreQueryFilters.IsSoftDeletable(type).ShouldBeFalse(type.Name);
            db.Model.FindEntityType(type).ShouldNotBeNull().GetDeclaredQueryFilters().Select(f => f.Key)
                .ShouldNotContain(CoreQueryFilters.SoftDeleteKey, type.Name);
        }
    }

    [Fact]
    public void IsDeleted_MapsToANotNullColumnDefaultingToFalse()
    {
        using var db = OfflineCoreDbContext.Create(null);
        var property = Entity(db).FindProperty(nameof(AppUser.IsDeleted)).ShouldNotBeNull();

        property.GetColumnName(StoreObjectIdentifier.Table("app_user", "core")).ShouldBe("is_deleted");
        property.IsNullable.ShouldBeFalse();
        property.GetDefaultValue().ShouldBe(false);
    }

    // Đường đọc qua db.Users — và qua UserManager, cùng DbSet — mang điều kiện is_deleted trong câu SQL.
    [Fact]
    public void AQueryOnUsers_FiltersOutDeletedAccounts_InTheGeneratedSql()
    {
        using var db = OfflineCoreDbContext.Create(Guid.NewGuid());

        var where = WhereClause(db.Users.Where(u => u.NormalizedUserName == "AN.NV").ToQueryString());

        where.ShouldContain("is_deleted");
        where.ShouldContain("tenant_id");
    }

    // Phần sau WHERE — phần SELECT liệt kê mọi cột, kể cả is_deleted, nên so cả câu thì khẳng định "có lọc" luôn xanh.
    private static string WhereClause(string sql)
    {
        var at = sql.IndexOf("WHERE", StringComparison.Ordinal);
        at.ShouldBeGreaterThan(0, sql);
        return sql[at..];
    }

    // Bỏ RIÊNG lọc xoá mềm (phép kiểm trùng tên đăng nhập — UserLookupService.UserNameExistsAsync) giữ nguyên lọc đơn vị.
    [Fact]
    public void IgnoringOnlyTheSoftDeleteFilter_KeepsTheTenantFilter()
    {
        using var db = OfflineCoreDbContext.Create(Guid.NewGuid());

        var where = WhereClause(
            db.Users.IgnoreQueryFilters([CoreQueryFilters.SoftDeleteKey]).Where(u => u.NormalizedUserName == "AN.NV").ToQueryString());

        where.ShouldNotContain("is_deleted");
        where.ShouldContain("tenant_id");
    }
}
