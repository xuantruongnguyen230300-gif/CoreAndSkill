using System.Text.RegularExpressions;

namespace CoreAndSkill.Core.IntegrationTests.Support;

// Giá trị dev công khai của database/dev/tao-db-local.sql — tên database, tên hai role, mật khẩu của chúng — đọc từ CHÍNH tệp đó lúc chạy
// test: nguồn duy nhất, không chép vào test (ADR-0110), vì nhánh dự án đổi các tên này ở đó.
//
// Cách đọc cùng cách scripts/dev/ap-db-dev.sh: tên database và role chủ từ câu `CREATE DATABASE <db> OWNER <role>`; mật khẩu từ các câu
// `ALTER ROLE <role> PASSWORD '<mật khẩu>'`; role ứng dụng là role còn lại. Đọc không ra thì NÉM — ca dùng nó đỏ to, không bao giờ âm thầm
// rơi về tên mặc định nào (tên mặc định là thứ cần canh, không phải chỗ lùi).
internal sealed record DevCreateScript(string Database, string OwnerRole, string OwnerPassword, string AppRole, string AppPassword)
{
    private const RegexOptions Options = RegexOptions.Multiline | RegexOptions.CultureInvariant;

    private static readonly Regex CreateDatabase =
        new(@"^CREATE DATABASE (?<database>[A-Za-z0-9_]+) OWNER (?<owner>[A-Za-z0-9_]+)[ ;]", Options);

    private static readonly Regex AlterRolePassword =
        new(@"^ALTER ROLE (?<role>[A-Za-z0-9_]+) PASSWORD '(?<password>[^']+)';", Options);

    public static DevCreateScript Read()
        => Parse(File.ReadAllText(OperationsDatabaseFixture.DatabasePath("dev", "tao-db-local.sql")));

    public static DevCreateScript Parse(string sql)
    {
        var create = CreateDatabase.Matches(sql);
        if (create.Count != 1)
            throw new InvalidOperationException(
                $"tao-db-local.sql phải có đúng MỘT câu `CREATE DATABASE <tên> OWNER <role>`, đọc được {create.Count}.");

        var database = create[0].Groups["database"].Value;
        var owner = create[0].Groups["owner"].Value;

        var passwords = AlterRolePassword.Matches(sql)
            .Select(m => (Role: m.Groups["role"].Value, Password: m.Groups["password"].Value))
            .ToList();
        if (passwords.Count != 2 || passwords.Select(p => p.Role).Distinct(StringComparer.Ordinal).Count() != 2)
            throw new InvalidOperationException(
                $"tao-db-local.sql phải có đúng HAI câu `ALTER ROLE <role> PASSWORD '<mật khẩu>'` cho hai role khác nhau, đọc được {passwords.Count}.");

        if (!passwords.Any(p => p.Role == owner))
            throw new InvalidOperationException(
                $"tao-db-local.sql không có câu `ALTER ROLE {owner} PASSWORD '…'` cho role chủ của câu CREATE DATABASE.");

        var ownerEntry = passwords.Single(p => p.Role == owner);
        var appEntry = passwords.Single(p => p.Role != owner);
        return new DevCreateScript(database, owner, ownerEntry.Password, appEntry.Role, appEntry.Password);
    }
}
