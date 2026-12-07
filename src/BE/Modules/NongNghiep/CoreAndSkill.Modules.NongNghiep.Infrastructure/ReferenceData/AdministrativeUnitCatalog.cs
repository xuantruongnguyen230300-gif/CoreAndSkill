using System.Globalization;
using System.Text.Json;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ReferenceData;

// Hiện thực IAdministrativeUnitCatalog — ADR-0178 quyết định 2. SINGLETON: đọc tài nguyên nhúng lần đầu được gọi, kiểm rồi giữ trong bộ nhớ.
// Kiểm lúc nạp — SAI THÌ NÉM, không nạp nửa chừng: `code` tỉnh duy nhất; `code` xã duy nhất trên TOÀN tệp; mỗi xã nằm trong đúng một tỉnh (do cấu trúc lồng);
// không tên rỗng. Sắp theo `name` bằng so sánh văn hoá vi-VN MỘT LẦN lúc nạp, rồi theo `code`. Hình dạng tệp ở ADR-0178 quyết định 1.
//
// Thông điệp ngoại lệ viết tiếng Anh: không bao giờ lên dây (R8, hình dạng 3), chỉ cho người vận hành đọc log khởi động.
// Lazy ném thì GIỮ ngoại lệ: lần gọi sau ném lại đúng nó — tệp hỏng hỏng suốt đời tiến trình, đúng ý "không nạp nửa chừng".
internal sealed class AdministrativeUnitCatalog : IAdministrativeUnitCatalog
{
    private static readonly StringComparer NameComparer = StringComparer.Create(CultureInfo.GetCultureInfo("vi-VN"), ignoreCase: false);

    private readonly Lazy<Loaded> _loaded;

    public AdministrativeUnitCatalog()
        : this(() =>
        {
            using var stream = ReferenceDataFiles.OpenAdministrativeUnits();
            return Parse(stream);
        })
    {
    }

    private AdministrativeUnitCatalog(Func<Loaded> load)
        => _loaded = new Lazy<Loaded>(load, LazyThreadSafetyMode.ExecutionAndPublication);

    // Cho test: dựng từ chuỗi JSON bất kỳ để khẳng định từng bất biến của phép kiểm.
    internal static AdministrativeUnitCatalog FromJson(string json)
        => new(() => Parse(new MemoryStream(System.Text.Encoding.UTF8.GetBytes(json))));

    public string Version => _loaded.Value.Version;

    public string Source => _loaded.Value.Source;

    public IReadOnlyList<ProvinceUnit> GetProvinces() => _loaded.Value.Provinces;

    public IReadOnlyList<WardUnit>? GetWards(string provinceCode)
        => provinceCode is not null && _loaded.Value.WardsByProvince.TryGetValue(provinceCode, out var wards) ? wards : null;

    public ProvinceUnit? FindProvince(string provinceCode)
        => provinceCode is not null && _loaded.Value.ProvincesByCode.TryGetValue(provinceCode, out var province) ? province : null;

    public WardUnit? FindWard(string wardCode)
        => wardCode is not null && _loaded.Value.WardsByCode.TryGetValue(wardCode, out var ward) ? ward : null;

    private sealed record Loaded(
        string Version,
        string Source,
        IReadOnlyList<ProvinceUnit> Provinces,
        IReadOnlyDictionary<string, ProvinceUnit> ProvincesByCode,
        IReadOnlyDictionary<string, IReadOnlyList<WardUnit>> WardsByProvince,
        IReadOnlyDictionary<string, WardUnit> WardsByCode);

    private static Loaded Parse(Stream stream)
    {
        using var document = JsonDocument.Parse(stream);
        var root = document.RootElement;

        var version = RequiredString(root, "version", "file");
        var source = RequiredString(root, "source", "file");

        if (!root.TryGetProperty("provinces", out var provincesElement) || provincesElement.ValueKind != JsonValueKind.Array)
            throw Invalid("missing the `provinces` array.");

        var provinces = new List<ProvinceUnit>();
        var wardsByProvince = new Dictionary<string, List<WardUnit>>(StringComparer.Ordinal);
        var wardsByCode = new Dictionary<string, WardUnit>(StringComparer.Ordinal);

        foreach (var provinceElement in provincesElement.EnumerateArray())
        {
            var code = RequiredString(provinceElement, "code", "province");
            var name = RequiredString(provinceElement, "name", $"province '{code}'");

            if (wardsByProvince.ContainsKey(code))
                throw Invalid($"duplicate province code '{code}'.");

            provinces.Add(new ProvinceUnit(code, name));
            var wards = new List<WardUnit>();
            wardsByProvince[code] = wards;

            if (!provinceElement.TryGetProperty("wards", out var wardsElement) || wardsElement.ValueKind != JsonValueKind.Array)
                throw Invalid($"province '{code}' is missing the `wards` array.");

            foreach (var wardElement in wardsElement.EnumerateArray())
            {
                var wardCode = RequiredString(wardElement, "code", $"a ward of province '{code}'");
                var wardName = RequiredString(wardElement, "name", $"ward '{wardCode}'");

                var ward = new WardUnit(wardCode, wardName, code);
                if (!wardsByCode.TryAdd(wardCode, ward))
                    throw Invalid($"duplicate ward code '{wardCode}' (already in province '{wardsByCode[wardCode].ProvinceCode}', seen again in province '{code}').");

                wards.Add(ward);
            }
        }

        var sortedProvinces = provinces
            .OrderBy(p => p.Name, NameComparer)
            .ThenBy(p => p.Code, StringComparer.Ordinal)
            .ToList();

        IReadOnlyDictionary<string, IReadOnlyList<WardUnit>> sortedWards = wardsByProvince.ToDictionary(
            pair => pair.Key,
            pair => (IReadOnlyList<WardUnit>)pair.Value
                .OrderBy(w => w.Name, NameComparer)
                .ThenBy(w => w.Code, StringComparer.Ordinal)
                .ToList(),
            StringComparer.Ordinal);

        return new Loaded(
            version,
            source,
            sortedProvinces,
            sortedProvinces.ToDictionary(p => p.Code, StringComparer.Ordinal),
            sortedWards,
            wardsByCode);
    }

    private static string RequiredString(JsonElement element, string property, string owner)
    {
        if (element.ValueKind == JsonValueKind.Object
            && element.TryGetProperty(property, out var value)
            && value.ValueKind == JsonValueKind.String
            && !string.IsNullOrWhiteSpace(value.GetString()))
        {
            return value.GetString()!;
        }

        throw Invalid($"{owner} is missing `{property}` or `{property}` is empty.");
    }

    private static InvalidOperationException Invalid(string reason)
        => new($"{ReferenceDataFiles.AdministrativeUnitsFile} is invalid: {reason}");
}
