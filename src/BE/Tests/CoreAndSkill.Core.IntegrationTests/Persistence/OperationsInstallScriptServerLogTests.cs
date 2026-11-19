using CoreAndSkill.Core.IntegrationTests.Support;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Persistence;

// Core-review BE vòng 1/2, F-01: câu CREATE ROLE của database/cai-dat-db-moi.sh mang mật khẩu DẠNG RÕ tới máy chủ, nên log của máy chủ
// là chỗ thứ tư mật khẩu có thể nằm lại (ngoài tham số lệnh, tệp, lịch sử lệnh — ADR-0136 quyết định 5). Các ca dưới đây dựng cụm có
// log câu lệnh bật rồi đọc log CỦA MÁY CHỦ — OperationsInstallScriptTests chỉ kiểm đầu ra phía client.
// Mỗi ca mở bằng một CANARY: chính câu CREATE ROLE gõ thẳng (không qua lệnh cài) phải để lại mật khẩu trong log của cụm này. Canary không
// để lại thì cụm không ghi log như ca tưởng và phép "log không có mật khẩu" xanh rỗng.
// Cần Docker daemon (nhóm RequiresDocker như OperationsInstallScriptTests).
[Trait("Category", "RequiresDocker")]
public sealed class OperationsInstallScriptServerLogTests
{
    private const string OwnerPassword = "ow'ner\"pw\\x$y-OWNER";
    private const string AppPassword = "ap'p\"pw\\x$y-APP";

    // Đoạn không có dấu nháy: log ghi nháy đơn nhân đôi, nên so theo đoạn không phụ thuộc cách thoát.
    private const string OwnerCore = "pw\\x$y-OWNER";
    private const string AppCore = "pw\\x$y-APP";

    private static readonly IReadOnlyDictionary<string, string?> RolePasswords = new Dictionary<string, string?>
    {
        ["POSTGRES_OWNER_PASSWORD"] = OwnerPassword,
        ["POSTGRES_APP_PASSWORD"] = AppPassword,
    };

    [Theory]
    [InlineData("ddl")]
    [InlineData("all")]
    public async Task Install_OnClusterThatLogsStatements_LeavesNeitherRolePasswordInTheServerLog(string logStatement)
    {
        await using var cluster = await InstallScriptCluster.StartAsync("-c", $"log_statement={logStatement}");
        const string canarySecret = "canary-mat-khau-ro-ri-9137";
        await cluster.RunAdminSqlOrThrowAsync("postgres", $"CREATE ROLE canary_role LOGIN PASSWORD '{canarySecret}'");

        var result = await cluster.RunInstallAsync("ung_dung", RolePasswords);

        result.ExitCode.ShouldBe(0, result.Output);
        var log = await cluster.GetServerLogAsync();
        log.ShouldContain(canarySecret, customMessage: "canary: câu CREATE ROLE gõ thẳng phải nằm trong log — cụm không ghi log như ca tưởng");
        log.ShouldContain("CREATE DATABASE", customMessage: "canary: lệnh cài chạy trên cụm có log câu lệnh bật");
        log.ShouldNotContain(OwnerCore);
        log.ShouldNotContain(AppCore);
        log.ShouldNotContain("CREATE ROLE coreandskill_", customMessage: "câu CREATE ROLE của lệnh cài không được vào log");
    }

    // Cụm đã nạp pg_stat_statements (tham số pg_stat_statements.track_utility có thật) và cụm chưa nạp (các ca khác: tham số không tồn tại)
    // đều phải cài được — khối tắt log không được làm hỏng một trong hai.
    [Fact]
    public async Task Install_OnClusterWithPgStatStatementsLoaded_ExitsZero_AndLeavesNoPasswordInTheServerLog()
    {
        await using var cluster = await InstallScriptCluster.StartAsync(
            "-c", "shared_preload_libraries=pg_stat_statements", "-c", "log_statement=ddl");

        var result = await cluster.RunInstallAsync("ung_dung", RolePasswords);

        result.ExitCode.ShouldBe(0, result.Output);
        var log = await cluster.GetServerLogAsync();
        log.ShouldContain("CREATE DATABASE", customMessage: "canary: cụm có log câu lệnh bật");
        log.ShouldNotContain(OwnerCore);
        log.ShouldNotContain(AppCore);
    }

