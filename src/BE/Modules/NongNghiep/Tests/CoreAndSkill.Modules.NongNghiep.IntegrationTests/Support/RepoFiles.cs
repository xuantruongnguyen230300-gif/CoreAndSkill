namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;

// Đọc tệp của repo từ thư mục chạy test — đi ngược lên tới khi thấy `database/scripts` (cùng cách PostgresFixture.LocateDatabaseDirectory), không giả định độ sâu.
internal static class RepoFiles
{
    public static string Root { get; } = FindRoot();

    public static string ModuleScriptsDirectory => Path.Combine(Root, "database", "scripts", "modules", "nong-nghiep");

    public static string MigrationsDirectory => Path.Combine(
        Root, "src", "BE", "Modules", "NongNghiep", "CoreAndSkill.Modules.NongNghiep.Infrastructure", "Persistence", "Migrations");

    private static string FindRoot()
    {
        var directory = new DirectoryInfo(AppContext.BaseDirectory);
        while (directory is not null)
        {
            if (Directory.Exists(Path.Combine(directory.FullName, "database", "scripts", "modules", "nong-nghiep")))
                return directory.FullName;

            directory = directory.Parent;
        }

        throw new InvalidOperationException(
            "Không tìm thấy thư mục database/scripts/modules/nong-nghiep đi ngược từ " + AppContext.BaseDirectory + " — test đọc script không chạy được.");
    }
}
