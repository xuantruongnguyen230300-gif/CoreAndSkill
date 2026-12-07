using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using CoreAndSkill.ArchTests.Support;
using Shouldly;
using Xunit;

namespace CoreAndSkill.ArchTests;

// T9 — docs/RULES.md §8, chi tiết ở docs/wiki-core/be/04-testing-strategy.md §4.2.
//
// Câu ở §4.2 ("mọi test class dùng fixture PostgreSQL mang [Trait(\"Category\", \"RequiresDocker\")]")
// lúc đầu chỉ nhận đúng một kiểu fixture. Lớp test dùng fixture PostgreSQL THỨ HAI (nay có
// OperationsDatabaseFixture và InstallScriptCluster) quên [Trait] sẽ KHÔNG bị gì bắt: CI có
// Docker nên CI xanh, và chỗ vỡ là máy dev không Docker — nơi lệnh loại trừ tường minh
// `--filter "Category!=RequiresDocker"` lẽ ra phải loại nó ra. Cổng này là cơ chế bắt lỗi đó, và nó
// nhận fixture bằng dấu hiệu máy đọc được (kiểu dựng Testcontainers PostgreSQL), không bằng danh sách tên.
//
// Tự kiểm (T1 + kỷ luật canary của repo): đã tạm gỡ dòng [Trait("Category", "RequiresDocker")] khỏi
// TenantProvisioningDatabaseTests.cs, chạy `dotnet test` thấy đúng test rule thật
// (TestClassesUsingPostgresFixture_MustCarry_RequiresDockerTrait) chuyển đỏ với thông báo nêu đích
// danh tên lớp và tên Trait còn thiếu, rồi trả dòng đó lại và chạy lại thấy xanh — không suy diễn.
// Cùng phép thử đã lặp lại với OperationsScriptsDatabaseTests (fixture thứ hai, đường IClassFixture) và
// OperationsInstallScriptTests (InstallScriptCluster, đường method nhà máy static) — xem các ca Detector_T9_*Other*.
public class RequiresDockerTraitTests
{
    private const string CollectionTypeName = "PostgresCollection";
    private const string FixtureTypeName = "PostgresFixture";

    // Hai nguồn giả cho các ca canary: một fixture thứ hai theo kiểu OperationsDatabaseFixture (container + static thuần),
    // một hạ tầng không qua constructor theo kiểu InstallScriptCluster (method nhà máy static). Cả hai KHÔNG tên PostgresFixture.
    private const string OtherFixtureSource = """
        using Testcontainers.PostgreSql;

        namespace CoreAndSkill.Core.IntegrationTests.Fake;

        public sealed class OtherDatabaseFixture : IAsyncLifetime
        {
            private readonly PostgreSqlContainer _container = new PostgreSqlBuilder("postgres:18").Build();

            public static string LocateDirectory() => "database";
        }

        [CollectionDefinition(Name)]
        public sealed class OtherDatabaseCollection : ICollectionFixture<OtherDatabaseFixture>
        {
            public const string Name = "OtherDatabase";
        }
        """;

    private const string OtherClusterSource = """
        using Testcontainers.PostgreSql;

        namespace CoreAndSkill.Core.IntegrationTests.Fake;

        public sealed class OtherCluster : IAsyncDisposable
        {
            private readonly PostgreSqlContainer _container;

            private OtherCluster() { _container = new PostgreSqlBuilder("postgres:18").Build(); }

            public static async Task<OtherCluster> StartAsync() => new OtherCluster();

            public static int CountScripts() => 3;
        }
        """;

    // ===== Luật thật =====

    [Fact]
    public void TestClassesUsingPostgresFixture_MustCarry_RequiresDockerTrait()
    {
        var markers = ReadMarkers();

        var offenders = EnumerateTestSourceFiles()
            .SelectMany(file => RequiresDockerTraitScanner.Scan(File.ReadAllText(file), file, markers))
            .ToList();

        offenders.ShouldBeEmpty();
    }

