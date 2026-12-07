using System.Text.Json;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.ReferenceData;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;

// Thư viện + tài nguyên GIẢ trong bộ nhớ để chạy phần dùng chung của cơ chế thư viện (ADR-0178 quyết định 8) — module chưa có tài nguyên thật.
// Hai tài nguyên: `crop-groups` (không cha) và `crop-species` (cha là `crop-groups` qua trường `cropGroupKey`) — đúng hình dạng cha–con của spec pha 1.
internal static class FakeLibrary
{
    public const string Groups = "crop-groups";
    public const string Species = "crop-species";

    public static SampleLibrary Build(string groupsJson, string speciesJson)
        => SampleLibrary.FromJson(new Dictionary<string, string> { [Groups] = groupsJson, [Species] = speciesJson });

    public static string LibraryFile(params string[] items) => $"{{ \"version\": \"2026-11-28\", \"items\": [ {string.Join(", ", items)} ] }}";

    public static string GroupItem(string key, string code, string name)
        => $"{{ \"key\": \"{key}\", \"code\": \"{code}\", \"name\": \"{name}\" }}";

    public static string SpeciesItem(string key, string code, string name, string? groupKey, string? note = null)
        => $"{{ \"key\": \"{key}\", \"code\": \"{code}\", \"name\": \"{name}\""
           + (groupKey is null ? string.Empty : $", \"cropGroupKey\": \"{groupKey}\"")
           + (note is null ? string.Empty : $", \"note\": \"{note}\"")
           + " }";
}

// Kho giả của MỘT tài nguyên: danh sách bản ghi của đơn vị trong bộ nhớ. Ghi nhật ký mọi lời gọi AddAsync để test khẳng định thứ tự và số lần.
internal sealed class FakeLibraryResource(
    string resourceKey,
    IReadOnlyDictionary<string, string>? parents = null,
    IReadOnlyList<string>? display = null,
    IReadOnlyList<string>? filters = null) : ILibraryResource
{
    public sealed record Row(Guid Id, string Code, string? LibraryKey);

    public List<Row> Rows { get; } = [];

    public List<(string Key, IReadOnlyDictionary<string, Guid> ParentIds)> Added { get; } = [];

    public Func<SampleLibraryItem, Error?>? Reject { get; set; }

    public string ResourceKey { get; } = resourceKey;

    public IReadOnlyList<string> DisplayFields { get; } = display ?? [];

    public IReadOnlyList<string> FilterFields { get; } = filters ?? [];

    public IReadOnlyDictionary<string, string> ParentKeyFields { get; } = parents ?? new Dictionary<string, string>();

    public Task<IReadOnlySet<string>> GetInheritedKeysAsync(CancellationToken ct)
        => Task.FromResult<IReadOnlySet<string>>(Rows.Where(r => r.LibraryKey is not null).Select(r => r.LibraryKey!).ToHashSet(StringComparer.Ordinal));

    public Task<IReadOnlyList<string>> FindTakenCodesAsync(IReadOnlyCollection<string> codes, CancellationToken ct)
    {
        var existing = Rows.Select(r => r.Code.Trim().ToUpperInvariant()).ToHashSet();
        IReadOnlyList<string> taken = codes.Where(code => existing.Contains(code.Trim().ToUpperInvariant())).ToList();
        return Task.FromResult(taken);
    }

    public Task<IReadOnlyDictionary<string, Guid>> FindIdsByLibraryKeysAsync(IReadOnlyCollection<string> keys, CancellationToken ct)
        => Task.FromResult<IReadOnlyDictionary<string, Guid>>(
            Rows.Where(r => r.LibraryKey is not null && keys.Contains(r.LibraryKey)).ToDictionary(r => r.LibraryKey!, r => r.Id));

    public Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct)
    {
        if (Reject?.Invoke(item) is { } error)
            return Task.FromResult(Result.Failure<Guid>(error));

        Added.Add((item.Key, parentIds));
        var id = Guid.NewGuid();
        Rows.Add(new Row(id, item.Code, item.Key));
        return Task.FromResult(Result.Success(id));
    }
}

// Điểm lưu giả: trả về giá trị cấu hình và đếm số lần gọi.
internal sealed class FakeStoreSession(bool result = true) : ILibraryStoreSession
{
    public int Calls { get; private set; }

    public Task<bool> FlushAsync(CancellationToken ct)
    {
        Calls++;
        return Task.FromResult(result);
    }
}

internal static class JsonHelper
{
    public static JsonElement Parse(string json) => JsonDocument.Parse(json).RootElement.Clone();
}
