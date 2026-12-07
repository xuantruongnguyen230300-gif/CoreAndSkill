using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;

namespace CoreAndSkill.Modules.NongNghiep.Application.ProductionGroups;

// Hình dạng một nhóm sản xuất trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/production-groups.md §0). Loài, sản phẩm chính, địa chỉ đọc
// ghép lúc truy vấn; HouseholdCount, TotalAreaHa, ProductionCapacity TÍNH khi đọc (NSX-BR-04…06), không lưu. Hình ảnh chưa có (P1-Q36).
public sealed record ProductionGroupDto(
    Guid Id,
    string Code,
    string Name,
    string Field,
    string Standard,
    Guid CropSpeciesId,
    string CropSpeciesCode,
    string CropSpeciesName,
    bool CropSpeciesIsActive,
    Guid MainProductId,
    string MainProductCode,
    string MainProductName,
    bool MainProductIsActive,
    string? PlantingAreaCode,
    bool IsPublic,
    decimal Longitude,
    decimal Latitude,
    AddressDto Address,
    int HouseholdCount,
    decimal TotalAreaHa,
    decimal? ProductionCapacity,
    bool IsActive,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của nhóm sản xuất — card docs/contracts/du-an/production-groups.md. Khuôn NONGNGHIEP.<TÀI NGUYÊN>.<LÝ DO>.
public static class ProductionGroupErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.PRODUCTION_GROUP.NOT_FOUND", "Không tìm thấy nhóm sản xuất.", ErrorType.NotFound);

    // CH-TB-06 / NSX-AC-04.2. messageParams: Name, HouseholdCount — số luôn có mặt, kể cả 0. Mùa vụ, kế hoạch, phiếu, kho (các pha sau) thêm nơi dùng sau.
    public static readonly Error InUse = new(
        "NONGNGHIEP.PRODUCTION_GROUP.IN_USE",
        "Nhóm sản xuất {Name} đang được dùng ({HouseholdCount} nông hộ) nên không xoá được.",
        ErrorType.BusinessRule);

    // Hai lỗi của ô Loài — đi trong fieldErrors["CropSpeciesId"] (NSX-BR-01).
    public static readonly Error CropSpeciesNotFound = new(
        "NONGNGHIEP.PRODUCTION_GROUP.CROP_SPECIES_NOT_FOUND", "Không tìm thấy loài cây trồng.", ErrorType.BusinessRule);

    public static readonly Error CropSpeciesInactive = new(
        "NONGNGHIEP.PRODUCTION_GROUP.CROP_SPECIES_INACTIVE", "Loài cây trồng đã ngừng hoạt động.", ErrorType.BusinessRule);

    // Ba lỗi của ô Sản phẩm chính — đi trong fieldErrors["MainProductId"] (NSX-BR-01, NSX-AC-02.7).
    public static readonly Error MainProductNotFound = new(
        "NONGNGHIEP.PRODUCTION_GROUP.MAIN_PRODUCT_NOT_FOUND", "Không tìm thấy sản phẩm nông nghiệp.", ErrorType.BusinessRule);

    public static readonly Error MainProductInactive = new(
        "NONGNGHIEP.PRODUCTION_GROUP.MAIN_PRODUCT_INACTIVE", "Sản phẩm nông nghiệp đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error MainProductNotOfSpecies = new(
        "NONGNGHIEP.PRODUCTION_GROUP.MAIN_PRODUCT_NOT_OF_SPECIES", "Sản phẩm nông nghiệp không thuộc loài cây trồng đã chọn.", ErrorType.BusinessRule);
}

public static class ProductionGroupRules
{
    public const int PlantingAreaCodeMaxLength = ProductionGroup.PlantingAreaCodeMaxLength;

    // Cột riêng nối vào allowlist sortBy.
    public static readonly IReadOnlyList<string> SortByAllowlist = ["code", "name", "standard", "cropSpeciesName", "isPublic", "isActive"];

    public const string DefaultSortBy = "code";

    public const string AuditSlug = "production-group";
}

// Tiêu chí danh sách nhóm: tìm chữ (mã, tên, địa chỉ) và năm bộ lọc riêng.
public sealed record ProductionGroupSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    Guid? CropSpeciesId,
    string? Standard,
    string? ProvinceCode,
    bool? IsPublic,
    bool? IsActive);

// Sản phẩm chính được chọn: loài của nó và còn Hoạt động không.
public sealed record MainProductState(Guid CropSpeciesId, bool IsActive);

// Repository của ProductionGroup — KHÔNG SaveChanges (docs/quy-uoc/be-cqrs-handler.md §3.1). Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext.
public interface IProductionGroupRepository
{
    Task AddAsync(ProductionGroup group, CancellationToken ct);

    // Bản ghi được theo dõi để ghi; null khi không có, đã xoá, đơn vị khác hay ngoài phạm vi nông hộ.
    Task<ProductionGroup?> FindByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(ProductionGroup group, uint version);

    // Mã (đã cắt khoảng trắng) trùng một nhóm CHƯA XOÁ khác của đơn vị, không phân biệt hoa thường (CH-BR-05). Nhìn TOÀN đơn vị — bỏ bộ lọc phạm vi nông hộ.
    Task<bool> CodeTakenAsync(string code, Guid? excludeId, CancellationToken ct);

    // Trạng thái của sản phẩm; null khi sản phẩm không có (hay đã xoá, của đơn vị khác).
    Task<MainProductState?> FindMainProductAsync(Guid productId, CancellationToken ct);

    // Số nông hộ chưa xoá thuộc nhóm — kể cả nông hộ Ngừng hoạt động (NSX-BR-09). Nhìn toàn đơn vị.
    Task<int> CountHouseholdsAsync(Guid groupId, CancellationToken ct);
}

public interface IProductionGroupQueryService
{
    Task<PagedList<ProductionGroupDto>> SearchAsync(ProductionGroupSearchCriteria criteria, CancellationToken ct);

    Task<ProductionGroupDto?> FindByIdAsync(Guid id, CancellationToken ct);
}

// Số tổng hợp của vườn — dùng chung cho nông hộ (NH-BR-03…05) và nhóm (NSX-BR-04…06). Năng lực = trung bình CÓ TRỌNG SỐ diện tích của các vườn có nhập năng lực
// (P1-Q20): 1 ha năng lực 10 và 3 ha năng lực 20 cho 17,5 (NH-AC-02.8). Không vườn nào có năng lực thì null — "Đang cập nhật". Làm tròn 2 chữ số thập phân.
public static class PlotTotals
{
    public static decimal? Capacity(decimal weightedSum, decimal weightedArea)
        => weightedArea > 0 ? Math.Round(weightedSum / weightedArea, 2, MidpointRounding.AwayFromZero) : null;
}
