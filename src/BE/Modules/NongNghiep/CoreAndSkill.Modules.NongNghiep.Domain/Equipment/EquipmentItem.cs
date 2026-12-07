using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Equipment;

// Thiết bị – dụng cụ — bảng nong_nghiep.equipment (spec/nong-nghiep/thiet-bi-dung-cu/business-rules.md §5). Tên lớp là EquipmentItem (không phải Equipment) để không
// trùng tên không gian tên cùng đoạn cuối. Hình ảnh (TDC-US-02) chưa có ở lượt này — cần tài nguyên tệp đính kèm.
public sealed class EquipmentItem : CatalogEntity
{
    public const int DescriptionMaxLength = 1000;

    public string EquipmentClass { get; private set; } = string.Empty;

    public string Unit { get; private set; } = string.Empty;

    public string? Description { get; private set; }

    private EquipmentItem()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<EquipmentItem> Create(
        string? code, string? name, string? equipmentClass, string? unit, string? description, bool isActive = true)
    {
        var entity = new EquipmentItem();
        var applied = entity.Apply(code, name, equipmentClass, unit, description);
        if (applied.IsFailure)
            return Result.Failure<EquipmentItem>(applied.Error!);

        entity.SetActive(isActive);
        return Result.Success(entity);
    }

    // Sửa mọi ô. Thất bại thì KHÔNG đổi gì. Không đụng Source, LibraryKey.
    public Result Update(string? code, string? name, string? equipmentClass, string? unit, string? description, bool isActive)
    {
        var applied = Apply(code, name, equipmentClass, unit, description);
        if (applied.IsFailure)
            return applied;

        SetActive(isActive);
        return Result.Success();
    }

    private Result Apply(string? code, string? name, string? equipmentClass, string? unit, string? description)
    {
        if (!MaterialChoices.EquipmentClasses.TryNormalize(equipmentClass, out var classCode))
            return Result.Failure(CatalogDomainErrors.ClassInvalid);

        if (!MaterialChoices.EquipmentUnits.TryNormalize(unit, out var unitCode))
            return Result.Failure(CatalogDomainErrors.UnitInvalid);

        var named = SetCodeAndName(code, name);
        if (named.IsFailure)
            return named;

        EquipmentClass = classCode;
        Unit = unitCode;
        Description = TextNormalizer.NormalizeOptional(description);
        return Result.Success();
    }
}
