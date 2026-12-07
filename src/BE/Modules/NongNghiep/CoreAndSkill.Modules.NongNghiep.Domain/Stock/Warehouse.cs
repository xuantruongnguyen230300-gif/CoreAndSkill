using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Stock;

// Kho — bảng nong_nghiep.warehouse (spec vat-tu-kho/business-rules.md §6; ADR-0180 quyết định 2; card docs/contracts/du-an/material-warehouses.md). MỘT bảng cho cả kho vật tư lẫn kho nông sản
// (cột `item_kind`, pha 5 dùng lại). Kho cấp nhóm có `ProductionGroupId` → bản ghi cấp nhóm của ADR-0179 (IProductionGroupOwned): tài khoản liên kết nông hộ chỉ thấy kho của nhóm mình, kho công ty
// (không nhóm) ẩn với họ. Kho nông hộ chưa có ở bản đầu (giả định ghi ở card §0).
//
// Mã duy nhất theo (đơn vị, loại hàng) trong bản chưa xoá, không phân biệt hoa thường; mã KHÔNG đổi sau khi tạo; loại kho (vật lý / ảo) và nhóm KHOÁ sau khi tạo. Kho ảo không bắt buộc địa chỉ, diện tích, sức chứa
// (VTKH-BR-05); kho vật lý bắt buộc đủ (VTKH-BR-01). Sức chứa chỉ để tham khảo (VTKH-BR-03). Việc tra danh mục hành chính, người dùng, nhóm là của handler; entity giữ bất biến tự thân.
public sealed class Warehouse : BaseEntity, ITenantScoped, IProductionGroupOwned
{
    public const int DescriptionMaxLength = 500;
    public const decimal MaxMeasure = 9_999_999_999.99m;

    public Guid TenantId { get; init; }

    public string ItemKind { get; private set; } = string.Empty;

    public string Code { get; private set; } = string.Empty;

    // Chữ hoa bất biến của Code — chỉ để index duy nhất không phân biệt hoa thường.
    public string CodeKey { get; private set; } = string.Empty;

    public string Name { get; private set; } = string.Empty;

    public string WarehouseType { get; private set; } = WarehouseTypes.Physical;

    // Kho cấp nhóm: nhóm sản xuất sở hữu. null = kho công ty.
    public Guid? ProductionGroupId { get; private set; }

    // Năm cột địa chỉ — lưu mã VÀ tên (ADR-0178 quyết định 4), không khoá ngoại sang danh mục hành chính. Cả năm null khi kho ảo không khai.
    public string? ProvinceCode { get; private set; }

    public string? ProvinceName { get; private set; }

    public string? WardCode { get; private set; }

    public string? WardName { get; private set; }

    public string? AddressDetail { get; private set; }

    // Người dùng của đơn vị (id người dùng Core) chịu trách nhiệm kho.
    public Guid? ResponsibleUserId { get; private set; }

    public decimal? AreaM2 { get; private set; }

    public decimal? CapacityTons { get; private set; }

    public string? Description { get; private set; }

    public bool IsActive { get; private set; } = true;

    // Token đồng thời — cột hệ thống xmin (luật E15).
    public uint Version { get; private set; }

    private Warehouse()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<Warehouse> Create(
        string itemKind,
        string? code,
        string? name,
        string warehouseType,
        Guid? productionGroupId,
        AdministrativeAddress? address,
        Guid? responsibleUserId,
        decimal? areaM2,
        decimal? capacityTons,
        string? description,
        bool isActive)
    {
        if (!StockItemKinds.All.Contains(itemKind))
            return Result.Failure<Warehouse>(StockDomainErrors.ItemKindInvalid);

        var normalizedCode = TextNormalizer.TrimCode(code);
        if (normalizedCode.Length == 0)
            return Result.Failure<Warehouse>(CatalogDomainErrors.CodeRequired);

        if (!WarehouseTypes.All.Contains(warehouseType))
            return Result.Failure<Warehouse>(WarehouseDomainErrors.TypeInvalid);

        if (productionGroupId == Guid.Empty)
            return Result.Failure<Warehouse>(CatalogDomainErrors.ParentRequired);

        var warehouse = new Warehouse
        {
            ItemKind = itemKind,
            Code = normalizedCode,
            CodeKey = CatalogEntity.ToCodeKey(normalizedCode),
            WarehouseType = warehouseType,
            ProductionGroupId = productionGroupId,
        };

        var applied = warehouse.Apply(name, address, responsibleUserId, areaM2, capacityTons, description);
        if (applied.IsFailure)
            return Result.Failure<Warehouse>(applied.Error!);

        warehouse.IsActive = isActive;
        return Result.Success(warehouse);
    }

