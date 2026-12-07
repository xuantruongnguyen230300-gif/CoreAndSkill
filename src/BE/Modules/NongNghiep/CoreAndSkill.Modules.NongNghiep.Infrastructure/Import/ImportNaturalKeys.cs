namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;

// Khoá nhận diện dòng trùng khi nhập (docs/contracts/du-an/catalog.md §7) — dựng khoá một chỗ cho mọi danh mục (cùng khuôn ImportNaturalKeys của module trung-tam;
// module không tham chiếu module khác, docs/kien-truc-core-module.md §7). Khoá thật luôn kết thúc bằng ký tự phân cách nên không bao giờ trùng khoá dự phòng
// `row:<số>`, kể cả khi mã là `row:3`.
internal static class ImportNaturalKeys
{
    // Ký tự điều khiển, không thể gõ vào một ô — nên không nhập nhằng giữa hai phần của khoá.
    private const char Separator = '\u001f';

    private const string RowPrefix = "row:";

    public static string Of(params string[] parts) => string.Join(Separator, parts) + Separator;

    // Khoá dự phòng của dòng thiếu thành phần bắt buộc: lỗi của CHÍNH dòng đó nên không được đụng dòng nào khác (IImportDefinition.NaturalKey).
    public static string RowFallback(int rowNumber) => RowPrefix + rowNumber.ToString(System.Globalization.CultureInfo.InvariantCulture);

    // Phần đầu (mã) của khoá thật; null với khoá dự phòng.
    public static string? FirstPart(string key)
    {
        var at = key.IndexOf(Separator, StringComparison.Ordinal);
        if (at >= 0)
            return key[..at];

        return key.StartsWith(RowPrefix, StringComparison.Ordinal) ? null : key;
    }
}
