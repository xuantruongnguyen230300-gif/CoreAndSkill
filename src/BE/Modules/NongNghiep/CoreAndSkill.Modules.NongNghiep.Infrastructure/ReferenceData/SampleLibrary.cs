using System.Text.Json;
using CoreAndSkill.Modules.NongNghiep.Application.Library;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ReferenceData;

// Hiện thực ISampleLibrary — ADR-0178 quyết định 6. SINGLETON: nạp MỌI tệp `ReferenceData/Library/<khoá>.json` ở lần gọi đầu, kiểm rồi giữ trong bộ nhớ.
// Hình dạng tệp: `version`, `items` — mỗi phần tử có `key`, `code`, `name` và đúng các trường của lệnh *Thêm* của tài nguyên.
// Kiểm lúc nạp — sai thì ném, không nạp nửa chừng: `key` duy nhất trong tệp; `code` duy nhất trong tệp (so không phân biệt hoa thường, như CH-BR-05);
// không `key`/`code`/`name` rỗng. Phép kiểm `…Key` trỏ tới bản có thật ở tệp đích cần danh sách tài nguyên: SampleLibraryIntegrity.
//
// Tài nguyên không có tệp hay tệp `items` rỗng đều cho danh sách rỗng — cơ chế vẫn chạy, hộp hiện CH-TB-17 (ADR-0178 câu 2).
internal sealed class SampleLibrary : ISampleLibrary
{
    private sealed record Loaded(string Version, IReadOnlyList<SampleLibraryItem> Items);

    private readonly Lazy<IReadOnlyDictionary<string, Loaded>> _loaded;

    public SampleLibrary()
        => _loaded = new Lazy<IReadOnlyDictionary<string, Loaded>>(LoadEmbedded, LazyThreadSafetyMode.ExecutionAndPublication);

    private SampleLibrary(Func<IReadOnlyDictionary<string, Loaded>> load)
        => _loaded = new Lazy<IReadOnlyDictionary<string, Loaded>>(load, LazyThreadSafetyMode.ExecutionAndPublication);

    // Cho test: dựng từ các chuỗi JSON, khoá tài nguyên → nội dung tệp.
    internal static SampleLibrary FromJson(IReadOnlyDictionary<string, string> filesByResourceKey)
        => new(() => filesByResourceKey.ToDictionary(
            pair => pair.Key,
            pair => Parse(pair.Key, new MemoryStream(System.Text.Encoding.UTF8.GetBytes(pair.Value))),
            StringComparer.Ordinal));

    // Khoá tài nguyên của mọi tệp đã nạp — để test khẳng định mỗi ILibraryResource có tệp.
    internal IReadOnlyCollection<string> ResourceKeys => _loaded.Value.Keys.ToList();

    public string? GetVersion(string resourceKey)
        => _loaded.Value.TryGetValue(resourceKey, out var loaded) ? loaded.Version : null;

    public IReadOnlyList<SampleLibraryItem> GetItems(string resourceKey)
        => _loaded.Value.TryGetValue(resourceKey, out var loaded) ? loaded.Items : [];

    private static IReadOnlyDictionary<string, Loaded> LoadEmbedded()
    {
        var all = new Dictionary<string, Loaded>(StringComparer.Ordinal);
        foreach (var resourceKey in ReferenceDataFiles.ListLibraryResourceKeys())
        {
            using var stream = ReferenceDataFiles.OpenLibrary(resourceKey);
            all[resourceKey] = Parse(resourceKey, stream);
        }

        return all;
    }

    private static Loaded Parse(string resourceKey, Stream stream)
    {
        using var document = JsonDocument.Parse(stream);
        var root = document.RootElement;

        var version = RequiredString(root, "version", resourceKey, "file");
        if (!root.TryGetProperty("items", out var itemsElement) || itemsElement.ValueKind != JsonValueKind.Array)
            throw Invalid(resourceKey, "missing the `items` array.");

        var items = new List<SampleLibraryItem>();
        var keys = new HashSet<string>(StringComparer.Ordinal);
        var codes = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var element in itemsElement.EnumerateArray())
        {
            var key = RequiredString(element, "key", resourceKey, "an item");
            var code = RequiredString(element, "code", resourceKey, $"item '{key}'").Trim();
            var name = RequiredString(element, "name", resourceKey, $"item '{key}'");

            if (!keys.Add(key))
                throw Invalid(resourceKey, $"duplicate `key` '{key}'.");

            if (!codes.Add(code))
                throw Invalid(resourceKey, $"duplicate `code` '{code}' (item '{key}').");

            // Clone: JsonElement gắn với JsonDocument, document bị Dispose ngay sau hàm này.
            items.Add(new SampleLibraryItem(key, code, name, element.Clone()));
        }

        return new Loaded(version, items);
    }

    private static string RequiredString(JsonElement element, string property, string resourceKey, string owner)
    {
        if (element.ValueKind == JsonValueKind.Object
            && element.TryGetProperty(property, out var value)
            && value.ValueKind == JsonValueKind.String
            && !string.IsNullOrWhiteSpace(value.GetString()))
        {
            return value.GetString()!;
        }

        throw Invalid(resourceKey, $"{owner} is missing `{property}` or `{property}` is empty.");
    }

    private static InvalidOperationException Invalid(string resourceKey, string reason)
        => new($"Library file '{resourceKey}.json' is invalid: {reason}");
}
