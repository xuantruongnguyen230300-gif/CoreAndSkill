using CoreAndSkill.Core.Infrastructure.DependencyInjection;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Core.Infrastructure.Persistence.Interceptors;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Persistence;

// ADR-0166 quyết định 1, luật B22 (vế "đủ sáu thứ cấu hình"): AddModuleDbContext đăng ký DbContext của module qua CÙNG hàm dựng
// tuỳ chọn với CoreDbContext. Không cần database — chỉ đọc cấu hình đã dựng của DbContext, không mở kết nối.
//
// Phần "UnitOfWork vẫn chạy chiến lược của Core khi DbContext của module đứng đầu" cần PostgreSQL thật:
// ModuleDbContextUnitOfWorkDatabaseTests.
//
// Host ở chế độ chuỗi kết nối KHÔNG TỚI ĐƯỢC thay chiến lược của CoreDbContext bằng bản không thử lại (CoreWebApplicationFactory),
// nên chiến lược của Core KHÔNG được so trực tiếp với của module ở đây — chiến lược của module được kiểm với kiểu thật của Core.
public sealed class ModuleDbContextRegistrationTests : IDisposable
{
    private readonly CoreWebApplicationFactory _factory = new(
        configureServices: services => services.AddModuleDbContext<ModuleProbeDbContext>(ModuleProbeDbContext.Schema));

    private readonly IServiceScope _scope;

    public ModuleDbContextRegistrationTests() => _scope = _factory.Services.CreateScope();

    public void Dispose()
    {
        _scope.Dispose();
        _factory.Dispose();
    }

    private ModuleProbeDbContext Module() => _scope.ServiceProvider.GetRequiredService<ModuleProbeDbContext>();

    private CoreDbContext Core() => _scope.ServiceProvider.GetRequiredService<CoreDbContext>();

    [Fact]
    public void ModuleContext_UsesTheCoreExecutionStrategy()
        => Module().Database.CreateExecutionStrategy().ShouldBeOfType<CoreExecutionStrategy>();

    [Fact]
    public void ModuleContext_HasTheSameCommandTimeoutAsCore_ThirtySeconds()
    {
        Module().Database.GetCommandTimeout().ShouldBe(30);
        Module().Database.GetCommandTimeout().ShouldBe(Core().Database.GetCommandTimeout());
    }

    [Fact]
    public void ModuleContext_KeepsItsMigrationHistoryInItsOwnSchema_NotInCore()
    {
        var module = RelationalExtension(Module());
        var core = RelationalExtension(Core());

        module.MigrationsHistoryTableName.ShouldBe("__ef_migrations_history");
        module.MigrationsHistoryTableSchema.ShouldBe(ModuleProbeDbContext.Schema);

        // Đối chứng: cùng hàm dựng tuỳ chọn nhưng Core vẫn ở schema của mình — hai bên không lẫn.
        core.MigrationsHistoryTableSchema.ShouldBe(CoreSchema.Name);
    }

    [Fact]
    public void ModuleContext_RunsTheFourInterceptorsInTheCoreOrder()
    {
        var expected = new[]
        {
            typeof(AuditInterceptor),
            typeof(TenantAssignmentInterceptor),
            typeof(AuditLogInterceptor),
            typeof(OutboxInterceptor),
        };

        InterceptorTypes(Module()).ShouldBe(expected);
        InterceptorTypes(Core()).ShouldBe(expected, "đối chứng: Core đi qua cùng hàm dựng tuỳ chọn nên cùng thứ tự");
    }

    [Fact]
    public void ModuleContext_IsRegisteredUnderDbContextToo_SoTheUnitOfWorkSeesIt()
    {
        var seen = _scope.ServiceProvider.GetServices<DbContext>().Select(c => c.GetType()).ToList();

        seen.ShouldContain(typeof(ModuleProbeDbContext));
        seen.ShouldContain(typeof(CoreDbContext));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData(null)]
    public void AddModuleDbContext_WithoutASchemaName_Throws(string? schema)
    {
        var services = new ServiceCollection();

        Should.Throw<ArgumentException>(() => services.AddModuleDbContext<ModuleProbeDbContext>(schema!));
    }

    [Fact]
    public void AddModuleDbContext_WithTheCoreSchemaName_Throws_SoModuleMigrationsNeverLandInCoreHistory()
    {
        var services = new ServiceCollection();

        var error = Should.Throw<ArgumentException>(() => services.AddModuleDbContext<ModuleProbeDbContext>(CoreSchema.Name));

        error.ParamName.ShouldBe("schema");
        services.ShouldBeEmpty("không đăng ký gì khi tên schema bị từ chối");
    }

    private static IReadOnlyList<Type> InterceptorTypes(DbContext context)
        => [.. context.GetService<IDbContextOptions>().FindExtension<CoreOptionsExtension>()!
            .Interceptors!.Select(interceptor => interceptor.GetType())];

    private static Microsoft.EntityFrameworkCore.Infrastructure.RelationalOptionsExtension RelationalExtension(DbContext context)
        => context.GetService<IDbContextOptions>().Extensions
            .OfType<Microsoft.EntityFrameworkCore.Infrastructure.RelationalOptionsExtension>().Single();
}
