using System.Text;
using CoreAndSkill.Core.IntegrationTests.Support;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Persistence;

// ADR-0136 quyết định 8 (docs/adr/0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md):
// chạy CHÍNH database/cai-dat-db-moi.sh bằng bash thật trong container postgres:18 trên một CỤM TRỐNG, rồi kiểm kết quả bằng Npgsql — độc lập
// với tệp nghiệm thu mà lệnh tự chạy. Mỗi ca một cụm riêng (InstallScriptCluster): lệnh tạo role, role là trạng thái cấp cụm.
// Chế độ --compose không có test ở đây (ADR-0136 hệ quả).
// Cần Docker daemon. Máy không có Docker: loại nhóm này bằng `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
public sealed class OperationsInstallScriptTests
{
    private const string PermissionDenied = "42501";
    private const string OwnerRole = OperationsDatabaseFixture.OwnerRole;
    private const string AppRole = OperationsDatabaseFixture.AppRole;

    // Mật khẩu có dấu nháy đơn, nháy kép, gạch chéo ngược, đô la: nếu lệnh ghép mật khẩu vào SQL sai cách thì ca này đỏ.
    private const string OwnerPassword = "ow'ner\"pw\\x$y-OWNER";
    private const string AppPassword = "ap'p\"pw\\x$y-APP";

    private static readonly IReadOnlyDictionary<string, string?> RolePasswords = new Dictionary<string, string?>
    {
        ["POSTGRES_OWNER_PASSWORD"] = OwnerPassword,
        ["POSTGRES_APP_PASSWORD"] = AppPassword,
    };

    [Fact]
    public async Task Install_OnEmptyCluster_ExitsZero_AppCanLogIn_ProtectedTablesDenyUpdate_AllTablesOwnedByOwner_HistoryMatchesFiles_NoPasswordInOutput()
    {
        await using var cluster = await InstallScriptCluster.StartAsync();

        var result = await cluster.RunInstallAsync("ung_dung", RolePasswords);

        result.ExitCode.ShouldBe(0, result.Output);

        // Nối bằng tài khoản ứng dụng với mật khẩu vừa đặt — và nó bị từ chối đúng chỗ.
        await using (var app = await cluster.OpenAsync("ung_dung", AppRole, AppPassword))
        {
            (await SqlStateAsync(app, "SELECT current_user")).ShouldBeNull();
            (await SqlStateAsync(app, "UPDATE core.audit_log SET action_code = action_code")).ShouldBe(PermissionDenied);
            (await SqlStateAsync(app, "DELETE FROM core.audit_log")).ShouldBe(PermissionDenied);
            (await SqlStateAsync(app, "SELECT count(*) FROM core.audit_log")).ShouldBeNull();
        }

        // Mật khẩu chủ cũng là mật khẩu đã đặt (không bị lệnh đổi thành thứ khác).
        await using (await cluster.OpenAsync("ung_dung", OwnerRole, OwnerPassword)) { }

        // Chủ bảng: có bảng thật để đếm (luật T6), và không bảng nào thuộc người khác.
        (await cluster.ScalarAsync("ung_dung", "SELECT count(*) FROM pg_tables WHERE schemaname = 'core'"))
            .ShouldNotBe("0");
        (await cluster.ScalarAsync("ung_dung", $"SELECT count(*) FROM pg_tables WHERE schemaname = 'core' AND tableowner <> '{OwnerRole}'"))
            .ShouldBe("0");

        // Lịch sử: số dòng bằng số tệp ĐẾM TỪ THƯ MỤC, không phải một hằng.
        var scriptCount = InstallScriptCluster.CountSchemaScripts();
        scriptCount.ShouldBeGreaterThan(0);
        (await cluster.ScalarAsync("ung_dung", "SELECT count(*) FROM core.schema_script_history"))
            .ShouldBe(scriptCount.ToString());

        // Mật khẩu không có trong đầu ra, và không nằm trong tệp nào trong container (tệp của lệnh, thư mục tạm, thư mục người dùng).
        foreach (var secret in new[] { OwnerPassword, AppPassword, InstallScriptCluster.AdminPassword })
        {
            result.Output.ShouldNotContain(secret);
            (await cluster.CountFilesContainingAsync(secret, "/work", "/tmp", "/root")).ShouldBe(0, $"mật khẩu nằm trong một tệp: {secret}");
        }
    }

