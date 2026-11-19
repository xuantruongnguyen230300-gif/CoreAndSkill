using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.IntegrationTests.Support;
using CoreAndSkill.Core.Web.Commands;
using Microsoft.Extensions.DependencyInjection;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Tenants;

// `core seed-tenant-defaults` — docs/database/script-runbook.md §9, ADR-0157 quyết định 11–16. Phần KHÔNG cần database:
// đọc tham số, vòng theo từng đơn vị (mỗi đơn vị một transaction, dry-run không commit, đơn vị hỏng không chặn đơn vị sau), và
// kiểm đầu hỏng thì không ghi gì. Phần ghi thật, idempotent theo khoá: SeedTenantDefaultsDatabaseTests (RequiresDocker).
//
// Không mang [Trait("Category", "RequiresDocker")]. Environment.ExitCode và Console là trạng thái TOÀN CỤC của tiến trình —
// cùng collection với OutboxReplayCommandTests.
[Collection("Console")]
public sealed class SeedTenantDefaultsCommandTests : IDisposable
{
    private readonly ITenantProvisioningService _provisioning = Substitute.For<ITenantProvisioningService>();
    private readonly CapturingUnitOfWork _uow = new();
    private readonly TextWriter _originalError = Console.Error;
    private readonly TextWriter _originalOut = Console.Out;
    private readonly StringWriter _error = new();
    private readonly StringWriter _out = new();

    private static readonly TenantSeedTarget TenantA = new(Guid.NewGuid(), "DV-A");
    private static readonly TenantSeedTarget TenantB = new(Guid.NewGuid(), "DV-B");

    public SeedTenantDefaultsCommandTests()
    {
        Console.SetError(_error);
        Console.SetOut(_out);
        Environment.ExitCode = 0;
    }

    public void Dispose()
    {
        Console.SetError(_originalError);
        Console.SetOut(_originalOut);
        Environment.ExitCode = 0;
    }

    private IServiceProvider Services()
        => new ServiceCollection().AddSingleton(_provisioning).AddSingleton<IUnitOfWork>(_uow).BuildServiceProvider();

    private void Targets(params TenantSeedTarget[] targets)
        => _provisioning.PrepareSeedDefaultsAsync(Arg.Any<CancellationToken>())
            .Returns(Result.Success<IReadOnlyList<TenantSeedTarget>>(targets));

    private void Seeds(TenantSeedTarget target, params SeedSourceCounts[] sources)
        => _provisioning.SeedMissingDefaultsAsync(target.TenantId, Arg.Any<CancellationToken>())
            .Returns(Result.Success(new TenantSeedDefaultsResult(target.TenantId, target.Code, sources)));

    // ---- Tham số ------------------------------------------------------------------------------------------------------

    [Theory]
    [InlineData("--force")]
    [InlineData("--dry-run", "--force")]
    [InlineData("DV-A")]
    public async Task UnknownArgument_WritesNothing_ExitsOne(params string[] args)
    {
        Targets(TenantA);

        await CoreCommandRunner.RunSeedTenantDefaultsAsync(Services(), args);

        Environment.ExitCode.ShouldBe(1);
        _error.ToString().ShouldContain(args.First(a => a != "--dry-run"));
        await _provisioning.DidNotReceiveWithAnyArgs().PrepareSeedDefaultsAsync(default);
        await _provisioning.DidNotReceiveWithAnyArgs().SeedMissingDefaultsAsync(default, default);
        _uow.Calls.ShouldBeEmpty();
    }

    // ---- --dry-run ----------------------------------------------------------------------------------------------------

    [Fact]
    public async Task DryRun_RunsEveryTenant_ButCommitsNone()
    {
        Targets(TenantA, TenantB);
        Seeds(TenantA, new SeedSourceCounts("ModuleSeed", 1, 2, 3));
        Seeds(TenantB, new SeedSourceCounts("ModuleSeed", 1, 2, 3));

        await CoreCommandRunner.RunSeedTenantDefaultsAsync(Services(), ["--dry-run"]);

        Environment.ExitCode.ShouldBe(0, _error.ToString());
        await _provisioning.Received(1).SeedMissingDefaultsAsync(TenantA.TenantId, Arg.Any<CancellationToken>());
        await _provisioning.Received(1).SeedMissingDefaultsAsync(TenantB.TenantId, Arg.Any<CancellationToken>());
        _uow.Calls.ShouldBe([false, false]);

        // Cùng báo cáo như chạy thật — số dòng sẽ thêm.
        _out.ToString().ShouldContain("DV-A | ModuleSeed: thêm 1 vai trò, 2 ánh xạ quyền, 3 mục menu.");
        _out.ToString().ShouldContain("Tổng: thêm 2 vai trò, 4 ánh xạ quyền, 6 mục menu; 0 đơn vị hỏng.");
    }

