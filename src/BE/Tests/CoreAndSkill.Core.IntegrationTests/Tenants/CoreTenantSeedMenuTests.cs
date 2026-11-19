using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.Infrastructure.Permissions;
using CoreAndSkill.Core.Infrastructure.Tenants;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Tenants;

// TẬP mục menu mà Core seed cho mỗi đơn vị mới — docs/contracts/meta-menu.md §1 (mã, labelKey, icon,
// route, displayOrder) và docs/quy-uoc/fe-routing-guard.md §1 (tuyến nào gác bằng gì).
//
// Vì sao cần pin cả tập chứ không chỉ kiểm nguồn seed có được đăng ký hay không: một mục THIẾU không
// làm cổng nào đỏ. Menu là dữ liệu, nên mất một mục chỉ hiện ra dưới dạng "sidebar không có lối vào
// màn X" — không lỗi biên dịch, không test hỏng, không dòng log nào. Thiếu mục "trang-chu" từng sống
// đúng như vậy: FE có khoá dịch "menu.trang-chu", tuyến /trang-chu có thật, hợp đồng §1 khai mục đó,
// và không gì bắt được việc nguồn seed không gửi nó.
//
// Không chạm database — chỉ đọc nguồn seed trong bộ nhớ. Không [Trait("Category", "RequiresDocker")]
// (luật T9). Kiểu internal của Core.Infrastructure nhìn thấy được nhờ InternalsVisibleTo
// (docs/quy-uoc/be-architecture.md §9.1).
public sealed class CoreTenantSeedMenuTests
{
    private static IReadOnlyCollection<SeedMenuItem> CoreMenu() => new CoreTenantSeedSource().GetMenuItems();

    [Fact]
    public void CoreSeedMenu_MatchesTheContract()
    {
        var actual = CoreMenu()
            .Select(m => (m.Code, m.LabelKey, m.Icon, m.Route, m.ParentCode, m.DisplayOrder, m.RequiredPermissionCode))
            .OrderBy(m => m.ParentCode is null ? 0 : 1)
            .ThenBy(m => m.DisplayOrder)
            .ThenBy(m => m.Code, StringComparer.Ordinal)
            .ToList();

        // Thứ tự dưới đây là thứ tự TOÀN PHẦN của docs/contracts/meta-menu.md §1 — mục gốc trước,
        // rồi displayOrder, rồi code — cùng ba tiêu chí mà MenuQueryService áp lúc trả response.
        actual.ShouldBe(
        [
            ("trang-chu", "menu.trang-chu", "home", "/trang-chu", null, 10, null),
            ("quan-tri", "menu.quan-tri", "settings", null, null, 90, null),
            // Mục khu Đơn vị nằm ở danh sách CHUNG, gác bằng khoá đặc quyền (ADR-0159 quyết định 8); màn Phân quyền chung đã bỏ.
            ("he-thong-don-vi", "menu.he-thong-don-vi", "building", "/he-thong/don-vi", null, 100, CorePermissions.TenantManage),
            ("quan-tri-nguoi-dung", "menu.quan-tri-nguoi-dung", "group", "/quan-tri/nguoi-dung",
                "quan-tri", 10, CorePermissions.UserRead),
            ("quan-tri-vai-tro", "menu.quan-tri-vai-tro", "role", "/quan-tri/vai-tro",
                "quan-tri", 20, CorePermissions.RoleRead),
            // Màn Nhật ký hoạt động — ADR-0161 quyết định 7; icon `history`, khoá `core.audit.read`.
            ("quan-tri-nhat-ky-hoat-dong", "menu.quan-tri-nhat-ky-hoat-dong", "history", "/quan-tri/nhat-ky-hoat-dong",
                "quan-tri", 30, CorePermissions.AuditRead),
        ],
        "Tập mục menu Core seed đã lệch khỏi docs/contracts/meta-menu.md §1. Thêm/bớt một mục là đổi "
      + "lối điều hướng của MỌI đơn vị — sửa hợp đồng và spec màn trước, test này sau.");
    }

    // docs/database/schema-core.md §6.3: mục KHÔNG gắn quyền hiện cho mọi người dùng đã đăng nhập.
    // Mọi tuyến dưới /quan-tri gác bằng ma trận quyền (docs/quy-uoc/fe-routing-guard.md §1), nên một
    // mục ở đó mà bỏ trống RequiredPermissionCode là hiện lối vào màn quản trị cho cả những người bị
    // 403 ngay khi bấm — rò thông tin cấu trúc hệ thống, và một liên kết chết.
    [Fact]
    public void CoreSeedMenu_EveryAdminRouteCarriesItsPermission()
    {
        var ungated = CoreMenu()
            .Where(m => m.Route is not null && m.Route.StartsWith("/quan-tri/", StringComparison.Ordinal))
            .Where(m => m.RequiredPermissionCode is null)
            .Select(m => m.Code)
            .ToList();

        ungated.ShouldBeEmpty(
            "Mục menu trỏ vào một màn quản trị mà không khai RequiredPermissionCode — mục đó hiện cho "
          + "MỌI người dùng đã đăng nhập (schema-core.md §6.3 bước 3).");
    }