    [Fact]
    public async Task Install_RunAgainAfterSuccess_ExitsTwo_AndChangesNothing()
    {
        await using var cluster = await InstallScriptCluster.StartAsync();
        (await cluster.RunInstallAsync("ung_dung", RolePasswords)).ExitCode.ShouldBe(0);
        var historyBefore = await HistorySnapshotAsync(cluster, "ung_dung");
        historyBefore.ShouldNotBeNullOrEmpty();

        var again = await cluster.RunInstallAsync("ung_dung", RolePasswords);

        again.ExitCode.ShouldBe(2, again.Output);
        again.Output.ShouldContain("không trống");
        (await HistorySnapshotAsync(cluster, "ung_dung")).ShouldBe(historyBefore);
        // Mật khẩu của hai role vẫn là mật khẩu lần đầu: lần chạy lại không chạm vào role.
        await using (await cluster.OpenAsync("ung_dung", AppRole, AppPassword)) { }
    }

    [Fact]
    public async Task Install_IntoDatabaseThatAlreadyHasATable_ExitsTwo_CreatesNoRole_AndLeavesTheDatabaseAlone()
    {
        await using var cluster = await InstallScriptCluster.StartAsync();
        await cluster.RunAdminSqlOrThrowAsync("postgres", "CREATE DATABASE da_co_bang");
        await cluster.RunAdminSqlOrThrowAsync("da_co_bang", "CREATE TABLE public.du_lieu_co_san (id integer)");

        var result = await cluster.RunInstallAsync("da_co_bang", RolePasswords);

        result.ExitCode.ShouldBe(2, result.Output);
        result.Output.ShouldContain("không trống");
        (await CoreRoleCountAsync(cluster)).ShouldBe("0");
        (await cluster.ScalarAsync("da_co_bang", "SELECT count(*) FROM pg_namespace WHERE nspname = 'core'")).ShouldBe("0");
        (await cluster.ScalarAsync("da_co_bang", "SELECT count(*) FROM public.du_lieu_co_san")).ShouldBe("0");
    }

    // Dev: tao-db-local.sql tạo role (mật khẩu công khai) và database trống; lệnh cài KHÔNG truyền mật khẩu nào, role đã có thì giữ nguyên.
    // Tên database, tên hai role và mật khẩu công khai đọc từ chính tệp đó (DevCreateScript, ADR-0110) — nhánh dự án đổi chúng ở đó. Lệnh cài
    // nhận tên hai role qua POSTGRES_OWNER_ROLE, POSTGRES_APP_ROLE như scripts/dev/ap-db-dev.sh truyền (ADR-0157 quyết định 20).
    [Fact]
    public async Task Install_AfterTheDevCreateScript_ExitsZero_WithoutPasswords_AndKeepsThePublicDevPassword()
    {
        var dev = DevCreateScript.Read();
        await using var cluster = await InstallScriptCluster.StartAsync();
        var createDev = await cluster.RunAdminFileAsync("postgres", $"{InstallScriptCluster.WorkRoot}/database/dev/tao-db-local.sql");
        createDev.ExitCode.ShouldBe(0, createDev.Output);

        var result = await cluster.RunInstallAsync(dev.Database, new Dictionary<string, string?>
        {
            ["POSTGRES_OWNER_ROLE"] = dev.OwnerRole,
            ["POSTGRES_APP_ROLE"] = dev.AppRole,
        });

        result.ExitCode.ShouldBe(0, result.Output);
        result.Output.ShouldContain("giữ nguyên");
        result.Output.ShouldContain($"{dev.OwnerRole} đã có");
        result.Output.ShouldContain($"{dev.AppRole} đã có");
        await using var app = await cluster.OpenAsync(dev.Database, dev.AppRole, dev.AppPassword);
        (await SqlStateAsync(app, "UPDATE core.audit_log SET action_code = action_code")).ShouldBe(PermissionDenied);
        await using (await cluster.OpenAsync(dev.Database, dev.OwnerRole, dev.OwnerPassword)) { }
    }

