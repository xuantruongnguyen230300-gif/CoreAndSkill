using Npgsql;
using Testcontainers.PostgreSql;

namespace CoreAndSkill.Core.IntegrationTests.Support;

// Một CỤM PostgreSQL TRỐNG, riêng cho từng ca, để chạy chính database/cai-dat-db-moi.sh bằng bash thật (ADR-0136 quyết định 8).
//
// Vì sao một container cho mỗi ca, không dùng chung như OperationsDatabaseFixture: lệnh cài TẠO role, và role là trạng thái
// cấp CỤM. Ca "database có sẵn một bảng thì không tạo role nào" và ca "role đã có thì giữ nguyên mật khẩu" đòi một cụm chưa có role
// của Core; hai ca chạy chung cụm thì ca sau thừa hưởng role của ca trước và không còn kiểm được gì.
//
// Thư mục database/ của repo được chép NGUYÊN BYTE vào /work/database trong container (không chuẩn hoá xuống dòng): bash không đọc được
// CRLF, và .gitattributes ép LF cho database/**/*.sh — checkout sai xuống dòng thì ca đỏ, đúng như người cài sẽ gặp.
// Lệnh chạy bằng tài khoản quản trị `postgres` nối qua TCP tới địa chỉ KHÔNG PHẢI loopback của chính container, mật khẩu từ PGPASSWORD —
// đúng chế độ thường. Không dùng localhost: image postgres đặt `trust` cho loopback, nên mật khẩu sai vẫn vào được và mọi ca về mật khẩu
// (kể cả "mật khẩu vừa đặt đăng nhập được") sẽ xanh rỗng; địa chỉ container rơi vào dòng scram-sha-256 của pg_hba.conf.
public sealed class InstallScriptCluster : IAsyncDisposable
{
    // Cùng phiên bản với docker-compose.yml (nguồn phiên bản PostgreSQL của repo) — như OperationsDatabaseFixture.
    private const string Image = "postgres:18";
    public const string AdminUser = "postgres";
    public const string AdminPassword = "admin-pass-for-install-tests";

    public const string WorkRoot = "/work";
    public const string InstallScriptPath = WorkRoot + "/database/cai-dat-db-moi.sh";

    private string _hostAddress = "";

    private readonly PostgreSqlContainer _container;

    // postgresArgs: tham số dòng lệnh của máy chủ (vd "-c", "log_statement=ddl") — dựng cụm có log câu lệnh bật.
    private InstallScriptCluster(string[] postgresArgs)
    {
        var builder = new PostgreSqlBuilder(Image)
            .WithUsername(AdminUser)
            .WithPassword(AdminPassword);
        if (postgresArgs.Length > 0)
            builder = builder.WithCommand(postgresArgs);
        _container = builder.Build();
    }