    // Luật M17 (ADR-0159 quyết định 8, sửa ADR-0122): mục trỏ vào khu /he-thong gác bằng KHOÁ ĐẶC QUYỀN core.tenant.manage — không
    // để trống (trống là hiện cho mọi người dùng của mọi đơn vị) và không gác bằng khoá cấp được qua vai trò (quản trị đơn vị tick một
    // ô là cho một nhân viên thấy khu quyền xuyên đơn vị; phương án J). Khoá đặc quyền không cấp được qua vai trò (S33) nên mọi đơn vị
    // nhận mục này mà chỉ tài khoản vận hành thấy nó.
    [Fact]
    public void CoreSeedMenu_EveryItemPointingIntoTheSystemOperatorArea_IsGatedByThePrivilegedKey()
    {
        var area = CoreMenu()
            .Where(m => m.Route is not null && m.Route.StartsWith("/he-thong", StringComparison.Ordinal))
            .ToList();

        area.ShouldNotBeEmpty("Mất mục khu Đơn vị khỏi nguồn dùng chung — người vận hành không còn lối vào màn Đơn vị.");
        area.Where(m => m.RequiredPermissionCode != CorePermissions.TenantManage).Select(m => m.Code).ShouldBeEmpty(
            "Mục menu trỏ vào khu /he-thong mà không gác bằng khoá đặc quyền core.tenant.manage (luật M17).");
        PrivilegedPermissions.IsPrivileged(CorePermissions.TenantManage).ShouldBeTrue();
    }

    [Fact]
    public void TenantAreaMenuItem_IsExactlyOne_WithTheValuesTheAdrFixed()
    {
        var item = CoreMenu().Where(m => m.Code == "he-thong-don-vi").ShouldHaveSingleItem();

        (item.Code, item.LabelKey, item.Icon, item.Route, item.ParentCode, item.RequiredPermissionCode, item.ModuleKey)
            .ShouldBe(("he-thong-don-vi", "menu.he-thong-don-vi", "building", "/he-thong/don-vi", null,
                CorePermissions.TenantManage, null));
    }

    [Fact]
    public void TenantAreaMenuItem_StandsAfterEveryOtherRootItem()
    {
        // Thiết kế chốt: đứng CUỐI cây (docs/Design/Screens/00-khung-ung-dung.md, bảng Quyết định bố cục).
        var item = CoreMenu().Single(m => m.Code == "he-thong-don-vi");
        var highestOther = CoreMenu().Where(m => m.ParentCode is null && m.Code != item.Code).Max(m => m.DisplayOrder);

        item.DisplayOrder.ShouldBeGreaterThan(highestOther);
    }

    // Luật B39 (ADR-0159 quyết định 5): mục có route và có khoá thì khoá là khoá `read` của màn, hoặc khoá đặc quyền. Một chuỗi khoá
    // `<màn>.read` nối menu, tuyến FE và endpoint đọc.
    [Fact]
    public void CoreSeedMenu_EveryRoutedItemWithAKey_CarriesTheReadKeyOrAPrivilegedKey()
    {
        var actions = new CorePermissionCatalogSource().GetPermissions().ToDictionary(p => p.Code, p => p.Action);

        var violations = CoreMenu()
            .Where(m => m.Route is not null && m.RequiredPermissionCode is not null)
            .Where(m => !PrivilegedPermissions.IsPrivileged(m.RequiredPermissionCode!)
                     && actions[m.RequiredPermissionCode!] != StandardPermissionActions.Read)
            .Select(m => m.Code)
            .ToList();

        violations.ShouldBeEmpty();
    }

    [Fact]
    public void Validator_RejectsARoutedItem_WhoseKeyIsNeitherReadNorPrivileged()
    {
        var source = new SingleItemSeedSource(
            new SeedMenuItem("bao-cao", "menu.bao-cao", null, "/bao-cao", null, 10, CorePermissions.UserCreate, null));

        var thrown = Should.Throw<TenantSeedException>(
            () => TenantSeedValidator.Validate([source], [new CorePermissionCatalogSource()]));

        thrown.Message.ShouldContain("B39");
    }

    [Fact]
    public void Validator_AcceptsARoutedItem_WithTheReadKey_AndWithThePrivilegedKey()
    {
        TenantSeedValidator.Validate(
            [new SingleItemSeedSource(new SeedMenuItem("ds", "menu.ds", null, "/ds", null, 10, CorePermissions.UserRead, null))],
            [new CorePermissionCatalogSource()]);

        TenantSeedValidator.Validate(
            [new SingleItemSeedSource(new SeedMenuItem("dv", "menu.dv", null, "/he-thong/dv", null, 10, CorePermissions.TenantManage, null))],
            [new CorePermissionCatalogSource()]);
    }

    // Mục CHA (route rỗng) có thể mang khoá không phải `read` — B39 chỉ áp cho mục có route.
    [Fact]
    public void Validator_DoesNotApplyB39_ToAParentWithoutRoute()
    {
        TenantSeedValidator.Validate(
            [new SingleItemSeedSource(new SeedMenuItem("nhom", "menu.nhom", null, null, null, 10, CorePermissions.UserCreate, null))],
            [new CorePermissionCatalogSource()]);
    }

    private sealed class SingleItemSeedSource(SeedMenuItem item) : ITenantSeedSource
    {
        public IReadOnlyCollection<SeedRole> GetRoles() => [];

        public IReadOnlyCollection<SeedRolePermission> GetRolePermissions() => [];

        public IReadOnlyCollection<SeedMenuItem> GetMenuItems() => [item];
    }
}
