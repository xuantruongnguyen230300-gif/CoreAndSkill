using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Core.Application.Import;

// PHẦN TRÌNH BÀY — docs/contracts/exports.md §2, ADR-0158 quyết định 7. FE dựng từ khai báo trường và ngôn ngữ đang dùng; BE không
// giữ chữ hiển thị nào. Mọi khoá đều tuỳ chọn: vắng thì khớp bằng khoá cột, mã.
//   Labels:     khoá cột → nhãn (tiêu đề cột trong tệp mẫu; tiêu đề tệp khớp bằng khoá hoặc nhãn).
//   Options:    khoá cột `choice` / `boolean` → mã → nhãn (giá trị khớp bằng mã hoặc nhãn).
//   DateFormat: một khuôn trong allowlist của Core.
//   ErrorColumn: nhãn của cột lỗi ở CUỐI tệp dòng lỗi (ADR-0158 quyết định 43); vắng thì `errors`. Nhập lại tệp dòng lỗi: tiêu đề bằng
//               nhãn đó hay `errors` bị bỏ qua im lặng, không vào `ignoredColumns`.
public sealed record ImportPresentation(
    IReadOnlyDictionary<string, string>? Labels,
    IReadOnlyDictionary<string, IReadOnlyDictionary<string, string>>? Options,
    string? DateFormat,
    string? ErrorColumn = null)
{
    // Allowlist khuôn ngày (contracts/exports.md §2). Khuôn ngoài danh sách là lỗi của phần trình bày.
    public static readonly IReadOnlyList<string> DateFormats = ["dd/MM/yyyy", "MM/dd/yyyy", "dd.MM.yyyy", "dd-MM-yyyy"];

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    // Phần `presentation` của multipart là chuỗi JSON. Vắng/rỗng → null (không có phần trình bày). JSON hỏng → lỗi của
    // `Presentation`, không phải lỗi model binding.
    public static Result<ImportPresentation?> Parse(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return Result.Success<ImportPresentation?>(null);

        try
        {
            var parsed = JsonSerializer.Deserialize<ImportPresentation>(json, JsonOptions);
            return Result.Success<ImportPresentation?>(parsed);
        }
        catch (JsonException)
        {
            // Nội dung KHÔNG vào thông điệp: thứ FE gửi lên là dữ liệu người dùng (S13).
            return Result.Failure<ImportPresentation?>(ImportErrors.InvalidPresentation());
        }
    }

    // Khoá của cột lỗi khi phần trình bày không nêu nhãn.
    internal const string DefaultErrorColumn = "errors";

    // Tiêu đề của cột lỗi trong tệp dòng lỗi.
    internal string ErrorColumnLabel => string.IsNullOrWhiteSpace(ErrorColumn) ? DefaultErrorColumn : ErrorColumn.Trim();

    // Nhãn của một cột, vắng thì khoá cột.
    internal string LabelOf(string key)
        => Labels is not null && Labels.TryGetValue(key, out var label) && !string.IsNullOrWhiteSpace(label) ? label.Trim() : key;

    // Kiểm phần trình bày theo các cột đã suy (ADR-0158 quyết định 7): khoá không phải cột của lệnh, hai nhãn trùng nhau trong
    // cùng một bảng (hay nhãn trùng khoá của cột KHÁC), khuôn ngày ngoài allowlist → lỗi của `Presentation`. Trả null khi hợp lệ.
    internal Error? Validate(IReadOnlyList<ImportField> fields)
    {
        if (DateFormat is not null && !DateFormats.Contains(DateFormat, StringComparer.Ordinal))
            return ImportErrors.InvalidPresentation();

        var byKey = fields.ToDictionary(f => f.Key, StringComparer.Ordinal);

        // Nhãn cột lỗi rỗng, hay trùng khoá/nhãn của một cột nhập, thì tệp dòng lỗi có hai cột cùng tên — lỗi của phần trình bày.
        if (ErrorColumn is not null)
        {
            var errorLabel = ErrorColumn.Trim();
            var clash = errorLabel.Length == 0
                || fields.Any(f => string.Equals(f.Key, errorLabel, StringComparison.OrdinalIgnoreCase))
                || (Labels is not null && Labels.Values.Any(l => string.Equals(l.Trim(), errorLabel, StringComparison.OrdinalIgnoreCase)));
            if (clash)
                return ImportErrors.InvalidPresentation();
        }

        if (Labels is not null)
        {
            var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (var (key, label) in Labels)
            {
                if (!byKey.ContainsKey(key) || string.IsNullOrWhiteSpace(label))
                    return ImportErrors.InvalidPresentation();

                var trimmed = label.Trim();
                var collidesWithOtherKey = fields.Any(f => !string.Equals(f.Key, key, StringComparison.Ordinal)
                                                           && string.Equals(f.Key, trimmed, StringComparison.OrdinalIgnoreCase));
                if (!seen.Add(trimmed) || collidesWithOtherKey)
                    return ImportErrors.InvalidPresentation();
            }
        }

        if (Options is not null)
        {
            foreach (var (key, codes) in Options)
            {
                if (!byKey.TryGetValue(key, out var field) || field.Kind is not (ImportFieldKind.Choice or ImportFieldKind.Boolean))
                    return ImportErrors.InvalidPresentation();

                var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                foreach (var label in codes.Values)
                {
                    if (string.IsNullOrWhiteSpace(label) || !seen.Add(label.Trim()))
                        return ImportErrors.InvalidPresentation();
                }
            }
        }

        return null;
    }
}
