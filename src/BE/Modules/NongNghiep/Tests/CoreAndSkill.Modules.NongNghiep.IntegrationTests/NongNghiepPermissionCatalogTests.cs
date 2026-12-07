using System.Reflection;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Permissions;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Tenants;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Luật B9 của module (docs/database/migration-policy.md §1 điều kiện 4; cổng B7 của Core KHÔNG quét assembly này): khoá quyền ở ba nơi phải khớp nhau
//   (a) hằng số  — NongNghiepResourceKeys, NongNghiepPermissions;
//   (b) danh mục — NongNghiepPermissionCatalogSource (cái mà host nạp);
//   (c) database — migration SeedKhoaQuyenNongNghiepPha1/Pha2 và script 0002/0007 (script là thứ THẬT SỰ chạy, script-runbook.md §0).
// Cộng khung menu của pha 1 (docs/Design/Screens/44-nong-nghiep-khuon-man-danh-muc.md) và pha 2 (lượt nền pha 2, chưa có spec màn) và checksum của mọi script module (script-runbook.md §3.2). Không cần Docker.
public sealed partial class NongNghiepPermissionCatalogTests
{
    // Mười bảy tài nguyên của spec pha 1, theo bảng ở spec/nong-nghiep/README.md §3 (trừ địa chỉ hành chính, loại tài khoản: không khoá riêng).
    private static readonly string[] Phase1Resources =
    [
        "crop-groups", "crop-species", "agri-products", "crop-varieties", "active-ingredients", "pesticides", "fertilizers", "equipment",
        "input-suppliers", "diseases", "pathogens", "disease-locations", "price-bank", "production-groups", "management-boards", "households", "plots",
    ];

    // Tám tài nguyên của spec pha 2 (spec/nong-nghiep/README.md §3, bảng Pha 2).
    private static readonly string[] Phase2Resources =
    [
        "production-processes", "disease-regulations", "seasons", "production-plans", "cost-plans", "tasks", "disease-diaries", "yield-forecasts",
    ];

    // Bảy tài nguyên của spec pha 6 (spec/nong-nghiep/README.md §3, bảng Pha 6, trừ trang chủ — luồng B).
    private static readonly string[] Phase6Resources =
    [
        "question-groups", "questions", "question-sets", "control-plans", "control-assessments", "system-notices", "notice-history",
    ];

    // Mười một danh mục có nút *Thêm từ hệ thống* (ADR-0178) — grep -l 'Thêm từ hệ thống' ở spec/nong-nghiep/*/business-rules.md.
    private static readonly string[] AddFromSystemResources =
    [
        "crop-groups", "crop-species", "agri-products", "crop-varieties", "active-ingredients", "pesticides", "fertilizers", "equipment",
        "diseases", "pathogens", "disease-locations",
    ];

    private static readonly NongNghiepPermissionCatalogSource Catalog = new();

    private static IEnumerable<string> Constants(Type type)
        => type.GetFields(BindingFlags.Public | BindingFlags.Static | BindingFlags.FlattenHierarchy)
            .Where(f => f.IsLiteral && f.FieldType == typeof(string))
            .Select(f => (string)f.GetRawConstantValue()!);

    [Fact]
    public void TheConstants_AndTheCatalog_AreTheSameSetOfKeys()
    {
        Constants(typeof(NongNghiepResourceKeys)).Order().ShouldBe(Catalog.GetResources().Select(r => r.Key).Order());
        Constants(typeof(NongNghiepPermissions)).Order().ShouldBe(Catalog.GetPermissions().Select(p => p.Code).Order());
    }

    [Fact]
    public void ThePhases_HaveTheSeventeenPlusEightPlusSevenResourcesOfTheSpec()
    {
        // Chặn dưới: luồng pha 3–5 thêm tài nguyên kho — danh sách tuyệt đối do phiên chính chốt lúc hợp nhất.
        Catalog.GetResources().Select(r => r.Key)
            .ShouldBeSupersetOf(Phase1Resources.Concat(Phase2Resources).Concat(Phase6Resources).Select(r => "nong-nghiep." + r));
    }

