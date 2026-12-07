using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;

// Nhóm sản xuất — bảng nong_nghiep.production_group (spec/nong-nghiep/nhom-san-xuat/business-rules.md §5). Nhóm các nông hộ cùng trồng một loài theo một tiêu chuẩn.
// Mã nhập tay lúc tạo, KHÔNG sửa được sau đó (NSX-BR-02) — nên Update không nhận mã. Số nông hộ, tổng diện tích, năng lực sản xuất là số TÍNH khi đọc (NSX-BR-04…06),
// không có cột. Hình ảnh (NSX-BR-11) chưa lưu ở lượt này (P1-Q36). Chủ thể của chính nó — bộ lọc `HouseholdScope` đọc theo `Id` (ca riêng, không interface).
public sealed class ProductionGroup : OrganizationEntity
{
    public const int PlantingAreaCodeMaxLength = 50;

    public string Field { get; private set; } = CatalogUnits.FieldCrop;

    public string Standard { get; private set; } = string.Empty;

    public Guid CropSpeciesId { get; private set; }

    // Sản phẩm nông nghiệp chính — thuộc loài đã chọn (NSX-BR-01). Việc "thuộc loài" kiểm ở handler vì cần đọc bảng sản phẩm.
    public Guid MainProductId { get; private set; }

    public string? PlantingAreaCode { get; private set; }

    // Công khai / Riêng tư — chỉ là nhãn (NSX-BR-03).
    public bool IsPublic { get; private set; } = true;

    public decimal Longitude { get; private set; }

    public decimal Latitude { get; private set; }

    public AdministrativeAddress Address { get; private set; } = null!;

    private ProductionGroup()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<ProductionGroup> Create(
        string? code,
        string? name,
        string? field,
        string? standard,
        Guid cropSpeciesId,
        Guid mainProductId,
        string? plantingAreaCode,
        bool isPublic,
        decimal longitude,
        decimal latitude,
        AdministrativeAddress? address,
        bool isActive = true)
    {
        var group = new ProductionGroup();

        var coded = group.SetCodeAndName(code, name);
        if (coded.IsFailure)
            return Result.Failure<ProductionGroup>(coded.Error!);

        var applied = group.Apply(field, standard, cropSpeciesId, mainProductId, plantingAreaCode, isPublic, longitude, latitude, address);
        if (applied.IsFailure)
            return Result.Failure<ProductionGroup>(applied.Error!);

        group.SetActive(isActive);
        return Result.Success(group);
    }

    // Sửa mọi ô TRỪ mã. Thất bại thì KHÔNG đổi gì.
    public Result Update(
        string? name,
        string? field,
        string? standard,
        Guid cropSpeciesId,
        Guid mainProductId,
        string? plantingAreaCode,
        bool isPublic,
        decimal longitude,
        decimal latitude,
        AdministrativeAddress? address,
        bool isActive)
    {
        if (TextNormalizer.CollapseWhitespace(name).Length == 0)
            return Result.Failure(CatalogDomainErrors.NameRequired);

        var applied = Apply(field, standard, cropSpeciesId, mainProductId, plantingAreaCode, isPublic, longitude, latitude, address);
        if (applied.IsFailure)
            return applied;

        SetName(name);
        SetActive(isActive);
        return Result.Success();
    }

    private Result Apply(
        string? field,
        string? standard,
        Guid cropSpeciesId,
        Guid mainProductId,
        string? plantingAreaCode,
        bool isPublic,
        decimal longitude,
        decimal latitude,
        AdministrativeAddress? address)
    {
        if (!CatalogUnits.TryNormalizeField(field, out var fieldCode))
            return Result.Failure(CatalogDomainErrors.FieldInvalid);

        if (!ProductionStandards.Choices.TryNormalize(standard, out var standardCode))
            return Result.Failure(ProductionGroupDomainErrors.StandardInvalid);

        if (cropSpeciesId == Guid.Empty || mainProductId == Guid.Empty)
            return Result.Failure(CatalogDomainErrors.ParentRequired);

        if (longitude is < -180m or > 180m || latitude is < -90m or > 90m)
            return Result.Failure(ProductionGroupDomainErrors.CoordinateInvalid);

        // Địa chỉ chi tiết BẮT BUỘC ở nhóm (NSX-BR-11), tuỳ chọn ở nông hộ và vườn.
        if (address is null || string.IsNullOrEmpty(address.Detail))
            return Result.Failure(ProductionGroupDomainErrors.AddressDetailRequired);

        Field = fieldCode;
        Standard = standardCode;
        CropSpeciesId = cropSpeciesId;
        MainProductId = mainProductId;
        PlantingAreaCode = TextNormalizer.NormalizeOptional(plantingAreaCode);
        IsPublic = isPublic;
        Longitude = longitude;
        Latitude = latitude;
        Address = address;
        return Result.Success();
    }
}

// Catalog lỗi mà chính ProductionGroup trả ra — cùng project với code trả nó (docs/quy-uoc/be-entity-domain.md §3.3). Loại BusinessRule: lỗi nhập liệu người dùng thấy
// do validator của lệnh bắt trước.
public static class ProductionGroupDomainErrors
{
    public static readonly Error StandardInvalid = new(
        "NONGNGHIEP.PRODUCTION_GROUP.STANDARD_INVALID", "Tiêu chuẩn không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error CoordinateInvalid = new(
        "NONGNGHIEP.PRODUCTION_GROUP.COORDINATE_INVALID", "Kinh độ phải trong khoảng từ -180 đến 180, vĩ độ từ -90 đến 90.", ErrorType.BusinessRule);

    public static readonly Error AddressDetailRequired = new(
        "NONGNGHIEP.PRODUCTION_GROUP.ADDRESS_DETAIL_REQUIRED", "Địa chỉ chi tiết bắt buộc.", ErrorType.BusinessRule);
}
