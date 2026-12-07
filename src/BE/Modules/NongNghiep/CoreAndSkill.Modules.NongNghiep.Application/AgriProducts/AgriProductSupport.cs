using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.AgriProducts;

namespace CoreAndSkill.Modules.NongNghiep.Application.AgriProducts;

// Hình dạng một sản phẩm nông nghiệp trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/agri-products.md §1). Loài, nhóm đọc ghép lúc truy
// vấn (nhóm và lĩnh vực là của loài, không lưu riêng — SPN-BR-01); Field luôn CROP hôm nay.
public sealed record AgriProductDto(
    Guid Id,
    string Code,
    string Name,
    string Unit,
    Guid CropSpeciesId,
    string CropSpeciesCode,
    string CropSpeciesName,
    bool CropSpeciesIsActive,
    Guid CropGroupId,
    string CropGroupCode,
    string CropGroupName,
    bool CropGroupIsActive,
    string Field,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Thân 201 của việc thêm NHIỀU dòng: id theo đúng thứ tự `items`.
public sealed record CreatedIdsDto(IReadOnlyList<Guid> Ids);

// Một dòng của yêu cầu thêm nhiều sản phẩm một lần (SPN-BR-03).
public sealed record AgriProductRow(string? Code, string? Name, string? Unit, bool IsActive = true);

// Catalog lỗi riêng của sản phẩm nông nghiệp — card docs/contracts/du-an/agri-products.md. Pha 1 chưa có nơi dùng nào nên chưa có IN_USE.
public static class AgriProductErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.AGRI_PRODUCT.NOT_FOUND", "Không tìm thấy sản phẩm nông nghiệp.", ErrorType.NotFound);

    // Hai lỗi của ô Loài — đi trong fieldErrors["CropSpeciesId"] (SPN-BR-01).
    public static readonly Error CropSpeciesNotFound = new(
        "NONGNGHIEP.AGRI_PRODUCT.CROP_SPECIES_NOT_FOUND", "Không tìm thấy loài nuôi trồng.", ErrorType.BusinessRule);

    public static readonly Error CropSpeciesInactive = new(
        "NONGNGHIEP.AGRI_PRODUCT.CROP_SPECIES_INACTIVE", "Loài nuôi trồng đã ngừng hoạt động.", ErrorType.BusinessRule);

    // CH-TB-06: sản phẩm là Sản phẩm chính của nhóm sản xuất. messageParams: Name, ProductionGroupCount — số luôn có mặt, kể cả 0. Kế hoạch thu mua, phiếu thu mua,
    // phiếu kho nông sản (Pha 3–5) thêm nơi dùng sau.
    public static readonly Error InUse = new(
        "NONGNGHIEP.AGRI_PRODUCT.IN_USE",
        "Sản phẩm nông nghiệp {Name} đang được dùng ({ProductionGroupCount} nhóm sản xuất) nên không xoá được.",
        ErrorType.BusinessRule);
}

public static class AgriProductRules
{
    // Số dòng tối đa một lần thêm.
    public const int MaxItems = 50;

    public static readonly IReadOnlyList<string> ExtraSortBy = ["unit", "cropSpeciesName", "cropGroupName"];

    public const string AuditSlug = "agri-product";
}

// Tiêu chí danh sách sản phẩm: bộ lọc chung và hai bộ lọc riêng `cropGroupId`, `cropSpeciesId`.
public sealed record AgriProductSearchCriteria(CatalogSearchCriteria Base, Guid? CropGroupId, Guid? CropSpeciesId);

public interface IAgriProductRepository : ICatalogRepository<AgriProduct>
{
    // Số nhóm sản xuất chưa xoá có sản phẩm này làm Sản phẩm chính — nhìn toàn đơn vị.
    Task<int> CountProductionGroupsAsync(Guid productId, CancellationToken ct);
}

public interface IAgriProductQueryService : ICatalogQueryService<AgriProductDto, AgriProductSearchCriteria>
{
    Task<AgriProductDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
