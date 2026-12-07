using System.Text.RegularExpressions;

namespace CoreAndSkill.Modules.TrungTam.Domain.Common;

// Chuẩn hoá chữ người dùng nhập trước khi lưu — dùng chung mọi menu của module.
public static partial class TextNormalizer
{
    // Tên danh mục: bỏ khoảng trắng đầu cuối và gộp khoảng trắng liên tiếp thành một dấu cách (MH-BR-01).
    // Trả chuỗi rỗng khi đầu vào null hay chỉ toàn khoảng trắng.
    public static string CollapseWhitespace(string? value)
        => string.IsNullOrWhiteSpace(value) ? string.Empty : Whitespace().Replace(value.Trim(), " ");

    // Ô chữ không bắt buộc: bỏ khoảng trắng đầu cuối; rỗng thì lưu null.
    public static string? NormalizeOptional(string? value)
    {
        var trimmed = value?.Trim();
        return string.IsNullOrEmpty(trimmed) ? null : trimmed;
    }

    [GeneratedRegex(@"\s+")]
    private static partial Regex Whitespace();
}
