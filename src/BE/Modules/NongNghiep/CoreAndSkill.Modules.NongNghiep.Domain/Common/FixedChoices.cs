namespace CoreAndSkill.Modules.NongNghiep.Domain.Common;

// Một miền giá trị CỐ ĐỊNH của ô chọn: mã ASCII trên dây và trong database (docs/contracts/du-an/catalog.md §0). Máy chủ NHẬN cả nhãn tiếng Việt — cột của tệp nhập gõ chữ như
// nhìn thấy — nên mỗi giá trị có thể kèm một BÍ DANH: nhãn đã GẬP (không dấu, chữ thường, khoảng trắng gộp một — đúng dạng TextFolding.Fold trả ra). Bí danh viết sẵn dạng
// gập vì luật R8 không cho chuỗi tiếng Việt có dấu đứng ở mã sản phẩm ngoài các hình dạng đã đặt tên (docs/quy-uoc/be-cqrs-handler.md §7.2); so khớp bằng cách gập đầu vào
// rồi so với mã đã gập hay bí danh. Đơn vị có nhãn gập trùng mã (`tấn` → `tan`) nên không cần bí danh. Nhãn CÓ DẤU để hiện / ghi tệp xuất nằm ở ViExportText (hình dạng 9);
// phản hồi API luôn trả MÃ — nhãn hiển thị trên màn là việc của FE.
public sealed class FixedChoices(params (string Code, string? Alias)[] items)
{
    private readonly IReadOnlyList<(string Code, string? Alias)> _items = items;

    public IReadOnlyList<string> Codes { get; } = items.Select(item => item.Code).ToList();

    // Hợp của nhiều miền không giao nhau — ví dụ phân loại vật tư của hoạt chất = phân loại thuốc + phân loại phân bón.
    public static FixedChoices Union(params FixedChoices[] parts) => new([.. parts.SelectMany(part => part._items)]);

    // Nhận mã (`INSECTICIDE`) hay nhãn (`Thuốc trừ sâu`), không phân biệt hoa thường và dấu. Chuỗi rỗng không phải giá trị — người gọi quyết "để trống" có hợp lệ không.
    public bool TryNormalize(string? input, out string code)
    {
        var folded = Fold(input);
        if (folded.Length > 0)
        {
            foreach (var (candidate, alias) in _items)
            {
                if (folded == Fold(candidate) || (alias is not null && folded == alias))
                {
                    code = candidate;
                    return true;
                }
            }
        }

        code = string.Empty;
        return false;
    }

    public bool Contains(string? code) => TryNormalize(code, out _);

    // `m²`, `m³` (ký tự mũ) và `m2`, `m3` cùng về một dạng; khoảng trắng liên tiếp gộp một.
    private static string Fold(string? input)
        => TextFolding.Fold(TextNormalizer.CollapseWhitespace(input)).Replace('²', '2').Replace('³', '3');
}
