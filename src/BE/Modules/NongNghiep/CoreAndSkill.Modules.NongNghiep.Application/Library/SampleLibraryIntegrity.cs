namespace CoreAndSkill.Modules.NongNghiep.Application.Library;

// Phép kiểm toàn vẹn của thư viện mẫu cần BIẾT mọi tài nguyên (ADR-0178 quyết định 6: mọi `…Key` trỏ tới bản có thật trong tệp đích) nên không nằm ở bộ nạp tệp.
// Hàm thuần: trả danh sách lỗi (rỗng = sạch) — câu lỗi viết tiếng Anh, chỉ cho nhà phát triển đọc: luật R8 không cho câu tiếng Việt ở chỗ này. Test của module gọi trên thư viện THẬT và mọi ILibraryResource THẬT (ADR-0178 quyết định 11) — bản mẫu mới
// thêm vào tệp mà cha lệch khoá thì test đỏ, không đợi tới lần sao chép đầu tiên.
public static class SampleLibraryIntegrity
{
    public static IReadOnlyList<string> Validate(ISampleLibrary library, IEnumerable<ILibraryResource> resources)
    {
        ArgumentNullException.ThrowIfNull(library);
        ArgumentNullException.ThrowIfNull(resources);

        var all = resources.ToList();
        var errors = new List<string>();

        foreach (var resource in all)
        {
            var items = library.GetItems(resource.ResourceKey);

            foreach (var (field, parentResourceKey) in resource.ParentKeyFields)
            {
                if (all.All(r => !string.Equals(r.ResourceKey, parentResourceKey, StringComparison.Ordinal)))
                {
                    errors.Add($"{resource.ResourceKey}: field {field} points at resource '{parentResourceKey}' which has no ILibraryResource registered.");
                    continue;
                }

                var parentKeys = library.GetItems(parentResourceKey).Select(i => i.Key).ToHashSet(StringComparer.Ordinal);

                foreach (var item in items)
                {
                    var parentKey = item.GetString(field);
                    if (string.IsNullOrEmpty(parentKey))
                        continue;

                    if (!parentKeys.Contains(parentKey))
                        errors.Add($"{resource.ResourceKey}/{item.Key}: {field} = '{parentKey}' is not a key of library '{parentResourceKey}'.");
                }
            }
        }

        return errors;
    }
}
