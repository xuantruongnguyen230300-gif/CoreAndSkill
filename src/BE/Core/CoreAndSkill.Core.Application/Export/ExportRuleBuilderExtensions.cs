using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Core.Application.Export;

// Rule dùng chung của mọi lệnh xuất — ADR-0158 quyết định 17. Mỗi rule một mã, một khoá fieldErrors: `Format`, `Columns`. Rule của bộ lọc là của
// tài nguyên: lệnh xuất nhận CÙNG tham số lọc với danh sách nên validator của tài nguyên tái dùng allowlist của danh sách.
public static class ExportRuleBuilderExtensions
{
    // `format` ngoài csv / xlsx là CORE.VALIDATION.FORMAT.
    public static IRuleBuilderOptions<T, string> ExportFormat<T>(this IRuleBuilder<T, string> rule)
        => rule.Must(ExportFormats.IsSupported).WithErrorCode(CommonErrors.Format.Code);

    // Khoá ngoài allowlist hay khoá lặp lại là LỖI, không bỏ qua im lặng (ADR-0135 quyết định 3, luật B37). Một luật trên cả mảng — không
    // RuleForEach — để fieldErrors mang đúng khoá "Columns", không "Columns[0]". Mảng null đi qua (vắng = đủ cột).
    public static IRuleBuilderOptions<T, IReadOnlyList<string>?> ExportColumns<T>(
        this IRuleBuilder<T, IReadOnlyList<string>?> rule, IReadOnlyCollection<string> allowlist)
    {
        ArgumentNullException.ThrowIfNull(allowlist);

        return rule
            .Must(columns => IsValidSelection(columns, allowlist))
            .WithErrorCode(CommonErrors.Format.Code);
    }

    // MỘT định nghĩa của "chọn cột hợp lệ" — validator ở trên và ExportExecutor (kiểm lại trước khi dựng cột) cùng gọi, nên hai nơi không lệch.
    // null (vắng) hay rỗng = đủ cột, hợp lệ.
    internal static bool IsValidSelection(IReadOnlyList<string>? columns, IReadOnlyCollection<string> allowlist)
        => columns is null || (columns.All(allowlist.Contains) && columns.Distinct().Count() == columns.Count);
}