    public static async Task<InstallScriptCluster> StartAsync(params string[] postgresArgs)
    {
        var cluster = new InstallScriptCluster(postgresArgs);
        await cluster._container.StartAsync();
        var address = await cluster._container.ExecAsync(["hostname", "-i"]);
        cluster._hostAddress = address.Stdout.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).FirstOrDefault()
            ?? throw new InvalidOperationException($"Không đọc được địa chỉ của container: {address.Stderr}");
        await cluster.CopyDatabaseDirectoryAsync();
        return cluster;
    }

    public async ValueTask DisposeAsync() => await _container.DisposeAsync();

    // Toàn bộ log của máy chủ Postgres (stdout + stderr của container) — kiểm "mật khẩu không nằm lại trong log máy chủ".
    public async Task<string> GetServerLogAsync()
    {
        var logs = await _container.GetLogsAsync();
        return logs.Stdout + Environment.NewLine + logs.Stderr;
    }

    // Số tệp script schema mà lệnh cài phải áp, đếm từ THƯ MỤC của repo — không phải một hằng.
    public static int CountSchemaScripts()
    {
        var scripts = Path.Combine(OperationsDatabaseFixture.DatabasePath(), "scripts");
        var core = Directory.GetFiles(Path.Combine(scripts, "core"), "*.sql").Length;
        var modules = Directory.Exists(Path.Combine(scripts, "modules"))
            ? Directory.GetDirectories(Path.Combine(scripts, "modules")).Sum(dir => Directory.GetFiles(dir, "*.sql").Length)
            : 0;
        return core + modules;
    }

    // Thêm (hoặc ghi đè) một tệp dưới /work/database của container — dựng ca "thêm một script module".
    public async Task AddDatabaseFileAsync(string relativePathUnderDatabase, byte[] content)
        => await AddFileAsync($"{WorkRoot}/database/{relativePathUnderDatabase}", content);

    public async Task AddFileAsync(string pathInContainer, byte[] content)
        => await _container.CopyAsync(content, pathInContainer);

    // Một lệnh bất kỳ trong container (không qua shell của test) — dựng đầu vào của ca.
    public async Task<(long ExitCode, string Output)> ExecAsync(params string[] command)
    {
        var result = await _container.ExecAsync(command);
        return (result.ExitCode ?? -1, result.Stdout + Environment.NewLine + result.Stderr);
    }

    // Chạy `bash database/cai-dat-db-moi.sh` với môi trường mặc định của chế độ thường; `overrides` ghi đè từng biến, giá trị null là GỠ biến.
    public async Task<(long ExitCode, string Output)> RunInstallAsync(string database, IReadOnlyDictionary<string, string?>? overrides = null, string scriptPath = InstallScriptPath)
    {
        var environment = new Dictionary<string, string?>
        {
            ["PGHOST"] = _hostAddress,
            ["PGADMIN"] = AdminUser,
            ["PGPASSWORD"] = AdminPassword,
            ["PGDATABASE"] = database,
        };
        foreach (var (name, value) in overrides ?? new Dictionary<string, string?>())
            environment[name] = value;

        // `env -u` gỡ biến khỏi môi trường của tiến trình con; `env NAME=value` đặt biến — không qua shell nên không có chuyện thoát ký tự.
        // Thứ tự: mọi `--unset` TRƯỚC mọi `NAME=value` — env dừng đọc tuỳ chọn ở tham số đầu không phải tuỳ chọn.
        List<string> command = ["env"];
        command.AddRange(environment.Where(e => e.Value is null).Select(e => $"--unset={e.Key}"));
        command.AddRange(environment.Where(e => e.Value is not null).Select(e => $"{e.Key}={e.Value}"));
        command.AddRange(["/bin/bash", scriptPath]); // đường tuyệt đối: ca "thiếu psql" đổi PATH

        var result = await _container.ExecAsync(command);
        return (result.ExitCode ?? -1, result.Stdout + Environment.NewLine + result.Stderr);
    }

    // Chạy lệnh bootstrap THẬT: `dotnet CoreAndSkill.Api.dll core bootstrap` — tiến trình con, đúng điểm vào mà người cài gọi
    // (docs/database/script-runbook.md §3.3 bước 5) —, nối vào database trong container bằng chuỗi kết nối của `coreandskill_app`
    // (mật khẩu `appPassword`), KHÔNG bằng tài khoản quản trị. Cấu hình đi qua biến môi trường (khoá Core:Bootstrap:* → Core__Bootstrap__*).
    // Chạy ở môi trường Production: không đọc appsettings.Development.json, nên mọi khoá cần có đều do ca khai ở đây.
    // Các assembly của host nằm cạnh assembly test: project test tham chiếu CoreAndSkill.Api nên build chép host (dll, deps.json,
    // runtimeconfig.json, appsettings.json) vào thư mục chạy test.
    // `overrides`: ghi đè từng biến môi trường, giá trị null là GỠ biến.
    public async Task<(int ExitCode, string Output)> RunBootstrapAsync(
        string database,
        string appPassword,
        IReadOnlyDictionary<string, string?>? overrides = null,
        string appRole = OperationsDatabaseFixture.AppRole)
    {
        var connection = new NpgsqlConnectionStringBuilder(_container.GetConnectionString())
        {
            Database = database,
            Username = appRole,
            Password = appPassword,
            Pooling = false,
        };
        var fileRoot = Directory.CreateTempSubdirectory("coreandskill-bootstrap-files-");

        try
        {
            var environment = new Dictionary<string, string?>
            {
                ["ASPNETCORE_ENVIRONMENT"] = "Production",
                ["DOTNET_ENVIRONMENT"] = "Production",
                ["ConnectionStrings__Core"] = connection.ConnectionString,
                ["Core__File__RootPath"] = fileRoot.FullName,
                ["Core__Auth__AllowedOrigins__0"] = "https://localhost:4200",
                ["Core__Bootstrap__SystemTenantCode"] = BootstrapValues.SystemTenantCode,
                ["Core__Bootstrap__SystemTenantName"] = "Đơn vị hệ thống thử",
                ["Core__Bootstrap__FirstTenantCode"] = BootstrapValues.FirstTenantCode,
                ["Core__Bootstrap__FirstTenantName"] = "Đơn vị nghiệp vụ thử",
                ["Core__Bootstrap__OperatorUserName"] = "van_hanh_thu",
                ["Core__Bootstrap__OperatorPassword"] = "VanHanhThu123",
                ["Core__Bootstrap__OperatorEmail"] = "van-hanh@he-thong.example.com",
                ["Core__Bootstrap__AdminUserName"] = "quan_tri_thu",
                ["Core__Bootstrap__AdminPassword"] = "QuanTriThu123",
                ["Core__Bootstrap__AdminEmail"] = "quan-tri@don-vi.example.com",
            };
            foreach (var (name, value) in overrides ?? new Dictionary<string, string?>())
                environment[name] = value;

            var start = new System.Diagnostics.ProcessStartInfo("dotnet")
            {
                WorkingDirectory = AppContext.BaseDirectory,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                StandardOutputEncoding = System.Text.Encoding.UTF8,
                StandardErrorEncoding = System.Text.Encoding.UTF8,
                UseShellExecute = false,
            };
            start.ArgumentList.Add(Path.Combine(AppContext.BaseDirectory, "CoreAndSkill.Api.dll"));
            start.ArgumentList.Add("core");
            start.ArgumentList.Add("bootstrap");
            foreach (var (name, value) in environment)
            {
                if (value is null)
                    start.Environment.Remove(name);
                else
                    start.Environment[name] = value;
            }

            using var process = System.Diagnostics.Process.Start(start)
                ?? throw new InvalidOperationException("Không khởi động được tiến trình dotnet cho lệnh bootstrap.");
            var stdout = process.StandardOutput.ReadToEndAsync();
            var stderr = process.StandardError.ReadToEndAsync();

            using var timeout = new CancellationTokenSource(TimeSpan.FromMinutes(3));
            try
            {
                await process.WaitForExitAsync(timeout.Token);
            }
            catch (OperationCanceledException)
            {
                process.Kill(entireProcessTree: true);
                throw new TimeoutException($"Lệnh bootstrap chạy quá 3 phút. Đầu ra tới lúc đó: {await stdout}{await stderr}");
            }

            return (process.ExitCode, await stdout + Environment.NewLine + await stderr);
        }
        finally
        {
            fileRoot.Delete(recursive: true);
        }
    }

    // Giá trị mã đơn vị của lệnh bootstrap thử — để ca đối chiếu với dòng đọc từ database.
    public static class BootstrapValues
    {
        public const string SystemTenantCode = "HETHONGTHU";
        public const string FirstTenantCode = "DONVITHU";
    }

    // Một tệp .sql dưới /work/database của container, chạy bằng psql của container: tài khoản quản trị cụm, `SET ROLE <role chủ>` rồi hai
    // câu SET thiết lập phiên mang tên role (coreandskill.vai_chu, coreandskill.vai_ung_dung — ADR-0157 quyết định 19) trong CÙNG phiên —
    // đúng cách lệnh cài chạy nghiem-thu.sql (hàm `chu` của cai-dat-db-moi.sh). Mặc định là hai role mặc định của Core; ca cài với tên
    // role riêng truyền tên đó.
    public async Task<(long ExitCode, string Output)> RunFileAsOwnerAsync(
        string database,
        string pathInContainer,
        string ownerRole = OperationsDatabaseFixture.OwnerRole,
        string appRole = OperationsDatabaseFixture.AppRole)
    {
        var result = await _container.ExecAsync(
        [
            "psql", "-U", AdminUser, "-d", database, "-v", "ON_ERROR_STOP=1",
            "-c", $"SET ROLE {ownerRole}",
            "-c", $"SET coreandskill.vai_chu = '{ownerRole}'",
            "-c", $"SET coreandskill.vai_ung_dung = '{appRole}'",
            "-f", pathInContainer,
        ]);
        return (result.ExitCode ?? -1, result.Stdout + Environment.NewLine + result.Stderr);
    }

    // psql của container, tài khoản quản trị, một lần gọi một câu — chuẩn bị đầu vào của ca (không phải thứ đang kiểm).
    public async Task<(long ExitCode, string Output)> RunAdminSqlAsync(string database, string sql)
    {
        var result = await _container.ExecAsync(["psql", "-U", AdminUser, "-d", database, "-v", "ON_ERROR_STOP=1", "-c", sql]);
        return (result.ExitCode ?? -1, result.Stdout + Environment.NewLine + result.Stderr);
    }

    public async Task RunAdminSqlOrThrowAsync(string database, string sql)
    {
        var result = await RunAdminSqlAsync(database, sql);
        if (result.ExitCode != 0)
            throw new InvalidOperationException($"Câu lệnh chuẩn bị thất bại (psql thoát mã {result.ExitCode}): {result.Output}");
    }

    public async Task<(long ExitCode, string Output)> RunAdminFileAsync(string database, string pathInContainer)
    {
        var result = await _container.ExecAsync(["psql", "-U", AdminUser, "-d", database, "-v", "ON_ERROR_STOP=1", "-f", pathInContainer]);
        return (result.ExitCode ?? -1, result.Stdout + Environment.NewLine + result.Stderr);
    }

    // Tìm một chuỗi trong các thư mục của container: số tệp chứa nó (0 = không đâu có). Dùng để kiểm "mật khẩu không vào tệp".
    public async Task<int> CountFilesContainingAsync(string needle, params string[] directories)
    {
        var result = await _container.ExecAsync(["grep", "-rlsF", "--", needle, .. directories]);
        return result.Stdout.Split('\n', StringSplitOptions.RemoveEmptyEntries).Length;
    }

    public async Task<string?> ScalarAsync(string database, string sql)
    {
        await using var connection = await OpenAsync(database, AdminUser, AdminPassword);
        await using var command = new NpgsqlCommand(sql, connection);
        return Convert.ToString(await command.ExecuteScalarAsync());
    }

    // Nối bằng một tài khoản và mật khẩu cụ thể — kiểm độc lập với bash, bằng Npgsql.
    public async Task<NpgsqlConnection> OpenAsync(string database, string user, string password)
    {
        var builder = new NpgsqlConnectionStringBuilder(_container.GetConnectionString())
        {
            Database = database,
            Username = user,
            Password = password,
            Pooling = false,
        };
        var connection = new NpgsqlConnection(builder.ConnectionString);
        await connection.OpenAsync();
        return connection;
    }

    // Chép mọi tệp dưới database/ của repo vào /work/database của container, nguyên byte.
    private async Task CopyDatabaseDirectoryAsync()
    {
        var databaseDirectory = OperationsDatabaseFixture.DatabasePath();
        foreach (var file in Directory.EnumerateFiles(databaseDirectory, "*", SearchOption.AllDirectories))
        {
            var relative = Path.GetRelativePath(databaseDirectory, file).Replace('\\', '/');
            await _container.CopyAsync(await File.ReadAllBytesAsync(file), $"{WorkRoot}/database/{relative}");
        }
    }
}