    [Fact]
    public async Task Install_WithABrokenModuleScript_ExitsOne_NamingTheFile()
    {
        await using var cluster = await InstallScriptCluster.StartAsync();
        await cluster.AddDatabaseFileAsync("scripts/modules/loi/0001__loi__hong.sql", Encoding.UTF8.GetBytes("SELECT * FROM bang_khong_ton_tai;\n"));

        var result = await cluster.RunInstallAsync("ung_dung", RolePasswords);

        result.ExitCode.ShouldBe(1, result.Output);
        result.Output.ShouldContain("0001__loi__hong.sql");
        result.Output.ShouldContain("DỪNG");
        // Dừng ở tệp hỏng: cấp quyền và nghiệm thu chưa chạy.
        result.Output.ShouldNotContain("Bước 6");
    }

    [Fact]
    public async Task Install_WithAValidModuleScript_AppliesItAfterCore_GrantsDmlOnItsTable_AndKeepsHistoryEqualToFiles()
    {
        await using var cluster = await InstallScriptCluster.StartAsync();
        // Script module thật: mang BOM như script schema, ghi lịch sử của chính nó, schema module do chủ tạo — tên chỉ có ở ca này.
        var moduleScript = """
            BEGIN;
            CREATE SCHEMA demo_mod;
            CREATE TABLE demo_mod.thing (id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, label text NOT NULL, tenant_id uuid,
                created_at timestamptz, created_by text, updated_at timestamptz, updated_by text, is_deleted boolean NOT NULL DEFAULT false);
            INSERT INTO core.schema_script_history (script_name, checksum_sha256, owner, applied_by, note)
            VALUES ('0001__demo_mod__bang-mau.sql', repeat('0', 64), 'demo_mod', current_user, NULL)
            ON CONFLICT (script_name) DO NOTHING;
            COMMIT;
            """;
        byte[] content = [0xEF, 0xBB, 0xBF, .. Encoding.UTF8.GetBytes(moduleScript + "\n")];
        await cluster.AddDatabaseFileAsync("scripts/modules/demo_mod/0001__demo_mod__bang-mau.sql", content);

        var result = await cluster.RunInstallAsync("ung_dung", RolePasswords);

        result.ExitCode.ShouldBe(0, result.Output);
        // Thư mục module của repo có thể có script thật (sample-catalog) — nên không đòi script thêm vào là dòng CUỐI, mà đòi nó nằm
        // sau MỌI script Core (chủ `core`).
        (await cluster.ScalarAsync("ung_dung", """
            SELECT (SELECT id FROM core.schema_script_history WHERE script_name = '0001__demo_mod__bang-mau.sql')
                 > (SELECT max(id) FROM core.schema_script_history WHERE owner = 'core')
            """)).ShouldBe("True", "script module phải được áp SAU mọi script Core");
        (await cluster.ScalarAsync("ung_dung", "SELECT count(*) FROM core.schema_script_history"))
            .ShouldBe((InstallScriptCluster.CountSchemaScripts() + 1).ToString());
        await using var app = await cluster.OpenAsync("ung_dung", AppRole, AppPassword);
        (await SqlStateAsync(app, "INSERT INTO demo_mod.thing (label) VALUES ('x')")).ShouldBeNull();
        (await SqlStateAsync(app, "DELETE FROM demo_mod.thing")).ShouldBeNull();
    }

