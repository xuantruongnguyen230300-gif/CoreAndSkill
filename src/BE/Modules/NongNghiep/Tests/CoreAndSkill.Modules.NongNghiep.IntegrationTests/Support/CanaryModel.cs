using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using NSubstitute;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;

// MÔ HÌNH CANARY của cơ chế nền (lượt nền pha 1): module CHƯA có bảng thật nào, nên cơ chế — bộ lọc `HouseholdScope`, CatalogEntity, cấu hình bảng danh mục chung,
// ca đua `library_key` — được chạy trên vài entity DỰNG RIÊNG trong project test này, qua đúng các hàm của module (ApplyHouseholdScopeFilters,
// CatalogEntityConfiguration). Lượt tài nguyên thật thêm ca của nó; canary giữ lại làm chứng cho cơ chế.

public sealed class CanaryPlot : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public Guid TenantId { get; init; }

    public Guid HouseholdId { get; init; }

    public string Name { get; init; } = string.Empty;
}

// HouseholdId kiểu Guid? — dòng null bị ẩn khi giới hạn (ADR-0179 quyết định 4.2).
public sealed class CanaryJournal : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public Guid TenantId { get; init; }

    public Guid? HouseholdId { get; init; }

    public string Title { get; init; } = string.Empty;
}

public sealed class CanarySeason : BaseEntity, ITenantScoped, IProductionGroupOwned
{
    public Guid TenantId { get; init; }

    public Guid ProductionGroupId { get; init; }

    public string Name { get; init; } = string.Empty;
}

// Hai ca riêng — bảng nông hộ, nhóm sản xuất: lọc theo chính `Id`, không interface.
public sealed class CanaryHousehold : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public string Name { get; init; } = string.Empty;
}

public sealed class CanaryGroup : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public string Name { get; init; } = string.Empty;
}

// Danh mục: KHÔNG mang interface phạm vi — đọc theo vai trò (NH-BR-12).
public sealed class CanaryCatalog : CatalogEntity
{
    private CanaryCatalog()
    {
    }

    public static Result<CanaryCatalog> Create(Guid tenantId, string? code, string? name)
    {
        var entity = new CanaryCatalog { TenantId = tenantId };
        var set = entity.SetCodeAndName(code, name);
        return set.IsFailure ? Result.Failure<CanaryCatalog>(set.Error!) : Result.Success(entity);
    }

    public Result Rename(string? code, string? name) => SetCodeAndName(code, name);
}

// Entity VI PHẠM cố ý — có HouseholdId mà không mang interface — cho canary của bộ dò mô hình.
public sealed class CanaryLeakyEntity : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid HouseholdId { get; init; }
}

internal sealed class CanaryCatalogConfiguration : CatalogEntityConfiguration<CanaryCatalog>
{
    protected override string TableName => "canary_catalog";

    protected override void ConfigureEntity(EntityTypeBuilder<CanaryCatalog> builder)
    {
    }
}

