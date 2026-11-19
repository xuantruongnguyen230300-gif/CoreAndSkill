using CoreAndSkill.Core.IntegrationTests.Support;
using Shouldly;
using Xunit;
using Xunit.Abstractions;

namespace CoreAndSkill.Core.IntegrationTests.Persistence;

// Ca biên của phép `[B1-app-khong-thua-dac-quyen]` (luật M13, docs/database/script-runbook.md §3.6) trong database/van-hanh/nghiem-thu.sql, trên
// PostgreSQL THẬT: chuỗi thành viên sâu, cờ nằm ở giữa chuỗi, INHERIT / NOINHERIT cả ở mức role lẫn mức từng lần cấp (`WITH INHERIT FALSE`),
// hai đường lên cùng một role đặc quyền, hai người cấp cho cùng một cặp, vòng thành viên (PostgreSQL cấm), ADMIN OPTION, và cờ nằm ở chính
// `coreandskill_owner`. OperationsScriptsDatabaseTests đã phủ ca một tầng/hai tầng và năm cờ; ở đây là phần còn lại.
//
// Role thuộc CỤM, không thuộc database: mọi ca hoàn lại bằng `DROP ROLE IF EXISTS` trong finally (DROP ROLE kéo theo mọi quan hệ thành viên của
// nó), và tên role mang hậu tố ngẫu nhiên để một ca hỏng giữa chừng không làm ca sau đỏ oan. Container riêng của lớp này (IClassFixture).
// Cần Docker daemon. Máy không có Docker: loại nhóm này bằng `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
public sealed class OperationsPrivilegeChainDatabaseTests(OperationsDatabaseFixture db, ITestOutputHelper output)
    : IClassFixture<OperationsDatabaseFixture>
{
    private const string Check = "[B1-app-khong-thua-dac-quyen]";
    private const string App = OperationsDatabaseFixture.AppRole;
    private const string Owner = OperationsDatabaseFixture.OwnerRole;

    private static readonly string GrantScript = OperationsDatabaseFixture.DatabasePath("van-hanh", "cap-quyen.sql");
    private static readonly string VerifyScript = OperationsDatabaseFixture.DatabasePath("van-hanh", "nghiem-thu.sql");

    // Database sạch đã cấp quyền, và tệp nghiệm thu xanh trước khi phá — không thì ca "đỏ" sau đó chẳng nói được gì.
    private async Task<string> PrepareGreenDatabaseAsync()
    {
        var database = await db.CreateDatabaseAsync();
        (await db.RunFileAsync(database, GrantScript, asOwner: true)).ExitCode.ShouldBe(0);
        var baseline = await VerifyAsync(database);
        baseline.ExitCode.ShouldBe(0, "database sạch phải xanh trước khi phá: " + baseline.Output);
        return database;
    }

    private Task<(long ExitCode, string Output)> VerifyAsync(string database) => db.RunFileAsync(database, VerifyScript, asOwner: true);

    private static string Unique() => Guid.NewGuid().ToString("N")[..8];

    // Tên role dùng trong ca: `<nhãn>_<hậu tố>` — ngắn hơn 63 byte, đủ để thấy trong thông báo.
    private static string RoleName(string label, string unique) => $"cr_{label}_{unique}";

    private Task DropRolesAsync(string database, IEnumerable<string> roles)
        => db.RunSqlOrThrowAsync(database, "DROP ROLE IF EXISTS " + string.Join(", ", roles.Select(r => "\"" + r.Replace("\"", "\"\"") + "\"")));

    // Dòng lệch của phép: danh sách `chuỗi (cờ)` ngăn bằng "; ", đứng sau "qua chuoi thanh vien: " trên một dòng của thông báo.
    private static string[] Entries(string psqlOutput)
    {
        const string marker = "qua chuoi thanh vien: ";
        var start = psqlOutput.IndexOf(marker, StringComparison.Ordinal);
        start.ShouldBeGreaterThanOrEqualTo(0, psqlOutput);
        var line = psqlOutput[(start + marker.Length)..].Split('\n')[0].TrimEnd('\r');
        return line.Split("; ");
    }

    private static string Quote(string role) => "\"" + role.Replace("\"", "\"\"") + "\"";

    // ---- Chuỗi sâu ------------------------------------------------------------------------------

    [Theory]
    [InlineData(3)]
    [InlineData(4)]
    [InlineData(7)]
    public async Task WhenAppReachesAFlaggedRoleThroughAChainOfNTiers_FailsNamingTheWholeChain(int tiers)
    {
        var database = await PrepareGreenDatabaseAsync();
        var unique = Unique();
        // tiers = số role giữa app và role đặc quyền, cộng chính role đặc quyền: app -> m1 -> … -> m(tiers-1) -> top.
        var middles = Enumerable.Range(1, tiers - 1).Select(i => RoleName($"m{i}", unique)).ToList();
        var top = RoleName("top", unique);
        List<string> chain = [App, .. middles, top];
        var created = new List<string>([.. middles, top]);
        var sql = $"CREATE ROLE {Quote(top)} NOLOGIN CREATEROLE; " +
                  string.Concat(middles.Select(m => $"CREATE ROLE {Quote(m)} NOLOGIN; ")) +
                  string.Concat(Enumerable.Range(0, chain.Count - 1).Select(i => $"GRANT {Quote(chain[i + 1])} TO {Quote(chain[i])}; "));

        await db.RunSqlOrThrowAsync(database, sql);
        try
        {
            var result = await VerifyAsync(database);

            result.ExitCode.ShouldNotBe(0, result.Output);
            result.Output.ShouldContain(Check);
            Entries(result.Output).ShouldHaveSingleItem().ShouldBe($"{string.Join(" -> ", chain)} (rolcreaterole)");
        }
        finally
        {
            await DropRolesAsync(database, created);
        }

        (await VerifyAsync(database)).ExitCode.ShouldBe(0, "gỡ role đặc quyền xong thì phép phải xanh lại");
    }

    // Cờ nằm Ở GIỮA chuỗi: role đứng trên nó không mang cờ nên không được liệt kê; chính role giữa thì có.
    [Fact]
    public async Task WhenOnlyAMiddleRoleOfTheChainIsFlagged_ThatRoleIsListed_AndTheUnflaggedRoleAboveItIsNot()
    {
        var database = await PrepareGreenDatabaseAsync();
        var unique = Unique();
        var mid = RoleName("mid", unique);
        var top = RoleName("top", unique);
        await db.RunSqlOrThrowAsync(database,
            $"CREATE ROLE {Quote(top)} NOLOGIN; CREATE ROLE {Quote(mid)} NOLOGIN CREATEDB; GRANT {Quote(top)} TO {Quote(mid)}; GRANT {Quote(mid)} TO {App}");
        try
        {
            var result = await VerifyAsync(database);

            result.ExitCode.ShouldNotBe(0, result.Output);
            Entries(result.Output).ShouldHaveSingleItem().ShouldBe($"{App} -> {mid} (rolcreatedb)");
            result.Output.ShouldNotContain($"-> {top}");
        }
        finally
        {
            await DropRolesAsync(database, [mid, top]);
        }
    }

    // Hai role cùng một chuỗi đều mang cờ: cả hai được liệt kê, mỗi role đúng một lần, kèm đủ cờ của nó.
    [Fact]
    public async Task WhenSeveralRolesOfTheSameChainAreFlagged_EachIsListedOnce_WithAllItsFlags()
    {
        var database = await PrepareGreenDatabaseAsync();
        var unique = Unique();
        var mid = RoleName("mid", unique);
        var top = RoleName("top", unique);
        await db.RunSqlOrThrowAsync(database,
            $"CREATE ROLE {Quote(top)} NOLOGIN SUPERUSER BYPASSRLS; CREATE ROLE {Quote(mid)} NOLOGIN CREATEDB REPLICATION; " +
            $"GRANT {Quote(top)} TO {Quote(mid)}; GRANT {Quote(mid)} TO {App}");
        try
        {
            var result = await VerifyAsync(database);

            result.ExitCode.ShouldNotBe(0, result.Output);
            Entries(result.Output).ShouldBe(
            [
                $"{App} -> {mid} (rolcreatedb, rolreplication)",
                $"{App} -> {mid} -> {top} (rolsuper, rolbypassrls)",
            ]);
        }
        finally
        {
            await DropRolesAsync(database, [mid, top]);
        }
    }

    // ---- INHERIT / NOINHERIT --------------------------------------------------------------------

    // Cờ cấp cụm của role KHÔNG được kế thừa dù INHERIT (phải SET ROLE mới có) — nên INHERIT hay không không làm đổi kết quả. Ghim ở mọi
    // tổ hợp: role trung gian NOINHERIT, lần cấp `WITH INHERIT FALSE` (PostgreSQL 16+) ở hop đầu, ở hop cuối, và cả hai.
    [Theory]
    [InlineData("INHERIT", "", "")]
    [InlineData("NOINHERIT", "", "")]
    [InlineData("INHERIT", " WITH INHERIT FALSE", "")]
    [InlineData("INHERIT", "", " WITH INHERIT FALSE")]
    [InlineData("NOINHERIT", " WITH INHERIT FALSE", " WITH INHERIT FALSE")]
    [InlineData("INHERIT", " WITH INHERIT TRUE, SET TRUE", " WITH INHERIT TRUE, SET TRUE")]
    public async Task WhateverTheInheritSettings_AFlaggedRoleInTheChainIsReported(string midAttribute, string appToMidGrantOption, string midToTopGrantOption)
    {
        var database = await PrepareGreenDatabaseAsync();
        var unique = Unique();
        var mid = RoleName("mid", unique);
        var top = RoleName("top", unique);
        await db.RunSqlOrThrowAsync(database,
            $"CREATE ROLE {Quote(top)} NOLOGIN CREATEDB; CREATE ROLE {Quote(mid)} NOLOGIN {midAttribute}; " +
            $"GRANT {Quote(top)} TO {Quote(mid)}{midToTopGrantOption}; GRANT {Quote(mid)} TO {App}{appToMidGrantOption}");
        try
        {
            var result = await VerifyAsync(database);

            result.ExitCode.ShouldNotBe(0, result.Output);
            Entries(result.Output).ShouldHaveSingleItem().ShouldBe($"{App} -> {mid} -> {top} (rolcreatedb)");
        }
        finally
        {
            await DropRolesAsync(database, [mid, top]);
        }
    }

    // `WITH ADMIN OPTION` không đổi gì: có cờ trong chuỗi là đỏ. Và ADMIN OPTION trên role KHÔNG mang cờ thì phép xanh — phép chỉ canh cờ
    // (runbook §3.6), không canh quyền cấp lại thành viên.
    [Fact]
    public async Task WithAdminOption_AFlaggedRoleIsStillReported()
    {
        var database = await PrepareGreenDatabaseAsync();
        var priv = RoleName("priv", Unique());
        await db.RunSqlOrThrowAsync(database, $"CREATE ROLE {Quote(priv)} NOLOGIN CREATEROLE; GRANT {Quote(priv)} TO {App} WITH ADMIN OPTION");
        try
        {
            var result = await VerifyAsync(database);

            result.ExitCode.ShouldNotBe(0, result.Output);
            Entries(result.Output).ShouldHaveSingleItem().ShouldBe($"{App} -> {priv} (rolcreaterole)");
        }
        finally
        {
            await DropRolesAsync(database, [priv]);
        }
    }

    [Fact]
    public async Task WithAdminOptionOnAnUnflaggedRole_TheCheckStaysGreen()
    {
        var database = await PrepareGreenDatabaseAsync();
        var plain = RoleName("plain", Unique());
        await db.RunSqlOrThrowAsync(database, $"CREATE ROLE {Quote(plain)} NOLOGIN; GRANT {Quote(plain)} TO {App} WITH ADMIN OPTION");
        try
        {
            var result = await VerifyAsync(database);

            result.ExitCode.ShouldBe(0, result.Output);
        }
        finally
        {
            await DropRolesAsync(database, [plain]);
        }
    }

    // ---- Nhiều đường lên cùng một role -------------------------------------------------------------

    // Hình thoi: app -> a -> top và app -> b -> top. Hai chuỗi KHÁC nhau, mỗi chuỗi đúng một lần; thông báo hữu hạn và không dòng nào lặp.
    [Fact]
    public async Task WhenAppHasTwoDifferentPathsToTheSameFlaggedRole_BothPathsAreListed_EachExactlyOnce()
    {
        var database = await PrepareGreenDatabaseAsync();
        var unique = Unique();
        var (a, b, top) = (RoleName("a", unique), RoleName("b", unique), RoleName("top", unique));
        await db.RunSqlOrThrowAsync(database,
            $"CREATE ROLE {Quote(top)} NOLOGIN BYPASSRLS; CREATE ROLE {Quote(a)} NOLOGIN; CREATE ROLE {Quote(b)} NOLOGIN; " +
            $"GRANT {Quote(top)} TO {Quote(a)}; GRANT {Quote(top)} TO {Quote(b)}; GRANT {Quote(a)} TO {App}; GRANT {Quote(b)} TO {App}");
        try
        {
            var result = await VerifyAsync(database);

            result.ExitCode.ShouldNotBe(0, result.Output);
            var entries = Entries(result.Output);
            entries.ShouldBe([$"{App} -> {a} -> {top} (rolbypassrls)", $"{App} -> {b} -> {top} (rolbypassrls)"]);
            entries.Distinct().Count().ShouldBe(entries.Length, "không dòng nào lặp");
        }
        finally
        {
            await DropRolesAsync(database, [a, b, top]);
        }
    }

    // Vừa trực tiếp vừa gián tiếp tới cùng một role: hai chuỗi, độ dài khác nhau.
    [Fact]
    public async Task WhenAppReachesTheSameFlaggedRoleBothDirectlyAndThroughAnIntermediate_BothChainsAreListed()
    {
        var database = await PrepareGreenDatabaseAsync();
        var unique = Unique();
        var (mid, top) = (RoleName("mid", unique), RoleName("top", unique));
        await db.RunSqlOrThrowAsync(database,
            $"CREATE ROLE {Quote(top)} NOLOGIN CREATEDB; CREATE ROLE {Quote(mid)} NOLOGIN; " +
            $"GRANT {Quote(top)} TO {Quote(mid)}; GRANT {Quote(mid)} TO {App}; GRANT {Quote(top)} TO {App}");
        try
        {
            var result = await VerifyAsync(database);

            result.ExitCode.ShouldNotBe(0, result.Output);
            Entries(result.Output).ShouldBe([$"{App} -> {mid} -> {top} (rolcreatedb)", $"{App} -> {top} (rolcreatedb)"]);
        }
        finally
        {
            await DropRolesAsync(database, [mid, top]);
        }
    }

    // PostgreSQL 16+ cho MỘT cặp (role, thành viên) có NHIỀU dòng pg_auth_members, mỗi dòng một người cấp (GRANTED BY). Hai dòng cho chuỗi
    // giống hệt nhau — thông báo không được in chuỗi đó hai lần.
    [Fact]
    public async Task WhenTheSameMembershipWasGrantedByTwoDifferentGrantors_TheChainIsListedOnce()
    {
        var database = await PrepareGreenDatabaseAsync();
        var unique = Unique();
        var (priv, grantor) = (RoleName("priv", unique), RoleName("grantor", unique));
        await db.RunSqlOrThrowAsync(database,
            $"CREATE ROLE {Quote(priv)} NOLOGIN CREATEROLE; CREATE ROLE {Quote(grantor)} NOLOGIN; " +
            $"GRANT {Quote(priv)} TO {Quote(grantor)} WITH ADMIN OPTION; " +
            $"GRANT {Quote(priv)} TO {App}; GRANT {Quote(priv)} TO {App} GRANTED BY {Quote(grantor)}");
        try
        {
            var rows = await db.ScalarAsync(database,
                $"SELECT count(*) FROM pg_auth_members WHERE roleid = '{priv}'::regrole AND member = '{App}'::regrole");
            rows.ShouldBe("2", "chống test rỗng: phải có hai dòng pg_auth_members cho cùng một cặp");

            var result = await VerifyAsync(database);

            result.ExitCode.ShouldNotBe(0, result.Output);
            Entries(result.Output).ShouldHaveSingleItem().ShouldBe($"{App} -> {priv} (rolcreaterole)");
        }
        finally
        {
            await DropRolesAsync(database, [priv, grantor]);
        }
    }

    // Một chuỗi nhiều hình thoi nối đuôi nhau: số chuỗi nhân đôi mỗi hình thoi. Ghim hai điều chắc chắn — phép KẾT THÚC nhanh, và mọi chuỗi in ra
    // đúng một lần. Số chuỗi tăng theo cấp số nhân (2^n) là đặc tính của cách liệt kê từng chuỗi — xem báo cáo, không ghim ở đây.
    [Fact]
    public async Task AChainOfFourDiamonds_TerminatesAndListsEachOfTheSixteenPathsOnce()
    {
        const int diamonds = 4;
        var database = await PrepareGreenDatabaseAsync();
        var unique = Unique();
        var names = new List<string>();
        var sql = new System.Text.StringBuilder();
        var top = RoleName("top", unique);
        names.Add(top);
        sql.Append($"CREATE ROLE {Quote(top)} NOLOGIN SUPERUSER; ");
        // Dựng từ trên xuống: mỗi tầng i có hai role l_i, r_i; cả hai là thành viên của "đỉnh tầng trên"; đỉnh tầng này là thành viên của cả hai.
        var upper = top;
        for (var i = 0; i < diamonds; i++)
        {
            var (l, r, join) = (RoleName($"l{i}", unique), RoleName($"r{i}", unique), RoleName($"j{i}", unique));
            names.AddRange([l, r, join]);
            sql.Append($"CREATE ROLE {Quote(l)} NOLOGIN; CREATE ROLE {Quote(r)} NOLOGIN; CREATE ROLE {Quote(join)} NOLOGIN; ");
            sql.Append($"GRANT {Quote(upper)} TO {Quote(l)}; GRANT {Quote(upper)} TO {Quote(r)}; GRANT {Quote(l)} TO {Quote(join)}; GRANT {Quote(r)} TO {Quote(join)}; ");
            upper = join;
        }

        sql.Append($"GRANT {Quote(upper)} TO {App}");
        await db.RunSqlOrThrowAsync(database, sql.ToString());
        try
        {
            var watch = System.Diagnostics.Stopwatch.StartNew();
            var result = await VerifyAsync(database);
            watch.Stop();

            output.WriteLine($"{diamonds} hình thoi: {watch.ElapsedMilliseconds} ms; độ dài đầu ra {result.Output.Length} ký tự");
            result.ExitCode.ShouldNotBe(0, result.Output);
            watch.Elapsed.ShouldBeLessThan(TimeSpan.FromSeconds(20));
            var entries = Entries(result.Output);
            entries.Length.ShouldBe(1 << diamonds);
            entries.Distinct().Count().ShouldBe(entries.Length, "mọi chuỗi chỉ in một lần");
            entries.ShouldAllBe(e => e.EndsWith($" -> {top} (rolsuper)", StringComparison.Ordinal));
        }
        finally
        {
            await DropRolesAsync(database, names);
        }
    }

    // ---- Vòng thành viên: PostgreSQL cấm — xác nhận, và phép không bị bẻ ----------------------------

    [Theory]
    [InlineData("GRANT {b} TO {a}; GRANT {a} TO {b}")]
    [InlineData("GRANT {a} TO {a}")]
    [InlineData("GRANT {b} TO {a}; GRANT {c} TO {b}; GRANT {a} TO {c}")]
    public async Task APostgresMembershipCycle_IsRefusedByPostgres_SoTheCheckNeverSeesOne(string statements)
    {
        var database = await PrepareGreenDatabaseAsync();
        var unique = Unique();
        var (a, b, c) = (RoleName("a", unique), RoleName("b", unique), RoleName("c", unique));
        await db.RunSqlOrThrowAsync(database, $"CREATE ROLE {Quote(a)} NOLOGIN CREATEDB; CREATE ROLE {Quote(b)} NOLOGIN; CREATE ROLE {Quote(c)} NOLOGIN; GRANT {Quote(a)} TO {App}");
        try
        {
            var cycle = statements.Replace("{a}", Quote(a)).Replace("{b}", Quote(b)).Replace("{c}", Quote(c));
            var attempt = await db.RunSqlAsync(database, cycle);

            output.WriteLine(attempt.Output.Trim());
            attempt.ExitCode.ShouldNotBe(0, "PostgreSQL phải từ chối vòng thành viên — nếu nhận thì CTE đệ quy của phép nghiệm thu có thể lặp vô hạn");
            attempt.Output.ShouldContain("member of");

            // Lần thử hỏng không để lại gì: phép vẫn kết thúc, và nêu đúng role đã gắn trước đó.
            var result = await VerifyAsync(database);
            result.ExitCode.ShouldNotBe(0, result.Output);
            Entries(result.Output).ShouldHaveSingleItem().ShouldBe($"{App} -> {a} (rolcreatedb)");
        }
        finally
        {
            await DropRolesAsync(database, [a, b, c]);
        }
    }

    // ---- Tên role lạ ---------------------------------------------------------------------------------

    // Tên có dấu cách, dấu nháy kép, dấu phần trăm và chữ có dấu: thông báo vẫn được dựng (không lỗi định dạng) và nêu đúng tên.
    [Fact]
    public async Task ARoleWithSpacesQuotesPercentAndAccentsInItsName_IsReportedByItsRealName()
    {
        var database = await PrepareGreenDatabaseAsync();
        var unique = Unique();
        var odd = $"Vai trò \"đặc quyền\" 100% {unique}";
        await db.RunSqlOrThrowAsync(database, $"CREATE ROLE {Quote(odd)} NOLOGIN CREATEDB; GRANT {Quote(odd)} TO {App}");
        try
        {
            var result = await VerifyAsync(database);

            result.ExitCode.ShouldNotBe(0, result.Output);
            Entries(result.Output).ShouldHaveSingleItem().ShouldBe($"{App} -> {odd} (rolcreatedb)");
        }
        finally
        {
            await DropRolesAsync(database, [odd]);
        }
    }

    // ---- Cờ ở chính coreandskill_owner ----------------------------------------------------------------

    // App là thành viên của chủ — trực tiếp, qua role NOINHERIT, hay qua lần cấp `WITH INHERIT FALSE`: pg_has_role(…, 'MEMBER') không xét
    // INHERIT, nên phép [B1-app-khong-la-thanh-vien-owner] đỏ ở cả ba.
    [Theory]
    [InlineData("", "", "")]
    [InlineData("NOINHERIT", "", "")]
    [InlineData("", " WITH INHERIT FALSE", "")]
    [InlineData("", "", " WITH INHERIT FALSE")]
    public async Task WhenAppIsAMemberOfTheOwnerThroughAnIntermediate_ThenTheMembershipCheckFails_WhateverTheInheritSettings(
        string midAttribute, string midToOwnerGrantOption, string appToMidGrantOption)
    {
        var database = await PrepareGreenDatabaseAsync();
        var mid = RoleName("mid", Unique());
        await db.RunSqlOrThrowAsync(database,
            $"CREATE ROLE {Quote(mid)} NOLOGIN {midAttribute}; GRANT {Owner} TO {Quote(mid)}{midToOwnerGrantOption}; GRANT {Quote(mid)} TO {App}{appToMidGrantOption}");
        try
        {
            var result = await VerifyAsync(database);

            result.ExitCode.ShouldNotBe(0, result.Output);
            result.Output.ShouldContain("[B1-app-khong-la-thanh-vien-owner]");
        }
        finally
        {
            await DropRolesAsync(database, [mid]);
        }
    }

    // Chủ bị cấp thêm cờ trong ba cờ mà [B1-vai-tro] canh: đỏ ở [B1-vai-tro], nêu tên chủ. (Ca SUPERUSER đã có ở OperationsScriptsDatabaseTests.)
    [Theory]
    [InlineData("CREATEDB", "NOCREATEDB")]
    [InlineData("CREATEROLE", "NOCREATEROLE")]
    public async Task WhenTheOwnerItselfGainsOneOfTheThreeFlagsOfTheRoleCheck_FailsNamingTheOwner(string flag, string undo)
    {
        var database = await PrepareGreenDatabaseAsync();
        await db.RunSqlOrThrowAsync(database, $"ALTER ROLE {Owner} {flag}");
        try
        {
            var result = await VerifyAsync(database);

            result.ExitCode.ShouldNotBe(0, result.Output);
            result.Output.ShouldContain("[B1-vai-tro]");
            result.Output.ShouldContain(Owner);
        }
        finally
        {
            await db.RunSqlOrThrowAsync(database, $"ALTER ROLE {Owner} {undo}");
        }

        (await VerifyAsync(database)).ExitCode.ShouldBe(0, "hoàn cờ xong thì phép phải xanh lại");
    }

    // App là thành viên của chủ VÀ chủ mang cờ: tệp dừng ở phép đầu tiên đỏ (mỗi phép là một khối DO riêng, ON_ERROR_STOP) — phải nêu một trong
    // hai phép, không im lặng và không lỗi SQL ngoài ý muốn.
    [Fact]
    public async Task WhenAppIsAMemberOfAnOwnerThatAlsoCarriesAFlag_FailsOnAnExpectedCheck_NotOnASqlError()
    {
        var database = await PrepareGreenDatabaseAsync();
        await db.RunSqlOrThrowAsync(database, $"ALTER ROLE {Owner} CREATEDB; GRANT {Owner} TO {App}");
        try
        {
            var result = await VerifyAsync(database);

            result.ExitCode.ShouldNotBe(0, result.Output);
            result.Output.ShouldContain("NGHIEM THU LECH [B1-");
            result.Output.ShouldNotContain("syntax error");
        }
        finally
        {
            await db.RunSqlOrThrowAsync(database, $"REVOKE {Owner} FROM {App}; ALTER ROLE {Owner} NOCREATEDB");
        }
    }
}
