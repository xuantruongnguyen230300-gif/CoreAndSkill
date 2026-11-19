using Npgsql;
using Testcontainers.PostgreSql;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Support;

// PostgreSQL THẬT cho lớp test của database/van-hanh/ (ADR-0136 quyết định 6, 8). Khác PostgresFixture ở hai điểm, và đó là lý do
// có một fixture riêng:
//   - container RIÊNG, không chung database với các lớp test khác — mỗi ca phá database (cấp thừa quyền, đổi chủ bảng);
//   - dựng database theo ĐƯỜNG TAY của docs/database/script-runbook.md §3.3 chứ không bằng tài khoản `postgres` thuần:
//     hai role `coreandskill_owner`/`coreandskill_app`, database chủ là owner mã UTF8 từ template0, script `database/scripts/core/*.sql`
//     chạy bằng tài khoản quản trị cụm với `SET ROLE coreandskill_owner` (ADR-0136 quyết định 4) — nên chủ bảng là owner thật.
//
// Dựng MỘT database mẫu một lần (đường tay trên), mỗi ca nhân bản nó bằng CREATE DATABASE … TEMPLATE: nhanh hơn áp lại mười script,
// và mỗi ca có database sạch cho mình. Database mẫu CHƯA cấp quyền — cấp quyền là thứ ca đang kiểm.
public sealed class OperationsDatabaseFixture : IAsyncLifetime
{
    // Cùng phiên bản với docker-compose.yml (nguồn phiên bản PostgreSQL của repo).
    private const string Image = "postgres:18";
    private const string AdminUser = "postgres";
    private const string AdminPassword = "admin-pass-for-tests";
    private const string TemplateDatabase = "coreandskill_template";

    public const string OwnerRole = "coreandskill_owner";
    public const string AppRole = "coreandskill_app";
    public const string AppPassword = "app-pass-for-tests";
    private const string OwnerPassword = "owner-pass-for-tests";

    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder(Image)
        .WithUsername(AdminUser)
        .WithPassword(AdminPassword)
        .Build();

    public async Task InitializeAsync()
    {
        await _container.StartAsync();

        // Bước 1 của runbook §3.3: hai role, rồi database rỗng của owner, ghim UTF8 và template0.
        // Mỗi câu một lần gọi psql: `-c` với nhiều câu chạy trong MỘT giao dịch, mà CREATE DATABASE không chạy trong giao dịch.
        await RunSqlOrThrowAsync("postgres", $"CREATE ROLE {OwnerRole} LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD '{OwnerPassword}'");
        await RunSqlOrThrowAsync("postgres", $"CREATE ROLE {AppRole} LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD '{AppPassword}'");
        await RunSqlOrThrowAsync("postgres", $"CREATE DATABASE {TemplateDatabase} OWNER {OwnerRole} ENCODING 'UTF8' TEMPLATE template0");

        // Bước 2: script Core theo thứ tự tên, từng tệp một lần gọi psql, dưới vai chủ.
        var scripts = Directory.GetFiles(Path.Combine(LocateDatabaseDirectory(), "scripts", "core"), "*.sql")
            .OrderBy(path => Path.GetFileName(path), StringComparer.Ordinal)
            .ToList();
        if (scripts.Count == 0)
            throw new InvalidOperationException("Không thấy script schema Core nào — database mẫu sẽ rỗng (luật T6).");

        foreach (var script in scripts)
        {
            var result = await RunFileAsync(TemplateDatabase, script, asOwner: true, stripBom: true);
            if (result.ExitCode != 0)
                throw new InvalidOperationException(
                    $"Áp '{Path.GetFileName(script)}' thất bại (psql thoát mã {result.ExitCode}): {result.Output}");
        }
    }

    public async Task DisposeAsync() => await _container.DisposeAsync();

    // Database mới, nhân bản từ database mẫu: đúng chủ, đúng mã hoá, đã áp script, CHƯA cấp quyền.
    public async Task<string> CreateDatabaseAsync()
    {
        var name = "cs_" + Guid.NewGuid().ToString("N");
        await RunSqlOrThrowAsync("postgres", $"CREATE DATABASE {name} TEMPLATE {TemplateDatabase} OWNER {OwnerRole}");
        return name;
    }

    // Hai thiết lập phiên mà cap-quyen.sql, nghiem-thu.sql đọc để biết tên role (ADR-0157 quyết định 19): `coreandskill.vai_chu`,
    // `coreandskill.vai_ung_dung`. Mặc định là hai role của fixture; giá trị null là KHÔNG chạy câu SET đó — dựng ca "thiếu thiết lập",
    // giá trị rỗng dựng ca "thiết lập rỗng". Truyền cho RunFileAsync / RunFileBytesAsync; bỏ trống thì dùng Default.
    public sealed record RoleSettings(string? Owner, string? App)
    {
        public static RoleSettings Default { get; } = new(OwnerRole, AppRole);

        public static RoleSettings None { get; } = new(null, null);

