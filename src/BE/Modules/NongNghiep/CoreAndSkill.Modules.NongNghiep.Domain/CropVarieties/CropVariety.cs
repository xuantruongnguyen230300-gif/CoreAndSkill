using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.CropVarieties;

// Giống cây trồng — bảng nong_nghiep.crop_variety (spec/nong-nghiep/giong-cay-trong/business-rules.md §5). Thuộc một loài (trỏ bằng id); nhóm là của loài, không
// lưu lại (GCT-BR-01). Hình ảnh (GCT-BR-03) chưa có ở lượt này — cần tài nguyên tệp đính kèm.
public sealed class CropVariety : CatalogEntity
{
    public const int DescriptionMaxLength = 1000;

    public Guid CropSpeciesId { get; private set; }

    public string Unit { get; private set; } = string.Empty;

    public string? Description { get; private set; }

    private CropVariety()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<CropVariety> Create(
        Guid cropSpeciesId, string? code, string? name, string? unit, string? description, bool isActive = true)
    {
        var variety = new CropVariety();
        var applied = variety.Apply(cropSpeciesId, code, name, unit, description);
        if (applied.IsFailure)
            return Result.Failure<CropVariety>(applied.Error!);

        variety.SetActive(isActive);
        return Result.Success(variety);
    }

    // Sửa mọi ô. Thất bại thì KHÔNG đổi gì. Không đụng Source, LibraryKey.
    public Result Update(Guid cropSpeciesId, string? code, string? name, string? unit, string? description, bool isActive)
    {
        var applied = Apply(cropSpeciesId, code, name, unit, description);
        if (applied.IsFailure)
            return applied;

        SetActive(isActive);
        return Result.Success();
    }

    private Result Apply(Guid cropSpeciesId, string? code, string? name, string? unit, string? description)
    {
        if (cropSpeciesId == Guid.Empty)
            return Result.Failure(CatalogDomainErrors.ParentRequired);

        if (!CatalogUnits.TryNormalizeYieldUnit(unit, out var unitCode))
            return Result.Failure(CatalogDomainErrors.UnitInvalid);

        var named = SetCodeAndName(code, name);
        if (named.IsFailure)
            return named;

        CropSpeciesId = cropSpeciesId;
        Unit = unitCode;
        Description = TextNormalizer.NormalizeOptional(description);
        return Result.Success();
    }
}
