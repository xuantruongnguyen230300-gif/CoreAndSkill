using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore.Migrations.Operations;

namespace CoreAndSkill.ArchTests.Support;

// KHOÁ BỊ BỎ CÓ CHỦ ĐÍCH — phần của luật B7 nhận một khoá/tài nguyên bị xoá mềm bởi migration mà KHÔNG nới phép so hai chiều.
//
// VÌ SAO CÓ FILE NÀY. Bộ đọc B7 (PermissionSeedScanner) ném khi gặp bất kỳ UPDATE/DELETE nào trên core.permission hay
// core.permission_resource: nó chỉ đối chiếu INSERT, và một câu sửa/xoá làm tập khoá thật trong database lệch khỏi tập vừa được đối
// chiếu mà không ai thấy. migration-policy.md §4.1 điều kiện 3 vẫn đúng — "bỏ một khoá là một bước có chủ đích" — nhưng ADR-0159
// (quyết định 3, 9) đổi tên và tách mã khoá đã phát hành, nên có đúng MỘT migration phải xoá mềm khoá cũ. Cổng phải nhận bước đó
// mà không thành cổng xanh rỗng.
//
// CÁCH NHẬN — hẹp tới mức một câu sai hình dạng vẫn đỏ:
//   1. Chỉ MỘT hình dạng câu được nhận (hai Regex dưới đây): `UPDATE core.permission SET is_deleted = true, updated_at = now(),
//      updated_by = 'system' WHERE code IN ('…', …) AND is_deleted = false;` và bản cho core.permission_resource theo cột `key`.
//      Mọi UPDATE/DELETE khác trên hai bảng vẫn làm cổng đỏ (PermissionSeedScanner.AssertNoDataMutation chạy trên văn bản đã gỡ
//      các câu được nhận);
//   2. Danh sách khoá bỏ khai MỘT chỗ ở RetiredPermissionCatalog; mỗi khoá một migration gỡ ra phải NẰM TRONG danh sách đó,
//      và mỗi khoá trong danh sách phải được gỡ (hai chiều) — kiểm ở hai test của PermissionSeedParityTests;
//   3. Phép so B7 chạy trên (tập seed − tập bỏ) so với danh mục C#; một khoá bỏ mà vẫn còn trong danh mục C#, hoặc chưa từng được
//      seed, là vi phạm.
//
// NGOÀI TẦM: một câu xoá mềm được viết ĐÚNG hình dạng nhưng nằm trong chuỗi SQL động (`EXECUTE '…'`) vẫn bị gỡ — nó chỉ có thể làm
// đúng việc bỏ một khoá thuộc danh sách khai ở RetiredPermissionCatalog nên không mở thêm lỗ nào.
internal static partial class PermissionRetirementScanner
{
    private const string Tail = @"\s*;[ \t]*(?:\r?\n|$)";

    [GeneratedRegex(
        @"^[ \t]*UPDATE core\.permission SET is_deleted = true, updated_at = now\(\), updated_by = 'system' "
      + @"WHERE code IN \((?<list>'[^']*'(?:\s*,\s*'[^']*')*)\) AND is_deleted = false" + Tail,
        RegexOptions.Multiline | RegexOptions.CultureInvariant)]
    private static partial Regex PermissionRetirement();

    [GeneratedRegex(
        @"^[ \t]*UPDATE core\.permission_resource SET is_deleted = true, updated_at = now\(\), updated_by = 'system' "
      + @"WHERE key IN \((?<list>'[^']*'(?:\s*,\s*'[^']*')*)\) AND is_deleted = false" + Tail,
        RegexOptions.Multiline | RegexOptions.CultureInvariant)]
    private static partial Regex ResourceRetirement();

    [GeneratedRegex(@"'(?<value>[^']*)'", RegexOptions.CultureInvariant)]
    private static partial Regex QuotedValue();

    // Gỡ các câu xoá mềm được nhận khỏi văn bản và ghi khoá của chúng vào hai danh sách.
    public static string WithoutRetirements(string sql, ICollection<string> retiredCodes, ICollection<string> retiredResourceKeys)
    {
        ArgumentNullException.ThrowIfNull(sql);
        ArgumentNullException.ThrowIfNull(retiredCodes);
        ArgumentNullException.ThrowIfNull(retiredResourceKeys);

        var stripped = PermissionRetirement().Replace(sql, match =>
        {
            Collect(match, retiredCodes);
            return string.Empty;
        });

        return ResourceRetirement().Replace(stripped, match =>
        {
            Collect(match, retiredResourceKeys);
            return string.Empty;
        });
    }

    // Cùng phép gỡ cho một thao tác migration. Chỉ SqlOperation mang văn bản SQL; mọi thao tác khác đi qua nguyên vẹn.
    public static MigrationOperation WithoutRetirements(
        MigrationOperation operation, ICollection<string> retiredCodes, ICollection<string> retiredResourceKeys)
        => operation is SqlOperation sql
            ? new SqlOperation { Sql = WithoutRetirements(sql.Sql, retiredCodes, retiredResourceKeys) }
            : operation;

    private static void Collect(Match match, ICollection<string> into)
    {
        foreach (Match value in QuotedValue().Matches(match.Groups["list"].Value))
            into.Add(value.Groups["value"].Value);
    }
}

// Khoá và tài nguyên MÀ ADR-0159 quyết định 3 bỏ — bảng dịch là quyết định. Sửa danh sách này là sửa quyết định: thêm một khoá vào
// đây để cổng xanh là cách gỡ nó khỏi tầm canh. Mỗi khoá phải có dòng trong bảng dịch của ADR và migration gỡ nó phải là migration
// dữ liệu có tên (docs/database/migration-policy.md §4.1).
internal static class RetiredPermissionCatalog
{
    public static readonly IReadOnlyCollection<string> Permissions =
    [
        "core.user.write",
        "core.user.role.assign",
        "core.role.write",
        "core.permission.read",
        "core.permission.write",
        "core.menu.read",
        "core.menu.write",
    ];

    public static readonly IReadOnlyCollection<string> Resources =
    [
        "core.user.role",
        "core.permission",
        "core.menu",
    ];
}
