using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Equipment;

namespace CoreAndSkill.Modules.NongNghiep.Application.Equipment;

// Hình dạng một thiết bị – dụng cụ trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/equipment.md §1). Hình ảnh (TDC-US-02) chưa có ở lượt này.
public sealed record EquipmentDto(
    Guid Id,
    string Code,
    string Name,
    string EquipmentClass,
    string Unit,
    string? Description,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của thiết bị – dụng cụ — card docs/contracts/du-an/equipment.md.
public static class EquipmentErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.EQUIPMENT.NOT_FOUND", "Không tìm thấy thiết bị - dụng cụ.", ErrorType.NotFound);

    // CH-TB-06: thiết bị có dòng giá ở Ngân hàng giá. messageParams: Name, PriceCount — số luôn có mặt, kể cả 0. Phiếu kho (Pha 3) thêm nơi dùng sau.
    public static readonly Error InUse = new(
        "NONGNGHIEP.EQUIPMENT.IN_USE",
        "Thiết bị - dụng cụ {Name} đang được dùng ({PriceCount} dòng giá ở ngân hàng giá) nên không xoá được.",
        ErrorType.BusinessRule);
}

public static class EquipmentRules
{
    public const int DescriptionMaxLength = EquipmentItem.DescriptionMaxLength;

    // Cột riêng nối vào allowlist sortBy chung.
    public static readonly IReadOnlyList<string> ExtraSortBy = ["equipmentClass", "unit"];

    public const string AuditSlug = "equipment";
}

public interface IEquipmentRepository : ICatalogRepository<EquipmentItem>;

// Không có bộ lọc riêng: tiêu chí là chính CatalogSearchCriteria.
public interface IEquipmentQueryService : ICatalogQueryService<EquipmentDto, CatalogSearchCriteria>
{
    Task<EquipmentDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