    [Fact]
    public void EveryResource_HasExactlyOneReadKey_AndEveryPermissionBelongsToAResourceOfTheCatalog()
    {
        var resources = Catalog.GetResources().Select(r => r.Key).ToHashSet();

        foreach (var permission in Catalog.GetPermissions())
        {
            resources.ShouldContain(permission.ResourceKey);
            permission.Code.ShouldBe($"{permission.ResourceKey}.{permission.Action}");
            permission.NameKey.ShouldBe($"permission.{permission.Code}");
        }

        foreach (var resource in resources)
        {
            Catalog.GetPermissions().Count(p => p.ResourceKey == resource && p.Action == "read").ShouldBe(1, resource);
        }

        Catalog.GetResources().ShouldAllBe(r => r.NameKey == "resource." + r.Key);
        Catalog.GetResources().Select(r => r.DisplayOrder).Distinct().Count().ShouldBe(Catalog.GetResources().Count, "display_order của tài nguyên không trùng");
        Catalog.GetPermissions().Select(p => p.Code).Distinct().Count().ShouldBe(Catalog.GetPermissions().Count);

        // Trong MỘT tài nguyên, display_order của khoá không trùng.
        foreach (var group in Catalog.GetPermissions().GroupBy(p => p.ResourceKey))
            group.Select(p => p.DisplayOrder).Distinct().Count().ShouldBe(group.Count(), group.Key);
    }

    [Fact]
    public void TheActionsOfEachResource_FollowTheQuyenSectionOfItsSpec()
    {
        string[] Actions(string resource)
            => Catalog.GetPermissions().Where(p => p.ResourceKey == "nong-nghiep." + resource).Select(p => p.Action).Order().ToArray();

        // Danh mục có thư viện: sáu thao tác chuẩn + add-from-system; riêng Nhóm nuôi trồng không có nhập (spec nhom-nuoi-trong §4).
        foreach (var resource in AddFromSystemResources)
        {
            var expected = resource == "crop-groups"
                ? new[] { "add-from-system", "create", "delete", "export", "read", "update" }
                : new[] { "add-from-system", "create", "delete", "export", "import", "read", "update" };
            Actions(resource).ShouldBe(expected, resource);
        }

        Actions("price-bank").ShouldBe(["create", "delete", "export", "import", "read", "update"]);
        Actions("households").ShouldBe(["create", "delete", "export", "read", "update"]);
        foreach (var resource in new[] { "input-suppliers", "production-groups", "management-boards", "plots" })
            Actions(resource).ShouldBe(["create", "delete", "read", "update"], resource);

        // add-from-system CHỈ ở mười một danh mục có thư viện.
        Catalog.GetPermissions().Where(p => p.Action == "add-from-system").Select(p => p.ResourceKey).Order()
            .ShouldBe(AddFromSystemResources.Select(r => "nong-nghiep." + r).Order());
    }

    // Pha 2: thao tác lấy ở mục *Quyền* của spec từng menu (spec/nong-nghiep/<menu>/business-rules.md §5).
    [Fact]
    public void TheActionsOfThePhase2Resources_FollowTheQuyenSectionOfTheirSpec()
    {
        string[] Actions(string resource)
            => Catalog.GetPermissions().Where(p => p.ResourceKey == "nong-nghiep." + resource).Select(p => p.Action).Order().ToArray();

        Actions("production-processes").ShouldBe(["create", "delete", "library", "read", "update"]);
        Actions("disease-regulations").ShouldBe(["create", "delete", "read", "update", "update-status"]);
        Actions("seasons").ShouldBe(["assign", "create", "delete", "launch", "read", "transition", "update"]);
        Actions("production-plans").ShouldBe(["read"]);
        Actions("cost-plans").ShouldBe(["read"]);
        Actions("tasks").ShouldBe(["approve", "create", "read", "report", "update"]);
        Actions("disease-diaries").ShouldBe(["create", "read"]);
        Actions("yield-forecasts").ShouldBe(["close", "create", "read", "report", "update"]);
    }

