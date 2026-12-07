using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Dựng lỗi nhập liệu do HANDLER phát hiện (cần đọc database nên validator không làm được) thành CORE.VALIDATION.FAILED kèm fieldErrors — cùng hình dạng
// lỗi của validator, để FE đặt thông báo dưới đúng ô (docs/contracts/du-an/catalog.md §3): mã trùng ở khoá `Code`, bản cha không hợp lệ ở khoá `CropGroupId`,
// dòng của yêu cầu nhiều dòng ở khoá `Items[i].Code`. Mã và tham số lấy từ chính `Error` đã khai ở catalog lỗi — không có chuỗi mã nào viết lại ở đây.
public static class CatalogFailures
{
    // Một lỗi ở một khoá.
    public static Error At(string fieldPath, Error error)
        => At([(fieldPath, error)]);

    // Nhiều lỗi ở nhiều khoá — nhiều lỗi cùng khoá gom vào một danh sách.
    public static Error At(IEnumerable<(string FieldPath, Error Error)> errors)
    {
        var map = new Dictionary<string, List<FieldError>>(StringComparer.Ordinal);
        foreach (var (path, error) in errors)
        {
            if (!map.TryGetValue(path, out var list))
                map[path] = list = [];

            list.Add(new FieldError(error.Code, error.Params));
        }

        return CommonErrors.ValidationFailed.WithFieldErrors(
            map.ToDictionary(pair => pair.Key, pair => (IReadOnlyList<FieldError>)pair.Value, StringComparer.Ordinal));
    }

    // Mã trùng một bản chưa xoá của đơn vị (CH-TB-12): CatalogErrors.CodeTaken kèm tham số Code.
    public static Error CodeTaken(string fieldPath, string code)
        => At(fieldPath, CatalogErrors.CodeTaken.WithParams(("Code", code)));
}
