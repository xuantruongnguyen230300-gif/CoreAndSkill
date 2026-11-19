using CoreAndSkill.Core.IntegrationTests.Support;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Persistence;

// ADR-0136 (docs/adr/0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md),
// lượt 3: dựng database bằng CHÍNH database/cai-dat-db-moi.sh, rồi chạy lệnh bootstrap THẬT (`core bootstrap` của host API, tiến trình
// con) bằng chuỗi kết nối của `coreandskill_app`, rồi database/van-hanh/nghiem-thu-sau-bootstrap.sql.
// Ý nghĩa: khối cấp quyền (cap-quyen.sql) đủ cho bootstrap, và lần bootstrap đầu tiên chạy được trên PostgreSQL thật bằng tài khoản
// ứng dụng — hai điều mà test không database (BootstrapSeedValidationTests…) và test gọi thẳng service bằng `postgres`
// (TenantProvisioningDatabaseTests) không chứng minh được.
// Cần Docker daemon và `dotnet` trong PATH. Máy không có Docker: loại nhóm này bằng `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
public sealed class OperationsBootstrapAfterInstallTests
{
    private const string Database = "ung_dung";
    private const string AfterBootstrapSql = InstallScriptCluster.WorkRoot + "/database/van-hanh/nghiem-thu-sau-bootstrap.sql";

    // Mật khẩu không có ký tự đặc biệt: nó đi vào CHUỖI KẾT NỐI của host (Npgsql), không phải vào SQL — ký tự đặc biệt trong mật khẩu
    // do OperationsInstallScriptTests kiểm ở phía lệnh cài.
    private const string AppPassword = "ung-dung-mat-khau-thu-123";
    private const string OwnerPassword = "chu-so-huu-mat-khau-thu-123";

    private static readonly IReadOnlyDictionary<string, string?> RolePasswords = new Dictionary<string, string?>
    {
        ["POSTGRES_OWNER_PASSWORD"] = OwnerPassword,
        ["POSTGRES_APP_PASSWORD"] = AppPassword,
    };

    [Fact]
    public async Task Bootstrap_AfterInstall_ByTheAppAccount_ExitsZero_PassesTheAfterBootstrapVerification_AndRerunDuplicatesNothing()
    {
        await using var cluster = await InstallScriptCluster.StartAsync();
        var install = await cluster.RunInstallAsync(Database, RolePasswords);
        install.ExitCode.ShouldBe(0, install.Output);
        install.Output.ShouldContain("nghiem-thu-sau-bootstrap.sql"); // lệnh cài in lệnh nghiệm thu sau bootstrap

        // Trước bootstrap tệp PHẢI đỏ (nêu phép thiếu đơn vị hệ thống): tệp xanh trên database chưa có gì là tệp không kiểm gì.
        var before = await cluster.RunFileAsOwnerAsync(Database, AfterBootstrapSql);
        before.ExitCode.ShouldNotBe(0, before.Output);
        before.Output.ShouldContain("NGHIEM THU LECH [BB-1-don-vi-he-thong]");

        var first = await cluster.RunBootstrapAsync(Database, AppPassword);
        first.ExitCode.ShouldBe(0, first.Output);
        // Chỉ khẳng định phần ASCII của đầu ra: tiến trình con có đầu ra bị chuyển hướng ghi bằng bảng mã OEM của console, không phải UTF-8.
        first.Output.ShouldContain($"'{InstallScriptCluster.BootstrapValues.SystemTenantCode}'");
        first.Output.ShouldContain($"'{InstallScriptCluster.BootstrapValues.FirstTenantCode}'");

        var verified = await cluster.RunFileAsOwnerAsync(Database, AfterBootstrapSql);
        verified.ExitCode.ShouldBe(0, verified.Output);

        // Đối chiếu độc lập với tệp nghiệm thu: hai đơn vị, mã đúng giá trị đã khai, đúng một đơn vị hệ thống.
        (await cluster.ScalarAsync(Database, "SELECT string_agg(code || ':' || is_system, ',' ORDER BY is_system DESC) FROM core.tenant"))
            .ShouldBe($"{InstallScriptCluster.BootstrapValues.SystemTenantCode}:true,{InstallScriptCluster.BootstrapValues.FirstTenantCode}:false");
        var snapshot = await SnapshotAsync(cluster);

        // Lần hai: vẫn thoát 0, không nhân đôi (lệnh nói "đã có — bỏ qua" thay cho "Đã tạo", nên đầu ra khác lần đầu), mọi số đếm giữ
        // nguyên, tệp vẫn xanh.
        var second = await cluster.RunBootstrapAsync(Database, AppPassword);
        second.ExitCode.ShouldBe(0, second.Output);
        second.Output.ShouldNotBe(first.Output);
        (await SnapshotAsync(cluster)).ShouldBe(snapshot);
        (await cluster.RunFileAsOwnerAsync(Database, AfterBootstrapSql)).ExitCode.ShouldBe(0);
    }

