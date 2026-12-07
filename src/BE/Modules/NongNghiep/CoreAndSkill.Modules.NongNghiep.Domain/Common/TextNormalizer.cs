using System.Text.RegularExpressions;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Common;

// Chuẩn hoá chữ người dùng nhập trước khi lưu — dùng chung mọi menu của module (cùng khuôn TextNormalizer của trung-tam; module không
// tham chiếu module khác, kiến trúc docs/kien-truc-core-module.md §7).
public static partial class TextNormalizer
{
    // Tên danh mục: bỏ khoảng trắng đầu cuối và gộp khoảng trắng liên tiếp thành một dấu cách (CH-BR-06).
    // Trả chuỗi rỗng khi đầu vào null hay chỉ toàn khoảng trắng.
    public static string CollapseWhitespace(string? value)
        => string.IsNullOrWhiteSpace(value) ? string.Empty : Whitespace().Replace(value.Trim(), " ");

    // Mã: chỉ bỏ khoảng trắng hai đầu (CH-BR-05). Trả chuỗi rỗng khi đầu vào null hay chỉ toàn khoảng trắng.
    public static string TrimCode(string? value) => value?.Trim() ?? string.Empty;

    // Ô chữ không bắt buộc: bỏ khoảng trắng đầu cuối; rỗng thì lưu null.
    public static string? NormalizeOptional(string? value)
    {
        var trimmed = value?.Trim();
        return string.IsNullOrEmpty(trimmed) ? null : trimmed;
    }

    [GeneratedRegex(@"\s+")]
    private static partial Regex Whitespace();
}
