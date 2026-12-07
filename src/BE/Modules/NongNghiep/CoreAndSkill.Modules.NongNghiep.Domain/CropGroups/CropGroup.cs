using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.CropGroups;

// Nhóm nuôi trồng — bảng nong_nghiep.crop_group (spec/nong-nghiep/nhom-nuoi-trong/business-rules.md §5). Danh mục theo khuôn CatalogEntity: mã duy nhất không
// phân biệt hoa thường, tên được trùng, Hoạt động / Ngừng, nguồn ENTERPRISE hay INHERITED. Riêng nhóm: lĩnh vực (bản đầu chỉ Trồng trọt), hai đơn vị, mô tả.
public sealed class CropGroup : CatalogEntity
{
    public const int DescriptionMaxLength = 1000;

    public string Field { get; private set; } = CatalogUnits.FieldCrop;

    public string YieldUnit { get; private set; } = string.Empty;

    public string BaseUnit { get; private set; } = string.Empty;

    public string? Description { get; private set; }

    private CropGroup()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<CropGroup> Create(
        string? code, string? name, string? field, string? yieldUnit, string? baseUnit, string? description, bool isActive = true)
    {
        var group = new CropGroup();
        var applied = group.Apply(code, name, field, yieldUnit, baseUnit, description);
        if (applied.IsFailure)
            return Result.Failure<CropGroup>(applied.Error!);

        group.SetActive(isActive);
        return Result.Success(group);
    }

    // Sửa mọi ô. Thất bại thì KHÔNG đổi gì. Không đụng Source, LibraryKey (ADR-0178 quyết định 7).
    public Result Update(
        string? code, string? name, string? field, string? yieldUnit, string? baseUnit, string? description, bool isActive)
    {
        var applied = Apply(code, name, field, yieldUnit, baseUnit, description);
        if (applied.IsFailure)
            return applied;

        SetActive(isActive);
        return Result.Success();
    }

    private Result Apply(string? code, string? name, string? field, string? yieldUnit, string? baseUnit, string? description)
    {
        if (!CatalogUnits.TryNormalizeField(field, out var fieldCode))
            return Result.Failure(CatalogDomainErrors.FieldInvalid);

        if (!CatalogUnits.TryNormalizeYieldUnit(yieldUnit, out var yieldCode) || !CatalogUnits.TryNormalizeBaseUnit(baseUnit, out var baseCode))
            return Result.Failure(CatalogDomainErrors.UnitInvalid);

        var named = SetCodeAndName(code, name);
        if (named.IsFailure)
            return named;

        Field = fieldCode;
        YieldUnit = yieldCode;
        BaseUnit = baseCode;
        Description = TextNormalizer.NormalizeOptional(description);
        return Result.Success();
    }
}
