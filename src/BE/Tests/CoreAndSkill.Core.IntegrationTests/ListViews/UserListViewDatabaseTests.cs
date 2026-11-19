using System.Text.Json;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using NpgsqlTypes;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.ListViews;

// docs/database/schema-core.md §9.9, ADR-0134 trên PostgreSQL THẬT — chạy đúng script database/scripts/core/0010 do PostgresFixture
// áp (cùng đường runbook §3.3 bước 2): hình dạng bảng khớp §9.9, chỉ mục duy nhất chặn bản trùng CÒN SỐNG và cho qua bản đã
// xoá mềm, 23505 thật mang đúng tên mà UniqueViolations.UserListViewKey khai, hai lần ghi đầu tiên cùng khoá chồng nhau thì
// lượt sau vỡ chỉ mục đó, và CoreDbContext đọc đúng cột, đúng bộ lọc đơn vị lẫn xoá mềm.
//
// Thứ KHÔNG chứng minh: quyền của `coreandskill_app` (fixture chạy bằng `postgres`; luật M13 kiểm bằng câu nghiệm thu ở runbook
// §3.6), và đường ghi qua HTTP — lượt L3.
//
// Cần Docker daemon (PostgresFixture). Máy không có Docker: loại nhóm này bằng `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class UserListViewDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string ListKey = "core.users";
    private const string Document = """{"views":[{"id":"v-01","name":"Đã khoá"}],"defaultId":"v-01"}""";

    public Task InitializeAsync() => db.ResetAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    [Fact]
    public async Task TheTable_HasExactlyTheColumnsOfSchemaCore_9_9()
    {
        var columns = await db.QueryAsync(
            "SELECT column_name, data_type, is_nullable, character_maximum_length FROM information_schema.columns " +
            "WHERE table_schema = 'core' AND table_name = 'user_list_view' ORDER BY column_name",
            r => (Name: r.GetString(0), Type: r.GetString(1), Nullable: r.GetString(2), Length: r.IsDBNull(3) ? (int?)null : r.GetInt32(3)));

        columns.ShouldBe(
        [
            ("created_at", "timestamp with time zone", "YES", null),
            ("created_by", "character varying", "YES", 100),
            ("document", "jsonb", "NO", null),
            ("id", "uuid", "NO", null),
            ("is_deleted", "boolean", "NO", null),
            ("list_key", "character varying", "NO", 100),
            ("tenant_id", "uuid", "NO", null),
            ("updated_at", "timestamp with time zone", "YES", null),
            ("updated_by", "character varying", "YES", 100),
            ("user_id", "uuid", "NO", null),
        ]);
    }

    [Fact]
    public async Task TheTable_HasTheKeyAndOneForeignKeyToTenant_AndNoForeignKeyOnUserId()
    {
        var constraints = await db.QueryAsync(
            "SELECT c.conname, c.contype::text, c.confdeltype::text, CASE WHEN c.confrelid = 0 THEN '' ELSE c.confrelid::regclass::text END " +
            "FROM pg_constraint c WHERE c.conrelid = 'core.user_list_view'::regclass AND c.contype IN ('p', 'f', 'u', 'c', 'x') " +
            "ORDER BY c.conname",
            r => (Name: r.GetString(0), Type: r.GetString(1), OnDelete: r.GetString(2), Target: r.GetString(3)));

        constraints.ShouldBe(
        [
            ("fk_user_list_view_tenant_id", "f", "r", "core.tenant"),
            ("pk_user_list_view", "p", " ", ""),
        ]);
    }

    [Fact]
    public async Task TheOnlySecondaryIndex_IsTheSoftDeleteFilteredUniqueOnTenantUserListKey()
    {
        var indexes = await db.QueryAsync(
            "SELECT indexname, indexdef FROM pg_indexes WHERE schemaname = 'core' AND tablename = 'user_list_view' ORDER BY indexname",
            r => (Name: r.GetString(0), Definition: r.GetString(1)));

        indexes.Select(i => i.Name).ShouldBe(["pk_user_list_view", UniqueViolations.UserListViewKey], ignoreOrder: true);
        var unique = indexes.Single(i => i.Name == UniqueViolations.UserListViewKey).Definition;
        unique.ShouldContain("CREATE UNIQUE INDEX");
        unique.ShouldContain("(tenant_id, user_id, list_key)");
        unique.ShouldContain("WHERE (is_deleted = false)");
    }

    [Fact]
    public async Task TheScript_IsRecordedInTheHistory_WithItsOwnName()
    {
        var rows = await db.QueryAsync(
            "SELECT owner, length(checksum_sha256) FROM core.schema_script_history WHERE script_name = @n",
            r => (Owner: r.GetString(0), Length: r.GetInt32(1)),
            new NpgsqlParameter("n", UserListViewModelTests.ScriptName));

        rows.ShouldBe([("core", 64)]);
    }

    [Fact]
    public async Task AHandWrittenInsert_MayOmitIsDeleted_AndTheDocumentIsNotNullable()
    {
        var tenant = await InsertTenantAsync("DV-A");

        await InsertAsync(tenant, Guid.NewGuid(), ListKey, Document);
        (await db.QueryAsync("SELECT is_deleted FROM core.user_list_view", r => r.GetBoolean(0))).ShouldBe([false]);

        var thrown = await Should.ThrowAsync<PostgresException>(() => InsertAsync(tenant, Guid.NewGuid(), "core.roles", document: null));
        thrown.SqlState.ShouldBe(PostgresErrorCodes.NotNullViolation);
    }

    [Fact]
    public async Task ASecondActiveRow_ForTheSameTenantUserAndKey_IsRefused_ByTheNamedIndex()
    {
        var tenant = await InsertTenantAsync("DV-A");
        var user = Guid.NewGuid();
        await InsertAsync(tenant, user, ListKey, Document);

        var thrown = await Should.ThrowAsync<PostgresException>(() => InsertAsync(tenant, user, ListKey, "{}"));

        thrown.SqlState.ShouldBe(PostgresErrorCodes.UniqueViolation);
        thrown.ConstraintName.ShouldBe(UniqueViolations.UserListViewKey);
        UniqueViolations.IsOn(new DbUpdateException("save", thrown), UniqueViolations.UserListViewKey).ShouldBeTrue();
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(1);
    }

    [Fact]
    public async Task TheIndex_LetsThroughASoftDeletedTwin_ADifferentUser_ADifferentKey_AndADifferentTenant()
    {
        var tenantA = await InsertTenantAsync("DV-A");
        var tenantB = await InsertTenantAsync("DV-B");
        var user = Guid.NewGuid();
        await InsertAsync(tenantA, user, ListKey, Document, deleted: true);

        await InsertAsync(tenantA, user, ListKey, Document);               // bản cũ đã xoá mềm
        await InsertAsync(tenantA, Guid.NewGuid(), ListKey, Document);     // người khác, cùng khoá
        await InsertAsync(tenantA, user, "core.roles", Document);          // cùng người, khoá khác
        await InsertAsync(tenantB, user, ListKey, Document);               // đơn vị khác

        (await db.CountAsync("SELECT count(*) FROM core.user_list_view")).ShouldBe(5);
    }

    // ADR-0134 quyết định 4: hai lần ghi ĐẦU TIÊN cùng khoá. "Lượt kia" giữ một INSERT chưa commit; lượt thật phải CHỜ trên chỉ
    // mục duy nhất rồi vỡ ngay khi lượt kia commit — đúng tên chỉ mục để L2 dịch thành 409 CORE.CONCURRENCY.CONFLICT.
    [Fact]
    public async Task TwoFirstWritesOfTheSameKey_TheOneThatWaitsFailsOnTheNamedIndex_AfterTheOtherCommits()
    {
        var tenant = await InsertTenantAsync("DV-A");
        var user = Guid.NewGuid();

        await using var other = await HeldTransaction.OpenAsync(db.ConnectionString);
        await other.ExecuteOneRowAsync(InsertSql, Parameters(tenant, user, ListKey, Document, deleted: false));

        var loser = Should.ThrowAsync<PostgresException>(() => InsertAsync(tenant, user, ListKey, "{}"));
        await LockContention.WaitUntilSomeSessionWaitsOnALockAsync(db, loser);
        await other.CommitAsync();

        var thrown = await loser;
        thrown.SqlState.ShouldBe(PostgresErrorCodes.UniqueViolation);
        thrown.ConstraintName.ShouldBe(UniqueViolations.UserListViewKey);
        (await db.QueryAsync("SELECT document::text FROM core.user_list_view", r => r.GetString(0)))
            .ShouldHaveSingleItem().ShouldNotBe("{}");
    }

    [Fact]
    public async Task TheDocument_IsStoredAsJsonb_SoItComesBackSemanticallyEqual_WithUnicodeIntact()
    {
        var tenant = await InsertTenantAsync("DV-A");
        await InsertAsync(tenant, Guid.NewGuid(), ListKey, Document);

        var stored = (await db.QueryAsync("SELECT document::text FROM core.user_list_view", r => r.GetString(0))).ShouldHaveSingleItem();

        JsonSerializer.Serialize(JsonDocument.Parse(stored).RootElement)
            .ShouldBe(JsonSerializer.Serialize(JsonDocument.Parse(Document).RootElement));
        (await db.CountAsync("SELECT count(*) FROM core.user_list_view WHERE jsonb_typeof(document) = 'object'")).ShouldBe(1);
    }

    [Fact]
    public async Task TheDbContext_ReadsTheMappedColumns_OnlyOfItsOwnTenant_AndHidesSoftDeletedRows()
    {
        var tenantA = await InsertTenantAsync("DV-A");
        var tenantB = await InsertTenantAsync("DV-B");
        var user = Guid.NewGuid();
        await InsertAsync(tenantA, user, ListKey, Document);
        await InsertAsync(tenantA, user, "core.roles", Document, deleted: true);
        await InsertAsync(tenantB, user, ListKey, "{}");

        await using var context = CreateContext(tenantA);
        var rows = await context.UserListViews.AsNoTracking().ToListAsync();

        var row = rows.ShouldHaveSingleItem();
        row.TenantId.ShouldBe(tenantA);
        row.UserId.ShouldBe(user);
        row.ListKey.ShouldBe(ListKey);
        JsonDocument.Parse(row.Document).RootElement.GetProperty("defaultId").GetString().ShouldBe("v-01");
        row.IsDeleted.ShouldBeFalse();
    }

    private const string InsertSql =
        "INSERT INTO core.user_list_view (id, tenant_id, user_id, list_key, document, is_deleted) " +
        "VALUES (gen_random_uuid(), @tenant, @user, @key, @doc, @deleted)";

    private static NpgsqlParameter[] Parameters(Guid tenant, Guid user, string key, string? document, bool deleted)
        =>
        [
            new("tenant", tenant), new("user", user), new("key", key),
            new("doc", NpgsqlDbType.Jsonb) { Value = (object?)document ?? DBNull.Value },
            new("deleted", deleted),
        ];

    private async Task InsertAsync(Guid tenant, Guid user, string key, string? document, bool deleted = false)
    {
        // Thiếu `deleted` thì để cột tự điền — chỉ ca bỏ cột mới cần câu khác.
        await using var connection = new NpgsqlConnection(db.ConnectionString);
        await connection.OpenAsync();
        var sql = deleted
            ? InsertSql
            : "INSERT INTO core.user_list_view (id, tenant_id, user_id, list_key, document) " +
              "VALUES (gen_random_uuid(), @tenant, @user, @key, @doc)";
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddRange(Parameters(tenant, user, key, document, deleted).Where(p => deleted || p.ParameterName != "deleted").ToArray());
        await command.ExecuteNonQueryAsync();
    }

    private async Task<Guid> InsertTenantAsync(string code)
    {
        var id = Guid.NewGuid();
        await db.CountAsync(
            "WITH i AS (INSERT INTO core.tenant (id, code, name) VALUES (@id, @code, @code) RETURNING 1) SELECT count(*) FROM i",
            new NpgsqlParameter("id", id), new NpgsqlParameter("code", code));
        return id;
    }

    private CoreDbContext CreateContext(Guid tenantId)
    {
        var tenantContext = Substitute.For<ITenantContext>();
        tenantContext.TenantId.Returns(tenantId);
        var options = new DbContextOptionsBuilder<CoreDbContext>()
            .UseNpgsql(db.ConnectionString)
            .UseSnakeCaseNamingConvention()
            .Options;
        return new CoreDbContext(options, tenantContext);
    }
}
