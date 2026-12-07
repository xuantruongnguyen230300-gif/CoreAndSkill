using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Species;

// Một giai đoạn sinh trưởng của loài — bảng nong_nghiep.crop_species_stage (LCT-BR-05). Thuộc aggregate CropSpecies: chỉ CropSpecies tạo, sửa, gỡ nó.
// Gỡ là xoá mềm. Tên giai đoạn lặp trong một loài không bị chặn (LCT-BR-07).
public sealed class CropSpeciesStage : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid CropSpeciesId { get; private set; }

    // 1…n liên tục theo thứ tự nhập.
    public int SortOrder { get; private set; }

    public string Name { get; private set; } = string.Empty;

    public string? Description { get; private set; }

    private CropSpeciesStage()
    {
        // EF Core cần ctor không tham số.
    }

    internal static CropSpeciesStage Create(Guid cropSpeciesId, int sortOrder, CropSpeciesStageInput input)
    {
        var stage = new CropSpeciesStage { CropSpeciesId = cropSpeciesId };
        stage.Set(sortOrder, input);
        return stage;
    }

    internal void Set(int sortOrder, CropSpeciesStageInput input)
    {
        SortOrder = sortOrder;
        Name = TextNormalizer.CollapseWhitespace(input.Name);
        Description = TextNormalizer.NormalizeOptional(input.Description);
        IsDeleted = false;
    }
}

// Một dòng giai đoạn do người dùng nhập — đầu vào của CropSpecies.Create / Update.
public sealed record CropSpeciesStageInput(string? Name, string? Description);
