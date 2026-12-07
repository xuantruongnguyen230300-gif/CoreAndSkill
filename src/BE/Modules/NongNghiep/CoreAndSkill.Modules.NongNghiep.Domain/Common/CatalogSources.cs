namespace CoreAndSkill.Modules.NongNghiep.Domain.Common;

// Giá trị cột `source` của bảng danh mục có thư viện mẫu (ADR-0178 quyết định 7; CH-BR-03). Lưu chuỗi, không số enum — đọc được trong
// database và ổn định khi thêm giá trị.
public static class CatalogSources
{
    // Bản tự thêm hoặc nhập từ tệp — nhãn *Doanh nghiệp*.
    public const string Enterprise = "ENTERPRISE";

    // Bản sao từ thư viện mẫu — nhãn *DN kế thừa*.
    public const string Inherited = "INHERITED";

    public const int MaxLength = 20;

    public static bool IsValid(string? value) => value is Enterprise or Inherited;
}