    // ADR-0137: `pg_stat_statements` là chỗ thứ hai máy chủ giữ câu lệnh (ngoài log). Mặc định nó ghi cả câu TIỆN ÍCH (CREATE ROLE ...
    // PASSWORD) — khối KHOI_TAT_LOG_CAU_LENH tắt `track_utility` trong phiên tạo role. Ca trên chỉ kiểm cụm có nạp nó vẫn cài được;
    // ca này ĐỌC VIEW. Canary đi trước: câu CREATE ROLE gõ thẳng (không qua lệnh cài) phải nằm trong view của cụm này, và một câu
    // thường của lệnh cài (đọc pg_database) cũng phải nằm đó — view ghi thật, nên "không có mật khẩu" không xanh rỗng.
    [Fact]
    public async Task Install_OnClusterWithPgStatStatementsLoaded_LeavesNoRolePasswordAndNoCreateRoleStatementInTheView()
    {
        await using var cluster = await InstallScriptCluster.StartAsync("-c", "shared_preload_libraries=pg_stat_statements");
        await cluster.RunAdminSqlOrThrowAsync("postgres", "CREATE EXTENSION pg_stat_statements");
        const string canarySecret = "canary-mat-khau-ro-ri-9137";
        await cluster.RunAdminSqlOrThrowAsync("postgres", $"CREATE ROLE canary_role LOGIN PASSWORD '{canarySecret}'");

        var result = await cluster.RunInstallAsync("ung_dung", RolePasswords);

        result.ExitCode.ShouldBe(0, result.Output);
        var recorded = await RecordedStatementsAsync(cluster);
        recorded.ShouldContain("CREATE ROLE canary_role", customMessage: "canary: câu CREATE ROLE gõ thẳng phải nằm trong view — track_utility mặc định bật, view không ghi như ca tưởng");
        recorded.ShouldContain("pg_database", customMessage: "canary: câu thường của lệnh cài phải nằm trong view — view không ghi traffic của lệnh cài");
        recorded.ShouldNotContain(OwnerCore);
        recorded.ShouldNotContain(AppCore);
        recorded.ShouldNotContain("CREATE ROLE coreandskill_", customMessage: "câu CREATE ROLE của lệnh cài không được vào view");
    }

    // Test phải thất bại được: cùng ca trên, nhưng bản sao của lệnh cài mà khối tắt KHÔNG còn tắt `track_utility` (đổi 'off' thành 'on').
    // Câu CREATE ROLE của lệnh cài phải hiện ra trong view. Nếu ca này xanh thì ca trên mới đỏ được khi ai đó gỡ dòng tắt.
    [Fact]
    public async Task Install_WhenTheScriptDoesNotShutOffTrackUtility_TheCreateRoleStatementShowsUpInTheView_ProvingTheViewCheckCanFail()
    {
        const string shutOff = "set_config('pg_stat_statements.track_utility', 'off', false)";
        var scriptText = await File.ReadAllTextAsync(OperationsDatabaseFixture.DatabasePath("cai-dat-db-moi.sh"));
        CountOccurrences(scriptText, shutOff).ShouldBe(1, "dòng tắt track_utility của lệnh cài không còn đúng một lần — ca này đang mutate sai chỗ");
        var mutated = scriptText.Replace(shutOff, "set_config('pg_stat_statements.track_utility', 'on', false)", StringComparison.Ordinal);

        await using var cluster = await InstallScriptCluster.StartAsync("-c", "shared_preload_libraries=pg_stat_statements");
        await cluster.RunAdminSqlOrThrowAsync("postgres", "CREATE EXTENSION pg_stat_statements");
        // Chép NGUYÊN BYTE (không BOM, giữ LF) cạnh bản gốc để lệnh tự tìm gốc repo như thường.
        await cluster.AddDatabaseFileAsync("cai-dat-db-moi-mutated.sh", new System.Text.UTF8Encoding(false).GetBytes(mutated));

        var result = await cluster.RunInstallAsync("ung_dung", RolePasswords, $"{InstallScriptCluster.WorkRoot}/database/cai-dat-db-moi-mutated.sh");

        result.ExitCode.ShouldBe(0, result.Output);
        var recorded = await RecordedStatementsAsync(cluster);
        recorded.ShouldContain("CREATE ROLE coreandskill_", customMessage: "bản sao không tắt track_utility mà view vẫn không thấy CREATE ROLE — ca kiểm view không phát hiện được gì");
        recorded.ShouldContain(OwnerCore, customMessage: "bản sao không tắt track_utility mà view không giữ mật khẩu — ca kiểm mật khẩu trong view không phát hiện được gì");
    }

