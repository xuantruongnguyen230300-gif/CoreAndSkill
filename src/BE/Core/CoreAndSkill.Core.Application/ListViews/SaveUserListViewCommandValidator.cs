using System.Globalization;
using System.Text;
using System.Runtime.InteropServices;
using System.Text.Json;
using System.Text.Unicode;
using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Core.Application.ListViews;

internal sealed class SaveUserListViewCommandValidator : AbstractValidator<SaveUserListViewCommand>
{
    public SaveUserListViewCommandValidator()
    {
        RuleFor(x => x.ListKey).MustBeAListKey();

        // docs/contracts/list-views.md §2: vắng/null ⇒ REQUIRED; không phải đối tượng JSON ⇒ FORMAT; văn bản JSON dài quá
        // 65.536 ký tự ⇒ MAX_LENGTH kèm MaxLength; byte không phải UTF-8 hợp lệ, chuỗi thoát mà jsonb không lưu được, một số ngoài miền,
        // hay lồng sâu quá 16 tầng ⇒ FORMAT. Ngoài sáu điều đó BE không kiểm gì bên trong (ADR-0134 quyết định 3).
        RuleFor(x => x.Document)
            .Cascade(CascadeMode.Stop)
            .NotNull().WithErrorCode(CommonErrors.Required.Code)
            .Must(document => document!.Value.ValueKind == JsonValueKind.Object).WithErrorCode(CommonErrors.Format.Code)
            // PHẢI đứng trước mọi GetRawText(): bộ đọc thân request nhận được cả byte không phải UTF-8 hợp lệ trong chuỗi (`0xFF`, NUL viết
            // dài `0xC0 0x80`) và JsonElement giữ nguyên byte đó, rồi GetRawText() ném InvalidOperationException ⇒ 500. Đọc byte thô thì không ném.
            .Must(document => IsValidUtf8(document!.Value)).WithErrorCode(CommonErrors.Format.Code)
            .Must((_, document, context) =>
            {
                // AppendArgument TRƯỚC khi trả false — FormattedMessagePlaceholderValues chụp lại lúc dựng thất bại.
                context.MessageFormatter.AppendArgument("MaxLength", ListViewLimits.MaxDocumentLength);
                return document!.Value.GetRawText().Length <= ListViewLimits.MaxDocumentLength;
            }).WithErrorCode(CommonErrors.MaxLength.Code)
            // Chạy sau phép đo độ dài nên chỉ quét tối đa MaxDocumentLength ký tự.
            .Must(document => !HasEscapeThatJsonbCannotStore(document!.Value.GetRawText())).WithErrorCode(CommonErrors.Format.Code)
            .Must(document => !HasNumberOutsideTheRange(document!.Value.GetRawText())).WithErrorCode(CommonErrors.Format.Code)
            .Must(document => MeasureDepth(document!.Value.GetRawText()) <= ListViewLimits.MaxDocumentDepth).WithErrorCode(CommonErrors.Format.Code);
    }

    // Hàm thuần trên byte thô của JsonElement (không qua GetRawText); internal để test ghim mà không dựng cả validator.
    internal static bool IsValidUtf8(JsonElement document)
        => Utf8.IsValid(JsonMarshal.GetRawUtf8Value(document));

    // Độ sâu — docs/contracts/list-views.md §2, đoạn *Độ sâu của `document`*: số đối tượng và mảng lồng nhau trên nhánh sâu nhất, tính cả
    // chính `document`; chuỗi, số, true, false, null không tính. `{}` là 1. Trần ListViewLimits.MaxDocumentDepth giữ mọi tài liệu được
    // nhận trong mức bộ ghi JSON của MVC kể cả khi bọc trong `data` của envelope — nếu không thì PUT ghi xong rồi trả 500 và GET 500 mãi.
    //
    // Lặp, không đệ quy, nên độ sâu lồng không làm tràn ngăn xếp; MaxDepth nâng lên như ở HasNumberOutsideTheRange để một tài liệu mà bộ
    // đọc thân request đã nhận không làm bộ đọc này ném. Hàm thuần, internal để test ghim biên 16/17 mà không dựng cả validator.
    internal static int MeasureDepth(string rawText)
    {
        var reader = new Utf8JsonReader(Encoding.UTF8.GetBytes(rawText), new JsonReaderOptions { MaxDepth = ListViewLimits.MaxDocumentLength });
        int depth = 0, deepest = 0;
        while (reader.Read())
        {
            switch (reader.TokenType)
            {
                case JsonTokenType.StartObject:
                case JsonTokenType.StartArray:
                    depth++;
                    deepest = Math.Max(deepest, depth);
                    break;
                case JsonTokenType.EndObject:
                case JsonTokenType.EndArray:
                    depth--;
                    break;
            }
        }

        return deepest;
    }

