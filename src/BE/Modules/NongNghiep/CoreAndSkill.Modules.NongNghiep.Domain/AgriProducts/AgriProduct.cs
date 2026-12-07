using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.AgriProducts;

// Sản phẩm nông nghiệp — bảng nong_nghiep.agri_product (spec/nong-nghiep/san-pham-nong-nghiep/business-rules.md §5). Thuộc một loài (trỏ bằng id); nhóm và lĩnh vực
// của sản phẩm là của loài, KHÔNG lưu lại (SPN-BR-01). Việc kiểm "loài tồn tại, còn Hoạt động" là của handler.
public sealed class AgriProduct : CatalogEntity
{
    public Guid CropSpeciesId { get; private set; }

    public string Unit { get; private set; } = string.Empty;

    private AgriProduct()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<AgriProduct> Create(Guid cropSpeciesId, string? code, string? name, string? unit, bool isActive = true)
    {
        var product = new AgriProduct();
        var applied = product.Apply(cropSpeciesId, code, name, unit);
        if (applied.IsFailure)
            return Result.Failure<AgriProduct>(applied.Error!);

        product.SetActive(isActive);
        return Result.Success(product);
    }

    // Sửa mọi ô — kể cả đổi loài (SPN-BR-04). Thất bại thì KHÔNG đổi gì. Không đụng Source, LibraryKey.
    public Result Update(Guid cropSpeciesId, string? code, string? name, string? unit, bool isActive)
    {
        var applied = Apply(cropSpeciesId, code, name, unit);
        if (applied.IsFailure)
            return applied;

        SetActive(isActive);
        return Result.Success();
    }

    private Result Apply(Guid cropSpeciesId, string? code, string? name, string? unit)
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
        return Result.Success();
    }
}
