namespace CoreAndSkill.Modules.NongNghiep.Application.Library;

// Miền giá trị của hai endpoint thư viện — khớp card docs/contracts/du-an/library.md.
public static class LibraryRules
{
    // Trần số khoá một lần sao chép (ADR-0178 quyết định 8: 1–100 khoá).
    public const int MaxKeysPerCopy = 100;

    // Khớp độ dài cột `library_key varchar(100)`.
    public const int KeyMaxLength = 100;

    public const int SearchMaxLength = 100;
}
