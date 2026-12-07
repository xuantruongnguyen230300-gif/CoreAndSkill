namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Text;

// Dựng mẫu cho ILIKE — % và _ là ký tự đại diện nên phải thoát, cùng chính ký tự thoát (thay TRƯỚC). Cùng khuôn LikePattern của
// Core.Infrastructure; kiểu đó internal nên module giữ bản riêng, dùng chung cho mọi menu của module.
internal static class SqlLike
{
    public const string EscapeCharacter = "\\";

    // Khớp khi chuỗi CHỨA text.
    public static string ContainsPattern(string text) => "%" + Escape(text) + "%";

    private static string Escape(string text)
        => text
            .Replace("\\", "\\\\", StringComparison.Ordinal)
            .Replace("%", "\\%", StringComparison.Ordinal)
            .Replace("_", "\\_", StringComparison.Ordinal);
}