    // T6 — một detector duyệt tập rỗng thì luôn PASS. Test này chứng minh phép dò trên thật sự chạm
    // ít nhất một lớp test CÓ THẬT đang dùng fixture PostgreSQL.
    [Fact]
    public void TestClassesUsingPostgresFixture_MustCarry_RequiresDockerTrait_ScansAtLeastOneRealClass()
    {
        var markers = ReadMarkers();

        var candidates = EnumerateTestSourceFiles()
            .SelectMany(file => RequiresDockerTraitScanner.ScanCandidates(File.ReadAllText(file), file, markers))
            .ToList();

        candidates.ShouldNotBeEmpty();
    }

    // T6 cho bước KHÁM PHÁ: tập fixture đọc ra từ mã thật không được rỗng, nếu không mọi lớp test đều "không dùng fixture nào".
    [Fact]
    public void DiscoveredPostgresFixtureTypes_AreNotEmpty()
    {
        ReadMarkers().FixtureTypeNames.ShouldNotBeEmpty();
    }

    // Kiểm chéo bằng một dấu hiệu KHÁC với dấu hiệu của bước khám phá (định danh PostgreSqlBuilder trong thân kiểu): mỗi tệp
    // test có `using Testcontainers.PostgreSql` THẬT (đọc từ cây cú pháp, không từ văn bản — chuỗi trong raw string không tính)
    // phải khai ít nhất một fixture đã khám phá, hoặc một lớp test tự dựng container. Alias hoá hay bọc PostgreSqlBuilder qua một
    // tên khác làm bước khám phá mù thì ca này đỏ, thay vì cổng lặng lẽ không thấy fixture mới.
    [Fact]
    public void EveryFileImportingTestcontainersPostgres_DeclaresADiscoveredFixtureOrABuildingTestClass()
    {
        var markers = ReadMarkers();

        var blind = EnumerateTestSourceFiles()
            .Select(file => (File: file, Source: File.ReadAllText(file)))
            .Where(x => ImportsTestcontainersPostgres(x.Source))
            .Where(x => !DeclaresDiscoveredFixture(x.Source, markers)
                     && RequiresDockerTraitScanner.ScanCandidates(x.Source, x.File, markers).Count == 0)
            .Select(x => x.File)
            .ToList();

        blind.ShouldBeEmpty();
    }

    // Chốt đầu vào thứ hai: tên collection KHÔNG được hằng hoá trong ArchTest này mà đọc ra từ chính
    // file khai nó. Đổi tên kiểu hay dời file thì test này đỏ, thay vì cả cổng lặng lẽ quét bằng một
    // tên không còn tồn tại và luôn PASS.
    [Fact]
    public void PostgresCollectionName_IsReadFromRealSource()
    {
        ReadMarkers().CollectionNames.ShouldNotBeEmpty();
        ReadMarkers().CollectionNames.ShouldAllBe(name => !string.IsNullOrWhiteSpace(name));
    }

    // Nguồn quét chung (T9, T10, T11) phải thấy thư mục test của MỌI module — ADR-0102 quyết định 4. Cây giả: hai module, một có
    // Tests/, một không; tệp trong bin/ bị loại; tên module không được khai ở đâu trong bộ quét.
    [Fact]
    public void TestSourceFiles_IncludeEveryModuleTestsDirectory_AndNothingElseUnderModules()
    {
        using var sandbox = new TempSandbox();
        sandbox.WriteFile("Tests/CoreAndSkill.Core.IntegrationTests/CoreTest.cs", "// core");
        sandbox.WriteFile("Modules/Alpha/Tests/CoreAndSkill.Modules.Alpha.IntegrationTests/AlphaTest.cs", "// alpha");
        sandbox.WriteFile("Modules/Alpha/Tests/CoreAndSkill.Modules.Alpha.IntegrationTests/bin/Debug/Generated.cs", "// bin");
        sandbox.WriteFile("Modules/Alpha/CoreAndSkill.Modules.Alpha.Application/Product.cs", "// sản phẩm, không phải test");
        sandbox.WriteFile("Modules/Beta/CoreAndSkill.Modules.Beta.Application/Product.cs", "// module không có Tests/");

        var files = TestSourceFiles.All(Path.Combine(sandbox.Root, "Tests"), Path.Combine(sandbox.Root, "Modules"))
            .Select(p => Path.GetRelativePath(sandbox.Root, p).Replace(Path.DirectorySeparatorChar, '/'))
            .ToList();

        files.ShouldBe(
        [
            "Modules/Alpha/Tests/CoreAndSkill.Modules.Alpha.IntegrationTests/AlphaTest.cs",
            "Tests/CoreAndSkill.Core.IntegrationTests/CoreTest.cs",
        ]);
    }

