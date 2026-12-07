using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Cơ chế nền chạy trên PostgreSQL THẬT, qua mô hình canary (CanaryModel.cs) — module chưa có bảng thật. DATABASE RIÊNG của lớp này (CREATE DATABASE trong container
// của PostgresFixture), nên không đụng bảng nào của hai bộ test khác và PostgresFixture.ResetAsync không xoá nhầm. Cần Docker daemon.
// Máy không có: `--filter "Category!=RequiresDocker"`.
//
// Phủ: ADR-0179 quyết định 7 ca d (người dùng liên kết chỉ thấy dòng của hộ mình; nhân viên thấy tất cả; mở theo id dòng hộ khác ra không có; ghi hộ khác) —
// cho từng kiểu entity của bộ lọc; ADR-0178 quyết định 7 (hai index duy nhất của bảng danh mục, ràng buộc source ↔ library_key) và quyết định 8 (thua ca đua
// library_key thì nhận false, bộ theo dõi sạch).
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class CanaryDatabaseTests(PostgresFixture postgres) : IAsyncLifetime
{
    private static readonly Guid Tenant = Guid.NewGuid();
    private static readonly Guid OtherTenant = Guid.NewGuid();
    private static readonly Guid H1 = Guid.NewGuid();
    private static readonly Guid H2 = Guid.NewGuid();
    private static readonly Guid G1 = Guid.NewGuid();
    private static readonly Guid G2 = Guid.NewGuid();

    private string _connectionString = string.Empty;
    private string _databaseName = string.Empty;

    public async Task InitializeAsync()
    {
        _databaseName = "nn_canary_" + Guid.NewGuid().ToString("N")[..12];

        await using (var admin = new NpgsqlConnection(postgres.ConnectionString))
        {
            await admin.OpenAsync();
            await using var create = new NpgsqlCommand($"CREATE DATABASE {_databaseName}", admin);
            await create.ExecuteNonQueryAsync();
        }

        _connectionString = new NpgsqlConnectionStringBuilder(postgres.ConnectionString) { Database = _databaseName, Pooling = false }.ConnectionString;

        // Cột danh mục mang collation `core.vi_vn` (luật E25). EF bao nháy kép CẢ tên có schema (`COLLATE "core.vi_vn"`; migration của trung-tam sửa tay thành
        // `COLLATE core.vi_vn` khi viết script) nên EnsureCreated tìm một collation tên chứa dấu chấm — dựng đúng tên đó ở DATABASE RIÊNG.
        await using (var connection = new NpgsqlConnection(_connectionString))
        {
            await connection.OpenAsync();
            await using var command = new NpgsqlCommand(
                "CREATE COLLATION \"core.vi_vn\" (provider = icu, locale = 'vi-VN', deterministic = true);", connection);
            await command.ExecuteNonQueryAsync();
        }

        await using var db = NewContext(Scopes.Unrestricted(), Tenant);
        await db.Database.EnsureCreatedAsync();
        await SeedAsync(db);
    }

    public async Task DisposeAsync()
    {
        await using var admin = new NpgsqlConnection(postgres.ConnectionString);
        await admin.OpenAsync();
        await using var drop = new NpgsqlCommand($"DROP DATABASE IF EXISTS {_databaseName} WITH (FORCE)", admin);
        await drop.ExecuteNonQueryAsync();
    }

    private CanaryDbContext NewContext(CoreAndSkill.Modules.NongNghiep.Application.Households.IHouseholdScope scope, Guid tenant)
        => new(
            CanaryOptions.For(_connectionString),
            Scopes.Tenant(tenant),
            scope);

    // Đơn vị: hai hộ H1, H2 thuộc hai nhóm G1, G2. Mỗi kiểu entity có dòng của CẢ HAI hộ; nhật ký còn một dòng không chủ thể (HouseholdId null).
    // Thêm một đơn vị KHÁC để chắc bộ lọc đơn vị vẫn chạy cùng bộ lọc phạm vi.
    private static async Task SeedAsync(CanaryDbContext db)
    {
        db.Households.AddRange(
            new CanaryHousehold { Id = H1, TenantId = Tenant, Name = "Hộ 1" },
            new CanaryHousehold { Id = H2, TenantId = Tenant, Name = "Hộ 2" },
            new CanaryHousehold { TenantId = OtherTenant, Name = "Hộ đơn vị khác" });
        db.Groups.AddRange(
            new CanaryGroup { Id = G1, TenantId = Tenant, Name = "Nhóm 1" },
            new CanaryGroup { Id = G2, TenantId = Tenant, Name = "Nhóm 2" });
        db.Plots.AddRange(
            new CanaryPlot { TenantId = Tenant, HouseholdId = H1, Name = "Vườn H1-a" },
            new CanaryPlot { TenantId = Tenant, HouseholdId = H1, Name = "Vườn H1-b" },
            new CanaryPlot { TenantId = Tenant, HouseholdId = H2, Name = "Vườn H2" },
            new CanaryPlot { TenantId = OtherTenant, HouseholdId = H1, Name = "Vườn đơn vị khác" });
        db.Journals.AddRange(
            new CanaryJournal { TenantId = Tenant, HouseholdId = H1, Title = "Nhật ký H1" },
            new CanaryJournal { TenantId = Tenant, HouseholdId = H2, Title = "Nhật ký H2" },
            new CanaryJournal { TenantId = Tenant, HouseholdId = null, Title = "Nhật ký không chủ thể" });
        db.Seasons.AddRange(
            new CanarySeason { TenantId = Tenant, ProductionGroupId = G1, Name = "Mùa vụ G1" },
            new CanarySeason { TenantId = Tenant, ProductionGroupId = G2, Name = "Mùa vụ G2" });
        db.Catalogs.AddRange(
            CanaryCatalog.Create(Tenant, "LUA", "Lúa").Value,
            CanaryCatalog.Create(Tenant, "NGO", "Ngô").Value);

        await db.SaveChangesAsync();
    }

    // ---- Ca d: người dùng liên kết chỉ thấy hộ mình, nhân viên thấy cả hai ---------------------------------------------------------------------

    [Fact]
    public async Task Staff_Unrestricted_SeesEveryRowOfTheTenant()
    {
        await using var db = NewContext(Scopes.Unrestricted(), Tenant);

        (await db.Plots.Select(p => p.Name).ToListAsync()).Order().ShouldBe(["Vườn H1-a", "Vườn H1-b", "Vườn H2"]);
        (await db.Journals.CountAsync()).ShouldBe(3, "gồm cả dòng HouseholdId null khi không giới hạn");
        (await db.Seasons.CountAsync()).ShouldBe(2);
        (await db.Households.CountAsync()).ShouldBe(2, "bộ lọc đơn vị vẫn chạy: hộ của đơn vị khác không lọt");
        (await db.Groups.CountAsync()).ShouldBe(2);
        (await db.Catalogs.CountAsync()).ShouldBe(2);
    }

    [Fact]
    public async Task LinkedUser_SeesOnlyTheRowsOfTheirOwnHousehold_AndGroup()
    {
        await using var db = NewContext(Scopes.Restricted(H1, G1), Tenant);

        (await db.Plots.Select(p => p.Name).ToListAsync()).Order().ShouldBe(["Vườn H1-a", "Vườn H1-b"]);
        (await db.Journals.Select(j => j.Title).ToListAsync()).ShouldBe(["Nhật ký H1"], "dòng HouseholdId null bị ẩn khi giới hạn");
        (await db.Seasons.Select(s => s.Name).ToListAsync()).ShouldBe(["Mùa vụ G1"]);
        (await db.Households.Select(h => h.Id).ToListAsync()).ShouldBe([H1]);
        (await db.Groups.Select(g => g.Id).ToListAsync()).ShouldBe([G1]);
    }

    [Fact]
    public async Task LinkedUser_StillSeesTheWholeCatalog_ByRole_NotByHousehold()
    {
        await using var db = NewContext(Scopes.Restricted(H1, G1), Tenant);

        (await db.Catalogs.CountAsync()).ShouldBe(2, "danh mục không có chủ thể nông hộ (NH-BR-12)");
    }

    [Fact]
    public async Task LinkedUser_OpeningARowOfAnotherHouseholdById_FindsNothing_LikeNotFound()
    {
        Guid otherPlot;
        await using (var staff = NewContext(Scopes.Unrestricted(), Tenant))
            otherPlot = (await staff.Plots.SingleAsync(p => p.HouseholdId == H2)).Id;

        await using var db = NewContext(Scopes.Restricted(H1, G1), Tenant);

        (await db.Plots.SingleOrDefaultAsync(p => p.Id == otherPlot)).ShouldBeNull();
    }

    [Fact]
    public async Task LinkedUser_OpeningAnotherHouseholdItself_FindsNothing()
    {
        await using var db = NewContext(Scopes.Restricted(H1, G1), Tenant);

        (await db.Households.SingleOrDefaultAsync(h => h.Id == H2)).ShouldBeNull();
        (await db.Groups.SingleOrDefaultAsync(g => g.Id == G2)).ShouldBeNull();
    }

    [Fact]
    public async Task TheNamedBypass_IgnoresOnlyTheHouseholdFilter_NotTheTenantNorSoftDeleteFilters()
    {
        await using var db = NewContext(Scopes.Restricted(H1, G1), Tenant);

        var all = await db.Plots.IgnoreQueryFilters([HouseholdScopeFilters.FilterKey]).Select(p => p.Name).ToListAsync();

        // Bỏ phạm vi nông hộ nhưng KHÔNG bỏ bộ lọc đơn vị: không có 'Vườn đơn vị khác'.
        all.Order().ShouldBe(["Vườn H1-a", "Vườn H1-b", "Vườn H2"]);
    }

    [Fact]
    public async Task ASoftDeletedRow_StaysHidden_EvenToStaff()
    {
        await using (var db = NewContext(Scopes.Unrestricted(), Tenant))
        {
            var plot = await db.Plots.FirstAsync(p => p.Name == "Vườn H2");
            plot.IsDeleted = true;
            await db.SaveChangesAsync();
        }

        await using var staff = NewContext(Scopes.Unrestricted(), Tenant);
        (await staff.Plots.CountAsync(p => p.HouseholdId == H2)).ShouldBe(0);
    }

    [Fact]
    public async Task ARestrictedWriteForAnotherHousehold_CannotBeReadBackByThatUser()
    {
        // Phần "ghi hộ khác ra 404" là việc của handler (ADR-0179 quyết định 5.1): tham chiếu trong yêu cầu tra QUA bộ lọc nên hộ khác là không tồn tại.
        await using var db = NewContext(Scopes.Restricted(H1, G1), Tenant);

        (await db.Households.AnyAsync(h => h.Id == H2)).ShouldBeFalse("handler tra hộ trong yêu cầu qua bộ lọc → không thấy → 404 NONGNGHIEP.HOUSEHOLD.NOT_FOUND");
    }

    // ---- Bảng danh mục: hai index duy nhất, ràng buộc source ↔ library_key -------------------------------------------------------------------------

    private static string? ConstraintOf(DbUpdateException ex) => (ex.InnerException as PostgresException)?.ConstraintName;

    [Fact]
    public async Task Code_IsUniquePerTenant_IgnoringCase_AndTrimming()
    {
        await using var db = NewContext(Scopes.Unrestricted(), Tenant);
        // `LUA` đã có (gieo ở SeedAsync). " lua " cắt khoảng trắng thành `lua`, CodeKey `LUA` — trùng dù khác hoa thường.
        db.Catalogs.Add(CanaryCatalog.Create(Tenant, " lua ", "Trùng LUA").Value);

        var ex = await Should.ThrowAsync<DbUpdateException>(() => db.SaveChangesAsync());
        ConstraintOf(ex).ShouldBe("ux_canary_catalog_tenant_code_active");
    }

    [Fact]
    public async Task Code_CanBeReused_ByAnotherTenant_AndAfterASoftDelete()
    {
        await using (var other = NewContext(Scopes.Unrestricted(), OtherTenant))
        {
            other.Catalogs.Add(CanaryCatalog.Create(OtherTenant, "LUA", "Lúa của đơn vị khác").Value);
            await other.SaveChangesAsync();
        }

        await using var db = NewContext(Scopes.Unrestricted(), Tenant);
        var lua = await db.Catalogs.SingleAsync(c => c.Code == "LUA");
        lua.Remove();
        await db.SaveChangesAsync();

        db.Catalogs.Add(CanaryCatalog.Create(Tenant, "LUA", "Lúa dùng lại mã").Value);
        await Should.NotThrowAsync(() => db.SaveChangesAsync());
    }

    [Fact]
    public async Task Name_MayBeDuplicated_ChBr06()
    {
        await using var db = NewContext(Scopes.Unrestricted(), Tenant);
        db.Catalogs.Add(CanaryCatalog.Create(Tenant, "LUA2", "Lúa").Value);

        await Should.NotThrowAsync(() => db.SaveChangesAsync());
    }

    [Fact]
    public async Task LibraryKey_IsUniquePerTenant_AmongLiveRows_AndTheSoftDeleteFreesIt()
    {
        await using var db = NewContext(Scopes.Unrestricted(), Tenant);

        var first = CanaryCatalog.Create(Tenant, "M1", "Mẫu 1").Value;
        first.MarkInherited("crop-species/lua").IsSuccess.ShouldBeTrue();
        db.Catalogs.Add(first);
        await db.SaveChangesAsync();

        var second = CanaryCatalog.Create(Tenant, "M2", "Mẫu 1 lần hai").Value;
        second.MarkInherited("crop-species/lua");
        db.Catalogs.Add(second);
        var ex = await Should.ThrowAsync<DbUpdateException>(() => db.SaveChangesAsync());
        ConstraintOf(ex).ShouldBe("ux_canary_catalog_tenant_library_key_active");
        db.ChangeTracker.Clear();

        // Xoá mềm bản kế thừa thì bản mẫu thêm lại được (ADR-0178 quyết định 7).
        var stored = await db.Catalogs.SingleAsync(c => c.LibraryKey == "crop-species/lua");
        stored.Remove();
        await db.SaveChangesAsync();

        var third = CanaryCatalog.Create(Tenant, "M3", "Mẫu 1 lần ba").Value;
        third.MarkInherited("crop-species/lua");
        db.Catalogs.Add(third);
        await Should.NotThrowAsync(() => db.SaveChangesAsync());
    }

    [Fact]
    public async Task TheSourceCheckConstraints_RejectAnInheritedRowWithoutKey_AndAnEnterpriseRowWithAKey()
    {
        await using var connection = new NpgsqlConnection(_connectionString);
        await connection.OpenAsync();

        async Task<string?> TryInsertAsync(string source, string? libraryKey)
        {
            await using var command = new NpgsqlCommand(
                $"INSERT INTO {CanaryDbContext.Schema}.canary_catalog (id, tenant_id, code, code_key, name, is_active, source, library_key, is_deleted) "
                + "VALUES (gen_random_uuid(), @t, @c, @c, 'x', true, @s, @k, false)", connection);
            command.Parameters.AddWithValue("t", Tenant);
            command.Parameters.AddWithValue("c", "CK" + Guid.NewGuid().ToString("N")[..8]);
            command.Parameters.AddWithValue("s", source);
            command.Parameters.AddWithValue("k", (object?)libraryKey ?? DBNull.Value);
            try
            {
                await command.ExecuteNonQueryAsync();
                return null;
            }
            catch (PostgresException ex)
            {
                return ex.ConstraintName;
            }
        }

        (await TryInsertAsync("INHERITED", null)).ShouldBe("ck_canary_catalog_library_key_source");
        (await TryInsertAsync("ENTERPRISE", "khoa")).ShouldBe("ck_canary_catalog_library_key_source");
        (await TryInsertAsync("KHAC", null)).ShouldBe("ck_canary_catalog_source");
        (await TryInsertAsync("ENTERPRISE", null)).ShouldBeNull();
        (await TryInsertAsync("INHERITED", "khoa-" + Guid.NewGuid())).ShouldBeNull();
    }

    [Fact]
    public async Task TheCatalogTable_HasEveryColumnOfTheContract_WithTheViVnCollationOnCodeAndName()
    {
        var columns = await QueryColumnsAsync(
            "SELECT column_name || ':' || is_nullable || ':' || coalesce(collation_name, '-') "
            + $"FROM information_schema.columns WHERE table_schema = '{CanaryDbContext.Schema}' AND table_name = 'canary_catalog' ORDER BY column_name");

        columns.ShouldBe(
        [
            "code:NO:core.vi_vn",
            "code_key:NO:-",
            "created_at:YES:-",
            "created_by:YES:-",
            "id:NO:-",
            "is_active:NO:-",
            "is_deleted:NO:-",
            "library_key:YES:-",
            "name:NO:core.vi_vn",
            "source:NO:-",
            "tenant_id:NO:-",
            "updated_at:YES:-",
            "updated_by:YES:-",
        ], ignoreOrder: true);
    }

    private async Task<IReadOnlyList<string>> QueryColumnsAsync(string sql)
    {
        await using var connection = new NpgsqlConnection(_connectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        var rows = new List<string>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
            rows.Add(reader.GetString(0));
        return rows;
    }

    // ---- Ca đua library_key (ADR-0178 quyết định 8) -------------------------------------------------------------------------------------------

    [Fact]
    public async Task TrySaveLibrary_ReturnsTrue_WhenNoRace_AndFalseWithACleanTracker_WhenLosingTheLibraryKeyIndex()
    {
        await using var db = NewContext(Scopes.Unrestricted(), Tenant);

        var winner = CanaryCatalog.Create(Tenant, "W1", "Thắng").Value;
        winner.MarkInherited("race/key");
        db.Catalogs.Add(winner);
        (await UniqueViolations_TrySaveLibrary(db)).ShouldBeTrue();

        var loser = CanaryCatalog.Create(Tenant, "W2", "Thua").Value;
        loser.MarkInherited("race/key");
        db.Catalogs.Add(loser);
        (await UniqueViolations_TrySaveLibrary(db)).ShouldBeFalse();

        db.ChangeTracker.Entries().ShouldBeEmpty("lượt thua gỡ sạch bộ theo dõi — handler trả ALREADY_ADDED và không ghi gì thêm");
    }

    [Fact]
    public async Task TrySaveLibrary_DoesNotSwallow_AUniqueViolationOnTheCodeIndex()
    {
        // Chỉ chỉ mục library_key được dịch; trùng mã vẫn ra ngoại lệ (500) — handler đã kiểm trước, đường đua mã không nằm trong ADR-0178.
        await using var db = NewContext(Scopes.Unrestricted(), Tenant);
        db.Catalogs.Add(CanaryCatalog.Create(Tenant, "LUA", "Trùng mã").Value);

        await Should.ThrowAsync<DbUpdateException>(() => UniqueViolations_TrySaveLibrary(db));
    }

    private static Task<bool> UniqueViolations_TrySaveLibrary(CanaryDbContext db)
        => UniqueViolations.TrySaveLibraryAsync(db, CancellationToken.None);
}
