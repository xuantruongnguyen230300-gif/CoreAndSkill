using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using FluentValidation;
using FluentValidation.Results;

namespace CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;

// ---- Thân nhận từ ngoài: ô chữ nullable (validator bắt vắng), mảng nullable (vắng = rỗng) ---------------------------------------------------------------------------------------------

public sealed record ProcessMaterialRow(string? MaterialGroup, Guid MaterialId, decimal? Norm);

public sealed record ProcessTaskRow(
    Guid? Id,
    string? Name,
    string? Instruction,
    bool IsRequired,
    bool NeedsTechnicalCheck,
    bool NeedsApproval,
    bool IsRecurring,
    int? StartDay,
    int? EndDay,
    string? LaborCostType,
    decimal? LaborNorm,
    IReadOnlyList<ProcessMaterialRow>? Materials);

public sealed record ProcessStepRow(Guid? Id, string? Name, IReadOnlyList<ProcessTaskRow>? Tasks);

public sealed record ProcessStageRow(Guid? Id, string? Name, IReadOnlyList<ProcessStepRow>? Steps);

// Phần nội dung chung của lệnh Thêm và lệnh Sửa — để MỘT bộ rule và MỘT bộ kiểm cơ sở dữ liệu dùng cho cả hai (và cho nhân bản, sao chép mẫu qua ToInput).
public interface IProcessContentCommand
{
    string? Name { get; }
    string? Field { get; }
    Guid CropSpeciesId { get; }
    Guid? CropVarietyId { get; }
    string? Standard { get; }
    IReadOnlyList<string>? ProvinceCodes { get; }
    decimal? ExpectedYield { get; }
    string? YieldUnit { get; }
    int? StructureLevels { get; }
    bool RequireTaskApproval { get; }
    string? Description { get; }
    IReadOnlyList<ProcessStageRow>? Stages { get; }
    IReadOnlyList<ProcessStepRow>? Steps { get; }
    IReadOnlyList<ProcessTaskRow>? Tasks { get; }
}