    [Fact]
    public void TestSourceFiles_WithNoModulesDirectory_StillReturnsTheCoreFiles()
    {
        using var sandbox = new TempSandbox();
        sandbox.WriteFile("Tests/CoreAndSkill.Core.UnitTests/CoreTest.cs", "// core");

        TestSourceFiles.All(Path.Combine(sandbox.Root, "Tests"), Path.Combine(sandbox.Root, "Modules")).Count.ShouldBe(1);
    }

    // T6 cho TẦM QUÉT MODULE trên repo thật (ADR-0102 quyết định 4). Chốt `…_ScansAtLeastOneRealClass` chỉ cần tập chung khác rỗng, mà tập
    // chung đã có test Core — nên `ModulesRoot()` lệch một cấp, hay thư mục `Tests` của module viết thường trên CI Linux, làm lối quét module
    // bỏ qua mọi test module mà ArchTests vẫn xanh. Ca này đối chiếu với MỘT cách đi tới Modules/ khác (ProductSourceFiles) và khẳng định
    // tập đã quét chứa tệp dưới Modules/<X>/Tests/ khi cây thật có thư mục đó. Cùng khuôn `scannedModuleFiles.ShouldBeGreaterThan(0` của R8.
    [Fact]
    public void TestSourceFiles_OnTheRealRepo_ReachTheModuleTestDirectories_WhenTheyExist()
    {
        var modulesRoot = ProductSourceFiles.ModulesDirectory();

        ModuleTestsAreMissedByTheScan(TestSourceFiles.All(), modulesRoot).ShouldBeFalse(
            "src/BE/Modules/<X>/Tests/ có tệp .cs mà tập TestSourceFiles.All() không có tệp nào dưới đó — tầm quét test module của T9, T10, T11 "
          + "đã bị cắt mất (gốc Modules/ lệch cấp, hay tên thư mục Tests lệch hoa/thường trên hệ tệp phân biệt hoa/thường).");
    }

    // ===== Detector_* (T1) — tầm quét module của TestSourceFiles =====

    // Ca ĐỎ của chốt trên: cùng cây giả có Modules/Alpha/Tests/*.cs, nhưng gốc Modules/ đưa vào bộ quét lệch một cấp → tập quét không có tệp
    // module nào → chốt phải kêu.
    [Fact]
    public void Detector_T6_Catches_AModulesRootThatPointsOneLevelOff()
    {
        using var sandbox = new TempSandbox();
        sandbox.WriteFile("Tests/CoreAndSkill.Core.UnitTests/CoreTest.cs", "// core");
        sandbox.WriteFile("Modules/Alpha/Tests/CoreAndSkill.Modules.Alpha.IntegrationTests/AlphaTest.cs", "// alpha");

        var scanned = TestSourceFiles.All(Path.Combine(sandbox.Root, "Tests"), Path.Combine(sandbox.Root, "Module"));

        scanned.ShouldNotBeEmpty("tập chung vẫn có test Core — đúng thứ làm chốt T6 cũ xanh oan");
        ModuleTestsAreMissedByTheScan(scanned, Path.Combine(sandbox.Root, "Modules")).ShouldBeTrue();
    }

    // Cặp xanh của ca trên: cùng cây giả, gốc đúng → chốt im.
    [Fact]
    public void Detector_T6_Ignores_AModulesRootThatPointsAtTheRealModules()
    {
        using var sandbox = new TempSandbox();
        sandbox.WriteFile("Tests/CoreAndSkill.Core.UnitTests/CoreTest.cs", "// core");
        sandbox.WriteFile("Modules/Alpha/Tests/CoreAndSkill.Modules.Alpha.IntegrationTests/AlphaTest.cs", "// alpha");

        var modulesRoot = Path.Combine(sandbox.Root, "Modules");
        var scanned = TestSourceFiles.All(Path.Combine(sandbox.Root, "Tests"), modulesRoot);

        ModuleTestsAreMissedByTheScan(scanned, modulesRoot).ShouldBeFalse();
    }

