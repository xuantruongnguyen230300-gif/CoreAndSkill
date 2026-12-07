namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

// Ô Môn dạy của tệp nhập giáo viên (GV-BR-07, Q-47): tên môn ngăn bằng dấu phẩy. Cách so tên: không phân biệt hoa/thường, bỏ khoảng trắng hai đầu từng tên,
// CÓ phân biệt dấu. Tên rỗng giữa hai dấu phẩy bị bỏ; ô trống thì không môn. Tên môn có dấu phẩy không nhập được qua tệp.
public static class TeacherImportSubjectNames
{
    public const char Separator = ',';

    // Các tên đã cắt khoảng trắng, theo thứ tự trong ô, giữ cả tên lặp (handler cần biết tên lặp để báo GV-TB-03).
    public static IReadOnlyList<string> Parse(string? cell)
        => string.IsNullOrWhiteSpace(cell)
            ? []
            : cell.Split(Separator, StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);

    // Khoá so tên môn — cùng khoá cho tên trong ô và tên môn trong danh mục.
    public static string KeyOf(string name) => name.Trim().ToLowerInvariant();
}