// Dùng ĐÚNG hai hàm của module — ApplyCoreQueryFilters rồi ApplyHouseholdScopeFilters — như NongNghiepDbContext. `withLeak` thêm entity vi phạm.
//
// `CanaryLeakyDbContext` là KIỂU RIÊNG, không phải một cờ ở constructor: EF giữ mô hình theo KIỂU DbContext, nên hai cấu hình khác nhau của cùng một kiểu
// sẽ dùng chung mô hình của lần dựng đầu tiên — test chạy sau thấy mô hình sai.
public class CanaryDbContext(
    DbContextOptions options,
    ITenantContext tenantContext,
    IHouseholdScope householdScope)
    : DbContext(options), ITenantFilteredContext, IHouseholdScopedContext
{
    protected virtual bool WithLeak => false;

    public const string Schema = "nn_canary";

    public DbSet<CanaryPlot> Plots => Set<CanaryPlot>();
    public DbSet<CanaryJournal> Journals => Set<CanaryJournal>();
    public DbSet<CanarySeason> Seasons => Set<CanarySeason>();
    public DbSet<CanaryHousehold> Households => Set<CanaryHousehold>();
    public DbSet<CanaryGroup> Groups => Set<CanaryGroup>();
    public DbSet<CanaryCatalog> Catalogs => Set<CanaryCatalog>();

    public Guid? CurrentTenantId => tenantContext.TenantId;

    public bool HouseholdRestricted => householdScope.IsRestricted;

    public Guid? ScopeHouseholdId => householdScope.HouseholdId;

    public Guid? ScopeProductionGroupId => householdScope.ProductionGroupId;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.HasDefaultSchema(Schema);
        modelBuilder.Entity<CanaryPlot>().ToTable("canary_plot");
        modelBuilder.Entity<CanaryJournal>().ToTable("canary_journal");
        modelBuilder.Entity<CanarySeason>().ToTable("canary_season");
        modelBuilder.Entity<CanaryHousehold>().ToTable("canary_household");
        modelBuilder.Entity<CanaryGroup>().ToTable("canary_group");
        if (WithLeak)
            modelBuilder.Entity<CanaryLeakyEntity>().ToTable("canary_leaky");

        modelBuilder.ApplyConfiguration(new CanaryCatalogConfiguration());

        modelBuilder.ApplyCoreQueryFilters(this);
        modelBuilder.ApplyHouseholdScopeFilters(this, householdRoot: typeof(CanaryHousehold), productionGroupRoot: typeof(CanaryGroup));
        modelBuilder.ApplyBaseEntityColumnDefaults();
    }
}

// Cấu hình DbContext cho canary — cùng hai thứ mà ConfigureSharedDbContextOptions của Core áp cho DbContext của module: Npgsql và quy ước tên snake_case.
// (Interceptor không có: canary tự gán TenantId, và việc cần kiểm nằm ở bộ lọc, cấu hình bảng.)
internal static class CanaryOptions
{
    public static DbContextOptions For(string connectionString)
        => new DbContextOptionsBuilder().UseNpgsql(connectionString).UseSnakeCaseNamingConvention().Options;
}

public sealed class CanaryLeakyDbContext(DbContextOptions options, ITenantContext tenantContext, IHouseholdScope householdScope)
    : CanaryDbContext(options, tenantContext, householdScope)
{
    protected override bool WithLeak => true;
}

// Phạm vi dựng sẵn cho test — không cần container.
internal static class Scopes
{
    public static IHouseholdScope Unloaded()
    {
        var scope = Substitute.For<IHouseholdScope>();
        scope.IsLoaded.Returns(false);
        scope.IsRestricted.Returns(_ => throw new InvalidOperationException("chưa nạp"));
        scope.HouseholdId.Returns(_ => throw new InvalidOperationException("chưa nạp"));
        scope.ProductionGroupId.Returns(_ => throw new InvalidOperationException("chưa nạp"));
        return scope;
    }

    public static IHouseholdScope Unrestricted()
    {
        var scope = Substitute.For<IHouseholdScope>();
        scope.IsLoaded.Returns(true);
        scope.IsRestricted.Returns(false);
        scope.HouseholdId.Returns((Guid?)null);
        scope.ProductionGroupId.Returns((Guid?)null);
        return scope;
    }

    public static IHouseholdScope Restricted(Guid householdId, Guid groupId)
    {
        var scope = Substitute.For<IHouseholdScope>();
        scope.IsLoaded.Returns(true);
        scope.IsRestricted.Returns(true);
        scope.HouseholdId.Returns((Guid?)householdId);
        scope.ProductionGroupId.Returns((Guid?)groupId);
        return scope;
    }

    public static ITenantContext Tenant(Guid tenantId)
    {
        var tenant = Substitute.For<ITenantContext>();
        tenant.TenantId.Returns((Guid?)tenantId);
        return tenant;
    }
}