        // Mỗi câu SET là một `-c` riêng, đứng TRƯỚC `-f` — cùng phiên psql, đúng cách lệnh cài chạy.
        public IReadOnlyList<string> ToPsqlArguments()
        {
            List<string> arguments = [];
            if (Owner is not null)
                arguments.AddRange(["-c", $"SET coreandskill.vai_chu = '{Owner}'"]);
            if (App is not null)
                arguments.AddRange(["-c", $"SET coreandskill.vai_ung_dung = '{App}'"]);
            return arguments;
        }
    }

    // Chạy một tệp .sql bằng chính psql trong container, tài khoản quản trị cụm, cờ ON_ERROR_STOP — như lệnh cài sẽ gọi.
    // asOwner: thêm `-c "SET ROLE coreandskill_owner"` TRƯỚC tệp, cùng một phiên psql. Luôn chạy thêm hai câu SET tên role (roleSettings,
    // mặc định RoleSettings.Default) trước tệp. Không ném khi tệp lỗi: ca cần đọc mã thoát.
    public async Task<(long ExitCode, string Output)> RunFileAsync(
        string database, string hostPath, bool asOwner, bool stripBom = false, RoleSettings? roleSettings = null)
    {
        var bytes = await File.ReadAllBytesAsync(hostPath);
        if (stripBom && bytes is [0xEF, 0xBB, 0xBF, ..])
            bytes = bytes[3..];

        return await RunFileBytesAsync(database, bytes, Path.GetFileName(hostPath), asOwner, roleSettings);
    }

    public async Task<(long ExitCode, string Output)> RunFileBytesAsync(
        string database, byte[] content, string fileName, bool asOwner, RoleSettings? roleSettings = null)
    {
        var remotePath = $"/tmp/{Guid.NewGuid():N}-{fileName}";
        await _container.CopyAsync(content, remotePath);

        List<string> command = ["psql", "-U", AdminUser, "-d", database, "-v", "ON_ERROR_STOP=1"];
        if (asOwner)
            command.AddRange(["-c", $"SET ROLE {OwnerRole}"]);
        command.AddRange((roleSettings ?? RoleSettings.Default).ToPsqlArguments());
        command.AddRange(["-f", remotePath]);

        var result = await _container.ExecAsync(command);
        return (result.ExitCode ?? -1, result.Stdout + Environment.NewLine + result.Stderr);
    }

    // Chạy một chuỗi câu lệnh (một lần gọi psql -c) bằng tài khoản quản trị cụm, hoặc dưới vai chủ khi asOwner.
    public async Task<(long ExitCode, string Output)> RunSqlAsync(string database, string sql, bool asOwner = false)
    {
        List<string> command = ["psql", "-U", AdminUser, "-d", database, "-v", "ON_ERROR_STOP=1"];
        if (asOwner)
            command.AddRange(["-c", $"SET ROLE {OwnerRole}"]);
        command.AddRange(["-c", sql]);

        var result = await _container.ExecAsync(command);
        return (result.ExitCode ?? -1, result.Stdout + Environment.NewLine + result.Stderr);
    }

    public async Task RunSqlOrThrowAsync(string database, string sql, bool asOwner = false)
    {
        var result = await RunSqlAsync(database, sql, asOwner);
        if (result.ExitCode != 0)
            throw new InvalidOperationException($"Câu lệnh thất bại (psql thoát mã {result.ExitCode}): {result.Output}");
    }

    // Nối bằng chính tài khoản ứng dụng với mật khẩu vừa đặt — kiểm quyền THẬT, độc lập với tệp nghiệm thu.
    public async Task<NpgsqlConnection> OpenAsAppAsync(string database)
    {
        var builder = new NpgsqlConnectionStringBuilder(_container.GetConnectionString())
        {
            Database = database,
            Username = AppRole,
            Password = AppPassword,
            Pooling = false,
        };
        var connection = new NpgsqlConnection(builder.ConnectionString);
        await connection.OpenAsync();
        return connection;
    }

    // Đọc thẳng bằng tài khoản quản trị: một giá trị đơn.
    public async Task<string?> ScalarAsync(string database, string sql)
    {
        var builder = new NpgsqlConnectionStringBuilder(_container.GetConnectionString()) { Database = database, Pooling = false };
        await using var connection = new NpgsqlConnection(builder.ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        return Convert.ToString(await command.ExecuteScalarAsync());
    }

    // Đường dẫn tới một tệp dưới database/ của repo — đi ngược từ thư mục chạy test, không giả định độ sâu của bin/Debug/net10.0.
    public static string DatabasePath(params string[] segments) => Path.Combine([LocateDatabaseDirectory(), .. segments]);

    private static string LocateDatabaseDirectory()
    {
        for (var directory = new DirectoryInfo(AppContext.BaseDirectory); directory is not null; directory = directory.Parent)
        {
            var candidate = Path.Combine(directory.FullName, "database");
            if (Directory.Exists(Path.Combine(candidate, "scripts", "core")))
                return candidate;
        }

        throw new DirectoryNotFoundException($"Không tìm thấy database/scripts/core đi ngược từ '{AppContext.BaseDirectory}'.");
    }
}