    // Mọi phép từ chối nằm TRƯỚC lệnh ghi đầu tiên: sau cả loạt, cụm vẫn chưa có role nào của Core và chưa có database mới nào.
    [Fact]
    public async Task Install_RefusalsAllExitTwoBeforeTheFirstWrite_ClusterStaysUntouched()
    {
        await using var cluster = await InstallScriptCluster.StartAsync();

        // Thiếu tham số.
        await ShouldRefuseAsync(cluster, "ung_dung", "thiếu PGADMIN", new() { ["PGADMIN"] = null });
        await ShouldRefuseAsync(cluster, "ung_dung", "thiếu PGHOST", new() { ["PGHOST"] = null });
        await ShouldRefuseAsync(cluster, "ung_dung", "thiếu PGDATABASE", new() { ["PGDATABASE"] = null });
        await ShouldRefuseAsync(cluster, "ung dung; DROP", "không phải tên database hợp lệ");

        // Đích là database hệ thống.
        foreach (var system in new[] { "postgres", "template0", "template1" })
            await ShouldRefuseAsync(cluster, system, "database hệ thống");

        // Role chưa có mà không có mật khẩu, và không có terminal để hỏi.
        await ShouldRefuseAsync(cluster, "ung_dung", "POSTGRES_OWNER_PASSWORD");

        // Sai mật khẩu quản trị.
        await ShouldRefuseAsync(cluster, "ung_dung", "không nối được", new() { ["PGPASSWORD"] = "sai-mat-khau" });

        // Thiếu psql: PATH chỉ có bash và dirname.
        (await cluster.ExecAsync("sh", "-c", "mkdir -p /tmp/khong-psql && ln -sf \"$(command -v dirname)\" /tmp/khong-psql/dirname")).ExitCode.ShouldBe(0);
        await ShouldRefuseAsync(cluster, "ung_dung", "psql không có trong PATH", new() { ["PATH"] = "/tmp/khong-psql" });

        // Thư mục core/ rỗng: một bản chép tối thiểu của database/ không có script Core nào.
        var minimalRoot = "/work-core-rong/database";
        await cluster.AddFileAsync($"{minimalRoot}/cai-dat-db-moi.sh", await File.ReadAllBytesAsync(OperationsDatabaseFixture.DatabasePath("cai-dat-db-moi.sh")));
        foreach (var name in new[] { "ham-chung.sh", "cap-quyen.sql", "nghiem-thu.sql" })
            await cluster.AddFileAsync($"{minimalRoot}/van-hanh/{name}", await File.ReadAllBytesAsync(OperationsDatabaseFixture.DatabasePath("van-hanh", name)));
        await cluster.AddFileAsync($"{minimalRoot}/scripts/core/ghi-chu.txt", "không có .sql nào"u8.ToArray());
        await ShouldRefuseAsync(cluster, "ung_dung", "không có script nào", scriptPath: $"{minimalRoot}/cai-dat-db-moi.sh");

        // Database có sẵn nhưng không trống: schema core, bảng, view, sequence.
        var occupied = new (string Database, string Ddl, string Expected)[]
        {
            ("co_schema_core", "CREATE SCHEMA core", "schema core"),
            ("co_bang", "CREATE TABLE public.t (id integer)", "không trống"),
            ("co_view", "CREATE VIEW public.v AS SELECT 1 AS x", "không trống"),
            ("co_sequence", "CREATE SEQUENCE public.s", "không trống"),
            ("co_bang_o_schema_khac", "CREATE SCHEMA khac; CREATE TABLE khac.t (id integer)", "không trống"),
        };
        foreach (var (database, ddl, expected) in occupied)
        {
            await cluster.RunAdminSqlOrThrowAsync("postgres", $"CREATE DATABASE {database}");
            await cluster.RunAdminSqlOrThrowAsync(database, ddl);
            await ShouldRefuseAsync(cluster, database, expected);
        }

        // Database có sẵn, trống, nhưng chủ là `postgres`.
        await cluster.RunAdminSqlOrThrowAsync("postgres", "CREATE DATABASE trong_sai_chu");
        await ShouldRefuseAsync(cluster, "trong_sai_chu", "có chủ là 'postgres'");

        // Sau cả loạt: chưa có role nào, chưa có database nào do lệnh tạo, hai schema "có sẵn" còn nguyên.
        (await CoreRoleCountAsync(cluster)).ShouldBe("0");
        (await cluster.ScalarAsync("postgres", "SELECT count(*) FROM pg_database WHERE datname = 'ung_dung'")).ShouldBe("0");
        (await cluster.ScalarAsync("co_bang", "SELECT count(*) FROM pg_namespace WHERE nspname = 'core'")).ShouldBe("0");
    }

