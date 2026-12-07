using System.Reflection;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ReferenceData;

// Đọc tệp dữ liệu tham chiếu NHÚNG trong assembly này (ADR-0178 quyết định 1, 6). Tên tài nguyên nhúng do MSBuild đặt theo thư mục: tệp
// `ReferenceData/administrative-units.json` → `<RootNamespace>.ReferenceData.administrative-units.json`; tệp
// `ReferenceData/Library/<khoá>.json` → `<RootNamespace>.ReferenceData.Library.<khoá>.json` (tên TỆP giữ nguyên dấu gạch ngang, chỉ tên THƯ MỤC bị đổi).
internal static class ReferenceDataFiles
{
    private const string Root = "CoreAndSkill.Modules.NongNghiep.Infrastructure.ReferenceData.";
    private const string LibraryPrefix = Root + "Library.";
    private const string Extension = ".json";

    private static readonly Assembly Assembly = typeof(ReferenceDataFiles).Assembly;

    public const string AdministrativeUnitsFile = "administrative-units.json";

    public const string ProcessLibraryFile = "ProcessLibrary.production-processes.json";

    // Luồng của tệp đơn vị hành chính. Vắng tệp là LỖI TRIỂN KHAI (csproj mất dòng EmbeddedResource) — ném, không trả null.
    public static Stream OpenAdministrativeUnits()
        => Assembly.GetManifestResourceStream(Root + AdministrativeUnitsFile)
           ?? throw new InvalidOperationException(
               $"Không tìm thấy tài nguyên nhúng '{Root + AdministrativeUnitsFile}' — kiểm EmbeddedResource ở CoreAndSkill.Modules.NongNghiep.Infrastructure.csproj.");

    // Khoá tài nguyên của MỌI tệp thư viện nhúng, sắp theo tên để thứ tự nạp không phụ thuộc thứ tự của trình biên dịch.
    public static IReadOnlyList<string> ListLibraryResourceKeys()
        => Assembly.GetManifestResourceNames()
            .Where(name => name.StartsWith(LibraryPrefix, StringComparison.Ordinal) && name.EndsWith(Extension, StringComparison.Ordinal))
            .Select(name => name[LibraryPrefix.Length..^Extension.Length])
            .Order(StringComparer.Ordinal)
            .ToList();

    public static Stream OpenLibrary(string resourceKey)
        => Assembly.GetManifestResourceStream(LibraryPrefix + resourceKey + Extension)
           ?? throw new InvalidOperationException($"Không tìm thấy tệp thư viện nhúng cho tài nguyên '{resourceKey}'.");

    // Luồng của tệp thư viện quy trình mẫu (`ReferenceData/ProcessLibrary/production-processes.json`) — thư viện riêng của tài nguyên Quy trình sản xuất, không thuộc khuôn danh mục.
    // Vắng tệp là LỖI TRIỂN KHAI — ném.
    public static Stream OpenProcessLibrary()
        => Assembly.GetManifestResourceStream(Root + ProcessLibraryFile)
           ?? throw new InvalidOperationException(
               $"Không tìm thấy tài nguyên nhúng '{Root + ProcessLibraryFile}' — kiểm EmbeddedResource ở CoreAndSkill.Modules.NongNghiep.Infrastructure.csproj.");
}
