using CoreAndSkill.Core.IntegrationTests.Support;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Persistence;

// Nợ B19 (ADR-0102 bảng thi công #3, ADR-0167): trên PostgreSQL thật, script của module đã được áp SAU script Core, và
// ResetAsync() dọn cả bảng dữ liệu của module. Phần thứ tự liệt kê tệp kiểm không cần Docker ở PostgresFixtureScriptOrderTests.
//
// Hợp lệ cả khi database/scripts/modules/ chưa có tệp nào: vế đối chiếu lịch sử khi đó chỉ gồm script Core (không rỗng),
// vế thứ tự đúng một cách tầm thường. Hai vế ấy chỉ đo được module khi có ít nhất một script module trên đĩa.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class ModuleScriptsAppliedDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string ProbeSchema = "probe_mod";

    public Task InitializeAsync() => db.ResetAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    // Mỗi script trên đĩa (Core + module) có ĐÚNG một dòng ở core.schema_script_history, không dòng thừa — script nào bị
    // fixture bỏ sót (hoặc áp mà không ghi lịch sử) làm tập lệch. Tên trong lịch sử là tên tệp: runbook §3.1.
    [Fact]
    public async Task EveryScriptOnDisk_CoreAndModules_IsRecordedInTheScriptHistory_AndNothingElse()
    {
        var expected = PostgresFixture.ListScriptsInApplyOrder(PostgresFixture.LocateScriptsRoot())
            .Select(path => Path.GetFileName(path))
            .ToList();

        var recorded = await db.QueryAsync("SELECT script_name FROM core.schema_script_history", r => r.GetString(0));

        expected.ShouldNotBeEmpty("chống test rỗng: ít nhất script Core phải có");
        recorded.ShouldBe(expected, ignoreOrder: true);
    }

    // Thứ tự ÁP đọc từ cột id (identity, tăng theo lần ghi): không dòng nào của script module đứng trước dòng cuối của
    // script Core. Cột applied_at không dùng được — now() là giờ BẮT ĐẦU transaction, hai script liền nhau có thể trùng.
    [Fact]
    public async Task ModuleScripts_WereAppliedAfterTheLastCoreScript()
    {
        var violations = await db.CountAsync("""
            SELECT count(*)
            FROM core.schema_script_history m
            WHERE m.owner <> 'core'
              AND m.id < (SELECT max(c.id) FROM core.schema_script_history c WHERE c.owner = 'core')
            """);

        violations.ShouldBe(0, "script module được áp TRƯỚC một script Core — nó dựa vào schema core nên phải đứng sau");
    }

    // Dò bảng dữ liệu của module: bảng ngoài schema core CÓ cột tenant_id bị xoá; bảng không có cột đó thì không (đối chứng).
    // Bảng tên `class` có trong ADR-0167 — tên ngoặc kép không được làm câu TRUNCATE hỏng. Schema tạm tự dọn ở finally, kể cả
    // khi khẳng định đỏ giữa chừng — không để bảng thừa làm các test sau trong cùng collection đọc nhầm.
    [Fact]
    public async Task ResetSql_TruncatesModuleTablesWithTenantId_AndKeepsTablesWithout_EvenForATableNamedClass()
    {
        try
        {
            await ExecuteAsync($"""
                CREATE SCHEMA {ProbeSchema};
                CREATE TABLE {ProbeSchema}."class" (id int PRIMARY KEY, tenant_id uuid NOT NULL);
                CREATE TABLE {ProbeSchema}.lesson (id int PRIMARY KEY, tenant_id uuid NOT NULL);
                CREATE TABLE {ProbeSchema}.reference_list (id int PRIMARY KEY);
                INSERT INTO {ProbeSchema}."class" VALUES (1, gen_random_uuid());
                INSERT INTO {ProbeSchema}.lesson VALUES (1, gen_random_uuid());
                INSERT INTO {ProbeSchema}.reference_list VALUES (1);
                """);

            (await db.CountAsync($"SELECT count(*) FROM {ProbeSchema}.\"class\"")).ShouldBe(1, "dữ liệu phải có trước khi xoá");

            await ExecuteAsync(await db.BuildResetSqlAsync());

            (await db.CountAsync($"SELECT count(*) FROM {ProbeSchema}.\"class\"")).ShouldBe(0);
            (await db.CountAsync($"SELECT count(*) FROM {ProbeSchema}.lesson")).ShouldBe(0);
            (await db.CountAsync($"SELECT count(*) FROM {ProbeSchema}.reference_list"))
                .ShouldBe(1, "bảng không có tenant_id không phải dữ liệu của một đơn vị — không bị xoá");
        }
        finally
        {
            await ExecuteAsync($"DROP SCHEMA IF EXISTS {ProbeSchema} CASCADE");
        }
    }

    private async Task ExecuteAsync(string sql)
    {
        await using var connection = new NpgsqlConnection(db.ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        await command.ExecuteNonQueryAsync();
    }
}