    // Hai phép từ chối cần role Core có sẵn nên không chạy được trong cụm "chưa có role" ở ca trên: mã hoá sai, và tài khoản quản trị
    // không đổi vai được sang chủ.
    [Fact]
    public async Task Install_WithWrongEncodingOrAnAdminThatCannotActAsTheOwner_ExitsTwo_AndCreatesNoAppRole()
    {
        await using var cluster = await InstallScriptCluster.StartAsync();
        await cluster.RunAdminSqlOrThrowAsync("postgres", $"CREATE ROLE {OwnerRole} LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD 'x'");
        await cluster.RunAdminSqlOrThrowAsync("postgres",
            $"CREATE DATABASE sai_ma_hoa OWNER {OwnerRole} ENCODING 'SQL_ASCII' LC_COLLATE 'C' LC_CTYPE 'C' TEMPLATE template0");
        // Tài khoản có CREATEDB nhưng không phải superuser và không phải thành viên của chủ: đăng nhập được, không đổi vai được.
        await cluster.RunAdminSqlOrThrowAsync("postgres", "CREATE ROLE quan_tri_yeu LOGIN CREATEDB PASSWORD 'yeu'");

        await ShouldRefuseAsync(cluster, "sai_ma_hoa", "mã hoá 'SQL_ASCII'");
        await ShouldRefuseAsync(cluster, "ung_dung", "không đổi vai được",
            new() { ["PGADMIN"] = "quan_tri_yeu", ["PGPASSWORD"] = "yeu" });

        (await cluster.ScalarAsync("postgres", $"SELECT count(*) FROM pg_roles WHERE rolname = '{AppRole}'")).ShouldBe("0");
        (await cluster.ScalarAsync("postgres", "SELECT count(*) FROM pg_database WHERE datname = 'ung_dung'")).ShouldBe("0");
    }

    // ADR-0157 quyết định 17–22: tên hai role đi vào lệnh cài qua POSTGRES_OWNER_ROLE, POSTGRES_APP_ROLE. Cài với tên riêng: lệnh tạo đúng hai role
    // đó và KHÔNG tạo role mặc định nào, database và mọi bảng core thuộc chủ riêng, và cấp quyền + nghiệm thu (hai tệp SQL đọc tên từ thiết lập
    // phiên, không mang tên role) vẫn xanh — tài khoản ứng dụng riêng nối được, đọc ghi bảng thường, bị từ chối ở bảng nhật ký.
    [Fact]
    public async Task Install_WithCustomRoleNames_CreatesThoseRoles_GrantsAndVerifiesUnderThem_AndCreatesNoDefaultRole()
    {
        const string customOwner = "du_an_chu";
        const string customApp = "du_an_ung_dung";
        await using var cluster = await InstallScriptCluster.StartAsync();
        var environment = new Dictionary<string, string?>(RolePasswords)
        {
            ["POSTGRES_OWNER_ROLE"] = customOwner,
            ["POSTGRES_APP_ROLE"] = customApp,
        };

        var result = await cluster.RunInstallAsync("ung_dung", environment);

        result.ExitCode.ShouldBe(0, result.Output);
        result.Output.ShouldContain(customOwner);
        result.Output.ShouldContain(customApp);

        // Đúng hai role riêng, không role mặc định nào (cụm vốn trống: mọi role không phải postgres/pg_* đều do lệnh cài tạo).
        (await cluster.ScalarAsync("postgres", $"SELECT count(*) FROM pg_roles WHERE rolname IN ('{customOwner}', '{customApp}')")).ShouldBe("2");
        (await CoreRoleCountAsync(cluster)).ShouldBe("0");
        (await UserRoleCountAsync(cluster)).ShouldBe("2");

        // Chủ: database và mọi bảng core — có bảng thật để đếm (luật T6).
        (await cluster.ScalarAsync("postgres", "SELECT pg_get_userbyid(datdba) FROM pg_database WHERE datname = 'ung_dung'")).ShouldBe(customOwner);
        (await cluster.ScalarAsync("ung_dung", "SELECT count(*) FROM pg_tables WHERE schemaname = 'core'")).ShouldNotBe("0");
        (await cluster.ScalarAsync("ung_dung", $"SELECT count(*) FROM pg_tables WHERE schemaname = 'core' AND tableowner <> '{customOwner}'")).ShouldBe("0");

        // Tài khoản ứng dụng riêng, mật khẩu vừa đặt: bảng thường có DML, bảng nhật ký chỉ ghi thêm, bảng lịch sử migration chỉ đọc.
        await using var app = await cluster.OpenAsync("ung_dung", customApp, AppPassword);
        (await SqlStateAsync(app, "SELECT count(*) FROM core.tenant")).ShouldBeNull();
        (await SqlStateAsync(app, "DELETE FROM core.tenant WHERE false")).ShouldBeNull();
        (await SqlStateAsync(app, "UPDATE core.audit_log SET action_code = action_code")).ShouldBe(PermissionDenied);
        (await SqlStateAsync(app, "DELETE FROM core.__ef_migrations_history")).ShouldBe(PermissionDenied);

        // Chạy lại nghiệm thu với đúng tên riêng: xanh. Hai tên mặc định không có trong cụm nên không thể nằm đâu đó trong tệp SQL.
        var verify = await cluster.RunFileAsOwnerAsync("ung_dung", $"{InstallScriptCluster.WorkRoot}/database/van-hanh/nghiem-thu.sql", customOwner, customApp);
        verify.ExitCode.ShouldBe(0, verify.Output);
    }