    // Pha 6: thao tác lấy ở mục *Quyền* của spec từng menu — `lock`, `cancel`, `perform`, `send` là thao tác riêng.
    [Fact]
    public void TheActionsOfThePhase6Resources_FollowTheQuyenSectionOfTheirSpec()
    {
        string[] Actions(string resource)
            => Catalog.GetPermissions().Where(p => p.ResourceKey == "nong-nghiep." + resource).Select(p => p.Action).Order().ToArray();

        Actions("question-groups").ShouldBe(["create", "delete", "read", "update"]);
        Actions("questions").ShouldBe(["create", "delete", "export", "import", "read", "update"]);
        Actions("question-sets").ShouldBe(["create", "delete", "export", "read", "update"]);
        Actions("control-plans").ShouldBe(["cancel", "create", "delete", "lock", "read", "update"]);
        Actions("control-assessments").ShouldBe(["perform", "read"]);
        Actions("system-notices").ShouldBe(["create", "delete", "read", "send", "update"]);
        Actions("notice-history").ShouldBe(["read"]);
    }

    // ---- (c) database: migration và script ------------------------------------------------------------------------------------------

    [GeneratedRegex(@"^\s*\('(?<id>[0-9a-f-]{36})', '(?<key>nong-nghiep\.[a-z-]+)', '(?<name>[^']+)', '(?<module>[^']+)', (?<order>\d+),", RegexOptions.Multiline)]
    private static partial Regex ResourceRow();

    [GeneratedRegex(@"^\s*\('(?<id>[0-9a-f-]{36})', '(?<code>nong-nghiep\.[a-z-]+\.[a-z-]+)', '(?<resource>[^']+)', '(?<action>[^']+)', '(?<name>[^']+)', true, (?<order>\d+),", RegexOptions.Multiline)]
    private static partial Regex PermissionRow();

    private static string SeedScript(int phase) => File.ReadAllText(Path.Combine(
        RepoFiles.ModuleScriptsDirectory,
        phase switch
        {
            1 => "0002__nong-nghiep__seed-khoa-quyen-pha-1.sql",
            2 => "0007__nong-nghiep__seed-khoa-quyen-pha-2.sql",
            _ => "0016__nong-nghiep__seed-khoa-quyen-pha-6.sql",
        }));

    private static string SeedMigration(int phase) => File.ReadAllText(Path.Combine(
        RepoFiles.MigrationsDirectory,
        phase switch
        {
            1 => "20261128090000_SeedKhoaQuyenNongNghiepPha1.cs",
            2 => "20261128140000_SeedKhoaQuyenNongNghiepPha2.cs",
            _ => "20261129050000_SeedKhoaQuyenNongNghiepPha6.cs",
        }));

    // Mỗi pha ghi ĐÚNG khoá của tài nguyên của pha đó; hợp hai pha là cả danh mục.
    [Theory]
    [InlineData("script", 1)]
    [InlineData("migration", 1)]
    [InlineData("script", 2)]
    [InlineData("migration", 2)]
    [InlineData("script", 6)]
    [InlineData("migration", 6)]
    public void TheSeedRows_OfScriptAndMigration_MatchTheCatalog_BothWays_WithEveryValue(string where, int phase)
    {
        var text = where == "script" ? SeedScript(phase) : SeedMigration(phase);
        var phaseResources = (phase switch { 1 => Phase1Resources, 2 => Phase2Resources, _ => Phase6Resources }).Select(r => "nong-nghiep." + r).ToHashSet();

        var resourceRows = ResourceRow().Matches(text).Select(m => (m.Groups["key"].Value, m.Groups["name"].Value, m.Groups["module"].Value, int.Parse(m.Groups["order"].Value))).ToList();
        var permissionRows = PermissionRow().Matches(text).Select(m => (m.Groups["code"].Value, m.Groups["resource"].Value, m.Groups["action"].Value, m.Groups["name"].Value, int.Parse(m.Groups["order"].Value))).ToList();

        var expectedPermissions = Catalog.GetPermissions().Where(p => phaseResources.Contains(p.ResourceKey)).ToList();

        // T6: bộ đọc phải đọc được dòng thật, không xanh trên tập rỗng.
        resourceRows.Count.ShouldBe(phaseResources.Count, $"{where} pha {phase}");
        permissionRows.Count.ShouldBe(expectedPermissions.Count, $"{where} pha {phase}");
        permissionRows.Count.ShouldBeGreaterThan(0);

        resourceRows.Order().ShouldBe(Catalog.GetResources().Where(r => phaseResources.Contains(r.Key))
            .Select(r => (r.Key, r.NameKey, r.ModuleKey!, r.DisplayOrder)).Order(), $"{where} pha {phase}");
        permissionRows.Order().ShouldBe(expectedPermissions
            .Select(p => (p.Code, p.ResourceKey, p.Action, p.NameKey, p.DisplayOrder)).Order(), $"{where} pha {phase}");

        // Id cố định không trùng và đúng dãy của module.
        ResourceRow().Matches(text).Select(m => m.Groups["id"].Value).ShouldAllBe(id => id.StartsWith("6e6e0000-"));
        PermissionRow().Matches(text).Select(m => m.Groups["id"].Value).ShouldAllBe(id => id.StartsWith("6e6e0001-"));
        ResourceRow().Matches(text).Select(m => m.Groups["id"].Value).Distinct().Count().ShouldBe(phaseResources.Count);
        PermissionRow().Matches(text).Select(m => m.Groups["id"].Value).Distinct().Count().ShouldBe(permissionRows.Count);
    }