    // Repo Core không có module (hay module không có Tests/) là hợp lệ — chốt không đỏ oan.
    [Fact]
    public void Detector_T6_Ignores_AModulesRootWithNoModuleTestsAtAll()
    {
        using var sandbox = new TempSandbox();
        sandbox.WriteFile("Tests/CoreAndSkill.Core.UnitTests/CoreTest.cs", "// core");
        sandbox.WriteFile("Modules/Beta/CoreAndSkill.Modules.Beta.Application/Product.cs", "// sản phẩm");

        var modulesRoot = Path.Combine(sandbox.Root, "Modules");

        ModuleTestsAreMissedByTheScan(TestSourceFiles.All(Path.Combine(sandbox.Root, "Tests"), modulesRoot), modulesRoot).ShouldBeFalse();
    }

    // Ca đỏ thứ hai — lệch hoa/thường: thư mục `tests` (chữ thường) có tệp mà bộ quét tìm `Tests`. Trên hệ tệp không phân biệt hoa/thường
    // (Windows) `Directory.Exists` vẫn khớp nên chốt không tái hiện được bằng đường quét thật; ca này đưa thẳng một tập quét thiếu tệp module.
    [Fact]
    public void Detector_T6_Catches_AModuleTestsDirectoryWhoseFilesAreNotInTheScannedSet()
    {
        using var sandbox = new TempSandbox();
        sandbox.WriteFile("Modules/Alpha/tests/CoreAndSkill.Modules.Alpha.IntegrationTests/AlphaTest.cs", "// alpha");

        ModuleTestsAreMissedByTheScan(["Tests/CoreTest.cs"], Path.Combine(sandbox.Root, "Modules")).ShouldBeTrue();
    }

    // Thư mục Tests/ của module chỉ có bin/obj (không tệp nguồn) không tính là "có test module" — chốt không đỏ oan.
    [Fact]
    public void Detector_T6_Ignores_AModuleTestsDirectoryHoldingOnlyBinAndObjFiles()
    {
        using var sandbox = new TempSandbox();
        sandbox.WriteFile("Modules/Alpha/Tests/CoreAndSkill.Modules.Alpha.IntegrationTests/obj/Generated.cs", "// obj");

        ModuleTestsAreMissedByTheScan(["Tests/CoreTest.cs"], Path.Combine(sandbox.Root, "Modules")).ShouldBeFalse();
    }

    // ===== Detector_* (T1) =====

    [Fact]
    public void Detector_T9_Catches_MissingTrait()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            [Collection(PostgresCollection.Name)]
            public sealed class FakeDatabaseTests(PostgresFixture db)
            {
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", FakeMarkers).ShouldNotBeEmpty();
    }

    [Fact]
    public void Detector_T9_Catches_MissingTrait_WhenCollectionNameIsLiteral()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            [Collection("Postgres")]
            public sealed class FakeDatabaseTests
            {
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", FakeMarkers).ShouldNotBeEmpty();
    }

    // Đường thứ hai vào cùng một container: IClassFixture<PostgresFixture>, không qua collection.
    [Fact]
    public void Detector_T9_Catches_MissingTrait_OnClassFixtureRoute()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class FakeDatabaseTests : IClassFixture<PostgresFixture>
            {
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", FakeMarkers).ShouldNotBeEmpty();
    }

    // Trait ĐÚNG khoá nhưng SAI giá trị vẫn là vi phạm — lệnh loại trừ khớp theo giá trị.
    [Fact]
    public void Detector_T9_Catches_WrongTraitValue()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            [Trait("Category", "Slow")]
            [Collection(PostgresCollection.Name)]
            public sealed class FakeDatabaseTests
            {
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", FakeMarkers).ShouldNotBeEmpty();
    }

