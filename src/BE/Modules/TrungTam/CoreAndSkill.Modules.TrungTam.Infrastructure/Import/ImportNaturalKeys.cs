using System.Globalization;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Import;

// Khoá nhận diện dòng trùng khi nhập (CH-BR-14, Q-46) — một chỗ dựng khoá cho cả ba danh mục. Khoá dựng từ giá trị THÔ của ô (khung nhập đưa vào
// ImportDefinition.NaturalKey) và từ giá trị đã lưu của bản ghi có sẵn (FindExistingKeysAsync) bằng CÙNG hàm, nên hai bên chỉ khớp khi chuẩn hoá giống nhau:
// bỏ khoảng trắng hai đầu, KHÔNG phân biệt hoa/thường, CÓ phân biệt dấu; ô trống chỉ giống ô trống.
internal static class ImportNaturalKeys
{
    // Ký tự điều khiển, không thể gõ vào một ô — nên không nhập nhằng giữa hai phần của khoá.
    private const char Separator = '\u001f';

    private const string RowPrefix = "row:";

    // Ngày trong ô thô: chữ `yyyy-MM-dd` (ô kiểu ngày của Excel đã được bộ đọc đổi sang dạng này), `yyyy-MM-dd` kèm giờ 00:00:00, hoặc `dd/MM/yyyy`
    // (CH-BR-10). Khuôn ngày của phần trình bày không tới được định nghĩa, nên khuôn FE gửi khác ba khuôn này thì khoá ngày chỉ khớp theo chữ gốc.
    private static readonly string[] DateFormats = ["yyyy-MM-dd", "yyyy-MM-dd'T'00:00:00", "dd/MM/yyyy"];

    public static string Text(string? value)
    {
        var trimmed = value?.Trim();
        return string.IsNullOrEmpty(trimmed) ? string.Empty : trimmed.ToLowerInvariant();
    }

    public static string Date(string? raw)
    {
        var trimmed = raw?.Trim();
        if (string.IsNullOrEmpty(trimmed))
            return string.Empty;

        return DateOnly.TryParseExact(trimmed, DateFormats, CultureInfo.InvariantCulture, DateTimeStyles.None, out var date)
            ? Date(date)
            : trimmed.ToLowerInvariant();
    }

    public static string Date(DateOnly? date)
        => date is null ? string.Empty : date.Value.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    // Luôn kết thúc bằng ký tự phân cách: khoá thật không bao giờ trùng khoá dự phòng `row:<số>`, kể cả khi tên môn là `row:3`.
    public static string Of(params string[] parts) => string.Join(Separator, parts) + Separator;

    // Khoá dự phòng của dòng thiếu thành phần bắt buộc: lỗi của CHÍNH dòng đó nên không được đụng dòng nào khác (IImportDefinition.NaturalKey).
    public static string RowFallback(int rowNumber) => RowPrefix + rowNumber.ToString(CultureInfo.InvariantCulture);

    // Phần đầu (họ tên, tên) của khoá thật; null với khoá dự phòng.
    public static string? FirstPart(string key)
    {
        var at = key.IndexOf(Separator, StringComparison.Ordinal);
        if (at >= 0)
            return key[..at];

        return key.StartsWith(RowPrefix, StringComparison.Ordinal) ? null : key;
    }
}
