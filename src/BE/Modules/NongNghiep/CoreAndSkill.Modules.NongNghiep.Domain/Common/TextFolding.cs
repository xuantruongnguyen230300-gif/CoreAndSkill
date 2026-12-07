using System.Globalization;
using System.Text;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Common;

// "Gập" chữ để so khớp không phân biệt hoa thường VÀ dấu (CH-BR-09) — dùng ở nơi tìm trong bộ nhớ, như hộp *Thêm từ hệ thống*
// (ADR-0178 quyết định 8). Danh sách đọc từ database tìm bằng `EF.Functions.Unaccent` + `ILike` ở Infrastructure, không dùng hàm này.
public static class TextFolding
{
    public static string Fold(string? value)
    {
        if (string.IsNullOrEmpty(value))
            return string.Empty;

        var decomposed = value.Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder(decomposed.Length);
        foreach (var ch in decomposed)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(ch) == UnicodeCategory.NonSpacingMark)
                continue;

            // Đ/đ không tách được dấu bằng FormD — gập tay.
            builder.Append(ch is 'Đ' or 'đ' ? 'd' : char.ToLowerInvariant(ch));
        }

        return builder.ToString().Normalize(NormalizationForm.FormC);
    }
}
