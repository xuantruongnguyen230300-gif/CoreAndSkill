using Npgsql;
using Testcontainers.PostgreSql;
using Xunit;

namespace CoreAndSkill.Tests.Shared;

// PostgreSQL THẬT cho integration test — luật T2 (docs/RULES.md), docs/wiki-core/be/04-testing-strategy.md §4.
// MỘT container cho cả lượt chạy (§4.2): khai qua PostgresCollection (ICollectionFixture), nên mọi test
// class mang [Collection(PostgresCollection.Name)] dùng chung, và các class đó chạy TUẦN TỰ với nhau
// (cùng collection) — cần thiết vì chúng dùng chung một database.
//
// Schema áp bằng ĐÚNG đường của docs/database/script-runbook.md §3.3 bước 2: `psql -v ON_ERROR_STOP=1
// -f` từng script trong database/scripts/core/ theo thứ tự số, RỒI từng script trong database/scripts/modules/<x>/
// (thư mục module theo tên, trong mỗi thư mục theo tên tệp) — cùng thứ tự với vh_liet_ke_script ở
// database/van-hanh/ham-chung.sh; nợ B19 của ADR-0102, ADR-0167. Thư mục module vắng hoặc rỗng thì không áp gì thêm.
// KHÔNG dựng bằng EnsureCreated hay Migrate() (04-testing-strategy.md §4.4: dựng từ mô hình thì sai lệch
// mô hình↔migration vô hình trong test; ADR-0009: không auto-migrate ở đâu cả). Script chạy bằng tài khoản
// superuser của container, nên bảng quyền của tài khoản ứng dụng (luật M13, runbook §3.6) KHÔNG được kiểm ở đây.
//
// Cô lập dữ liệu giữa các test = xoá dữ liệu (§4.3 cách 2): ResetAsync() chạy ở đầu MỖI test. Không
// dùng transaction-rollback vì code đang test tự mở transaction (UnitOfWork). Bảng dữ liệu của module (bảng ngoài
// schema core có cột tenant_id — mọi bảng module đều có, ADR-0167) được dò MỘT lần sau khi áp script rồi xoá cùng
// đợt, nên module mới không phải sửa fixture.
public sealed class PostgresFixture : IAsyncLifetime
{
    // Cùng phiên bản với docker-compose.yml (nguồn phiên bản PostgreSQL của repo) và runbook §6.
    private const string Image = "postgres:18";
    private const string DatabaseName = "coreandskill_test";
    private const string SuperUser = "postgres";
    private const string SuperPassword = "postgres";

    // Bảng DỮ LIỆU của đơn vị. KHÔNG có core.permission / core.permission_resource (danh mục quyền vào
    // bằng migration — 0002 — phải sống suốt lượt chạy), core.__ef_migrations_history,
    // core.schema_script_history và core.data_protection_key. CASCADE chỉ để không phụ thuộc thứ tự
    // khoá ngoại; mọi bảng có thể bị kéo theo đều nằm sẵn trong danh sách này.
    private const string CoreResetSql = """
        TRUNCATE TABLE
            core.user_list_view,
            core.outbox_message,
            core.notification_recipient,
            core.notification,
            core.job,
            core.file,
            core.audit_log,
            core.menu_item,
            core.role_permission,
            core.app_user_token,
            core.app_user_role,
            core.app_user_login,
            core.app_user_claim,
            core.app_role_claim,
            core.app_user,
            core.app_role,
            core.tenant
        CASCADE
        """;

    // Bảng DỮ LIỆU của module: bảng thường ngoài schema core (và public) có cột tenant_id. Tên đã trích dẫn bằng format('%I')
    // — module có bảng tên `class` (ADR-0167). Không gồm __ef_migrations_history (không có tenant_id) và danh mục seed bằng
    // migration (cùng lý do với core.permission: không thuộc về một đơn vị).
    private const string ModuleTenantTablesSql = """
        SELECT format('%I.%I', c.table_schema, c.table_name)
        FROM information_schema.columns c
        JOIN information_schema.tables t
          ON t.table_schema = c.table_schema AND t.table_name = c.table_name AND t.table_type = 'BASE TABLE'
        WHERE c.column_name = 'tenant_id'
          AND c.table_schema NOT IN ('core', 'public', 'information_schema', 'pg_catalog')
        ORDER BY 1
        """;

    // Dựng lại sau khi áp script (InitializeAsync) — trước đó chỉ có phần của Core.
    private string _resetSql = CoreResetSql;

    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder(Image)
        .WithDatabase(DatabaseName)
        .WithUsername(SuperUser)
        .WithPassword(SuperPassword)
        .Build();

    public string ConnectionString => _container.GetConnectionString();

    public async Task InitializeAsync()
    {
        await _container.StartAsync();
        await ApplySchemaScriptsAsync();
        _resetSql = await BuildResetSqlAsync();
    }

    public async Task DisposeAsync() => await _container.DisposeAsync();

