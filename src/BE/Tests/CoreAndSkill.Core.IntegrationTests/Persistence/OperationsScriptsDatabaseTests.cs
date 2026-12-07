using CoreAndSkill.Core.IntegrationTests.Support;
using Npgsql;
using Shouldly;
using Xunit;
using Xunit.Abstractions;

namespace CoreAndSkill.Core.IntegrationTests.Persistence;

// ADR-0136 quyết định 6, 8 (docs/adr/0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md)
// trên PostgreSQL THẬT: chạy CHÍNH hai tệp database/van-hanh/cap-quyen.sql và nghiem-thu.sql bằng psql, trên database dựng theo đường
// tay (OperationsDatabaseFixture) — chủ bảng là coreandskill_owner, không phải postgres như PostgresFixture.
//
// Phần kiểm quyền độc lập với tệp nghiệm thu: nối bằng coreandskill_app qua Npgsql và thử quyền thật (luật M13, runbook §3.6).
// Canary cho tệp nghiệm thu: phá database một cách có chủ đích, tệp phải đỏ và nêu đúng đối tượng.
// Cần Docker daemon. Máy không có Docker: loại nhóm này bằng `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
public sealed class OperationsScriptsDatabaseTests(OperationsDatabaseFixture db, ITestOutputHelper output)
    : IClassFixture<OperationsDatabaseFixture>
{
    private const string PermissionDenied = "42501";

    // Schema "module" giả của chủ, với MỘT bảng đúng mọi quy tắc của S11-2/3/5/6: tenant_id, đủ năm cột audit, khoá chính (bị loại khỏi S11-3/6).
    // Mở đầu bằng SET ROLE để MỌI đối tượng (kể cả bảng/index phá thêm phía sau trong cùng chuỗi -c) thuộc chủ như script module thật:
    // information_schema chỉ hiện cột của bảng mà tài khoản chạy nghiệm thu có quyền, bảng thuộc `postgres` làm S11-2 báo thiếu đủ năm cột.
    private const string ModuleSchemaWithCompliantTable =
        "SET ROLE coreandskill_owner; CREATE SCHEMA canary_mod; " +
        "CREATE TABLE canary_mod.thing (id uuid PRIMARY KEY, tenant_id uuid NOT NULL, name text, created_at timestamptz, " +
        "created_by text, updated_at timestamptz, updated_by text, is_deleted boolean NOT NULL DEFAULT false); ";

    private static readonly string GrantScript = OperationsDatabaseFixture.DatabasePath("van-hanh", "cap-quyen.sql");
    private static readonly string VerifyScript = OperationsDatabaseFixture.DatabasePath("van-hanh", "nghiem-thu.sql");

    // Một mã SQLSTATE cho mỗi dòng cần thử bằng tài khoản ứng dụng: null = được phép, "42501" = bị từ chối.
    // Quyền kiểm TRƯỚC khi chạy câu lệnh, nên `WHERE false` vẫn bị từ chối khi thiếu quyền — và vẫn chạy được khi có quyền.
    private static readonly (string Sql, string? Expected)[] ProtectedTableProbes =
    [
        ("SELECT count(*) FROM core.audit_log", null),
        ("UPDATE core.audit_log SET action_code = action_code", PermissionDenied),
        ("DELETE FROM core.audit_log", PermissionDenied),
        ("TRUNCATE core.audit_log", PermissionDenied),
        ("SELECT count(*) FROM core.permission", null),
        ("INSERT INTO core.permission (id) VALUES (gen_random_uuid())", PermissionDenied),
        ("UPDATE core.permission SET code = code", PermissionDenied),
        ("DELETE FROM core.permission", PermissionDenied),
        ("SELECT count(*) FROM core.permission_resource", null),
        ("UPDATE core.permission_resource SET key = key", PermissionDenied),
        ("SELECT count(*) FROM core.schema_script_history", null),
        ("INSERT INTO core.schema_script_history (script_name) VALUES ('x')", PermissionDenied),
        ("DELETE FROM core.schema_script_history", PermissionDenied),
        ("SELECT count(*) FROM core.__ef_migrations_history", null),
        ("INSERT INTO core.__ef_migrations_history (migration_id, product_version) VALUES ('x', 'y')", PermissionDenied),
        ("UPDATE core.__ef_migrations_history SET product_version = product_version", PermissionDenied),
        ("DELETE FROM core.__ef_migrations_history", PermissionDenied),
    ];

    [Fact]
    public async Task GrantScript_RunTwice_BothExitZeroAndPrivilegesAreIdentical()
    {
        var database = await db.CreateDatabaseAsync();

        var first = await db.RunFileAsync(database, GrantScript, asOwner: true);
        first.ExitCode.ShouldBe(0, first.Output);
        var afterFirst = await SnapshotPrivilegesAsync(database);

        var second = await db.RunFileAsync(database, GrantScript, asOwner: true);
        second.ExitCode.ShouldBe(0, second.Output);
        var afterSecond = await SnapshotPrivilegesAsync(database);

        // Có quyền thật để so: một ảnh chụp rỗng thì hai lần "giống nhau" chẳng chứng minh gì (luật T6).
        afterFirst.ShouldContain("coreandskill_app=arwd/", customMessage: "ảnh chụp không có quyền DML nào của tài khoản ứng dụng");
        afterSecond.ShouldBe(afterFirst);
    }

    [Fact]
    public async Task GrantScript_RunByAnAccountThatCannotActAsTheOwner_StopsAndGrantsNothing()
    {
        // GRANT của người không có quyền cấp chỉ cảnh báo rồi cấp thiếu im lặng — tệp phải dừng hẳn. Tài khoản quản trị đổi vai sang
        // coreandskill_app (không phải thành viên của chủ) trước khi chạy tệp, trong cùng một phiên psql.
        var database = await db.CreateDatabaseAsync();
        var script = await File.ReadAllBytesAsync(GrantScript);
        byte[] asApp = [.. "SET ROLE coreandskill_app;\n"u8.ToArray(), .. script];

        var result = await db.RunFileBytesAsync(database, asApp, "cap-quyen-as-app.sql", asOwner: false);

        result.ExitCode.ShouldNotBe(0, result.Output);
        result.Output.ShouldContain("khong dong duoc vai");
        (await db.ScalarAsync(database, "SELECT has_table_privilege('coreandskill_app', 'core.tenant', 'SELECT')::text"))
            .ShouldBe("false");
    }

    // ADR-0157 quyết định 19: hai tệp không mang tên role, không mang giá trị mặc định — đọc hai thiết lập phiên coreandskill.vai_chu,
    // coreandskill.vai_ung_dung. Thiếu hay rỗng một trong hai thì tệp dừng ở khối đầu tiên, nêu đúng tên thiết lập và câu SET cần chạy.
    // Thiết lập đầu tiên thiếu được báo trước: (null, null) và ("", app) đều nêu vai_chu; (owner, null) và (owner, "") nêu vai_ung_dung.
    [Theory]
    [InlineData("cap-quyen.sql", null, null, "coreandskill.vai_chu")]
    [InlineData("cap-quyen.sql", OperationsDatabaseFixture.OwnerRole, null, "coreandskill.vai_ung_dung")]
    [InlineData("cap-quyen.sql", "", OperationsDatabaseFixture.AppRole, "coreandskill.vai_chu")]
    [InlineData("cap-quyen.sql", OperationsDatabaseFixture.OwnerRole, "", "coreandskill.vai_ung_dung")]
    [InlineData("nghiem-thu.sql", null, null, "coreandskill.vai_chu")]
    [InlineData("nghiem-thu.sql", OperationsDatabaseFixture.OwnerRole, null, "coreandskill.vai_ung_dung")]
    [InlineData("nghiem-thu.sql", "", OperationsDatabaseFixture.AppRole, "coreandskill.vai_chu")]
    [InlineData("nghiem-thu.sql", OperationsDatabaseFixture.OwnerRole, "", "coreandskill.vai_ung_dung")]
    public async Task RoleScripts_RunWithoutBothRoleSettings_StopAtTheFirstBlock_NamingTheSettingAndTheSetStatement(
        string script, string? ownerSetting, string? appSetting, string expectedSetting)
    {
        var database = await db.CreateDatabaseAsync();
        var path = OperationsDatabaseFixture.DatabasePath("van-hanh", script);

        var result = await db.RunFileAsync(database, path, asOwner: true,
            roleSettings: new OperationsDatabaseFixture.RoleSettings(ownerSetting, appSetting));

        result.ExitCode.ShouldNotBe(0, result.Output);
        result.Output.ShouldContain($"Thieu thiet lap {expectedSetting}");
        result.Output.ShouldContain($"SET {expectedSetting} =");
        // Dừng ở khối đầu: chưa cấp quyền gì (và tệp nghiệm thu chưa chạy phép nào — không có dòng NGHIEM THU LECH).
        result.Output.ShouldNotContain("NGHIEM THU LECH");
        (await db.ScalarAsync(database, $"SELECT has_table_privilege('{OperationsDatabaseFixture.AppRole}', 'core.tenant', 'SELECT')::text"))
            .ShouldBe("false");
    }

    // Cùng hai tệp, role ứng dụng KHÁC tên mặc định: quyền đi tới đúng role đó, role mặc định không được cấp gì, nghiệm thu với đúng hai tên xanh.
    // Chứng minh tên role chỉ đến từ thiết lập phiên — không còn tên nào nằm cứng trong tệp SQL.
    [Fact]
    public async Task RoleScripts_WithAnotherAppRoleName_GrantToThatRole_NotToTheDefaultOne_AndVerifyIsGreen()
    {
        var database = await db.CreateDatabaseAsync();
        var otherApp = "app_khac_" + Guid.NewGuid().ToString("N")[..8];
        await db.RunSqlOrThrowAsync("postgres", $"CREATE ROLE {otherApp} NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE");
        var settings = new OperationsDatabaseFixture.RoleSettings(OperationsDatabaseFixture.OwnerRole, otherApp);

        var grant = await db.RunFileAsync(database, GrantScript, asOwner: true, roleSettings: settings);
        grant.ExitCode.ShouldBe(0, grant.Output);

        (await db.ScalarAsync(database, $"SELECT has_table_privilege('{otherApp}', 'core.tenant', 'INSERT')::text")).ShouldBe("true");
        (await db.ScalarAsync(database, $"SELECT has_table_privilege('{otherApp}', 'core.audit_log', 'UPDATE')::text")).ShouldBe("false");
        (await db.ScalarAsync(database, $"SELECT has_table_privilege('{OperationsDatabaseFixture.AppRole}', 'core.tenant', 'SELECT')::text"))
            .ShouldBe("false");

        var verify = await db.RunFileAsync(database, VerifyScript, asOwner: true, roleSettings: settings);
        verify.ExitCode.ShouldBe(0, verify.Output);
    }

    [Fact]
    public async Task AppAccount_AfterGrant_HasDmlOnOrdinaryTables_AndOnlyTheDocumentedRightsOnProtectedOnes()
    {
        var database = await db.CreateDatabaseAsync();
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);

        await using var app = await db.OpenAsAppAsync(database);

        // Bảng thường: DML thật, đủ INSERT, UPDATE, DELETE — một dòng đi đủ vòng đời.
        const string tenantId = "11111111-1111-1111-1111-111111111111";
        var insertTenant = $"INSERT INTO core.tenant (id, code, name) VALUES ('{tenantId}', 'T1', 'Tenant 1')";
        await ExecuteAsync(app, insertTenant);
        await ExecuteAsync(app, "UPDATE core.tenant SET name = 'Tenant 1b' WHERE code = 'T1'");
        await ExecuteAsync(app, "DELETE FROM core.tenant WHERE code = 'T1'");
        await ExecuteAsync(app, insertTenant);
        // audit_log: INSERT thật — nhật ký chỉ ghi thêm (UPDATE, DELETE, TRUNCATE bị từ chối ở bảng dưới).
        await ExecuteAsync(app,
            "INSERT INTO core.audit_log (id, tenant_id, occurred_at, actor_display, action_code, target_type, target_id) " +
            $"VALUES (gen_random_uuid(), '{tenantId}', now(), 'a', 'b', 'c', 'd')");

        foreach (var (sql, expected) in ProtectedTableProbes)
            (await SqlStateAsync(app, sql)).ShouldBe(expected, sql);
    }

    [Fact]
    public async Task GrantScript_CoversASchemaOwnedByTheOwnerWithoutNamingIt_DmlOnItsTableAndSelectOnlyOnItsHistory()
    {
        var database = await db.CreateDatabaseAsync();

        // Một schema "module" giả, do chủ tạo — tên chỉ có ở ca này, không có ở tệp .sql nào. Bảng của nó mang đủ tenant_id và năm cột
        // audit: tệp nghiệm thu soát S11-2 và S11-5 trên MỌI schema thuộc chủ (H1), nên ca "tệp xanh" bên dưới cần một bảng đúng chuẩn.
        await db.RunSqlOrThrowAsync(database, """
            CREATE SCHEMA fake_module;
            CREATE TABLE fake_module.thing (
                id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, label text NOT NULL,
                tenant_id uuid, created_at timestamptz, created_by text, updated_at timestamptz, updated_by text,
                is_deleted boolean NOT NULL DEFAULT false);
            CREATE TABLE fake_module.__ef_migrations_history (migration_id varchar(150) PRIMARY KEY, product_version varchar(32) NOT NULL);
            """, asOwner: true);
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);

        await using (var app = await db.OpenAsAppAsync(database))
        {
            // INSERT không nêu id: dùng được sequence của cột identity — tức khối cấp quyền phủ cả sequence của schema đó.
            await ExecuteAsync(app, "INSERT INTO fake_module.thing (label) VALUES ('x')");
            await ExecuteAsync(app, "UPDATE fake_module.thing SET label = 'y'");
            await ExecuteAsync(app, "DELETE FROM fake_module.thing");

            (await SqlStateAsync(app, "SELECT count(*) FROM fake_module.__ef_migrations_history")).ShouldBeNull();
            (await SqlStateAsync(app, "INSERT INTO fake_module.__ef_migrations_history (migration_id, product_version) VALUES ('m', 'v')"))
                .ShouldBe(PermissionDenied);
            (await SqlStateAsync(app, "DELETE FROM fake_module.__ef_migrations_history")).ShouldBe(PermissionDenied);
        }

        // Tệp nghiệm thu cũng thấy schema giả (phép M13-b chạy trên mọi schema): xanh khi đúng, đỏ khi history bị cấp thừa.
        var green = await db.RunFileAsync(database, VerifyScript, asOwner: true);
        green.ExitCode.ShouldBe(0, green.Output);

        await db.RunSqlOrThrowAsync(database, "GRANT INSERT ON fake_module.__ef_migrations_history TO coreandskill_app");
        var red = await db.RunFileAsync(database, VerifyScript, asOwner: true);
        red.ExitCode.ShouldNotBe(0, red.Output);
        red.Output.ShouldContain("fake_module");
    }

    [Fact]
    public async Task VerifyScript_AfterGrant_ExitsZero()
    {
        var database = await db.CreateDatabaseAsync();
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);

        var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

        result.ExitCode.ShouldBe(0, result.Output);
    }

    [Fact]
    public async Task VerifyScript_BeforeGrant_FailsOnTheM13Check()
    {
        // Database vừa áp script, chưa cấp quyền: tài khoản ứng dụng chưa có SELECT nào — tệp phải đỏ, không im lặng.
        var database = await db.CreateDatabaseAsync();

        var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

        result.ExitCode.ShouldNotBe(0, result.Output);
        result.Output.ShouldContain("[M13-a]");
    }

    // Canary: mỗi dòng phá database một kiểu, tệp nghiệm thu phải đỏ và thông điệp phải chứa đúng đối tượng. Dòng nào không đỏ
    // nghĩa là một phép trong tệp đang không kiểm gì.
    [Theory]
    [InlineData("GRANT UPDATE ON core.audit_log TO coreandskill_app", "[M13-a]", "core.audit_log")]
    [InlineData("GRANT INSERT ON core.permission TO coreandskill_app", "[M13-a]", "core.permission")]
    [InlineData("REVOKE SELECT ON core.permission_resource FROM coreandskill_app", "[M13-a]", "core.permission_resource")]
    [InlineData("GRANT INSERT ON core.schema_script_history TO coreandskill_app", "[M13-a]", "core.schema_script_history")]
    [InlineData("GRANT DELETE ON core.__ef_migrations_history TO coreandskill_app", "[M13-b]", "core.__ef_migrations_history")]
    [InlineData("DROP TABLE core.__ef_migrations_history", "[M13-c]", "__ef_migrations_history")]
    [InlineData("ALTER TABLE core.tenant OWNER TO postgres", "[B2-chu-bang]", "postgres")]
    [InlineData("CREATE TABLE public.canary (id integer)", "[S11-1-public-rong]", "public.canary")]
    [InlineData("ALTER TABLE core.job DROP COLUMN updated_by", "[S11-2-cot-audit]", "core.job thieu cot updated_by")]
    [InlineData("CREATE UNIQUE INDEX canary_idx ON core.file (storage_key)", "[S11-3-unique-loc-is-deleted]", "canary_idx")]
    // Ngoại lệ của core.app_user (ADR-0154 quyết định 3) chỉ là ĐÚNG hai index đã khai — UserNameIndex, EmailIndex xanh ở bước "database
    // sạch" phía dưới; một unique index thứ ba trên cùng bảng, không lọc is_deleted, vẫn đỏ.
    [InlineData("CREATE UNIQUE INDEX canary_app_user_phone ON core.app_user (tenant_id, phone_number)", "[S11-3-unique-loc-is-deleted]", "canary_app_user_phone")]
    // H1 (ADR-0167 quyết định 8): bốn phép S11-2, S11-3, S11-5, S11-6 chạy trên MỌI schema thuộc chủ, không riêng `core`. Bốn canary dưới đây
    // dựng một schema "module" giả do chủ sở hữu, phá đúng một quy tắc mỗi lần; bảng nền ModuleSchemaWithCompliantTable đúng cả bốn.
    [InlineData(ModuleSchemaWithCompliantTable + "CREATE UNIQUE INDEX canary_mod_name ON canary_mod.thing (tenant_id, name)",
        "[S11-3-unique-loc-is-deleted]", "canary_mod.canary_mod_name")]
    // Dấu "unique không lọc is_deleted có chủ đích" (COMMENT bắt đầu bằng `nghiem-thu:unique-khong-loc-is-deleted`) chỉ có hiệu lực NGOÀI
    // schema core: trên index của core nó bị bỏ qua, nên module không tự miễn cho core được. Dấu viết sai tiền tố cũng không miễn được.
    [InlineData("CREATE UNIQUE INDEX canary_core_marked ON core.file (storage_key); " +
        "COMMENT ON INDEX core.canary_core_marked IS 'nghiem-thu:unique-khong-loc-is-deleted - core khong tu mien duoc'",
        "[S11-3-unique-loc-is-deleted]", "core.canary_core_marked")]
    [InlineData(ModuleSchemaWithCompliantTable + "CREATE UNIQUE INDEX canary_mod_wrong_marker ON canary_mod.thing (tenant_id, name); " +
        "COMMENT ON INDEX canary_mod.canary_mod_wrong_marker IS 'khong phai dau nghiem-thu:unique-khong-loc-is-deleted'",
        "[S11-3-unique-loc-is-deleted]", "canary_mod.canary_mod_wrong_marker")]
    [InlineData(ModuleSchemaWithCompliantTable + "CREATE UNIQUE INDEX canary_mod_uniq_no_tenant ON canary_mod.thing (name) WHERE is_deleted = false",
        "[S11-6-unique-gom-tenant-id]", "canary_mod.canary_mod_uniq_no_tenant")]
    [InlineData(ModuleSchemaWithCompliantTable
        + "CREATE TABLE canary_mod.no_tenant (id uuid PRIMARY KEY, created_at timestamptz, created_by text, updated_at timestamptz, updated_by text, is_deleted boolean NOT NULL DEFAULT false)",
        "[S11-5-tenant-id]", "canary_mod.no_tenant")]
    [InlineData(ModuleSchemaWithCompliantTable
        + "CREATE TABLE canary_mod.no_audit (id uuid PRIMARY KEY, tenant_id uuid NOT NULL, created_at timestamptz, created_by text, updated_at timestamptz, updated_by text)",
        "[S11-2-cot-audit]", "canary_mod.no_audit thieu cot is_deleted")]
    [InlineData("CREATE TABLE core.canary_no_tenant (id integer); ALTER TABLE core.canary_no_tenant OWNER TO coreandskill_owner", "[S11-5-tenant-id]", "core.canary_no_tenant")]
    // S11-4 (luật E5): foreign key vượt ranh giới schema, cả hai chiều — core trỏ ra ngoài, và schema khác trỏ vào core.
    [InlineData(
        "CREATE SCHEMA canary_ext; CREATE TABLE canary_ext.parent (id integer PRIMARY KEY); ALTER TABLE core.tenant ADD COLUMN canary_ref integer; " +
        "ALTER TABLE core.tenant ADD CONSTRAINT fk_canary_core_to_ext FOREIGN KEY (canary_ref) REFERENCES canary_ext.parent (id)",
        "[S11-4-fk-vuot-schema]", "fk_canary_core_to_ext (core -> canary_ext)")]
    [InlineData(
        "CREATE SCHEMA canary_ext; CREATE TABLE canary_ext.child (id integer PRIMARY KEY, tenant_ref uuid, " +
        "CONSTRAINT fk_canary_ext_to_core FOREIGN KEY (tenant_ref) REFERENCES core.tenant (id))",
        "[S11-4-fk-vuot-schema]", "fk_canary_ext_to_core (canary_ext -> core)")]
    // S11-6 (luật M3): index duy nhất trên bảng có tenant_id mà không gom tenant_id. Ca đầu LỌC theo is_deleted để phép (3) xanh và chỉ
    // phép (6) đỏ; ca sau đặt trên bảng không có is_deleted (audit_log) nên phép (3) không xét tới nó.
    [InlineData("CREATE UNIQUE INDEX canary_uniq_no_tenant ON core.file (storage_key) WHERE is_deleted = false", "[S11-6-unique-gom-tenant-id]", "canary_uniq_no_tenant")]
    [InlineData("CREATE UNIQUE INDEX canary_uniq_audit_no_tenant ON core.audit_log (occurred_at, target_id)", "[S11-6-unique-gom-tenant-id]", "canary_uniq_audit_no_tenant")]
    public async Task VerifyScript_AfterDeliberateBreakage_FailsNamingThePhaseAndTheObject(string breakage, string expectedCheck, string expectedObject)
    {
        var database = await db.CreateDatabaseAsync();
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);
        (await db.RunFileAsync(database, VerifyScript, asOwner: true)).ExitCode.ShouldBe(0, "database sạch phải xanh trước khi phá");

        await db.RunSqlOrThrowAsync(database, breakage);
        var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

        result.ExitCode.ShouldNotBe(0, result.Output);
        result.Output.ShouldContain(expectedCheck);
        result.Output.ShouldContain(expectedObject);
    }

    // Đối chứng của hai canary S11-6 ở trên: cùng index duy nhất NHƯNG có gom tenant_id thì phép vẫn xanh. Không có ca này thì hai canary
    // chỉ chứng minh "thêm bất kỳ index duy nhất nào cũng đỏ" — một phép đỏ oan không bắt được đúng lỗi nó nhắm.
    [Theory]
    [InlineData("CREATE UNIQUE INDEX ok_uniq_with_tenant ON core.file (tenant_id, storage_key) WHERE is_deleted = false")]
    [InlineData("CREATE UNIQUE INDEX ok_uniq_audit_with_tenant ON core.audit_log (tenant_id, occurred_at, target_id)")]
    public async Task VerifyScript_AfterAddingAUniqueIndexThatIncludesTenantId_StaysGreen(string compliantIndex)
    {
        var database = await db.CreateDatabaseAsync();
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);

        await db.RunSqlOrThrowAsync(database, compliantIndex);
        var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

        result.ExitCode.ShouldBe(0, result.Output);
    }

    // Đối chứng của hai canary S11-4: foreign key TRONG một schema (ngoài schema core) không bị coi là vượt ranh giới.
    [Fact]
    public async Task VerifyScript_AfterAddingAForeignKeyInsideOneSchema_StaysGreen()
    {
        var database = await db.CreateDatabaseAsync();
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);

        await db.RunSqlOrThrowAsync(database,
            "CREATE SCHEMA canary_ext; CREATE TABLE canary_ext.parent (id integer PRIMARY KEY); " +
            "CREATE TABLE canary_ext.child (id integer PRIMARY KEY, parent_id integer REFERENCES canary_ext.parent (id))");
        var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

        result.ExitCode.ShouldBe(0, result.Output);
    }

    // Đối chứng của bốn canary H1: một schema thuộc chủ làm ĐÚNG quy tắc — bảng đủ tenant_id và audit, unique index lọc is_deleted và có
    // tenant_id, kèm bảng lịch sử migration EF (được miễn S11-2/S11-5) — thì tệp vẫn xanh. Thiếu ca này thì bốn canary chỉ chứng minh
    // "thêm schema của chủ nào cũng đỏ".
    [Fact]
    public async Task VerifyScript_WithAnOwnerSchemaThatFollowsTheRules_StaysGreen()
    {
        var database = await db.CreateDatabaseAsync();
        await db.RunSqlOrThrowAsync(database,
            ModuleSchemaWithCompliantTable +
            "CREATE UNIQUE INDEX ok_mod_name ON canary_mod.thing (tenant_id, name) WHERE is_deleted = false; " +
            "CREATE TABLE canary_mod.__ef_migrations_history (migration_id varchar(150) PRIMARY KEY, product_version varchar(32) NOT NULL)", asOwner: true);
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);

        var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

        result.ExitCode.ShouldBe(0, result.Output);
    }

    // Đối chứng của canary `canary_mod_name` (index ngoài core, không lọc is_deleted, KHÔNG dấu → đỏ): cùng index NHƯNG module tự gắn dấu
    // lên chính nó thì phép S11-3 xanh. Không ghi cứng tên module nào trong tệp nghiệm thu — dấu do module mang.
    [Fact]
    public async Task VerifyScript_ANonCoreUniqueIndexWithoutIsDeletedFilter_StaysGreenOnlyWhenItCarriesTheMarker()
    {
        var database = await db.CreateDatabaseAsync();
        await db.RunSqlOrThrowAsync(database,
            ModuleSchemaWithCompliantTable + "CREATE UNIQUE INDEX canary_mod_marked ON canary_mod.thing (tenant_id, name)", asOwner: true);
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);

        var unmarked = await db.RunFileAsync(database, VerifyScript, asOwner: true);
        unmarked.ExitCode.ShouldNotBe(0, unmarked.Output);
        unmarked.Output.ShouldContain("[S11-3-unique-loc-is-deleted]");
        unmarked.Output.ShouldContain("canary_mod.canary_mod_marked");

        await db.RunSqlOrThrowAsync(database,
            "COMMENT ON INDEX canary_mod.canary_mod_marked IS 'nghiem-thu:unique-khong-loc-is-deleted - ma duy nhat vinh vien, tinh ca dong da xoa'", asOwner: true);
        var marked = await db.RunFileAsync(database, VerifyScript, asOwner: true);

        marked.ExitCode.ShouldBe(0, marked.Output);
    }

    // Thứ thật: áp CHÍNH các script module của repo (database/scripts/modules/*/*.sql) lên database sạch rồi cấp quyền và nghiệm thu — tệp phải
    // xanh. Ca này canh hai thứ: script module hiện có không vi phạm bốn phép, và ngoại lệ có tên của S11-3 (unique không lọc is_deleted có
    // chủ đích) được miễn nhờ DẤU mà chính script module gắn lên index — tệp nghiệm thu không ghi cứng tên module nào.
    [Fact]
    public async Task VerifyScript_AfterApplyingTheRepoModuleScripts_ExitsZero()
    {
        // MỘT định nghĩa thứ tự áp (khớp vh_liet_ke_script của bộ cài): PostgresFixture.ListScriptsInApplyOrder — Core rồi module, chỉ tệp nằm
        // trực tiếp trong thư mục module. Database của ca này dựng từ template ĐÃ có schema Core, nên bỏ phần Core, giữ phần module.
        var scriptsRoot = PostgresFixture.LocateScriptsRoot();
        var coreDirectory = Path.GetFullPath(Path.Combine(scriptsRoot, "core"));
        var scripts = PostgresFixture.ListScriptsInApplyOrder(scriptsRoot)
            .Where(path => !string.Equals(Path.GetDirectoryName(Path.GetFullPath(path)), coreDirectory, StringComparison.Ordinal))
            .ToList();
        scripts.ShouldNotBeEmpty("repo không có script module nào — ca này không kiểm gì (luật T6)");

        var database = await db.CreateDatabaseAsync();
        foreach (var script in scripts)
        {
            var applied = await db.RunFileAsync(database, script, asOwner: true, stripBom: true);
            applied.ExitCode.ShouldBe(0, $"{Path.GetFileName(script)}: {applied.Output}");
        }

        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);
        var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

        result.ExitCode.ShouldBe(0, result.Output);
    }

    // Role thuộc CỤM, không thuộc database: phá role thì phải hoàn lại trong finally, nếu không ca sau thừa hưởng role hỏng.
    [Theory]
    [InlineData("ALTER ROLE coreandskill_app CREATEDB", "ALTER ROLE coreandskill_app NOCREATEDB", "[B1-vai-tro]")]
    [InlineData("ALTER ROLE coreandskill_owner SUPERUSER", "ALTER ROLE coreandskill_owner NOSUPERUSER", "[B1-vai-tro]")]
    [InlineData("GRANT coreandskill_owner TO coreandskill_app", "REVOKE coreandskill_owner FROM coreandskill_app", "[B1-app-khong-la-thanh-vien-owner]")]
    [InlineData("ALTER ROLE coreandskill_owner REPLICATION", "ALTER ROLE coreandskill_owner NOREPLICATION", "[B1-vai-tro]")]
    [InlineData("ALTER ROLE coreandskill_owner BYPASSRLS", "ALTER ROLE coreandskill_owner NOBYPASSRLS", "[B1-vai-tro]")]
    public async Task VerifyScript_AfterBreakingARole_FailsNamingTheCheckAndTheRole(string breakage, string undo, string expectedCheck)
    {
        var database = await db.CreateDatabaseAsync();
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);
        (await db.RunFileAsync(database, VerifyScript, asOwner: true)).ExitCode.ShouldBe(0, "database sạch phải xanh trước khi phá");

        await db.RunSqlOrThrowAsync(database, breakage);
        try
        {
            var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

            result.ExitCode.ShouldNotBe(0, result.Output);
            result.Output.ShouldContain(expectedCheck);
            result.Output.ShouldContain("coreandskill_");
        }
        finally
        {
            await db.RunSqlOrThrowAsync(database, undo);
        }
    }

    // Canary của [B1-app-khong-thua-dac-quyen] (luật M13): role đặc quyền gắn cho coreandskill_app, trực tiếp hay qua một role trung gian
    // NOINHERIT (SET ROLE vẫn đổi vai được), ở MỖI trong năm cờ. Cờ nằm ngay trên role app thì chỉ phép này thấy với rolreplication và
    // rolbypassrls. Role thuộc CỤM: hoàn lại trong finally, nếu không ca sau thừa hưởng role hỏng.
    [Theory]
    [InlineData("rolsuper", "SUPERUSER", false)]
    [InlineData("rolcreaterole", "CREATEROLE", false)]
    [InlineData("rolcreatedb", "CREATEDB", false)]
    [InlineData("rolreplication", "REPLICATION", false)]
    [InlineData("rolbypassrls", "BYPASSRLS", false)]
    [InlineData("rolsuper", "SUPERUSER", true)]
    [InlineData("rolbypassrls", "BYPASSRLS", true)]
    public async Task VerifyScript_WhenAppIsMemberOfAPrivilegedRole_FailsNamingTheChainAndTheFlag(string flagColumn, string flagKeyword, bool viaIntermediateRole)
    {
        var database = await db.CreateDatabaseAsync();
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);
        (await db.RunFileAsync(database, VerifyScript, asOwner: true)).ExitCode.ShouldBe(0, "database sạch phải xanh trước khi phá");

        var privileged = $"canary_priv_{flagColumn}";
        var middle = $"canary_mid_{flagColumn}";
        var breakage = viaIntermediateRole
            ? $"CREATE ROLE {privileged} NOLOGIN {flagKeyword}; CREATE ROLE {middle} NOLOGIN NOINHERIT; GRANT {privileged} TO {middle}; GRANT {middle} TO {OperationsDatabaseFixture.AppRole}"
            : $"CREATE ROLE {privileged} NOLOGIN {flagKeyword}; GRANT {privileged} TO {OperationsDatabaseFixture.AppRole}";
        var undo = viaIntermediateRole
            ? $"REVOKE {middle} FROM {OperationsDatabaseFixture.AppRole}; DROP ROLE {middle}; DROP ROLE {privileged}"
            : $"REVOKE {privileged} FROM {OperationsDatabaseFixture.AppRole}; DROP ROLE {privileged}";

        await db.RunSqlOrThrowAsync(database, breakage);
        try
        {
            var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

            result.ExitCode.ShouldNotBe(0, result.Output);
            result.Output.ShouldContain("[B1-app-khong-thua-dac-quyen]");
            result.Output.ShouldContain(privileged);
            result.Output.ShouldContain(flagColumn);
            if (viaIntermediateRole)
                result.Output.ShouldContain($"{OperationsDatabaseFixture.AppRole} -> {middle} -> {privileged}");
        }
        finally
        {
            await db.RunSqlOrThrowAsync(database, undo);
        }
    }

    [Theory]
    [InlineData("ALTER ROLE coreandskill_app REPLICATION", "ALTER ROLE coreandskill_app NOREPLICATION", "rolreplication")]
    [InlineData("ALTER ROLE coreandskill_app BYPASSRLS", "ALTER ROLE coreandskill_app NOBYPASSRLS", "rolbypassrls")]
    public async Task VerifyScript_WhenAppItselfCarriesAFlagTheOldCheckDoesNotSee_FailsOnTheNewCheck(string breakage, string undo, string flagColumn)
    {
        var database = await db.CreateDatabaseAsync();
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);

        await db.RunSqlOrThrowAsync(database, breakage);
        try
        {
            var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

            result.ExitCode.ShouldNotBe(0, result.Output);
            result.Output.ShouldContain("[B1-app-khong-thua-dac-quyen]");
            result.Output.ShouldContain(flagColumn);
        }
        finally
        {
            await db.RunSqlOrThrowAsync(database, undo);
        }
    }

    // Canary của [B1-app-khong-thanh-vien-role-he-thong] (luật M13): năm role có sẵn của PostgreSQL KHÔNG mang cờ rol* nhưng cho đọc/ghi tệp, chạy
    // chương trình trên máy chủ hay đọc/ghi mọi dữ liệu — phép [B1-app-khong-thua-dac-quyen] không thấy chúng. Đỏ ở mọi kiểu gắn: trực tiếp, qua
    // role trung gian NOINHERIT, và lần cấp `WITH INHERIT FALSE` / `WITH SET FALSE` (không để lọt dù cách gắn nào). Role thuộc CỤM: hoàn lại trong finally.
    [Theory]
    [InlineData("pg_execute_server_program", "")]
    [InlineData("pg_read_server_files", "")]
    [InlineData("pg_write_server_files", "")]
    [InlineData("pg_read_all_data", "")]
    [InlineData("pg_write_all_data", "")]
    [InlineData("pg_write_all_data", " WITH INHERIT FALSE")]
    [InlineData("pg_execute_server_program", " WITH INHERIT FALSE, SET TRUE")]
    [InlineData("pg_read_all_data", " WITH INHERIT TRUE, SET FALSE")]
    public async Task VerifyScript_WhenAppIsDirectMemberOfABuiltInServerRole_FailsNamingTheRole(string builtInRole, string grantOption)
    {
        var database = await db.CreateDatabaseAsync();
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);
        (await db.RunFileAsync(database, VerifyScript, asOwner: true)).ExitCode.ShouldBe(0, "database sạch phải xanh trước khi phá");

        await db.RunSqlOrThrowAsync(database, $"GRANT {builtInRole} TO {OperationsDatabaseFixture.AppRole}{grantOption}");
        try
        {
            var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

            result.ExitCode.ShouldNotBe(0, result.Output);
            result.Output.ShouldContain("[B1-app-khong-thanh-vien-role-he-thong]");
            result.Output.ShouldContain($"{OperationsDatabaseFixture.AppRole} -> {builtInRole}");
        }
        finally
        {
            await db.RunSqlOrThrowAsync(database, $"REVOKE {builtInRole} FROM {OperationsDatabaseFixture.AppRole}");
        }

        (await db.RunFileAsync(database, VerifyScript, asOwner: true)).ExitCode.ShouldBe(0, "gỡ thành viên xong thì phép phải xanh lại");
    }

    [Theory]
    [InlineData("pg_execute_server_program", "NOINHERIT")]
    [InlineData("pg_read_server_files", "NOINHERIT")]
    [InlineData("pg_write_server_files", "NOINHERIT")]
    [InlineData("pg_read_all_data", "NOINHERIT")]
    [InlineData("pg_write_all_data", "NOINHERIT")]
    [InlineData("pg_write_all_data", "INHERIT")]
    public async Task VerifyScript_WhenAppReachesABuiltInServerRoleThroughAnIntermediateRole_FailsNamingTheWholeChain(string builtInRole, string midAttribute)
    {
        var database = await db.CreateDatabaseAsync();
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);

        var middle = $"canary_sys_mid_{builtInRole}";
        await db.RunSqlOrThrowAsync(database,
            $"CREATE ROLE {middle} NOLOGIN {midAttribute}; GRANT {builtInRole} TO {middle}; GRANT {middle} TO {OperationsDatabaseFixture.AppRole}");
        try
        {
            var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

            result.ExitCode.ShouldNotBe(0, result.Output);
            result.Output.ShouldContain("[B1-app-khong-thanh-vien-role-he-thong]");
            result.Output.ShouldContain($"{OperationsDatabaseFixture.AppRole} -> {middle} -> {builtInRole}");
        }
        finally
        {
            await db.RunSqlOrThrowAsync(database, $"REVOKE {middle} FROM {OperationsDatabaseFixture.AppRole}; DROP ROLE {middle}");
        }
    }

    // Đối chứng: role có sẵn KHÔNG nằm trong năm role cấm (pg_monitor, pg_read_all_settings) thì phép vẫn xanh — không thì canary chỉ chứng minh
    // "gắn bất kỳ role pg_* nào cũng đỏ".
    [Theory]
    [InlineData("pg_monitor")]
    [InlineData("pg_read_all_settings")]
    public async Task VerifyScript_WhenAppIsMemberOfABuiltInRoleOutsideTheForbiddenFive_StaysGreen(string builtInRole)
    {
        var database = await db.CreateDatabaseAsync();
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);

        await db.RunSqlOrThrowAsync(database, $"GRANT {builtInRole} TO {OperationsDatabaseFixture.AppRole}");
        try
        {
            var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

            result.ExitCode.ShouldBe(0, result.Output);
        }
        finally
        {
            await db.RunSqlOrThrowAsync(database, $"REVOKE {builtInRole} FROM {OperationsDatabaseFixture.AppRole}");
        }
    }

    // Đối chứng của hai Theory ở trên: app là thành viên của role KHÔNG mang cờ nào (trực tiếp và qua trung gian) thì phép vẫn xanh.
    // Không có ca này thì canary chỉ chứng minh "thêm bất kỳ thành viên nào cũng đỏ".
    [Fact]
    public async Task VerifyScript_WhenAppIsMemberOfAnUnprivilegedRoleChain_StaysGreen()
    {
        var database = await db.CreateDatabaseAsync();
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);

        await db.RunSqlOrThrowAsync(database,
            $"CREATE ROLE canary_plain_top NOLOGIN; CREATE ROLE canary_plain_mid NOLOGIN; GRANT canary_plain_top TO canary_plain_mid; " +
            $"GRANT canary_plain_mid TO {OperationsDatabaseFixture.AppRole}");
        try
        {
            var result = await db.RunFileAsync(database, VerifyScript, asOwner: true);

            result.ExitCode.ShouldBe(0, result.Output);
        }
        finally
        {
            await db.RunSqlOrThrowAsync(database,
                $"REVOKE canary_plain_mid FROM {OperationsDatabaseFixture.AppRole}; DROP ROLE canary_plain_mid; DROP ROLE canary_plain_top");
        }
    }

    // Ba tiền đề ADR-0136 chưa đo, nay đo bằng test — ghi vào đầu ra để người đọc thấy số thật.
    [Fact]
    public async Task Prerequisites_UnaccentIsCreatedUnderOwner_SetRoleYieldsOwnerOwnedObjects_PsqlSkipsBom()
    {
        var database = await db.CreateDatabaseAsync();

        // (1) unaccent là extension trusted: script 0009 chạy dưới vai chủ trong database mẫu mà không lỗi quyền.
        var extensionOwner = await db.ScalarAsync(database, "SELECT pg_get_userbyid(extowner) FROM pg_extension WHERE extname = 'unaccent'");
        output.WriteLine($"unaccent do: {extensionOwner}");
        extensionOwner.ShouldBe(OperationsDatabaseFixture.OwnerRole);

        // (2) SET ROLE từ tài khoản quản trị: mọi đối tượng schema core thuộc chủ — bảng, sequence, collation.
        var foreignOwned = await db.ScalarAsync(database, $"""
            SELECT count(*) FROM (
              SELECT pg_get_userbyid(c.relowner) AS chu FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'core'
              UNION ALL SELECT pg_get_userbyid(nspowner) FROM pg_namespace WHERE nspname = 'core'
              UNION ALL SELECT pg_get_userbyid(collowner) FROM pg_collation c JOIN pg_namespace n ON n.oid = c.collnamespace WHERE n.nspname = 'core'
            ) x WHERE chu <> '{OperationsDatabaseFixture.OwnerRole}'
            """);
        output.WriteLine($"đối tượng schema core không thuộc chủ: {foreignOwned}");
        foreignOwned.ShouldBe("0");

        // (3) psql không tự bỏ BOM thì câu đầu tệp báo lỗi cú pháp; tự bỏ thì chạy bình thường. Ghi số đo thật.
        byte[] withBom = [0xEF, 0xBB, 0xBF, .. "SELECT 1 AS bom_probe;\n"u8.ToArray()];
        var bom = await db.RunFileBytesAsync(database, withBom, "bom-probe.sql", asOwner: false);
        output.WriteLine($"psql với tệp mang BOM: thoát mã {bom.ExitCode}; đầu ra: {bom.Output.Trim()}");
        bom.ExitCode.ShouldBe(0, bom.Output);
        bom.Output.ShouldContain("bom_probe");
    }

    // Ảnh chụp quyền một dòng mỗi quan hệ: "<schema>.<tên>=<aclitem>".
    private async Task<string> SnapshotPrivilegesAsync(string database)
        => await db.ScalarAsync(database, """
            SELECT string_agg(n.nspname || '.' || c.relname || '=' || coalesce(c.relacl::text, ''), E'\n' ORDER BY n.nspname, c.relname)
            FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
            WHERE n.nspname = 'core' AND c.relkind IN ('r', 'p', 'S')
            """) ?? string.Empty;

    private static async Task ExecuteAsync(NpgsqlConnection connection, string sql)
    {
        await using var command = new NpgsqlCommand(sql, connection);
        await command.ExecuteNonQueryAsync();
    }

    // null = câu lệnh chạy được; khác null = SQLSTATE của lỗi. Chỉ nuốt PostgresException — lỗi khác vẫn nổ.
    private static async Task<string?> SqlStateAsync(NpgsqlConnection connection, string sql)
    {
        try
        {
            await using var command = new NpgsqlCommand(sql, connection);
            await command.ExecuteNonQueryAsync();
            return null;
        }
        catch (PostgresException ex)
        {
            return ex.SqlState;
        }
    }
}