    // ---- Chạy thật ----------------------------------------------------------------------------------------------------

    [Fact]
    public async Task NoArguments_CommitsEachTenant_InTheOrderTheServiceGave_OneTransactionEach_ExitsZero()
    {
        var order = new List<Guid>();
        Targets(TenantA, TenantB);
        _provisioning.SeedMissingDefaultsAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>())
            .Returns(call =>
            {
                var id = call.Arg<Guid>();
                order.Add(id);
                return Result.Success(new TenantSeedDefaultsResult(id, "x", [new SeedSourceCounts("S", 0, 0, 0)]));
            });

        await CoreCommandRunner.RunSeedTenantDefaultsAsync(Services(), []);

        Environment.ExitCode.ShouldBe(0, _error.ToString());
        order.ShouldBe([TenantA.TenantId, TenantB.TenantId]);
        _uow.Calls.ShouldBe([true, true]);
    }

    [Fact]
    public async Task NoTenants_ExitsZero_WritesNothing()
    {
        Targets();

        await CoreCommandRunner.RunSeedTenantDefaultsAsync(Services(), []);

        Environment.ExitCode.ShouldBe(0);
        _uow.Calls.ShouldBeEmpty();
        _out.ToString().ShouldContain("Tổng: thêm 0 vai trò, 0 ánh xạ quyền, 0 mục menu; 0 đơn vị hỏng.");
    }

    [Fact]
    public async Task ReportsOneLinePerTenantPerSource_WithTheSystemListUnderItsOwnName()
    {
        Targets(TenantA);
        Seeds(
            TenantA,
            new SeedSourceCounts("CoreTenantSeedSource", 0, 0, 0),
            new SeedSourceCounts("ModuleSeed", 1, 2, 3),
            new SeedSourceCounts("CoreTenantSeedSource.SystemTenantMenuItems", 0, 0, 1));

        await CoreCommandRunner.RunSeedTenantDefaultsAsync(Services(), []);

        var lines = _out.ToString().Split(Environment.NewLine, StringSplitOptions.RemoveEmptyEntries);
        lines.Count(l => l.StartsWith("DV-A | ", StringComparison.Ordinal)).ShouldBe(3);
        lines.ShouldContain("DV-A | CoreTenantSeedSource.SystemTenantMenuItems: thêm 0 vai trò, 0 ánh xạ quyền, 1 mục menu.");
        lines.ShouldContain("Tổng: thêm 1 vai trò, 2 ánh xạ quyền, 4 mục menu; 0 đơn vị hỏng.");
    }

    // ---- Đơn vị hỏng --------------------------------------------------------------------------------------------------

    [Fact]
    public async Task OneTenantFails_ItIsRolledBackAlone_TheNextTenantStillRuns_ExitsOne()
    {
        Targets(TenantA, TenantB);
        _provisioning.SeedMissingDefaultsAsync(TenantA.TenantId, Arg.Any<CancellationToken>())
            .Returns(Result.Failure<TenantSeedDefaultsResult>(TenantProvisioningErrors.SeedFailed));
        Seeds(TenantB, new SeedSourceCounts("ModuleSeed", 1, 2, 3));

        await CoreCommandRunner.RunSeedTenantDefaultsAsync(Services(), []);

        Environment.ExitCode.ShouldBe(1);
        _uow.Calls.ShouldBe([false, true]);
        _error.ToString().ShouldContain("DV-A");
        _error.ToString().ShouldContain(TenantProvisioningErrors.SeedFailed.Code);
        _out.ToString().ShouldContain("DV-B | ModuleSeed: thêm 1 vai trò, 2 ánh xạ quyền, 3 mục menu.");
        _out.ToString().ShouldContain("1 đơn vị hỏng");
    }

    [Fact]
    public async Task OneTenantThrows_TheNextTenantStillRuns_ExitsOne()
    {
        Targets(TenantA, TenantB);
        _provisioning.SeedMissingDefaultsAsync(TenantA.TenantId, Arg.Any<CancellationToken>())
            .Returns<Task<Result<TenantSeedDefaultsResult>>>(_ => throw new InvalidOperationException("kết nối đứt"));
        Seeds(TenantB, new SeedSourceCounts("ModuleSeed", 1, 0, 0));

        await CoreCommandRunner.RunSeedTenantDefaultsAsync(Services(), []);

        Environment.ExitCode.ShouldBe(1);
        _uow.Calls.ShouldBe([true], "đơn vị ném không tới được bước commit; đơn vị sau commit");
        _error.ToString().ShouldContain("DV-A");
        _out.ToString().ShouldContain("DV-B | ModuleSeed:");
    }

    // ---- Kiểm đầu hỏng ------------------------------------------------------------------------------------------------

    [Fact]
    public async Task HeadCheckFails_NoTenantIsTouched_ExitsOne_AndTellsToApplyTheModuleScriptFirst()
    {
        _provisioning.PrepareSeedDefaultsAsync(Arg.Any<CancellationToken>())
            .Returns(Result.Failure<IReadOnlyList<TenantSeedTarget>>(
                TenantProvisioningErrors.SeedFailed.WithParams(("MissingPermissionCodes", "mod.dong.doc"))));

        await CoreCommandRunner.RunSeedTenantDefaultsAsync(Services(), []);

        Environment.ExitCode.ShouldBe(1);
        await _provisioning.DidNotReceiveWithAnyArgs().SeedMissingDefaultsAsync(default, default);
        _uow.Calls.ShouldBeEmpty();
        _error.ToString().ShouldContain("mod.dong.doc");
        _error.ToString().ShouldContain("script-runbook.md §3.4");
    }

    // Hai ca dưới chạy ĐƯỜNG THẬT — TenantProvisioningService thật trên bộ dựng không chạm database — để chứng minh kiểm đầu
    // chặn TRƯỚC dòng ghi đầu tiên chứ không chỉ runner biết dừng khi service báo lỗi.
    [Fact]
    public async Task RealService_BrokenSeedSource_WritesNothing_ExitsOne()
    {
        var harness = OfflineBootstrapHarness.Build(new DuplicateMenuSeed());

        await CoreCommandRunner.RunSeedTenantDefaultsAsync(harness.Services, []);

        Environment.ExitCode.ShouldBe(1);
        _error.ToString().ShouldContain(TenantProvisioningErrors.SeedFailed.Code);
        harness.ShouldHaveWrittenNothing();
    }

    // Nguồn hợp lệ về mặt nguồn, nhưng khoá quyền mà nó nhắc chưa có dòng trong core.permission (bộ dựng trả mọi câu đọc rỗng —
    // đúng hình ảnh "script của module chưa áp").
    [Fact]
    public async Task RealService_PermissionKeyMissingFromDatabase_WritesNothing_ExitsOne_NamingTheKey()
    {
        var harness = OfflineBootstrapHarness.Build(new FakeTenantSeedSource());

        await CoreCommandRunner.RunSeedTenantDefaultsAsync(harness.Services, []);

        Environment.ExitCode.ShouldBe(1);
        _error.ToString().ShouldContain(FakeTenantSeedSource.PermissionCode);
        harness.ShouldHaveWrittenNothing();
    }

    private sealed class DuplicateMenuSeed : ITenantSeedSource
    {
        public IReadOnlyCollection<SeedRole> GetRoles() => [];
        public IReadOnlyCollection<SeedRolePermission> GetRolePermissions() => [];

        public IReadOnlyCollection<SeedMenuItem> GetMenuItems()
            =>
            [
                new("bao-cao", "menu.bao-cao", null, "/bao-cao", null, 10, null, null),
                new("bao-cao", "menu.bao-cao-2", null, "/bao-cao-2", null, 20, null, null),
            ];
    }

    // Ghi lại điều kiện commit của từng lượt, không giả lập giao dịch: runner chỉ cần biết operation chạy và outcome nói gì.
    // Lượt mà operation ném không tới được bước ghi — đúng với UnitOfWork thật, nó rollback rồi ném tiếp.
    private sealed class CapturingUnitOfWork : IUnitOfWork
    {
        public List<bool> Calls { get; } = [];

        public Task<int> SaveChangesAsync(CancellationToken ct = default) => Task.FromResult(0);

        public async Task<T> ExecuteInTransactionAsync<T>(
            Func<CancellationToken, Task<TransactionOutcome<T>>> operation, CancellationToken ct = default)
        {
            var outcome = await operation(ct);
            Calls.Add(outcome.ShouldCommit);
            return outcome.Value;
        }
    }
}
