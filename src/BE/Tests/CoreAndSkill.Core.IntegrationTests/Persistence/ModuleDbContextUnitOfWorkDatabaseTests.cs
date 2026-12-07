using System.Data.Common;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Infrastructure.DependencyInjection;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.AspNetCore.DataProtection.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Persistence;

// ADR-0166 "Thi công và kiểm" #2, luật B22 (vế thứ tự đăng ký): DbContext của module đứng ĐẦU danh sách DbContext mà UnitOfWork
// nhận — vì dòng của module ở Program.cs đứng trước AddCore (be-architecture.md §3) — và một lần ghi qua UnitOfWork VẪN chạy
// chiến lược thực thi của Core. Trước ADR-0166, UnitOfWork lấy chiến lược của PHẦN TỬ ĐẦU: chiến lược của module quyết cho mọi
// lần ghi, kể cả lần ghi chỉ chạm schema core.
//
// Chạy trên PostgreSQL THẬT, host thật. Host test thêm đăng ký của "module" ở ConfigureTestServices (SAU AddCore), nên hàm dưới
// đây dời các đăng ký DbContext của module lên TRƯỚC của Core — cùng thứ tự IEnumerable<DbContext> mà dòng module trước AddCore
// sinh ra trong ứng dụng thật. Phép dời nằm ở MỘT chỗ (NewHost) và có khẳng định tiền đề ở mỗi test: module thật sự đứng đầu.
//
// Ba cách module có thể đăng ký, để test không xanh chỉ vì cả hai bên tình cờ cùng chiến lược:
//   - AddModuleDbContext          : đường chính thức; chiến lược của module CHÍNH LÀ chiến lược của Core.
//   - PlainDefaultStrategy        : module tự AddDbContext, không chiến lược thử lại (mặc định của Npgsql: không thử lại).
//                                   Lỗi tạm thời đi ra thành lỗi nếu UnitOfWork dùng chiến lược của phần tử đầu.
//   - PlainEnableRetryOnFailure   : module tự cấu hình thử lại TRẦN (đúng điều luật E11 cấm). Hết lock_timeout bị thử lại nếu
//                                   UnitOfWork dùng chiến lược của phần tử đầu.
// Hai cách sau là cách module làm SAI luật B22 — UnitOfWork vẫn phải chạy chiến lược của Core cho cả nhóm.
//
// Hai phía của phân loại đều ghim: lỗi tạm thời được thử lại (ca 1), lỗi hết thời hạn chờ KHÔNG được thử lại (ca 2).
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class ModuleDbContextUnitOfWorkDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    public enum ModuleRegistration
    {
        AddModuleDbContext,
        PlainDefaultStrategy,
        PlainEnableRetryOnFailure,
    }

    public Task InitializeAsync() => db.ResetAsync();

    // Bảng core.data_protection_key cố ý nằm NGOÀI lệnh xoá của ResetAsync (key ring dùng chung cho cả collection), nên dòng
    // test này tự dọn — ở DisposeAsync để vẫn chạy khi test đỏ giữa chừng.
    public async Task DisposeAsync()
    {
        await using var connection = new NpgsqlConnection(db.ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(
            $"DELETE FROM core.data_protection_key WHERE friendly_name LIKE '{FriendlyNamePrefix}%'", connection);
        await command.ExecuteNonQueryAsync();
    }

    private const string FriendlyNamePrefix = "module-first-retry-";

    [Theory]
    [InlineData(ModuleRegistration.AddModuleDbContext)]
    [InlineData(ModuleRegistration.PlainDefaultStrategy)]
    [InlineData(ModuleRegistration.PlainEnableRetryOnFailure)]
    public async Task Write_ThatOnlyTouchesCore_WithTheModuleContextFirst_RetriesATransientFailureAndCommits(ModuleRegistration how)
    {
        await using var host = NewHost(how);
        var tenant = await host.CreateTenantAsync("DV-MOD1");
        var attempts = 0;
        var friendlyName = $"{FriendlyNamePrefix}{how}"; // mỗi ca một tên riêng: ca trước để lại dòng cũng không làm lệch phép đếm của ca sau

        await host.AsAsync(tenant, async sp =>
        {
            AssertModuleContextIsFirst(sp);
            var unitOfWork = sp.GetRequiredService<IUnitOfWork>();
            var core = sp.GetRequiredService<CoreDbContext>();

            await unitOfWork.ExecuteInTransactionAsync<int>(ct =>
            {
                attempts++;
                if (attempts == 1)
                    throw new PostgresException("mô phỏng lỗi tuần tự hoá", "ERROR", "ERROR", PostgresErrorCodes.SerializationFailure);

                core.DataProtectionKeys.Add(new DataProtectionKey { FriendlyName = friendlyName, Xml = "<module-probe/>" });
                return Task.FromResult(new TransactionOutcome<int>(0, ShouldCommit: true));
            });
        });

        attempts.ShouldBe(2, "chiến lược của Core thử lại lỗi tạm thời — dù DbContext đứng đầu danh sách là của module");
        (await db.CountAsync(
            "SELECT count(*) FROM core.data_protection_key WHERE friendly_name = @name",
            new NpgsqlParameter("name", friendlyName))).ShouldBe(1);
    }

    [Theory]
    [InlineData(ModuleRegistration.AddModuleDbContext)]
    [InlineData(ModuleRegistration.PlainDefaultStrategy)]
    [InlineData(ModuleRegistration.PlainEnableRetryOnFailure)]
    public async Task Write_WithTheModuleContextFirst_DoesNotRetryALockTimeout_AsCoreClassifies(ModuleRegistration how)
    {
        await using var host = NewHost(how);
        var tenant = await host.CreateTenantAsync("DV-MOD2");
        var attempts = 0;

        var thrown = await Should.ThrowAsync<PostgresException>(() => host.AsAsync(tenant, async sp =>
        {
            AssertModuleContextIsFirst(sp);
            var unitOfWork = sp.GetRequiredService<IUnitOfWork>();

            await unitOfWork.ExecuteInTransactionAsync<int>(ct =>
            {
                attempts++;
                throw new PostgresException("mô phỏng hết lock_timeout", "ERROR", "ERROR", PostgresErrorCodes.LockNotAvailable);
            });
        }));

        thrown.SqlState.ShouldBe(PostgresErrorCodes.LockNotAvailable);
        attempts.ShouldBe(1, "hết thời hạn chờ khoá không được thử lại (luật E11) — thời hạn là trần cho cả request");
    }

    // Tiền đề của cả hai ca: DbContext của module đứng ĐẦU tập mà UnitOfWork nhận. Không có nó thì phép dời ở NewHost hỏng và
    // test xanh mà không đo gì.
    private static void AssertModuleContextIsFirst(IServiceProvider sp)
    {
        var contexts = sp.GetServices<DbContext>().ToList();

        contexts.First().ShouldBeOfType<ModuleProbeDbContext>("module phải đứng đầu danh sách DbContext của UnitOfWork");
        contexts.ShouldContain(c => c is CoreDbContext);
    }

    private B4DockerHost NewHost(ModuleRegistration how) => new(db.ConnectionString, configure: services =>
    {
        var coreRegistrations = services.Where(d => d.ServiceType == typeof(DbContext)).ToList();

        RegisterModule(services, how);

        var all = services.Where(d => d.ServiceType == typeof(DbContext)).ToList();
        var moduleRegistrations = all.Except(coreRegistrations).ToList();

        // Cùng thứ tự IEnumerable<DbContext> mà dòng của module ĐỨNG TRƯỚC AddCore sinh ra.
        foreach (var registration in all)
            services.Remove(registration);
        foreach (var registration in moduleRegistrations.Concat(coreRegistrations))
            services.Add(registration);
    });

    private static void RegisterModule(IServiceCollection services, ModuleRegistration how)
    {
        switch (how)
        {
            case ModuleRegistration.AddModuleDbContext:
                services.AddModuleDbContext<ModuleProbeDbContext>(ModuleProbeDbContext.Schema);
                break;

            case ModuleRegistration.PlainDefaultStrategy:
                services.AddDbContext<ModuleProbeDbContext>((sp, options) => options.UseNpgsql(sp.GetRequiredService<DbConnection>()));
                services.AddScoped<DbContext>(sp => sp.GetRequiredService<ModuleProbeDbContext>());
                break;

            case ModuleRegistration.PlainEnableRetryOnFailure:
                services.AddDbContext<ModuleProbeDbContext>((sp, options) =>
                    options.UseNpgsql(sp.GetRequiredService<DbConnection>(), npgsql => npgsql.EnableRetryOnFailure()));
                services.AddScoped<DbContext>(sp => sp.GetRequiredService<ModuleProbeDbContext>());
                break;

            default:
                throw new ArgumentOutOfRangeException(nameof(how), how, null);
        }
    }
}
