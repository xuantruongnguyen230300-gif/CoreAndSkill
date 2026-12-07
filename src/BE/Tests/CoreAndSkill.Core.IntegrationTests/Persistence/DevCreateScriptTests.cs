using CoreAndSkill.Core.IntegrationTests.Support;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Persistence;

// Canary của DevCreateScript (bộ đọc giá trị dev của database/dev/tao-db-local.sql). Ca cài dev của OperationsInstallScriptTests tin vào bộ đọc
// này để biết tên database/role/mật khẩu; nếu bộ đọc lặng lẽ trả rỗng hay tên mặc định thì ca đó xanh rỗng. Nên ở đây: đọc đúng giá trị
// KHÁC mặc định, và đọc không ra thì NÉM. Không cần Docker.
public sealed class DevCreateScriptTests
{
    private const string OwnerLine = "ALTER ROLE du_an_chu PASSWORD 'mat-khau-chu';";
    private const string AppLine = "ALTER ROLE du_an_ung_dung PASSWORD 'mat-khau-ung-dung';";
    private const string CreateLine = "CREATE DATABASE du_an_dev OWNER du_an_chu ENCODING 'UTF8' TEMPLATE template0;";

    private static readonly DevCreateScript Expected = new("du_an_dev", "du_an_chu", "mat-khau-chu", "du_an_ung_dung", "mat-khau-ung-dung");

    private static string Script(string separator, params string[] lines) => string.Join(separator, ["-- tệp thử", .. lines, ""]);

    [Fact]
    public void Parse_ReadsDatabaseRolesAndPasswordsFromTheText_NotFromAnyDefault()
        => DevCreateScript.Parse(Script("\n", OwnerLine, AppLine, CreateLine)).ShouldBe(Expected);

    [Fact]
    public void Parse_WhenTheAppRoleLineComesBeforeTheOwnerLine_StillTellsTheRolesApart()
        => DevCreateScript.Parse(Script("\n", AppLine, OwnerLine, CreateLine)).ShouldBe(Expected);

    [Fact]
    public void Parse_WithWindowsLineEndings_ReadsTheSameValues()
        => DevCreateScript.Parse(Script("\r\n", OwnerLine, AppLine, CreateLine)).ShouldBe(Expected);

    [Fact]
    public void Read_OnTheRealFile_GivesDistinctValidRoleNames_AndNonEmptyPasswords()
    {
        var dev = DevCreateScript.Read();

        foreach (var name in new[] { dev.Database, dev.OwnerRole, dev.AppRole })
            name.ShouldMatch("^[a-z_][a-z0-9_]{0,62}$");
        dev.OwnerRole.ShouldNotBe(dev.AppRole);
        dev.OwnerPassword.ShouldNotBeNullOrWhiteSpace();
        dev.AppPassword.ShouldNotBeNullOrWhiteSpace();
    }

    public static TheoryData<string, string> UnreadableScripts() => new()
    {
        { "không có câu CREATE DATABASE", Script("\n", OwnerLine, AppLine) },
        { "CREATE DATABASE không có OWNER", Script("\n", OwnerLine, AppLine, "CREATE DATABASE du_an_dev ENCODING 'UTF8' TEMPLATE template0;") },
        { "hai câu CREATE DATABASE", Script("\n", OwnerLine, AppLine, CreateLine, CreateLine) },
        { "thiếu câu ALTER ROLE của role ứng dụng", Script("\n", OwnerLine, CreateLine) },
        { "thiếu câu ALTER ROLE của role chủ", Script("\n", AppLine, CreateLine) },
        { "mật khẩu của role chủ rỗng", Script("\n", "ALTER ROLE du_an_chu PASSWORD '';", AppLine, CreateLine) },
        { "hai câu ALTER ROLE cho cùng một role", Script("\n", OwnerLine, "ALTER ROLE du_an_chu PASSWORD 'mat-khau-khac';", CreateLine) },
        { "ba câu ALTER ROLE", Script("\n", OwnerLine, AppLine, "ALTER ROLE du_an_thu_ba PASSWORD 'x';", CreateLine) },
        { "role chủ của CREATE DATABASE không có câu ALTER ROLE", Script("\n", OwnerLine, AppLine, "CREATE DATABASE du_an_dev OWNER role_la ENCODING 'UTF8';") },
        { "tệp rỗng", string.Empty },
    };

    [Theory]
    [MemberData(nameof(UnreadableScripts))]
    public void Parse_WhenTheScriptCannotBeRead_Throws_InsteadOfFallingBackToDefaults(string situation, string script)
        => Should.Throw<InvalidOperationException>(() => DevCreateScript.Parse(script), situation);
}