    // Canary của tệp nghiệm thu sau bootstrap: phá đúng từng luật thì tệp phải đỏ và NÊU TÊN luật; gỡ phá hoại thì xanh lại — chứng tỏ
    // chính phá hoại làm nó đỏ, không phải thứ khác.
    [Fact]
    public async Task AfterBootstrapVerification_GoesRedNamingTheRule_WhenM16OrM17IsBroken_AndGreenAgainWhenRestored()
    {
        await using var cluster = await InstallScriptCluster.StartAsync();
        (await cluster.RunInstallAsync(Database, RolePasswords)).ExitCode.ShouldBe(0);
        var bootstrap = await cluster.RunBootstrapAsync(Database, AppPassword);
        bootstrap.ExitCode.ShouldBe(0, bootstrap.Output);
        (await cluster.RunFileAsOwnerAsync(Database, AfterBootstrapSql)).ExitCode.ShouldBe(0);

        // M16: một tài khoản KHÔNG vận hành trong đơn vị hệ thống — bản chép của tài khoản vận hành, đổi định danh và bỏ cờ vận hành.
        await cluster.RunAdminSqlOrThrowAsync(Database, """
            CREATE TEMP TABLE xam_nhap AS SELECT * FROM core.app_user WHERE is_system_operator;
            UPDATE xam_nhap SET id = gen_random_uuid(), user_name = 'xam_nhap', normalized_user_name = 'XAM_NHAP',
                                email = 'xam-nhap@example.com', normalized_email = 'XAM-NHAP@EXAMPLE.COM', is_system_operator = false;
            INSERT INTO core.app_user SELECT * FROM xam_nhap;
            """);
        var m16 = await cluster.RunFileAsOwnerAsync(Database, AfterBootstrapSql);
        m16.ExitCode.ShouldNotBe(0, m16.Output);
        m16.Output.ShouldContain("NGHIEM THU LECH [M16]");
        m16.Output.ShouldContain("XAM_NHAP");

        await cluster.RunAdminSqlOrThrowAsync(Database, "DELETE FROM core.app_user WHERE normalized_user_name = 'XAM_NHAP'");
        (await cluster.RunFileAsOwnerAsync(Database, AfterBootstrapSql)).ExitCode.ShouldBe(0);

        // M17: mục menu duy nhất của khu hệ thống bị xoá mềm — không còn dòng nào khớp.
        await cluster.RunAdminSqlOrThrowAsync(Database, "UPDATE core.menu_item SET is_deleted = true WHERE route LIKE '/he-thong%'");
        var m17 = await cluster.RunFileAsOwnerAsync(Database, AfterBootstrapSql);
        m17.ExitCode.ShouldNotBe(0, m17.Output);
        m17.Output.ShouldContain("NGHIEM THU LECH [M17]");

        await cluster.RunAdminSqlOrThrowAsync(Database, "UPDATE core.menu_item SET is_deleted = false WHERE route LIKE '/he-thong%'");
        (await cluster.RunFileAsOwnerAsync(Database, AfterBootstrapSql)).ExitCode.ShouldBe(0);

        // M17 — luật là "MỌI đơn vị có đúng một mục" (ADR-0159 quyết định 8): chỉ đơn vị nghiệp vụ mất mục thì cũng đỏ.
        await cluster.RunAdminSqlOrThrowAsync(Database, """
            UPDATE core.menu_item SET is_deleted = true
            WHERE route LIKE '/he-thong%' AND tenant_id IN (SELECT id FROM core.tenant WHERE NOT is_system)
            """);
        var m17Tenant = await cluster.RunFileAsOwnerAsync(Database, AfterBootstrapSql);
        m17Tenant.ExitCode.ShouldNotBe(0, m17Tenant.Output);
        m17Tenant.Output.ShouldContain("NGHIEM THU LECH [M17]");

        await cluster.RunAdminSqlOrThrowAsync(Database, "UPDATE core.menu_item SET is_deleted = false WHERE route LIKE '/he-thong%'");
        (await cluster.RunFileAsOwnerAsync(Database, AfterBootstrapSql)).ExitCode.ShouldBe(0);

        // M17 — mục không còn gác bằng khoá đặc quyền thì đỏ, rồi xanh lại khi gắn lại.
        await cluster.RunAdminSqlOrThrowAsync(Database, "UPDATE core.menu_item SET required_permission_id = NULL WHERE route LIKE '/he-thong%'");
        var m17Key = await cluster.RunFileAsOwnerAsync(Database, AfterBootstrapSql);
        m17Key.ExitCode.ShouldNotBe(0, m17Key.Output);
        m17Key.Output.ShouldContain("NGHIEM THU LECH [M17]");

        await cluster.RunAdminSqlOrThrowAsync(Database, """
            UPDATE core.menu_item SET required_permission_id = (SELECT id FROM core.permission WHERE code = 'core.tenant.manage' AND NOT is_deleted)
            WHERE route LIKE '/he-thong%'
            """);
        (await cluster.RunFileAsOwnerAsync(Database, AfterBootstrapSql)).ExitCode.ShouldBe(0);
    }

    // Số dòng của mọi bảng mà bootstrap ghi — lần chạy hai mà nhân đôi thứ gì thì số đếm đổi.
    private static async Task<string?> SnapshotAsync(InstallScriptCluster cluster)
        => await cluster.ScalarAsync(Database, """
            SELECT (SELECT count(*) FROM core.tenant) || '/' || (SELECT count(*) FROM core.app_user) || '/' ||
                   (SELECT count(*) FROM core.app_role) || '/' || (SELECT count(*) FROM core.menu_item) || '/' ||
                   (SELECT count(*) FROM core.role_permission) || '/' ||
                   (SELECT count(*) FROM core.app_user_role)
            """);
}