    // Core-review BE vòng 2/2, F-01: cụm đặt standard_conforming_strings = off hiểu `\` trong chuỗi là ký tự thoát. Chế độ thường chỉ nhân đôi
    // nháy đơn, nên nếu lệnh cài không tự bật lại tham số này thì mật khẩu kết thúc bằng `\` làm câu lỗi (thông điệp lỗi vào log kèm mật khẩu),
    // còn `\` ở giữa bị nuốt âm thầm (role tạo xong với mật khẩu khác).
    [Fact]
    public async Task Install_OnClusterWithStandardConformingStringsOff_StoresBackslashPasswordsIntact_AndLeavesNoneInTheServerLog()
    {
        await using var cluster = await InstallScriptCluster.StartAsync(
            "-c", "standard_conforming_strings=off", "-c", "log_statement=all");
        const string midBackslash = "ow'ner\"pw\\x$y-SCS";   // `\` ở giữa
        const string midCore = "pw\\x$y-SCS";
        const string trailingBackslash = "bimat-scs-5521\\";  // `\` ở cuối
        const string trailingCore = "bimat-scs-5521";
        // Canary: câu CREATE ROLE gõ thẳng cùng literal phải để lại dấu trong log của cụm này (log_statement = all thật sự ghi).
        await cluster.RunAdminSqlOrThrowAsync("postgres", "CREATE ROLE canary_role LOGIN PASSWORD 'canary''pw\\x$y-SCS'");

        var result = await cluster.RunInstallAsync("ung_dung", new Dictionary<string, string?>
        {
            ["POSTGRES_OWNER_PASSWORD"] = midBackslash,
            ["POSTGRES_APP_PASSWORD"] = trailingBackslash,
        });

        result.ExitCode.ShouldBe(0, result.Output);
        await using (await cluster.OpenAsync("ung_dung", "coreandskill_owner", midBackslash)) { }
        await using (await cluster.OpenAsync("ung_dung", "coreandskill_app", trailingBackslash)) { }
        var log = await cluster.GetServerLogAsync();
        log.ShouldContain(midCore, customMessage: "canary: câu CREATE ROLE gõ thẳng phải nằm trong log — cụm không ghi log như ca tưởng");
        CountOccurrences(log, midCore).ShouldBe(1, "mật khẩu chỉ được nằm trong log ở lần gõ thẳng của canary");
        log.ShouldNotContain(trailingCore);
        log.ShouldNotContain("CREATE ROLE coreandskill_", customMessage: "câu CREATE ROLE của lệnh cài không được vào log");
    }