    // Đúng hình dạng thật của TenantProvisioningDatabaseTests — KHÔNG bị bắt.
    [Fact]
    public void Detector_T9_Ignores_ClassWithTrait()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            [Trait("Category", "RequiresDocker")]
            [Collection(PostgresCollection.Name)]
            public sealed class FakeDatabaseTests(PostgresFixture db)
            {
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", FakeMarkers).ShouldBeEmpty();
    }

    // Lớp test trong một collection KHÁC, không chạm PostgreSQL — không cần Docker, không bị bắt.
    [Fact]
    public void Detector_T9_Ignores_UnrelatedCollection()
    {
        const string source = """
            namespace CoreAndSkill.Core.UnitTests.Fake;

            [Collection("SomeOtherCollection")]
            public sealed class FakeUnitTests
            {
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", FakeMarkers).ShouldBeEmpty();
    }

    // Đúng hình dạng thật của PostgresCollection.cs: nơi KHAI collection, không phải lớp test trong
    // đó. Nó có nhắc tên fixture nhưng không dựng container nào — KHÔNG bị bắt.
    [Fact]
    public void Detector_T9_Ignores_CollectionDefinitionType()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            [CollectionDefinition(Name)]
            public sealed class PostgresCollection : ICollectionFixture<PostgresFixture>
            {
                public const string Name = "Postgres";
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", FakeMarkers).ShouldBeEmpty();
    }

    // Chính kiểu fixture — KHÔNG bị bắt.
    [Fact]
    public void Detector_T9_Ignores_FixtureTypeItself()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class PostgresFixture : IAsyncLifetime
            {
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", FakeMarkers).ShouldBeEmpty();
    }

    // ===== Detector_* (T1) — fixture PostgreSQL THỨ HAI, không tên PostgresFixture =====

    // Khám phá: kiểu dựng PostgreSqlBuilder là fixture dù tên gì; collection chứa nó được nhận cùng tên const.
    [Fact]
    public void Detector_T9_Discovers_AFixtureThatBuildsATestcontainer_RegardlessOfItsName()
    {
        var markers = DiscoverFrom(OtherFixtureSource);

        markers.FixtureTypeNames.ShouldBe(["OtherDatabaseFixture"], ignoreOrder: true);
        markers.CollectionTypeNames.ShouldBe(["OtherDatabaseCollection"], ignoreOrder: true);
        markers.CollectionNames.ShouldBe(["OtherDatabase"], ignoreOrder: true);
    }

    [Fact]
    public void Detector_T9_Discovers_AStaticFactoryOfAFixture_AndNotAPureStaticHelper()
    {
        var markers = DiscoverFrom(OtherClusterSource);

        markers.FixtureTypeNames.ShouldContain("OtherCluster");
        markers.FactoryMethods["OtherCluster"].ShouldBe(["StartAsync"], ignoreOrder: true);
    }

    // Dấu hiệu thứ hai ngoài PostgreSqlBuilder: chuỗi ảnh Docker `postgres:<tag>` (vd dựng bằng ContainerBuilder chung).
    [Fact]
    public void Detector_T9_Discovers_AFixtureBuiltFromAPostgresImageLiteral()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class GenericContainerFixture : IAsyncLifetime
            {
                private readonly object _container = new ContainerBuilder().WithImage("docker.io/library/postgres:18").Build();
            }
            """;

        DiscoverFrom(source).FixtureTypeNames.ShouldContain("GenericContainerFixture");
    }

    // Dấu hiệu thứ ba: chuỗi kết nối `Host=…` tới một máy chủ thật. `Port=1` là quy ước "không với tới" của test offline.
    [Fact]
    public void Detector_T9_Discovers_AFixtureHoldingARealConnectionString_ButNotAnUnreachableOfflineOne()
    {
        const string real = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class ExternalDatabaseFixture : IAsyncLifetime
            {
                public const string ConnectionString = "Host=db.internal;Port=5432;Database=x;Username=u;Password=p";
            }
            """;
        const string offline = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class OfflineContextFactory
            {
                public const string NoDatabase = "Host=127.0.0.1;Port=1;Database=offline;Username=x;Password=x";
            }
            """;

        var markers = DiscoverFrom(real, offline);

        markers.FixtureTypeNames.ShouldContain("ExternalDatabaseFixture");
        markers.FixtureTypeNames.ShouldNotContain("OfflineContextFactory");
    }

