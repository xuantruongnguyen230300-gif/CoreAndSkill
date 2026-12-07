using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.CropVarieties;

namespace CoreAndSkill.Modules.NongNghiep.Application.CropVarieties;

// Hình dạng một giống cây trồng trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/crop-varieties.md §1). Loài, nhóm đọc ghép lúc truy vấn
// (nhóm là của loài, không lưu riêng — GCT-BR-01). Hình ảnh (GCT-BR-03) chưa có ở lượt này.
public sealed record CropVarietyDto(
    Guid Id,
    string Code,
    string Name,
    string Unit,
    string? Description,
    Guid CropSpeciesId,
    string CropSpeciesCode,
    string CropSpeciesName,
    bool CropSpeciesIsActive,
    Guid CropGroupId,
    string CropGroupCode,
    string CropGroupName,
    bool CropGroupIsActive,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của giống cây trồng — card docs/contracts/du-an/crop-varieties.md.
public static class CropVarietyErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.CROP_VARIETY.NOT_FOUND", "Không tìm thấy giống cây trồng.", ErrorType.NotFound);

    // CH-TB-06: giống có dòng giá ở Ngân hàng giá. messageParams: Name, PriceCount, ProductionProcessCount — số luôn có mặt, kể cả 0. Mùa vụ, phiếu kho (các pha sau) thêm nơi dùng sau.
    public static readonly Error InUse = new(
        "NONGNGHIEP.CROP_VARIETY.IN_USE",
        "Giống cây trồng {Name} đang được dùng ({PriceCount} dòng giá ở ngân hàng giá, {ProductionProcessCount} quy trình sản xuất) nên không xoá được.",
        ErrorType.BusinessRule);

    // Hai lỗi của ô Loài — đi trong fieldErrors["CropSpeciesId"] (GCT-BR-01).
    public static readonly Error CropSpeciesNotFound = new(
        "NONGNGHIEP.CROP_VARIETY.CROP_SPECIES_NOT_FOUND", "Không tìm thấy loài cây trồng.", ErrorType.BusinessRule);

    public static readonly Error CropSpeciesInactive = new(
        "NONGNGHIEP.CROP_VARIETY.CROP_SPECIES_INACTIVE", "Loài cây trồng đã ngừng hoạt động.", ErrorType.BusinessRule);
}

public static class CropVarietyRules
{
    public const int DescriptionMaxLength = CropVariety.DescriptionMaxLength;

    public static readonly IReadOnlyList<string> ExtraSortBy = ["unit", "cropSpeciesName", "cropGroupName"];

    public const string AuditSlug = "crop-variety";
}

// Tiêu chí danh sách giống: bộ lọc chung và hai bộ lọc riêng `cropGroupId`, `cropSpeciesId`.
public sealed record CropVarietySearchCriteria(CatalogSearchCriteria Base, Guid? CropGroupId, Guid? CropSpeciesId);

public interface ICropVarietyRepository : ICatalogRepository<CropVariety>;

public interface ICropVarietyQueryService : ICatalogQueryService<CropVarietyDto, CropVarietySearchCriteria>
{
    Task<CropVarietyDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