    // CREATE ROLE bị máy chủ từ chối (passwordcheck: mật khẩu chứa tên role): cấu hình mặc định log_min_error_statement = error in nguyên
    // câu lệnh ở dòng STATEMENT: — đường rò thứ hai, không cần log_statement.
    [Fact]
    public async Task Install_WhenCreateRoleIsRejectedByTheServer_ExitsOne_AndTheErrorLogDoesNotRepeatThePassword()
    {
        await using var cluster = await InstallScriptCluster.StartAsync("-c", "shared_preload_libraries=passwordcheck");
        const string rejectedPassword = "coreandskill_owner-bi-tu-choi-4821";
        const string rejectedCore = "bi-tu-choi-4821";
        // Canary: gõ thẳng cùng câu bị từ chối (role không được tạo) — câu lỗi kèm mật khẩu phải vào log đúng một lần.
        var canary = await cluster.RunAdminSqlAsync("postgres", $"CREATE ROLE coreandskill_owner LOGIN PASSWORD '{rejectedPassword}'");
        canary.ExitCode.ShouldNotBe(0, "canary: passwordcheck phải từ chối mật khẩu chứa tên role — extension không nạp thì ca không thử gì");

        var result = await cluster.RunInstallAsync("ung_dung", new Dictionary<string, string?>
        {
            ["POSTGRES_OWNER_PASSWORD"] = rejectedPassword,
            ["POSTGRES_APP_PASSWORD"] = AppPassword,
        });

        result.ExitCode.ShouldBe(1, result.Output);
        result.Output.ShouldContain("không tạo được role coreandskill_owner");
        result.Output.ShouldNotContain(rejectedCore);
        var log = await cluster.GetServerLogAsync();
        CountOccurrences(log, rejectedCore).ShouldBe(1, "mật khẩu chỉ được nằm trong log ở lần gõ thẳng của canary");
    }

    // Phải tạo role mà tài khoản quản trị không phải superuser: không chặn được log máy chủ nên lệnh dừng TRƯỚC mọi lệnh ghi.
    [Fact]
    public async Task Install_WhenTheAppRoleMustBeCreatedByANonSuperuserAdmin_ExitsTwo_AndWritesNothing()
    {
        await using var cluster = await InstallScriptCluster.StartAsync();
        await cluster.RunAdminSqlOrThrowAsync("postgres", "CREATE ROLE coreandskill_owner LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD 'x'");
        // Đăng nhập được, đổi vai được sang chủ (thành viên), có CREATEDB và CREATEROLE — chỉ thiếu superuser.
        await cluster.RunAdminSqlOrThrowAsync("postgres", "CREATE ROLE quan_tri_vua LOGIN CREATEDB CREATEROLE PASSWORD 'vua'");
        await cluster.RunAdminSqlOrThrowAsync("postgres", "GRANT coreandskill_owner TO quan_tri_vua");

        var result = await cluster.RunInstallAsync("ung_dung",
            new Dictionary<string, string?> { ["PGADMIN"] = "quan_tri_vua", ["PGPASSWORD"] = "vua", ["POSTGRES_APP_PASSWORD"] = AppPassword });

        result.ExitCode.ShouldBe(2, result.Output);
        result.Output.ShouldContain("TỪ CHỐI");
        result.Output.ShouldContain("không phải superuser");
        result.Output.ShouldContain("Chưa ghi gì");
        (await cluster.ScalarAsync("postgres", "SELECT count(*) FROM pg_roles WHERE rolname = 'coreandskill_app'")).ShouldBe("0");
        (await cluster.ScalarAsync("postgres", "SELECT count(*) FROM pg_database WHERE datname = 'ung_dung'")).ShouldBe("0");
    }

    // Toàn bộ văn bản câu lệnh mà view pg_stat_statements đang giữ (mọi database, mọi tài khoản) — đọc bằng tài khoản quản trị.
    private static async Task<string> RecordedStatementsAsync(InstallScriptCluster cluster)
        => await cluster.ScalarAsync("postgres", "SELECT coalesce(string_agg(query, E'\\n'), '') FROM pg_stat_statements") ?? string.Empty;

    private static int CountOccurrences(string text, string needle)
    {
        var count = 0;
        for (var index = text.IndexOf(needle, StringComparison.Ordinal); index >= 0; index = text.IndexOf(needle, index + needle.Length, StringComparison.Ordinal))
            count++;
        return count;
    }
}