    // Lớp test tự dựng container KHÔNG phải fixture — nó là kẻ phải mang Trait. Bị bắt khi thiếu, và không bị bắt khi đủ.
    [Fact]
    public void Detector_T9_Catches_ATestClassThatBuildsTheContainerItself_WithoutTrait()
    {
        const string source = """
            using Testcontainers.PostgreSql;

            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class SelfContainedDatabaseTests
            {
                [Fact]
                public async Task Works()
                {
                    await using var container = new PostgreSqlBuilder("postgres:18").Build();
                }
            }
            """;

        var markers = DiscoverFrom(source);

        markers.FixtureTypeNames.ShouldBeEmpty("lớp test không phải fixture");
        RequiresDockerTraitScanner.Scan(source, "fake.cs", markers).ShouldNotBeEmpty();
    }

    [Fact]
    public void Detector_T9_Ignores_ATestClassThatBuildsTheContainerItself_WhenItCarriesTheTrait()
    {
        const string source = """
            using Testcontainers.PostgreSql;

            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            [Trait("Category", "RequiresDocker")]
            public sealed class SelfContainedDatabaseTests
            {
                [Fact]
                public async Task Works()
                {
                    await using var container = new PostgreSqlBuilder("postgres:18").Build();
                }
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", DiscoverFrom(source)).ShouldBeEmpty();
    }

    // Bao đóng qua constructor: kiểu bọc một fixture (giữ container sống hộ) cũng là fixture.
    [Fact]
    public void Detector_T9_Discovers_ATypeThatWrapsAFixtureThroughItsConstructor()
    {
        const string wrapper = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class HostOverDatabaseFixture(OtherDatabaseFixture database) : IAsyncLifetime
            {
            }
            """;
        const string test = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class WrappedDatabaseTests(HostOverDatabaseFixture host) : IClassFixture<HostOverDatabaseFixture>
            {
            }
            """;

        var markers = DiscoverFrom(OtherFixtureSource, wrapper, test);

        markers.FixtureTypeNames.ShouldContain("HostOverDatabaseFixture");
        RequiresDockerTraitScanner.Scan(test, "fake.cs", markers).ShouldNotBeEmpty();
    }

    // Ca chính của việc: lớp test dùng fixture PostgreSQL KHÁC thiếu trait thì đỏ — bốn đường vào.
    [Fact]
    public void Detector_T9_Catches_MissingTrait_OnTheOtherFixture_ViaIClassFixture()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class OtherDatabaseTests(OtherDatabaseFixture db) : IClassFixture<OtherDatabaseFixture>
            {
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", DiscoverFrom(OtherFixtureSource, source)).ShouldNotBeEmpty();
    }

    [Fact]
    public void Detector_T9_Catches_MissingTrait_OnTheOtherFixture_ViaConstructorParameterOnly()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class OtherDatabaseTests
            {
                public OtherDatabaseTests(Support.OtherDatabaseFixture? db) { }
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", DiscoverFrom(OtherFixtureSource, source)).ShouldNotBeEmpty();
    }

    [Theory]
    [InlineData("[Collection(OtherDatabaseCollection.Name)]")]
    [InlineData("[Collection(\"OtherDatabase\")]")]
    [InlineData("[Collection(nameof(OtherDatabaseCollection))]")]
    public void Detector_T9_Catches_MissingTrait_OnTheOtherFixture_ViaItsCollection(string collectionAttribute)
    {
        var source = $$"""
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            {{collectionAttribute}}
            public sealed class OtherDatabaseTests
            {
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", DiscoverFrom(OtherFixtureSource, source)).ShouldNotBeEmpty();
    }

    [Fact]
    public void Detector_T9_Catches_MissingTrait_OnAStaticFactoryOfAnInfrastructureType()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class OtherClusterTests
            {
                [Fact]
                public async Task Works()
                {
                    await using var cluster = await OtherCluster.StartAsync();
                }
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", DiscoverFrom(OtherClusterSource, source)).ShouldNotBeEmpty();
    }

    [Fact]
    public void Detector_T9_Catches_MissingTrait_WhenTheFixtureIsOnlyHeldInAField()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class OtherClusterTests
            {
                private OtherCluster? _cluster;
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", DiscoverFrom(OtherClusterSource, source)).ShouldNotBeEmpty();
    }

    [Theory]
    [InlineData("[Trait(\"Category\", \"Slow\")]")]
    [InlineData("[Trait(\"Other\", \"RequiresDocker\")]")]
    public void Detector_T9_Catches_WrongTrait_OnTheOtherFixture(string trait)
    {
        var source = $$"""
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            {{trait}}
            public sealed class OtherDatabaseTests(OtherDatabaseFixture db) : IClassFixture<OtherDatabaseFixture>
            {
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", DiscoverFrom(OtherFixtureSource, source)).ShouldNotBeEmpty();
    }

    // Đối chứng: cùng các lớp trên, có Trait đúng thì không bị bắt — nếu không thì phép dò đỏ oan mọi thứ.
    [Fact]
    public void Detector_T9_Ignores_TheOtherFixtureUsers_WhenTheyCarryTheTrait()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            [Trait("Category", "RequiresDocker")]
            public sealed class OtherDatabaseTests(OtherDatabaseFixture db) : IClassFixture<OtherDatabaseFixture>
            {
            }

            [Trait("Category", "RequiresDocker")]
            [Collection(OtherDatabaseCollection.Name)]
            public sealed class OtherCollectionTests
            {
                private OtherCluster? _cluster;

                [Fact]
                public async Task Works() => _cluster = await OtherCluster.StartAsync();
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", DiscoverFrom(OtherFixtureSource, OtherClusterSource, source)).ShouldBeEmpty();
    }

    // Gọi method static THUẦN của fixture (trả string/int, không trả fixture) là đọc đường dẫn, không dùng container — như
    // AppUserUniqueIndexesTests gọi PostgresFixture.LocateScriptsDirectory() trong một test không cần Docker.
    [Fact]
    public void Detector_T9_Ignores_AClassThatOnlyCallsAPureStaticHelperOfTheFixture()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class ScriptContentTests
            {
                [Fact]
                public void ScriptsAreThere()
                {
                    var directory = OtherDatabaseFixture.LocateDirectory();
                    var count = OtherCluster.CountScripts();
                }
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", DiscoverFrom(OtherFixtureSource, OtherClusterSource, source)).ShouldBeEmpty();
    }

    // Tên gần giống không phải fixture: so theo từng định danh, không theo chuỗi con.
    [Fact]
    public void Detector_T9_Ignores_ATypeWhoseNameMerelyContainsAFixtureName()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class UnrelatedTests(MyOtherDatabaseFixtureHelper helper)
            {
            }
            """;

        RequiresDockerTraitScanner.Scan(source, "fake.cs", DiscoverFrom(OtherFixtureSource, source)).ShouldBeEmpty();
    }

    // Kiểu lồng được xét riêng: một fixture lồng không biến lớp test bao ngoài thành "tự dựng container".
    [Fact]
    public void Detector_T9_DoesNotBlameAnOuterTestClass_ForANestedFixtureThatBuildsTheContainer()
    {
        const string source = """
            using Testcontainers.PostgreSql;

            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class OuterTests
            {
                [Fact]
                public void Works() { }

                public sealed class NestedFixture : IAsyncLifetime
                {
                    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder("postgres:18").Build();
                }
            }
            """;

        var markers = DiscoverFrom(source);

        markers.FixtureTypeNames.ShouldBe(["NestedFixture"], ignoreOrder: true);
        RequiresDockerTraitScanner.Scan(source, "fake.cs", markers).ShouldBeEmpty();
    }

    [Fact]
    public void Detector_T9_ReadsCollectionName_FromConstant()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            [CollectionDefinition(Name)]
            public sealed class PostgresCollection : ICollectionFixture<PostgresFixture>
            {
                public const string Name = "Postgres";
            }
            """;

        RequiresDockerTraitScanner.TryReadCollectionName(source, CollectionTypeName).ShouldBe("Postgres");
    }

    [Fact]
    public void Detector_T9_ReadsCollectionName_ReturnsNull_WhenTypeMissing()
    {
        const string source = """
            namespace CoreAndSkill.Core.IntegrationTests.Fake;

            public sealed class SomethingElse
            {
            }
            """;

        RequiresDockerTraitScanner.TryReadCollectionName(source, CollectionTypeName).ShouldBeNull();
    }

    // ===== Hạ tầng =====

    private static DockerFixtureMarkers FakeMarkers => DockerFixtureMarkers.Of("Postgres", CollectionTypeName, FixtureTypeName);

    // Dấu hiệu khám phá từ các nguồn giả — như ReadMarkers nhưng trên chuỗi mã do ca tự dựng.
    private static DockerFixtureMarkers DiscoverFrom(params string[] sources) => RequiresDockerTraitScanner.Discover(sources);

    private static bool ImportsTestcontainersPostgres(string source)
        => CSharpSyntaxTree.ParseText(source).GetCompilationUnitRoot().Usings
            .Any(u => u.Name?.ToString() == "Testcontainers.PostgreSql");

    private static bool DeclaresDiscoveredFixture(string source, DockerFixtureMarkers markers)
        => CSharpSyntaxTree.ParseText(source).GetCompilationUnitRoot()
            .DescendantNodes().OfType<TypeDeclarationSyntax>()
            .Any(t => markers.FixtureTypeNames.Contains(t.Identifier.Text));

    // Khám phá fixture PostgreSQL và collection của chúng từ MÃ THẬT dưới src/BE/Tests — không hằng hoá tên nào.
    private static DockerFixtureMarkers ReadMarkers()
    {
        var markers = RequiresDockerTraitScanner.Discover(EnumerateTestSourceFiles().Select(File.ReadAllText));

        markers.FixtureTypeNames.ShouldNotBeEmpty(
            "Không khám phá được kiểu fixture PostgreSQL nào dưới src/BE/Tests (không kiểu nào nhắc PostgreSqlBuilder/PostgreSqlContainer) — "
          + "kiểu đã bị đổi tên, bọc, hoặc dời đi, và cổng T9 đang không quét đúng thứ nó tưởng.");
        markers.CollectionTypeNames.ShouldNotBeEmpty(
            "Không khám phá được collection nào chứa fixture PostgreSQL (ICollectionFixture<fixture>) — cổng T9 mù với [Collection(...)].");

        return markers;
    }

    // true = dưới `modulesRoot` có ít nhất một thư mục `<X>/Tests` (so tên KHÔNG phân biệt hoa/thường, để bắt cả `tests`) chứa tệp .cs nguồn
    // (không bin/obj) mà `scanned` không có tệp nào đi qua `<modulesRoot>/<X>/Tests/`. Không có thư mục Tests nào của module → false (hợp lệ).
    private static bool ModuleTestsAreMissedByTheScan(IReadOnlyList<string> scanned, string modulesRoot)
    {
        if (!Directory.Exists(modulesRoot))
            return false;

        var separator = Path.DirectorySeparatorChar;
        var moduleTestDirectories = Directory.GetDirectories(modulesRoot)
            .SelectMany(module => Directory.GetDirectories(module)
                .Where(d => string.Equals(Path.GetFileName(d), "Tests", StringComparison.OrdinalIgnoreCase)))
            .Where(d => Directory.EnumerateFiles(d, "*.cs", SearchOption.AllDirectories)
                .Any(p => !p.Contains($"{separator}bin{separator}", StringComparison.OrdinalIgnoreCase)
                       && !p.Contains($"{separator}obj{separator}", StringComparison.OrdinalIgnoreCase)))
            .ToList();

        return moduleTestDirectories.Count > 0
            && !moduleTestDirectories.Any(d => scanned.Any(p => p.StartsWith(d + separator, StringComparison.Ordinal)));
    }

    // Mọi file .cs dưới src/BE/Tests, loại bin/obj — MỘT nguồn duy nhất cho cả T9, T10 và T11
    // (.claude/CLAUDE.md §5). Gốc quét nằm ở Support/TestSourceFiles.cs, nên Tests/Shared/ không bị
    // cổng này bỏ sót trong khi cổng kia thấy.
    private static IReadOnlyList<string> EnumerateTestSourceFiles() => TestSourceFiles.All();
}
