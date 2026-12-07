using System.Text.Json;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.ReferenceData;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ProductionProcesses;

// Hiện thực IProcessSampleLibrary — SINGLETON: nạp tệp nhúng `ReferenceData/ProcessLibrary/production-processes.json` ở lần gọi đầu, kiểm rồi giữ trong bộ nhớ (cùng khuôn ADR-0178 với thư viện danh mục mẫu).
// Hình dạng tệp: `version`, `items` — mỗi phần tử: `key`, `name`, `cropSpeciesLibraryKey`, `cropSpeciesName`, `standard`, `structureLevels`, `description`, và đúng MỘT trong ba mảng `stages` / `steps` / `tasks`
// theo `structureLevels` (cây lồng nhau như thân lệnh Thêm; công việc có `name`, `startDay`, `endDay`, ba cờ, `isRecurring`).
// Kiểm lúc nạp — sai thì ném, không nạp nửa chừng: `key` duy nhất và không rỗng; tên ≤ 200; tiêu chuẩn thuộc 22 mã; số cấp 1–3 và mảng cây khớp số cấp; mọi nút có tên; mọi công việc có ngày 1–3650,
// `endDay ≥ startDay`; mọi giai đoạn có công đoạn, mọi công đoạn có công việc (mẫu phải xuất bản được ngay).
internal sealed class ProcessSampleLibrary : IProcessSampleLibrary
{
    private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web);

    private readonly Lazy<IReadOnlyList<ProcessSample>> _loaded;

    public ProcessSampleLibrary()
        => _loaded = new Lazy<IReadOnlyList<ProcessSample>>(LoadEmbedded, LazyThreadSafetyMode.ExecutionAndPublication);

    private ProcessSampleLibrary(Func<IReadOnlyList<ProcessSample>> load)
        => _loaded = new Lazy<IReadOnlyList<ProcessSample>>(load, LazyThreadSafetyMode.ExecutionAndPublication);

    // Cho test: dựng từ một chuỗi JSON.
    internal static ProcessSampleLibrary FromJson(string json)
        => new(() => Parse(new MemoryStream(System.Text.Encoding.UTF8.GetBytes(json))));

    public IReadOnlyList<ProcessSample> All => _loaded.Value;

    public ProcessSample? Find(string? key)
        => _loaded.Value.FirstOrDefault(sample => string.Equals(sample.Key, key?.Trim(), StringComparison.Ordinal));

    private static IReadOnlyList<ProcessSample> LoadEmbedded()
    {
        using var stream = ReferenceDataFiles.OpenProcessLibrary();
        return Parse(stream);
    }

    private static List<ProcessSample> Parse(Stream stream)
    {
        var file = JsonSerializer.Deserialize<FileJson>(stream, Options) ?? throw Invalid("file", "the file is empty.");
        if (string.IsNullOrWhiteSpace(file.Version))
            throw Invalid("file", "missing `version`.");

        var samples = new List<ProcessSample>();
        var keys = new HashSet<string>(StringComparer.Ordinal);
        foreach (var item in file.Items ?? [])
        {
            var key = item.Key?.Trim();
            if (string.IsNullOrEmpty(key))
                throw Invalid("(no key)", "empty `key`.");

            if (!keys.Add(key))
                throw Invalid(key, "`key` repeated.");

            samples.Add(ToSample(key, item));
        }

        return samples;
    }

    private static ProcessSample ToSample(string key, ItemJson item)
    {
        var name = TextNormalizer.CollapseWhitespace(item.Name);
        if (name.Length == 0 || name.Length > ProductionProcess.NameMaxLength)
            throw Invalid(key, "`name` empty or longer than the column.");

        if (string.IsNullOrWhiteSpace(item.CropSpeciesLibraryKey) || string.IsNullOrWhiteSpace(item.CropSpeciesName))
            throw Invalid(key, "`cropSpeciesLibraryKey` and `cropSpeciesName` are required.");

        if (!ProductionStandards.Choices.TryNormalize(item.Standard, out var standard))
            throw Invalid(key, "`standard` is not one of the 22 codes.");

        if (item.StructureLevels is < 1 or > 3)
            throw Invalid(key, "`structureLevels` must be 1, 2 or 3.");

        var stages = (item.Stages ?? []).Select(stage => new ProcessStageInput(null, stage.Name, [.. (stage.Steps ?? []).Select(step => ToStep(key, step))])).ToList();
        var steps = (item.Steps ?? []).Select(step => ToStep(key, step)).ToList();
        var tasks = (item.Tasks ?? []).Select(task => ToTask(key, task)).ToList();

        var onlyRightTier = item.StructureLevels switch
        {
            3 => steps.Count == 0 && tasks.Count == 0 && stages.Count > 0,
            2 => stages.Count == 0 && tasks.Count == 0 && steps.Count > 0,
            _ => stages.Count == 0 && steps.Count == 0 && tasks.Count > 0,
        };
        if (!onlyRightTier)
            throw Invalid(key, "only the array of the structure level may be filled, and it must not be empty.");

        if (stages.Any(stage => string.IsNullOrWhiteSpace(stage.Name) || stage.Steps.Count == 0))
            throw Invalid(key, "every stage needs a name and at least one step.");

        if (steps.Concat(stages.SelectMany(stage => stage.Steps)).Any(step => string.IsNullOrWhiteSpace(step.Name) || step.Tasks.Count == 0))
            throw Invalid(key, "every step needs a name and at least one task.");

        return new ProcessSample(key, name, item.CropSpeciesLibraryKey.Trim(), item.CropSpeciesName.Trim(), standard, item.StructureLevels, TextNormalizer.NormalizeOptional(item.Description), stages, steps, tasks);
    }

    private static ProcessStepInput ToStep(string key, StepJson step)
        => new(null, step.Name, [.. (step.Tasks ?? []).Select(task => ToTask(key, task))]);

    private static ProcessTaskInput ToTask(string key, TaskJson task)
    {
        if (string.IsNullOrWhiteSpace(task.Name) || task.Name.Length > ProductionProcessItem.NameMaxLength)
            throw Invalid(key, "a task has an empty or too long `name`.");

        if (task.StartDay is not (>= 1 and <= ProductionProcessItem.MaxDay) || task.EndDay is not (>= 1 and <= ProductionProcessItem.MaxDay) || task.EndDay < task.StartDay)
            throw Invalid(key, $"task `{task.Name}` needs 1 <= startDay <= endDay <= {ProductionProcessItem.MaxDay}.");

        return new ProcessTaskInput(
            null, task.Name.Trim(), TextNormalizer.NormalizeOptional(task.Instruction), task.IsRequired, task.NeedsTechnicalCheck, task.NeedsApproval, task.IsRecurring,
            task.StartDay, task.EndDay, TextNormalizer.NormalizeOptional(task.LaborCostType), task.LaborNorm, []);
    }

    private static InvalidOperationException Invalid(string where, string why)
        => new($"Process sample library: `{where}`: {why}");

    // ---- Hình dạng tệp ------------------------------------------------------------------------------------------------------------

    private sealed class FileJson
    {
        public string? Version { get; set; }
        public List<ItemJson>? Items { get; set; }
    }

    private sealed class ItemJson
    {
        public string? Key { get; set; }
        public string? Name { get; set; }
        public string? CropSpeciesLibraryKey { get; set; }
        public string? CropSpeciesName { get; set; }
        public string? Standard { get; set; }
        public int StructureLevels { get; set; }
        public string? Description { get; set; }
        public List<StageJson>? Stages { get; set; }
        public List<StepJson>? Steps { get; set; }
        public List<TaskJson>? Tasks { get; set; }
    }

    private sealed class StageJson
    {
        public string? Name { get; set; }
        public List<StepJson>? Steps { get; set; }
    }

    private sealed class StepJson
    {
        public string? Name { get; set; }
        public List<TaskJson>? Tasks { get; set; }
    }

    private sealed class TaskJson
    {
        public string? Name { get; set; }
        public string? Instruction { get; set; }
        public bool IsRequired { get; set; }
        public bool NeedsTechnicalCheck { get; set; }
        public bool NeedsApproval { get; set; }
        public bool IsRecurring { get; set; }
        public int? StartDay { get; set; }
        public int? EndDay { get; set; }
        public string? LaborCostType { get; set; }
        public decimal? LaborNorm { get; set; }
    }
}
