using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Stock;

// Phân loại sản phẩm nông sản — bảng nong_nghiep.product_classification (spec nong-san-cau-hinh-kho NSCH-US-04, NSCH-BR-07; card docs/contracts/du-an/produce-classifications.md). Danh mục HAI CẤP do đơn vị
// khai ở màn cấu hình kho nông sản: nút gốc (cấp 1) và nút con (cấp 2). Id nút lá là giá trị của chiều `grade_id` ở sổ kho (KHO-BR-22). Tên không trùng trong cùng cấp, không phân biệt hoa thường
// (index duy nhất trên NameKey). Việc kiểm cha có, cha là cấp 1, đã dùng thì không xoá cần đọc bảng khác nên là của handler; entity giữ bất biến tự thân (tên, độ dài, cấp).
public sealed class ProductClassification : BaseEntity, ITenantScoped
{
    public const int NameMaxLength = 200;
    public const int MaxLevel = 2;
    public const int SortStep = 10;

    public Guid TenantId { get; init; }

    // null = nút gốc (cấp 1).
    public Guid? ParentId { get; private set; }

    public string Name { get; private set; } = string.Empty;

    // Chữ hoa bất biến của Name — chỉ để index duy nhất không phân biệt hoa thường.
    public string NameKey { get; private set; } = string.Empty;

    public int SortOrder { get; private set; }

    public bool IsActive { get; private set; } = true;

    // Token đồng thời — cột hệ thống xmin (luật E15).
    public uint Version { get; private set; }

    private ProductClassification()
    {
        // EF Core cần ctor không tham số.
    }

    public int Level => ParentId is null ? 1 : MaxLevel;

    public static string ToNameKey(string collapsedName) => collapsedName.ToUpperInvariant();

    // `parentLevel` = cấp của nút cha đã tra (null khi tạo nút gốc); cha đã là cấp 2 thì không có cấp 3.
    public static Result<ProductClassification> Create(Guid? parentId, int? parentLevel, string? name, int sortOrder, bool isActive)
    {
        if (parentId == Guid.Empty)
            return Result.Failure<ProductClassification>(CatalogDomainErrors.ParentRequired);

        if (parentId is not null && parentLevel is null or >= MaxLevel)
            return Result.Failure<ProductClassification>(ProductClassificationDomainErrors.TooDeep);

        var collapsed = TextNormalizer.CollapseWhitespace(name);
        if (collapsed.Length == 0)
            return Result.Failure<ProductClassification>(CatalogDomainErrors.NameRequired);

        if (collapsed.Length > NameMaxLength)
            return Result.Failure<ProductClassification>(ProductClassificationDomainErrors.NameTooLong);

        return Result.Success(new ProductClassification
        {
            ParentId = parentId,
            Name = collapsed,
            NameKey = ToNameKey(collapsed),
            SortOrder = sortOrder,
            IsActive = isActive,
        });
    }

    // Sửa tên, trạng thái, thứ tự (không đổi cha). `sortOrder` null = giữ. Thất bại thì KHÔNG đổi gì.
    public Result Update(string? name, bool isActive, int? sortOrder)
    {
        var collapsed = TextNormalizer.CollapseWhitespace(name);
        if (collapsed.Length == 0)
            return Result.Failure(CatalogDomainErrors.NameRequired);

        if (collapsed.Length > NameMaxLength)
            return Result.Failure(ProductClassificationDomainErrors.NameTooLong);

        Name = collapsed;
        NameKey = ToNameKey(collapsed);
        IsActive = isActive;
        SortOrder = sortOrder ?? SortOrder;
        return Result.Success();
    }

    // Xoá mềm — việc chặn "đã dùng" là của handler vì cần đọc bảng khác. Xoá mềm giải phóng tên.
    public void Remove() => IsDeleted = true;
}

public static class ProductClassificationDomainErrors
{
    public static readonly Error TooDeep = new(
        "NONGNGHIEP.PRODUCT_CLASSIFICATION.TOO_DEEP", "Phân loại sản phẩm chỉ có hai cấp.", ErrorType.BusinessRule);

    public static readonly Error NameTooLong = new(
        "NONGNGHIEP.PRODUCT_CLASSIFICATION.NAME_TOO_LONG", "Tên phân loại tối đa 200 ký tự.", ErrorType.BusinessRule);
}