    // Id cố định của hai pha không đụng nhau — pha 2 nối tiếp từ 0x12 (tài nguyên) và 0x68 (khoá).
    [Fact]
    public void TheFixedIds_OfThePhases_DoNotCollide()
    {
        int[] phases = [1, 2, 6];
        var resourceIds = phases.SelectMany(phase => ResourceRow().Matches(SeedScript(phase)).Select(m => m.Groups["id"].Value)).ToList();
        var permissionIds = phases.SelectMany(phase => PermissionRow().Matches(SeedScript(phase)).Select(m => m.Groups["id"].Value)).ToList();

        resourceIds.Distinct().Count().ShouldBe(resourceIds.Count);
        permissionIds.Distinct().Count().ShouldBe(permissionIds.Count);
        // Chặn trên: luồng pha 3–5 thêm khoá kho ở script riêng nên số khoá trong catalog lớn hơn hợp ba pha này.
        resourceIds.Count.ShouldBeLessThanOrEqualTo(Catalog.GetResources().Count);
        permissionIds.Count.ShouldBeLessThanOrEqualTo(Catalog.GetPermissions().Count);
    }

    [Theory]
    [InlineData(1)]
    [InlineData(2)]
    [InlineData(6)]
    public void TheMigration_OnlyInsertsOnConflictDoNothing_IntoThePermissionTables(int phase)
    {
        // Ngoại lệ có tên của luật E6: chỉ INSERT … ON CONFLICT … DO NOTHING; Down() xoá theo id cố định của chính migration.
        var up = SeedMigration(phase).Split("protected override void Up", 2)[1].Split("protected override void Down", 2)[0];
        up.ShouldNotContain("UPDATE ", Case.Sensitive);
        up.ShouldNotContain("DELETE ", Case.Sensitive);
        up.ShouldNotContain("TRUNCATE");
        up.ShouldNotContain("DO UPDATE");
        Regex.Matches(up, "INSERT INTO core\\.(permission_resource|permission) ").Count.ShouldBe(2);
        Regex.Matches(up, "DO NOTHING;").Count.ShouldBe(2);
    }

    [Fact]
    public void ThePhase2Migration_Down_RemovesOnlyItsOwnIds_NeverThePhase1Keys()
    {
        var down = SeedMigration(2).Split("protected override void Down", 2)[1];
        down.ShouldContain("id IN (");
        down.ShouldNotContain("LIKE '6e6e000", Case.Sensitive);
    }