    public async Task ResetAsync()
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(_resetSql, connection);
        await command.ExecuteNonQueryAsync();
    }

    // Đọc/đếm THẲNG qua Npgsql, không qua CoreDbContext — kiểm chứng phải độc lập với chính code đang
    // test (không bộ lọc tenant, không xoá mềm, không interceptor nào che khuất kết quả).
    public async Task<long> CountAsync(string sql, params NpgsqlParameter[] parameters)
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddRange(parameters);

        return (long)(await command.ExecuteScalarAsync())!;
    }

    public async Task<IReadOnlyList<T>> QueryAsync<T>(
        string sql, Func<NpgsqlDataReader, T> map, params NpgsqlParameter[] parameters)
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddRange(parameters);

        var rows = new List<T>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
            rows.Add(map(reader));

        return rows;
    }

    private async Task ApplySchemaScriptsAsync()
    {
        // Core trước, module sau — ListScriptsInApplyOrder lo thứ tự và việc báo to khi Core không có script nào (luật T6).
        var scripts = ListScriptsInApplyOrder(LocateScriptsRoot());

        for (var index = 0; index < scripts.Count; index++)
        {
            var script = scripts[index];
            var name = Path.GetFileName(script);
            // Số thứ tự trong đường dẫn đích: hai thư mục module khác nhau không được đè tệp của nhau trong /tmp.
            var remotePath = $"/tmp/{index:D4}__{name}";

            await _container.CopyAsync(WithoutUtf8Bom(await File.ReadAllBytesAsync(script)), remotePath);

            // psql trong container, kết nối qua socket cục bộ (không cần mật khẩu) — cùng công cụ và cùng
            // cờ -v ON_ERROR_STOP=1 như runbook §3.3 bước 2. Lỗi ở script nào thì DỪNG ngay ở script đó.
            var result = await _container.ExecAsync(
                ["psql", "-U", SuperUser, "-d", DatabaseName, "-v", "ON_ERROR_STOP=1", "-f", remotePath]);

            if (result.ExitCode != 0)
                throw new InvalidOperationException(
                    $"Áp script schema '{name}' thất bại (psql thoát mã {result.ExitCode}).{Environment.NewLine}" +
                    $"stderr: {result.Stderr}{Environment.NewLine}stdout: {result.Stdout}");
        }
    }

    // Script do `dotnet ef migrations script` sinh có BOM UTF-8 ở đầu file; bỏ nó để không phụ thuộc
    // phiên bản psql có nuốt BOM hay không.
    private static byte[] WithoutUtf8Bom(byte[] content)
        => content is [0xEF, 0xBB, 0xBF, ..] ? content[3..] : content;

    // Câu TRUNCATE của Core, cộng một câu cho bảng dữ liệu của module nếu script module đã tạo bảng nào. internal: test dựng một
    // schema tạm trong database rồi kiểm câu này (ModuleScriptsAppliedDatabaseTests) mà không đụng _resetSql của cả lượt chạy.
    internal async Task<string> BuildResetSqlAsync()
    {
        var moduleTables = await QueryAsync(ModuleTenantTablesSql, reader => reader.GetString(0));

        return moduleTables.Count == 0
            ? CoreResetSql
            : $"{CoreResetSql};{Environment.NewLine}TRUNCATE TABLE {string.Join(", ", moduleTables)} CASCADE";
    }

    // Đi ngược từ thư mục chạy test lên tới khi thấy database/scripts/core — không giả định độ sâu
    // của bin/Debug/net10.0. internal: test không cần Docker đọc script bằng đúng đường này (AppUserUniqueIndexesTests).
    internal static string LocateScriptsDirectory() => LocateDatabaseDirectory("scripts", "core");

    internal static string LocateScriptsRoot() => LocateDatabaseDirectory("scripts");

    // Thứ tự ÁP của runbook §3.3 và của vh_liet_ke_script (database/van-hanh/ham-chung.sh): mọi script của
    // <gốc>/core/*.sql theo tên, rồi mọi script của <gốc>/modules/*/*.sql — thư mục module theo tên, trong mỗi thư mục
    // theo tên tệp (so sánh thứ tự ký tự, không theo văn hoá). Chỉ tệp nằm TRỰC TIẾP trong thư mục module: glob `*/*.sql`
    // không đi sâu hơn, và tệp nằm thẳng dưới modules/ không thuộc module nào. Thư mục modules vắng hoặc không có tệp
    // nào là tình huống hợp lệ (chưa module nào có script) — không ném. Core không có script nào thì ném: test chạy trên
    // database không có bảng là hỏng im lặng (luật T6). internal: test không cần Docker kiểm thứ tự này bằng thư mục tạm.
    internal static IReadOnlyList<string> ListScriptsInApplyOrder(string scriptsRoot)
    {
        var coreDirectory = Path.Combine(scriptsRoot, "core");
        var coreScripts = ScriptsIn(coreDirectory);

        if (coreScripts.Count == 0)
            throw new InvalidOperationException($"Không thấy script schema nào trong '{coreDirectory}'.");

        var scripts = new List<string>(coreScripts);

        var modulesDirectory = Path.Combine(scriptsRoot, "modules");
        if (Directory.Exists(modulesDirectory))
        {
            foreach (var moduleDirectory in Directory.GetDirectories(modulesDirectory)
                         .OrderBy(path => Path.GetFileName(path), StringComparer.Ordinal))
            {
                scripts.AddRange(ScriptsIn(moduleDirectory));
            }
        }

        return scripts;
    }

    private static List<string> ScriptsIn(string directory)
        => Directory.Exists(directory)
            ? Directory.GetFiles(directory, "*.sql", SearchOption.TopDirectoryOnly)
                .Where(path => path.EndsWith(".sql", StringComparison.Ordinal))
                .OrderBy(path => Path.GetFileName(path), StringComparer.Ordinal)
                .ToList()
            : [];

    private static string LocateDatabaseDirectory(params string[] segments)
    {
        for (var directory = new DirectoryInfo(AppContext.BaseDirectory); directory is not null; directory = directory.Parent)
        {
            var candidate = Path.Combine([directory.FullName, "database", .. segments]);
            if (Directory.Exists(candidate))
                return candidate;
        }

        throw new DirectoryNotFoundException(
            $"Không tìm thấy database/{string.Join('/', segments)} đi ngược từ '{AppContext.BaseDirectory}'.");
    }
}