    // Sửa mọi ô TRỪ mã, loại hàng, loại kho, nhóm. Thất bại thì KHÔNG đổi gì.
    public Result Update(
        string? name,
        AdministrativeAddress? address,
        Guid? responsibleUserId,
        decimal? areaM2,
        decimal? capacityTons,
        string? description,
        bool isActive)
    {
        var applied = Apply(name, address, responsibleUserId, areaM2, capacityTons, description);
        if (applied.IsFailure)
            return applied;

        IsActive = isActive;
        return Result.Success();
    }

    // Xoá mềm — việc chặn "đã có tồn hay chứng từ" (KHO-BR-12) là của handler vì cần đọc bảng khác. Xoá mềm giải phóng mã.
    public void Remove() => IsDeleted = true;

    private Result Apply(
        string? name, AdministrativeAddress? address, Guid? responsibleUserId, decimal? areaM2, decimal? capacityTons, string? description)
    {
        var collapsed = TextNormalizer.CollapseWhitespace(name);
        if (collapsed.Length == 0)
            return Result.Failure(CatalogDomainErrors.NameRequired);

        if (WarehouseType == WarehouseTypes.Physical
            && (address is null || responsibleUserId is null || responsibleUserId == Guid.Empty || areaM2 is null || capacityTons is null))
        {
            return Result.Failure(WarehouseDomainErrors.PhysicalFieldsRequired);
        }

        if (!IsValidMeasure(areaM2) || !IsValidMeasure(capacityTons))
            return Result.Failure(WarehouseDomainErrors.MeasureInvalid);

        var normalizedDescription = TextNormalizer.NormalizeOptional(description);
        if (normalizedDescription is { Length: > DescriptionMaxLength })
            return Result.Failure(WarehouseDomainErrors.DescriptionTooLong);

        Name = collapsed;
        ProvinceCode = address?.ProvinceCode;
        ProvinceName = address?.ProvinceName;
        WardCode = address?.WardCode;
        WardName = address?.WardName;
        AddressDetail = address?.Detail;
        ResponsibleUserId = responsibleUserId == Guid.Empty ? null : responsibleUserId;
        AreaM2 = areaM2;
        CapacityTons = capacityTons;
        Description = normalizedDescription;
        return Result.Success();
    }

    // Số > 0, tối đa 2 chữ số thập phân, không quá trần cột numeric(12,2) (P3-Q21 c).
    private static bool IsValidMeasure(decimal? value)
        => value is null || (value > 0m && value <= MaxMeasure && decimal.Round(value.Value, 2) == value.Value);
}

public static class WarehouseDomainErrors
{
    public static readonly Error TypeInvalid = new(
        "NONGNGHIEP.WAREHOUSE.TYPE_INVALID", "Loại kho không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error PhysicalFieldsRequired = new(
        "NONGNGHIEP.WAREHOUSE.PHYSICAL_FIELDS_REQUIRED", "Kho vật lý bắt buộc địa chỉ, người phụ trách, diện tích và sức chứa.", ErrorType.BusinessRule);

    public static readonly Error MeasureInvalid = new(
        "NONGNGHIEP.WAREHOUSE.MEASURE_INVALID", "Diện tích và sức chứa phải lớn hơn 0 và tối đa 2 chữ số thập phân.", ErrorType.BusinessRule);

    public static readonly Error DescriptionTooLong = new(
        "NONGNGHIEP.WAREHOUSE.DESCRIPTION_TOO_LONG", "Mô tả tối đa 500 ký tự.", ErrorType.BusinessRule);
}