    [Fact]
    public void EveryModuleScript_CarriesTheChecksumOfItsContentBeforeTheHistoryBlock()
    {
        // script-runbook.md §3.2: băm các byte đứng TRƯỚC dòng `-- Ghi nhận đã áp`, cắt theo byte.
        var scripts = Directory.GetFiles(RepoFiles.ModuleScriptsDirectory, "*.sql").Order(StringComparer.Ordinal).ToList();
        scripts.Count.ShouldBeGreaterThanOrEqualTo(2);

        foreach (var path in scripts)
        {
            var bytes = File.ReadAllBytes(path);
            var marker = System.Text.Encoding.UTF8.GetBytes("-- Ghi nhận đã áp");
            var offset = IndexOf(bytes, marker);
            offset.ShouldBeGreaterThan(0, path);

            var computed = Convert.ToHexString(SHA256.HashData(bytes.AsSpan(0, offset))).ToLowerInvariant();
            File.ReadAllText(path).ShouldContain($"'{computed}'", customMessage: Path.GetFileName(path) + ": checksum lệch nội dung");
        }
    }

    private static int IndexOf(byte[] haystack, byte[] needle)
    {
        for (var i = 0; i <= haystack.Length - needle.Length; i++)
        {
            if (haystack.AsSpan(i, needle.Length).SequenceEqual(needle))
                return i;
        }

        return -1;
    }

    // ---- Menu ------------------------------------------------------------------------------------------------------------------------

    [Fact]
    public void TheMenu_HasTheGroupsAndLeavesOfThePhases_EachLeafBeingTheReadKeyOfItsResource()
    {
        var items = new NongNghiepTenantSeedSource().GetMenuItems();
        var groups = items.Where(i => i.ParentCode is null).ToList();
        var leaves = items.Where(i => i.ParentCode is not null).ToList();

        // Chặn dưới: 7 nhóm, 24 lá của pha 1–2 + 2 nhóm, 6 lá của pha 6 (Thực hiện đánh giá không có mục menu riêng); luồng pha 3–5 thêm nhóm kho.
        groups.Count.ShouldBeGreaterThanOrEqualTo(9);
        leaves.Count.ShouldBeGreaterThanOrEqualTo(30);

        items.Select(i => i.Code).Distinct().Count().ShouldBe(items.Count, "mã mục menu duy nhất");
        groups.ShouldAllBe(g => g.Route == null && g.RequiredPermissionCode == null && g.Icon == "folder");

        var readKeys = Catalog.GetPermissions().Where(p => p.Action == "read").Select(p => p.Code).ToHashSet();
        foreach (var leaf in leaves)
        {
            groups.Select(g => g.Code).ShouldContain(leaf.ParentCode!);
            readKeys.ShouldContain(leaf.RequiredPermissionCode!);

            // Mã mục `nong-nghiep-<tài nguyên>`, đường dẫn `/nong-nghiep/<tài nguyên>`, nhãn `menu.<mã>`; khoá read đúng tài nguyên đó.
            var resource = leaf.Code["nong-nghiep-".Length..];
            leaf.Route.ShouldBe($"/nong-nghiep/{resource}");
            leaf.RequiredPermissionCode.ShouldBe($"nong-nghiep.{resource}.read");
            leaf.LabelKey.ShouldBe($"menu.{leaf.Code}");
        }

        // Mỗi nhóm có ít nhất một con (nhóm rỗng vô nghĩa).
        foreach (var group in groups)
            leaves.Count(l => l.ParentCode == group.Code).ShouldBeGreaterThan(0, group.Code);

        // Ban quản lý là tab của chi tiết nhóm sản xuất — không có mục menu; mọi tài nguyên còn lại (hai pha) có đúng MỘT mục.
        leaves.Select(l => l.Code["nong-nghiep-".Length..])
            .ShouldBeSupersetOf(Phase1Resources.Where(r => r != "management-boards").Concat(Phase2Resources).Concat(Phase6Resources.Where(r => r != "control-assessments")));

        // Thứ tự gốc nằm giữa trang chủ (10) và Quản trị (90) của Core.
        groups.ShouldAllBe(g => g.DisplayOrder > 10 && g.DisplayOrder < 90);
        groups.Select(g => g.DisplayOrder).Distinct().Count().ShouldBe(groups.Count, "thứ tự gốc của nhóm không trùng");
    }

    [Fact]
    public void ThePhase1And2Seed_HasNoRoles_AndNoRolePermissions()
    {
        var seed = new NongNghiepTenantSeedSource();
        seed.GetRoles().ShouldBeEmpty();
        seed.GetRolePermissions().ShouldBeEmpty();
    }
}