    // Miền của số — docs/contracts/list-views.md §2, đoạn *Số trong `document`*: văn bản số dài tối đa 32 ký tự và trị tuyệt đối của
    // phần mũ tối đa 324. jsonb lưu số bằng `numeric`; số ngoài miền của nó (`1e999999`, `1e-999999`) ra 22003 ở INSERT — 500 thay vì
    // lỗi của người gọi. Miền ở đây chặt hơn PostgreSQL có chủ đích (nhật ký quyết định 2026-11-11).
    private const int MaxNumberTextLength = 32;
    private const int MaxExponentMagnitude = 324;

    // Đọc từng token bằng Utf8JsonReader: ValueSpan của một số là đúng dãy byte nó có trong văn bản, không qua `double` — qua `double`
    // thì `1e-99999` đọc ra 0 và lọt. Lặp, không đệ quy, nên độ sâu lồng không làm tràn ngăn xếp; MaxDepth nâng lên để một tài liệu
    // mà bộ đọc thân request đã nhận không làm bộ đọc này ném. Văn bản đã là JSON hợp lệ (JsonElement) nên bộ đọc không ném vì cú pháp.
    private static bool HasNumberOutsideTheRange(string rawText)
    {
        var reader = new Utf8JsonReader(Encoding.UTF8.GetBytes(rawText), new JsonReaderOptions { MaxDepth = ListViewLimits.MaxDocumentLength });
        while (reader.Read())
        {
            if (reader.TokenType == JsonTokenType.Number && !IsNumberInTheRange(reader.ValueSpan))
                return true;
        }

        return false;
    }

    // Số JSON chỉ gồm ASCII, nên độ dài byte bằng độ dài ký tự.
    private static bool IsNumberInTheRange(ReadOnlySpan<byte> number)
    {
        if (number.Length > MaxNumberTextLength)
            return false;

        var exponentMark = number.IndexOfAny((byte)'e', (byte)'E');
        if (exponentMark < 0)
            return true;

        // Phần mũ: dấu tuỳ chọn rồi các chữ số. Bỏ số 0 đứng đầu, rồi so theo SỐ CHỮ SỐ trước khi đọc trị: quá 3 chữ số là ≥ 1000 > 324,
        // và không bao giờ phải đọc một số có thể tràn `long` (sau trần 32 ký tự phần mũ còn dài được tới 30 chữ số).
        var digits = number[(exponentMark + 1)..];
        if (digits.Length > 0 && (digits[0] == (byte)'+' || digits[0] == (byte)'-'))
            digits = digits[1..];

        digits = digits.TrimStart((byte)'0');
        if (digits.Length > 3)
            return false;

        var magnitude = 0;
        foreach (var digit in digits)
            magnitude = (magnitude * 10) + (digit - (byte)'0');

        return magnitude <= MaxExponentMagnitude;
    }

    // jsonb của PostgreSQL từ chối một số chuỗi thoát mà văn bản JSON hợp lệ vẫn có: `\u0000` (không lưu được NUL vào text) và
    // surrogate lẻ (`\ud800` không kèm `\udc00`…`\udfff` ngay sau, hay `\udc00` đứng một mình). Để lọt tới INSERT thì ra
    // 22P05/22P02 — 500 thay vì lỗi của người gọi. Chặn ở đây, mã FORMAT như "không phải đối tượng".
    //
    // Văn bản tới đây đã là JSON hợp lệ (JsonElement), nên dấu `\` chỉ nằm trong chuỗi và luôn mở một chuỗi thoát: quét tuần tự,
    // nhảy qua ký tự đứng sau `\` để `\\u0000` (gạch chéo ngược rồi chữ "u0000") không bị nhận nhầm là NUL.
    private static bool HasEscapeThatJsonbCannotStore(string rawText)
    {
        for (var i = 0; i < rawText.Length - 1; i++)
        {
            if (rawText[i] != '\\')
                continue;

            if (rawText[i + 1] != 'u')
            {
                i++;
                continue;
            }

            if (!TryReadUnicodeEscape(rawText, i, out var unit))
                return true;

            if (unit == 0)
                return true;

            if (char.IsHighSurrogate((char)unit))
            {
                if (!TryReadUnicodeEscape(rawText, i + 6, out var next) || !char.IsLowSurrogate((char)next))
                    return true;

                i += 11; // cả cặp, 12 ký tự — vòng for cộng thêm 1
                continue;
            }

            if (char.IsLowSurrogate((char)unit))
                return true;

            i += 5;
        }

        return false;
    }

    // `\uXXXX` bắt đầu đúng tại `start`; false khi không phải khuôn đó.
    private static bool TryReadUnicodeEscape(string rawText, int start, out int unit)
    {
        unit = 0;
        return start + 6 <= rawText.Length
            && rawText[start] == '\\'
            && rawText[start + 1] == 'u'
            && int.TryParse(rawText.AsSpan(start + 2, 4), NumberStyles.AllowHexSpecifier, CultureInfo.InvariantCulture, out unit);
    }
}
