using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.CropGroups;

namespace CoreAndSkill.Modules.NongNghiep.Application.CropGroups;

// Hình dạng một nhóm nuôi trồng trên dây — danh sách (từng phần tử) và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/crop-groups.md).
public sealed record CropGroupDto(
    Guid Id,
    string Code,
    string Name,
    string Field,
    string YieldUnit,
    string BaseUnit,
    string? Description,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của nhóm nuôi trồng — card docs/contracts/du-an/crop-groups.md. Khuôn NONGNGHIEP.<TÀI NGUYÊN>.<LÝ DO>.
public static class CropGroupErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.CROP_GROUP.NOT_FOUND", "Không tìm thấy nhóm nuôi trồng.", ErrorType.NotFound);

    // CH-TB-06 / NNT-AC-03.6. messageParams: Name, SpeciesCount, ProductCount, DiseaseCount — số luôn có mặt, kể cả 0 (FE bỏ dòng có số 0).
    public static readonly Error InUse = new(
        "NONGNGHIEP.CROP_GROUP.IN_USE",
        "Nhóm nuôi trồng {Name} đang được dùng ({SpeciesCount} loài cây trồng, {ProductCount} sản phẩm nông nghiệp, {DiseaseCount} dịch bệnh) nên không xoá được.",
        ErrorType.BusinessRule);
}

// Độ dài, miền giá trị riêng của nhóm nuôi trồng — khớp cấu hình EF và card.
public static class CropGroupRules
{
    public const int DescriptionMaxLength = CropGroup.DescriptionMaxLength;

    // Cột riêng nối vào allowlist sortBy chung (CatalogRules.SortByAllowlist) — không có.
    public static readonly IReadOnlyList<string> ExtraSortBy = [];

    // Slug của mã hành động nhật ký: `nong-nghiep.crop-group.<hành động>`.
    public const string AuditSlug = "crop-group";
}

// Nơi đang dùng một nhóm — đủ cho messageParams của CropGroupErrors.InUse.
public sealed record CropGroupUsage(int SpeciesCount, int ProductCount, int DiseaseCount)
{
    public bool IsInUse => SpeciesCount > 0 || ProductCount > 0 || DiseaseCount > 0;
}

// Repository của CropGroup — KHÔNG SaveChanges (docs/quy-uoc/be-cqrs-handler.md §3.1).
public interface ICropGroupRepository : ICatalogRepository<CropGroup>
{
    // Số loài, số sản phẩm (qua loài) và số dịch bệnh (có loài mắc bệnh thuộc nhóm) chưa xoá (NNT, "Đang được dùng").
    Task<CropGroupUsage> GetUsageAsync(Guid cropGroupId, CancellationToken ct);
}

public interface ICropGroupQueryService : ICatalogQueryService<CropGroupDto, CatalogSearchCriteria>
{
    Task<CropGroupDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
