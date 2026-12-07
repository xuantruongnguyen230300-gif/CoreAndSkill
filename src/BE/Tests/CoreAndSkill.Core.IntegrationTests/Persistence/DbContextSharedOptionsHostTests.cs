using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Core.Infrastructure.Persistence.Interceptors;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Persistence;

// Luật B22 (vế "mọi DbContext đi qua hàm dựng tuỳ chọn chung") — ADR-0166 quyết định 1, docs/quy-uoc/be-performance.md §7.2.
// ModuleDbContextRegistrationTests chỉ kiểm một DbContext thăm dò đăng ký bằng AddModuleDbContext. Một module tự gọi AddDbContext thì
// không đỏ ở đó: cổng này đo trên HOST THẬT — mọi DbContext mà IUnitOfWork thấy (đúng tập `GetServices<DbContext>()`) phải mang đủ cấu
// hình dùng chung: chiến lược thử lại của Core, CommandTimeout 30 giây, bảng lịch sử migration trong schema riêng và bốn interceptor đúng
// thứ tự. Không cần database — chỉ đọc cấu hình đã dựng, không mở kết nối.
//
// Host giữ chiến lược thử lại của production (keepProductionRetryStrategy) — nếu không, factory thay chiến lược của CoreDbContext bằng
// bản không thử lại và phép đo mất nghĩa.
public sealed class DbContextSharedOptionsHostTests : IDisposable
{
    private readonly CoreWebApplicationFactory _factory = new(keepProductionRetryStrategy: true);
    private readonly IServiceScope _scope;

    public DbContextSharedOptionsHostTests() => _scope = _factory.Services.CreateScope();

    public void Dispose()
    {
        _scope.Dispose();
        _factory.Dispose();
    }

    private List<DbContext> Contexts() => [.. _scope.ServiceProvider.GetServices<DbContext>()];

    // T6 — phép đo phải có đầu vào thật: Core và ít nhất một DbContext của module. Chạy trên tập rỗng thì mọi vòng lặp bên dưới xanh
    // vĩnh viễn mà không kiểm gì.
    [Fact]
    public void TheRealHost_RegistersTheCoreContextAndAtLeastOneModuleContext()
    {
        var types = Contexts().Select(c => c.GetType()).ToList();

        types.ShouldContain(typeof(CoreDbContext));
        types.Count(t => t != typeof(CoreDbContext)).ShouldBeGreaterThan(
            0, "host thật không có DbContext của module nào — phép đo B22 chạy trên mỗi Core, đúng phần đã có test riêng");
    }

    [Fact]
    public void EveryRegisteredDbContext_UsesTheCoreExecutionStrategy_AndTheThirtySecondCommandTimeout()
    {
        foreach (var context in Contexts())
        {
            var strategy = context.Database.CreateExecutionStrategy();

            strategy.ShouldBeOfType<CoreExecutionStrategy>(context.GetType().Name);
            strategy.RetriesOnFailure.ShouldBeTrue(context.GetType().Name);
            context.Database.GetCommandTimeout().ShouldBe(30, context.GetType().Name);
        }
    }

    [Fact]
    public void EveryRegisteredDbContext_RunsTheFourInterceptorsInTheCoreOrder()
    {
        var expected = new[]
        {
            typeof(AuditInterceptor),
            typeof(TenantAssignmentInterceptor),
            typeof(AuditLogInterceptor),
            typeof(OutboxInterceptor),
        };

        foreach (var context in Contexts())
        {
            var actual = context.GetService<IDbContextOptions>().FindExtension<CoreOptionsExtension>()!
                .Interceptors!.Select(interceptor => interceptor.GetType()).ToArray();

            actual.ShouldBe(expected, context.GetType().Name);
        }
    }

    [Fact]
    public void EveryRegisteredDbContext_KeepsItsMigrationHistoryInItsOwnSchema()
    {
        var schemas = new Dictionary<Type, string?>();

        foreach (var context in Contexts())
        {
            var relational = context.GetService<IDbContextOptions>().Extensions.OfType<RelationalOptionsExtension>().Single();

            relational.MigrationsHistoryTableName.ShouldBe("__ef_migrations_history", context.GetType().Name);
            relational.MigrationsHistoryTableSchema.ShouldNotBeNullOrWhiteSpace(context.GetType().Name);
            schemas[context.GetType()] = relational.MigrationsHistoryTableSchema;
        }

        schemas[typeof(CoreDbContext)].ShouldBe(CoreSchema.Name);

        // Hai bên không chung một bảng lịch sử (luật E6): DbContext nào ngoài Core cũng phải ở schema khác `core`, và khác nhau từng đôi.
        schemas.Where(pair => pair.Key != typeof(CoreDbContext)).ShouldAllBe(pair => pair.Value != CoreSchema.Name);
        schemas.Values.Distinct().Count().ShouldBe(schemas.Count);
    }
}
