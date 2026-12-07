using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Species;

// Loài cây trồng — bảng nong_nghiep.crop_species kèm crop_species_stage (spec/nong-nghiep/loai-cay-trong/business-rules.md §5). Thuộc đúng một nhóm nuôi trồng
// (trỏ bằng id, chỉ ở mức id — nhóm là aggregate khác); có 0..n giai đoạn sinh trưởng là con của aggregate này: chỉ CropSpecies tạo, sửa, gỡ chúng.
// Việc kiểm "nhóm tồn tại, còn Hoạt động" là của handler (cần đọc bảng khác).
public sealed class CropSpecies : CatalogEntity
{
    public const int ScientificNameMaxLength = 200;
    public const int CitationMaxLength = 500;
    public const int DescriptionMaxLength = 1000;
    public const int StageNameMaxLength = 200;
    public const int StageDescriptionMaxLength = 1000;
    public const int MaxStages = 50;

    // Trần số ngày — số nguyên, 0 trở lên (LCT-BR-04).
    public const int MaxDays = 100000;

    private readonly List<CropSpeciesStage> _stages = [];

    public Guid CropGroupId { get; private set; }

    public string? ScientificName { get; private set; }

    public string YieldUnit { get; private set; } = string.Empty;

    public string BaseUnit { get; private set; } = string.Empty;

    public int? GrowthDays { get; private set; }

    public int? HarvestDays { get; private set; }

    public int? RestDays { get; private set; }

    public string? Citation { get; private set; }

    public string? Description { get; private set; }

    // Chỉ các giai đoạn CHƯA xoá có nghĩa; thứ tự bằng SortOrder.
    public IReadOnlyCollection<CropSpeciesStage> Stages => _stages;

    private CropSpecies()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<CropSpecies> Create(
        Guid cropGroupId,
        string? code,
        string? name,
        string? scientificName,
        string? yieldUnit,
        string? baseUnit,
        int? growthDays,
        int? harvestDays,
        int? restDays,
        string? citation,
        string? description,
        bool isActive,
        IReadOnlyList<CropSpeciesStageInput> stages)
    {
        var species = new CropSpecies();
        var applied = species.Apply(
            cropGroupId, code, name, scientificName, yieldUnit, baseUnit, growthDays, harvestDays, restDays, citation, description, stages);
        if (applied.IsFailure)
            return Result.Failure<CropSpecies>(applied.Error!);

        species.SetActive(isActive);
        species.ReplaceStages(stages);
        return Result.Success(species);
    }

    // Sửa mọi ô và THAY danh sách giai đoạn. Thất bại thì KHÔNG đổi gì. Không đụng Source, LibraryKey.
    public Result Update(
        Guid cropGroupId,
        string? code,
        string? name,
        string? scientificName,
        string? yieldUnit,
        string? baseUnit,
        int? growthDays,
        int? harvestDays,
        int? restDays,
        string? citation,
        string? description,
        bool isActive,
        IReadOnlyList<CropSpeciesStageInput> stages)
    {
        var applied = Apply(
            cropGroupId, code, name, scientificName, yieldUnit, baseUnit, growthDays, harvestDays, restDays, citation, description, stages);
        if (applied.IsFailure)
            return applied;

        SetActive(isActive);
        ReplaceStages(stages);
        return Result.Success();
    }

    // Xoá mềm loài kéo theo giai đoạn của nó. Việc chặn "đang được dùng" là của handler.
    public override void Remove()
    {
        base.Remove();
        foreach (var stage in _stages)
            stage.IsDeleted = true;
    }

    private Result Apply(
        Guid cropGroupId,
        string? code,
        string? name,
        string? scientificName,
        string? yieldUnit,
        string? baseUnit,
        int? growthDays,
        int? harvestDays,
        int? restDays,
        string? citation,
        string? description,
        IReadOnlyList<CropSpeciesStageInput> stages)
    {
        if (cropGroupId == Guid.Empty)
            return Result.Failure(CatalogDomainErrors.ParentRequired);

        if (!CatalogUnits.TryNormalizeYieldUnit(yieldUnit, out var yieldCode) || !CatalogUnits.TryNormalizeBaseUnit(baseUnit, out var baseCode))
            return Result.Failure(CatalogDomainErrors.UnitInvalid);

        if (!IsValidDays(growthDays) || !IsValidDays(harvestDays) || !IsValidDays(restDays))
            return Result.Failure(CatalogDomainErrors.DaysInvalid);

        if (stages.Any(stage => TextNormalizer.CollapseWhitespace(stage.Name).Length == 0))
            return Result.Failure(CatalogDomainErrors.StageNameRequired);

        var named = SetCodeAndName(code, name);
        if (named.IsFailure)
            return named;

        CropGroupId = cropGroupId;
        ScientificName = TextNormalizer.NormalizeOptional(scientificName);
        YieldUnit = yieldCode;
        BaseUnit = baseCode;
        GrowthDays = growthDays;
        HarvestDays = harvestDays;
        RestDays = restDays;
        Citation = TextNormalizer.NormalizeOptional(citation);
        Description = TextNormalizer.NormalizeOptional(description);
        return Result.Success();
    }

    private static bool IsValidDays(int? days) => days is null or (>= 0 and <= MaxDays);

    // Thay danh sách giai đoạn bằng `wanted`: dòng thứ i ghi đè dòng thứ i hiện có (giữ id), dòng thừa của cũ bị xoá mềm, dòng thừa của mới được thêm.
    // SortOrder là 1…n liên tục theo thứ tự mảng.
    private void ReplaceStages(IReadOnlyList<CropSpeciesStageInput> wanted)
    {
        var current = _stages.Where(stage => !stage.IsDeleted).OrderBy(stage => stage.SortOrder).ToList();

        for (var i = 0; i < wanted.Count; i++)
        {
            if (i < current.Count)
                current[i].Set(i + 1, wanted[i]);
            else
                _stages.Add(CropSpeciesStage.Create(Id, i + 1, wanted[i]));
        }

        for (var i = wanted.Count; i < current.Count; i++)
            current[i].IsDeleted = true;
    }
}
