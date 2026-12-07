using CoreAndSkill.Core.IntegrationTests.Support;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Persistence;

// Nợ B19 (ADR-0102 bảng thi công #3, ADR-0167): PostgresFixture áp script của module SAU script Core, theo đúng thứ tự
// của docs/database/script-runbook.md §3.3 và vh_liet_ke_script (database/van-hanh/ham-chung.sh):
// `database/scripts/core/*.sql` rồi `database/scripts/modules/*/*.sql`.
//
// Phần thứ tự nằm ở một hàm tĩnh thuần của fixture (ListScriptsInApplyOrder) nên kiểm được KHÔNG cần Docker, bằng thư mục
// tạm dựng đúng hình dạng cần xét. Việc script module thật sự chạy vào database và được xoá giữa các test là của
// ModuleScriptsAppliedDatabaseTests (RequiresDocker).
//
// Mỗi test dựng thư mục tạm của riêng nó và xoá ở Dispose — không đọc dữ liệu do test khác để lại.
public sealed class PostgresFixtureScriptOrderTests : IDisposable
{
    private readonly DirectoryInfo _root = Directory.CreateTempSubdirectory("coreandskill-scripts-");

    public void Dispose() => _root.Delete(recursive: true);

    [Fact]
    public void ModulesDirectoryMissing_ReturnsOnlyCoreScripts_InNameOrder()
    {
        Touch("core/0002__core__b.sql", "core/0001__core__a.sql");

        Names().ShouldBe(["0001__core__a.sql", "0002__core__b.sql"]);
    }

    [Fact]
    public void ModulesDirectoryEmpty_ReturnsOnlyCoreScripts()
    {
        Touch("core/0001__core__a.sql");
        Directory.CreateDirectory(Path.Combine(_root.FullName, "modules"));

        Names().ShouldBe(["0001__core__a.sql"]);
    }

    [Fact]
    public void ModuleDirectoryWithoutScripts_AddsNothing_AndDoesNotThrow()
    {
        Touch("core/0001__core__a.sql");
        Directory.CreateDirectory(Path.Combine(_root.FullName, "modules", "x-mod"));

        Names().ShouldBe(["0001__core__a.sql"]);
    }

    [Fact]
    public void ModuleScripts_AreAppliedAfterEveryCoreScript_EvenWhenTheirNamesSortFirst()
    {
        Touch("core/0001__core__a.sql", "core/0014__core__z.sql", "modules/aaa/0000__aaa__first.sql");

        // Sắp xếp phẳng theo tên tệp sẽ đặt 0000__aaa lên đầu — module phải đứng SAU Core vì nó dựa vào schema core.
        Names().ShouldBe(["0001__core__a.sql", "0014__core__z.sql", "0000__aaa__first.sql"]);
    }

    [Fact]
    public void ModuleScripts_AreOrderedByModuleDirectoryThenByFileName()
    {
        Touch(
            "core/0001__core__a.sql",
            "modules/b-mod/0001__b-mod__x.sql",
            "modules/a-mod/0002__a-mod__y.sql",
            "modules/a-mod/0001__a-mod__z.sql");

        Names().ShouldBe(
            ["0001__core__a.sql", "0001__a-mod__z.sql", "0002__a-mod__y.sql", "0001__b-mod__x.sql"]);
    }

    [Fact]
    public void TwoModulesWithTheSameFileName_BothAreListed_EachWithItsOwnPath()
    {
        Touch("core/0001__core__a.sql", "modules/a-mod/0001__shared__x.sql", "modules/b-mod/0001__shared__x.sql");

        var listed = PostgresFixture.ListScriptsInApplyOrder(_root.FullName);

        listed.Skip(1).Select(path => Path.GetFileName(Path.GetDirectoryName(path))).ShouldBe(["a-mod", "b-mod"]);
        listed.Distinct().Count().ShouldBe(3);
    }

    [Fact]
    public void FileNames_AreComparedByCharacterOrder_AsTheShellGlobDoes()
    {
        // Số đệm đủ bốn chữ số nên thứ tự ký tự trùng thứ tự số: 0009 rồi 0010.
        Touch("core/0010__core__j.sql", "core/0009__core__i.sql");

        Names().ShouldBe(["0009__core__i.sql", "0010__core__j.sql"]);
    }

    [Fact]
    public void OnlySqlFilesDirectlyInsideAModuleDirectory_AreScripts()
    {
        Touch(
            "core/0001__core__a.sql",
            "core/README.md",
            "modules/x-mod/0001__x-mod__real.sql",
            "modules/x-mod/README.md",
            "modules/x-mod/0002__x-mod__backup.sql.bak",
            "modules/x-mod/0003__x-mod__upper.SQL",
            "modules/x-mod/nested/0004__x-mod__nested.sql",
            "modules/0005__stray__directly-under-modules.sql");

        Names().ShouldBe(["0001__core__a.sql", "0001__x-mod__real.sql"]);
    }

    [Fact]
    public void CoreDirectoryWithoutScripts_Throws_SoTheTestsNeverRunOnAnEmptyDatabase()
    {
        Touch("modules/x-mod/0001__x-mod__real.sql");

        Should.Throw<InvalidOperationException>(() => PostgresFixture.ListScriptsInApplyOrder(_root.FullName))
            .Message.ShouldContain("core");
    }

    [Fact]
    public void CoreDirectoryMissing_Throws()
    {
        Should.Throw<InvalidOperationException>(() => PostgresFixture.ListScriptsInApplyOrder(_root.FullName));
    }

    // Đo trên cây script THẬT của repo: không script module nào bị bỏ sót, và Core luôn đứng trước. Hợp lệ cả khi
    // database/scripts/modules/ chưa có tệp nào — khi đó vế "module" là tập rỗng; vế Core (không rỗng, vì hàm ném nếu rỗng)
    // vẫn là phép đo thật.
    [Fact]
    public void RealRepositoryScripts_CoreFirst_AndEveryModuleScriptIsListed()
    {
        var root = PostgresFixture.LocateScriptsRoot();
        var listed = PostgresFixture.ListScriptsInApplyOrder(root);

        var coreCount = Directory.GetFiles(Path.Combine(root, "core"), "*.sql").Length;
        coreCount.ShouldBeGreaterThan(0, "chống test rỗng: Core phải có script");

        listed.Take(coreCount).ShouldAllBe(path => Path.GetFileName(Path.GetDirectoryName(path)) == "core");

        var modulesDirectory = Path.Combine(root, "modules");
        var onDisk = Directory.Exists(modulesDirectory)
            ? Directory.GetDirectories(modulesDirectory).SelectMany(d => Directory.GetFiles(d, "*.sql")).ToList()
            : [];

        listed.Skip(coreCount).ShouldBe(onDisk, ignoreOrder: true);
    }

    private IReadOnlyList<string> Names()
        => [.. PostgresFixture.ListScriptsInApplyOrder(_root.FullName).Select(path => Path.GetFileName(path))];

    // Tạo tệp rỗng ở mỗi đường dẫn tương đối (dấu `/`), kèm thư mục cha.
    private void Touch(params string[] relativePaths)
    {
        foreach (var relative in relativePaths)
        {
            var full = Path.Combine(_root.FullName, relative.Replace('/', Path.DirectorySeparatorChar));
            Directory.CreateDirectory(Path.GetDirectoryName(full)!);
            File.WriteAllText(full, string.Empty);
        }
    }
}