    // ADR-0157 quyết định 18: sai khuôn tên, hai tên trùng, mở đầu pg_, là postgres — lệnh từ chối mã 2 TRƯỚC lệnh ghi đầu tiên và nêu đúng lý do.
    // Một cụm cho cả loạt (như Install_RefusalsAllExitTwoBeforeTheFirstWrite_ClusterStaysUntouched): sau loạt, cụm vẫn chưa có role nào.
    [Fact]
    public async Task Install_WithInvalidRoleNames_ExitsTwoBeforeTheFirstWrite_NamingTheReason_ClusterStaysUntouched()
    {
        await using var cluster = await InstallScriptCluster.StartAsync();
        const string good = "vai_tro_hop_le";
        (string Owner, string App, string Reason)[] cases =
        [
            ("Chu_Hoa", good, "không hợp lệ"),
            ("1_bat_dau_bang_so", good, "không hợp lệ"),
            ("chu; DROP ROLE x", good, "không hợp lệ"),
            (new string('a', 64), good, "không hợp lệ"),
            (good, "ung dung", "không hợp lệ"),
            ("pg_chu", good, "mở đầu bằng pg_"),
            (good, "pg_ung_dung", "mở đầu bằng pg_"),
            ("postgres", good, "là tài khoản quản trị cụm"),
            (good, "postgres", "là tài khoản quản trị cụm"),
            ("cung_ten", "cung_ten", "trùng nhau"),
        ];

        foreach (var (owner, app, reason) in cases)
        {
            await ShouldRefuseAsync(cluster, "ung_dung", reason, new()
            {
                ["POSTGRES_OWNER_ROLE"] = owner,
                ["POSTGRES_APP_ROLE"] = app,
                ["POSTGRES_OWNER_PASSWORD"] = OwnerPassword,
                ["POSTGRES_APP_PASSWORD"] = AppPassword,
            });
        }

        (await UserRoleCountAsync(cluster)).ShouldBe("0");
        (await cluster.ScalarAsync("postgres", "SELECT count(*) FROM pg_database WHERE datname = 'ung_dung'")).ShouldBe("0");
    }

    // Chạy lệnh và khẳng định: thoát 2, thông điệp từ chối nêu đúng lý do, và lệnh khẳng định "chưa ghi gì".
    private static async Task ShouldRefuseAsync(
        InstallScriptCluster cluster,
        string database,
        string expectedReason,
        Dictionary<string, string?>? overrides = null,
        string scriptPath = InstallScriptCluster.InstallScriptPath)
    {
        var result = await cluster.RunInstallAsync(database, overrides, scriptPath);

        result.ExitCode.ShouldBe(2, $"[{database}] {result.Output}");
        result.Output.ShouldContain("TỪ CHỐI", customMessage: $"[{database}] {result.Output}");
        result.Output.ShouldContain(expectedReason, customMessage: $"[{database}] {result.Output}");
        result.Output.ShouldContain("Chưa ghi gì", customMessage: $"[{database}] {result.Output}");
    }

    private static async Task<string?> CoreRoleCountAsync(InstallScriptCluster cluster)
        => await cluster.ScalarAsync("postgres", "SELECT count(*) FROM pg_roles WHERE rolname LIKE 'coreandskill\\_%'");

    // Mọi role do người dùng/lệnh cài tạo: không tính `postgres` và các role có sẵn pg_*. Cụm của ca vốn trống nên số này là số role lệnh cài tạo.
    private static async Task<string?> UserRoleCountAsync(InstallScriptCluster cluster)
        => await cluster.ScalarAsync("postgres", "SELECT count(*) FROM pg_roles WHERE rolname <> 'postgres' AND rolname NOT LIKE 'pg\\_%'");

    private static async Task<string?> HistorySnapshotAsync(InstallScriptCluster cluster, string database)
        => await cluster.ScalarAsync(database, "SELECT string_agg(script_name || '@' || applied_at::text, ',' ORDER BY id) FROM core.schema_script_history");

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