// Bộ rule của validator (kiểm tức thời, không đọc database): ô chữ, số, mã cố định, và cả cây — khoá lỗi của dòng trong cây dạng `Stages[0].Steps[1].Tasks[2].Name` (card production-processes.md §4).
// Mỗi ô chỉ ra MỘT mã; lỗi của dòng gắn vào ĐÚNG ô của đúng dòng. Viết tay một rule Custom trên cả cây vì khoá phải có chỉ số và vì MaxLength/MaxItems phải mang tham số.
internal static class ProcessContentRules
{
    public static void Add<T>(AbstractValidator<T> validator)
        where T : IProcessContentCommand
    {
        validator.RuleFor(x => x.Name!)
            .Must(name => !string.IsNullOrWhiteSpace(name)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(ProductionProcessRules.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Name");

        validator.RuleFor(x => x.Field!)
            .Cascade(CascadeMode.Stop)
            .Must(field => !string.IsNullOrWhiteSpace(field)).WithErrorCode(CommonErrors.Required.Code)
            .Must(field => CatalogUnits.TryNormalizeField(field, out _)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Field");

        validator.RuleFor(x => x.CropSpeciesId).RequiredId();

        validator.RuleFor(x => x.CropVarietyId)
            .Must(id => id is null || id != Guid.Empty).WithErrorCode(CommonErrors.Format.Code);

        validator.RuleFor(x => x.Standard!)
            .Cascade(CascadeMode.Stop)
            .Must(standard => !string.IsNullOrWhiteSpace(standard)).WithErrorCode(CommonErrors.Required.Code)
            .Must(standard => ProductionStandards.Choices.Contains(standard)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Standard");

        validator.RuleFor(x => x.StructureLevels)
            .Cascade(CascadeMode.Stop)
            .Must(levels => levels is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(levels => levels is >= 1 and <= 3).WithErrorCode(CommonErrors.Format.Code);

        validator.RuleFor(x => x.Description).OptionalText(ProductionProcessRules.DescriptionMaxLength);

        validator.RuleFor(x => x).Custom((command, context) =>
        {
            ValidateProvinces(command, context);
            ValidateYield(command, context);
            ValidateTree(command, context);
        });
    }

    private static void ValidateProvinces<T>(T command, ValidationContext<T> context)
        where T : IProcessContentCommand
    {
        var codes = command.ProvinceCodes;
        if (codes is null || codes.Count == 0)
        {
            Fail(context, "ProvinceCodes", CommonErrors.Required.Code);
            return;
        }

        if (codes.Count > ProductionProcess.MaxProvinces)
            Fail(context, "ProvinceCodes", CommonErrors.MaxItems.Code, "MaxItems", ProductionProcess.MaxProvinces);

        for (var i = 0; i < codes.Count; i++)
        {
            if (string.IsNullOrWhiteSpace(codes[i]) || codes[i].Trim().Length > Domain.Addresses.AdministrativeAddress.CodeMaxLength)
                Fail(context, $"ProvinceCodes[{i}]", CommonErrors.Format.Code);
        }

        if (codes.Select(code => code?.Trim()).Distinct(StringComparer.Ordinal).Count() != codes.Count)
            Fail(context, "ProvinceCodes", CommonErrors.DuplicateItems.Code);
    }

    private static void ValidateYield<T>(T command, ValidationContext<T> context)
        where T : IProcessContentCommand
    {
        if (command.ExpectedYield is { } expected)
        {
            if (expected < 0 || expected > ProductionProcess.MaxExpectedYield)
                Fail(context, "ExpectedYield", CommonErrors.Format.Code);

            if (string.IsNullOrWhiteSpace(command.YieldUnit))
                Fail(context, "YieldUnit", CommonErrors.Required.Code);
            else if (!CatalogUnits.TryNormalizeYieldUnit(command.YieldUnit, out _))
                Fail(context, "YieldUnit", CommonErrors.Format.Code);
        }
        else if (!string.IsNullOrWhiteSpace(command.YieldUnit))
        {
            Fail(context, "YieldUnit", CommonErrors.Format.Code);
        }
    }

    private static void ValidateTree<T>(T command, ValidationContext<T> context)
        where T : IProcessContentCommand
    {
        if (command.StructureLevels is not (>= 1 and <= 3))
            return;

        var levels = command.StructureLevels.Value;
        var stages = command.Stages ?? [];
        var steps = command.Steps ?? [];
        var tasks = command.Tasks ?? [];

        // Chỉ mảng ứng với số cấp được khác rỗng.
        if (levels != 3 && stages.Count > 0)
            Fail(context, "Stages", CommonErrors.Format.Code);
        if (levels != 2 && steps.Count > 0)
            Fail(context, "Steps", CommonErrors.Format.Code);
        if (levels != 1 && tasks.Count > 0)
            Fail(context, "Tasks", CommonErrors.Format.Code);

        var rootName = RootName(levels);
        var totalSteps = 0;
        var totalTasks = 0;

        switch (levels)
        {
            case 3:
                if (stages.Count > ProductionProcess.MaxStages)
                    Fail(context, "Stages", CommonErrors.MaxItems.Code, "MaxItems", ProductionProcess.MaxStages);

                for (var i = 0; i < stages.Count; i++)
                {
                    var stage = stages[i];
                    var path = $"Stages[{i}]";
                    if (stage is null)
                    {
                        Fail(context, path, CommonErrors.Required.Code);
                        continue;
                    }

                    CheckName(context, path, stage.Name);
                    var children = stage.Steps ?? [];
                    totalSteps += children.Count;
                    totalTasks += CheckSteps(context, children, path + ".Steps");
                }

                break;
            case 2:
                totalSteps = steps.Count;
                totalTasks += CheckSteps(context, steps, "Steps");
                break;
            default:
                totalTasks = CheckTasks(context, tasks, "Tasks");
                break;
        }

        if (totalSteps > ProductionProcess.MaxSteps)
            Fail(context, rootName, CommonErrors.MaxItems.Code, "MaxItems", ProductionProcess.MaxSteps);

        if (totalTasks > ProductionProcess.MaxTasks)
            Fail(context, rootName, CommonErrors.MaxItems.Code, "MaxItems", ProductionProcess.MaxTasks);
    }

    private static int CheckSteps<T>(ValidationContext<T> context, IReadOnlyList<ProcessStepRow> steps, string prefix)
    {
        var tasks = 0;
        for (var i = 0; i < steps.Count; i++)
        {
            var step = steps[i];
            var path = $"{prefix}[{i}]";
            if (step is null)
            {
                Fail(context, path, CommonErrors.Required.Code);
                continue;
            }

            CheckName(context, path, step.Name);
            tasks += CheckTasks(context, step.Tasks ?? [], path + ".Tasks");
        }

        return tasks;
    }

    private static int CheckTasks<T>(ValidationContext<T> context, IReadOnlyList<ProcessTaskRow> tasks, string prefix)
    {
        for (var i = 0; i < tasks.Count; i++)
        {
            var task = tasks[i];
            var path = $"{prefix}[{i}]";
            if (task is null)
            {
                Fail(context, path, CommonErrors.Required.Code);
                continue;
            }

            CheckName(context, path, task.Name);

            if (task.Instruction is { Length: > ProductionProcessItem.InstructionMaxLength })
                Fail(context, path + ".Instruction", CommonErrors.MaxLength.Code, "MaxLength", ProductionProcessItem.InstructionMaxLength);

            if (task.LaborCostType is { Length: > ProductionProcessItem.LaborCostTypeMaxLength })
                Fail(context, path + ".LaborCostType", CommonErrors.MaxLength.Code, "MaxLength", ProductionProcessItem.LaborCostTypeMaxLength);

            if (task.StartDay is { } start && (start < 1 || start > ProductionProcessItem.MaxDay))
                Fail(context, path + ".StartDay", CommonErrors.Format.Code);

            if (task.EndDay is { } end && (end < 1 || end > ProductionProcessItem.MaxDay || (task.StartDay is { } s && end < s)))
                Fail(context, path + ".EndDay", CommonErrors.Format.Code);

            if (task.LaborNorm is { } labor && (labor < 0 || labor > ProductionProcessItem.MaxLaborNorm))
                Fail(context, path + ".LaborNorm", CommonErrors.Format.Code);

            CheckMaterials(context, task.Materials ?? [], path + ".Materials");
        }

        return tasks.Count;
    }

    private static void CheckMaterials<T>(ValidationContext<T> context, IReadOnlyList<ProcessMaterialRow> materials, string prefix)
    {
        if (materials.Count > ProductionProcessItem.MaxMaterials)
            Fail(context, prefix, CommonErrors.MaxItems.Code, "MaxItems", ProductionProcessItem.MaxMaterials);

        var keys = new HashSet<(string, Guid)>();
        var repeated = false;
        for (var i = 0; i < materials.Count; i++)
        {
            var material = materials[i];
            var path = $"{prefix}[{i}]";
            if (material is null)
            {
                Fail(context, path, CommonErrors.Required.Code);
                continue;
            }

            if (string.IsNullOrWhiteSpace(material.MaterialGroup))
                Fail(context, path + ".MaterialGroup", CommonErrors.Required.Code);
            else if (!DiseaseChoices.PriceMaterialGroups.TryNormalize(material.MaterialGroup, out var group))
                Fail(context, path + ".MaterialGroup", CommonErrors.Format.Code);
            else if (material.MaterialId != Guid.Empty && !keys.Add((group, material.MaterialId)))
                repeated = true;

            if (material.MaterialId == Guid.Empty)
                Fail(context, path + ".MaterialId", CommonErrors.Required.Code);

            if (material.Norm is not { } norm)
                Fail(context, path + ".Norm", CommonErrors.Required.Code);
            else if (norm < 0 || norm > ProductionProcessItem.MaxMaterialNorm)
                Fail(context, path + ".Norm", CommonErrors.Format.Code);
        }

        if (repeated)
            Fail(context, prefix, CommonErrors.DuplicateItems.Code);
    }

    private static void CheckName<T>(ValidationContext<T> context, string path, string? name)
    {
        // Bản nháp được để trống tên — chỉ xuất bản mới đòi (QT-AC-02.9); độ dài thì luôn kiểm.
        if (name is { Length: > ProductionProcessItem.NameMaxLength })
            Fail(context, path + ".Name", CommonErrors.MaxLength.Code, "MaxLength", ProductionProcessItem.NameMaxLength);
    }

    public static string RootName(int levels) => levels switch { 3 => "Stages", 2 => "Steps", _ => "Tasks" };

    // Câu hiển thị không nằm ở BE (luật R8): thông điệp của failure chỉ là chính mã; ra dây chỉ có mã và tham số trong allowlist.
    private static void Fail<T>(ValidationContext<T> context, string property, string code, string? paramName = null, int paramValue = 0)
    {
        var failure = new ValidationFailure(property, code) { ErrorCode = code };
        if (paramName is not null)
            failure.FormattedMessagePlaceholderValues = new Dictionary<string, object> { [paramName] = paramValue };

        context.AddFailure(failure);
    }

    // Đường dẫn khoá của mọi công việc trong cây nhận vào, theo thứ tự — để lỗi kiểm database (vật tư) gắn đúng dòng.
    public static IEnumerable<(string Path, ProcessTaskRow Task)> TasksWithPaths(IProcessContentCommand command)
    {
        switch (command.StructureLevels)
        {
            case 3:
                var stages = command.Stages ?? [];
                for (var i = 0; i < stages.Count; i++)
                {
                    var steps = stages[i]?.Steps ?? [];
                    for (var j = 0; j < steps.Count; j++)
                    {
                        foreach (var task in Numbered(steps[j]?.Tasks, $"Stages[{i}].Steps[{j}].Tasks"))
                            yield return task;
                    }
                }

                break;
            case 2:
                var topSteps = command.Steps ?? [];
                for (var j = 0; j < topSteps.Count; j++)
                {
                    foreach (var task in Numbered(topSteps[j]?.Tasks, $"Steps[{j}].Tasks"))
                        yield return task;
                }

                break;
            default:
                foreach (var task in Numbered(command.Tasks, "Tasks"))
                    yield return task;

                break;
        }
    }

    private static IEnumerable<(string, ProcessTaskRow)> Numbered(IReadOnlyList<ProcessTaskRow>? tasks, string prefix)
    {
        for (var k = 0; k < (tasks?.Count ?? 0); k++)
        {
            if (tasks![k] is { } task)
                yield return ($"{prefix}[{k}]", task);
        }
    }

    // Đầu vào miền từ lệnh đã qua validator. `baseUnit` do máy chủ lấy từ loài.
    public static ProcessContentInput ToInput(IProcessContentCommand command, string baseUnit)
        => new(
            command.Name,
            command.Field,
            command.CropSpeciesId,
            command.CropVarietyId,
            command.Standard,
            [.. (command.ProvinceCodes ?? []).Select(code => code?.Trim() ?? string.Empty)],
            command.ExpectedYield,
            command.YieldUnit,
            baseUnit,
            command.StructureLevels ?? 3,
            command.RequireTaskApproval,
            command.Description,
            [.. (command.Stages ?? []).Select(stage => new ProcessStageInput(stage.Id, stage.Name, [.. (stage.Steps ?? []).Select(ToStep)]))],
            [.. (command.Steps ?? []).Select(ToStep)],
            [.. (command.Tasks ?? []).Select(ToTask)]);

    private static ProcessStepInput ToStep(ProcessStepRow step)
        => new(step.Id, step.Name, [.. (step.Tasks ?? []).Select(ToTask)]);

    private static ProcessTaskInput ToTask(ProcessTaskRow task)
        => new(
            task.Id,
            task.Name,
            task.Instruction,
            task.IsRequired,
            task.NeedsTechnicalCheck,
            task.NeedsApproval,
            task.IsRecurring,
            task.StartDay,
            task.EndDay,
            task.LaborCostType,
            task.LaborNorm,
            [.. (task.Materials ?? []).Select(ToMaterial)]);

    private static ProcessMaterial ToMaterial(ProcessMaterialRow row)
    {
        DiseaseChoices.PriceMaterialGroups.TryNormalize(row.MaterialGroup, out var group);
        return new ProcessMaterial(group, row.MaterialId, row.Norm ?? 0m);
    }
}

// Phần kiểm cần ĐỌC database, dùng chung cho Thêm và Sửa: tên không trùng, loài, giống, tỉnh, vật tư. Trả các lỗi theo khoá ô; rỗng khi hợp lệ.
internal static class ProcessContentChecks
{
    public sealed record Outcome(List<(string, Error)> Errors, ProcessSpeciesState? Species);

    // `existing` null ở lệnh Thêm: mọi loài, giống, vật tư phải còn Hoạt động. Ở lệnh Sửa, loài/giống/vật tư Ngừng hoạt động chỉ bị từ chối khi ĐỔI sang nó.
    public static async Task<Outcome> CheckAsync(
        IProductionProcessRepository processes,
        IAdministrativeUnitCatalog catalog,
        IPriceMaterialReader materials,
        IProcessContentCommand command,
        ProductionProcess? existing,
        CancellationToken ct)
    {
        var errors = new List<(string, Error)>();

        var name = TextNormalizer.CollapseWhitespace(command.Name);
        if (name.Length > 0 && await processes.NameTakenAsync(name, existing?.Id, ct))
            errors.Add(("Name", ProductionProcessErrors.NameTaken.WithParams(("Name", name))));

        var species = await processes.FindSpeciesAsync(command.CropSpeciesId, ct);
        if (species is null)
            errors.Add(("CropSpeciesId", ProductionProcessErrors.CropSpeciesNotFound));
        else if (!species.IsActive && existing?.CropSpeciesId != command.CropSpeciesId)
            errors.Add(("CropSpeciesId", ProductionProcessErrors.CropSpeciesInactive));

        if (command.CropVarietyId is { } varietyId)
        {
            var variety = await processes.FindVarietyAsync(varietyId, ct);
            if (variety is null)
                errors.Add(("CropVarietyId", ProductionProcessErrors.CropVarietyNotFound));
            else if (variety.CropSpeciesId != command.CropSpeciesId)
                errors.Add(("CropVarietyId", ProductionProcessErrors.CropVarietyNotOfSpecies));
            else if (!variety.IsActive && existing?.CropVarietyId != varietyId)
                errors.Add(("CropVarietyId", ProductionProcessErrors.CropVarietyInactive));
        }

        var codes = command.ProvinceCodes ?? [];
        for (var i = 0; i < codes.Count; i++)
        {
            if (catalog.FindProvince(codes[i].Trim()) is null)
                errors.Add(($"ProvinceCodes[{i}]", ProductionProcessErrors.ProvinceNotFound));
        }

        await CheckMaterialsAsync(materials, command, existing, errors, ct);
        return new Outcome(errors, species);
    }

    private static async Task CheckMaterialsAsync(
        IPriceMaterialReader materials,
        IProcessContentCommand command,
        ProductionProcess? existing,
        List<(string, Error)> errors,
        CancellationToken ct)
    {
        // Vật tư đã có trong bản đang soạn: Ngừng hoạt động vẫn giữ được.
        HashSet<(string, Guid)> already = existing is null
            ? []
            : existing.Items.Where(i => i.VersionNo == 0 && !i.IsDeleted).SelectMany(i => i.Materials).Select(m => (m.MaterialGroup, m.MaterialId)).ToHashSet();

        var lookups = new Dictionary<(string, Guid), PriceMaterialRef?>();
        foreach (var (path, task) in ProcessContentRules.TasksWithPaths(command))
        {
            var rows = task.Materials ?? [];
            for (var j = 0; j < rows.Count; j++)
            {
                var row = rows[j];
                if (row is null || row.MaterialId == Guid.Empty || !DiseaseChoices.PriceMaterialGroups.TryNormalize(row.MaterialGroup, out var group))
                    continue;

                var key = (group, row.MaterialId);
                if (!lookups.TryGetValue(key, out var found))
                    lookups[key] = found = await materials.FindAsync(group, row.MaterialId, ct);

                var field = $"{path}.Materials[{j}].MaterialId";
                if (found is null)
                    errors.Add((field, ProductionProcessErrors.MaterialNotFound));
                else if (!found.IsActive && !already.Contains(key))
                    errors.Add((field, ProductionProcessErrors.MaterialInactive));
            }
        }
    }
}
