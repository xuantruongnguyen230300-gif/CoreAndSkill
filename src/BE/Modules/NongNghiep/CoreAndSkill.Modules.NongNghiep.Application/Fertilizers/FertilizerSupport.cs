using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Fertilizers;

namespace CoreAndSkill.Modules.NongNghiep.Application.Fertilizers;

// Hình dạng một phân bón ở DANH SÁCH — mang IngredientNames thay cho danh sách thành phần. Chi tiết là FertilizerDetailDto. Card docs/contracts/du-an/fertilizers.md §1.
public sealed record FertilizerDto(
    Guid Id,
    string Code,
    string Name,
    string Class,
    string Unit,
    string? DosageForm,
    string? Color,
    string DistributionForm,
    string OriginCountry,
    Guid? SupplierId,
    string? SupplierCode,
    string? SupplierName,
    bool? SupplierIsActive,
    string? Citation,
    string? Description,
    IReadOnlyList<string> IngredientNames,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Hình dạng một phân bón ở CHI TIẾT — cùng trường với FertilizerDto, `Ingredients` thay cho `IngredientNames`.
public sealed record FertilizerDetailDto(
    Guid Id,
    string Code,
    string Name,
    string Class,
    string Unit,
    string? DosageForm,
    string? Color,
    string DistributionForm,
    string OriginCountry,
    Guid? SupplierId,
    string? SupplierCode,
    string? SupplierName,
    bool? SupplierIsActive,
    string? Citation,
    string? Description,
    IReadOnlyList<MaterialIngredientDto> Ingredients,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của phân bón — card docs/contracts/du-an/fertilizers.md.
public static class FertilizerErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.FERTILIZER.NOT_FOUND", "Không tìm thấy phân bón.", ErrorType.NotFound);

    // CH-TB-06: phân bón có dòng giá ở Ngân hàng giá. messageParams: Name, PriceCount — số luôn có mặt, kể cả 0. Phiếu kho, công việc (Pha 2–3) thêm nơi dùng sau.
    public static readonly Error InUse = new(
        "NONGNGHIEP.FERTILIZER.IN_USE",
        "Phân bón {Name} đang được dùng ({PriceCount} dòng giá ở ngân hàng giá) nên không xoá được.",
        ErrorType.BusinessRule);

    // Hai lỗi của ô Doanh nghiệp — đi trong fieldErrors["SupplierId"] (PB-BR-02).
    public static readonly Error SupplierNotFound = new(
        "NONGNGHIEP.FERTILIZER.SUPPLIER_NOT_FOUND", "Không tìm thấy doanh nghiệp vật tư đầu vào.", ErrorType.BusinessRule);

    public static readonly Error SupplierInactive = new(
        "NONGNGHIEP.FERTILIZER.SUPPLIER_INACTIVE", "Doanh nghiệp vật tư đầu vào đã ngừng hoạt động.", ErrorType.BusinessRule);

    // Ba lỗi của dòng thành phần — fieldErrors["Ingredients[i].ActiveIngredientId"] (PB-BR-03).
    public static readonly Error IngredientNotFound = new(
        "NONGNGHIEP.FERTILIZER.INGREDIENT_NOT_FOUND", "Không tìm thấy thành phần.", ErrorType.BusinessRule);

    public static readonly Error IngredientInactive = new(
        "NONGNGHIEP.FERTILIZER.INGREDIENT_INACTIVE", "Thành phần đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error IngredientRepeated = new(
        "NONGNGHIEP.FERTILIZER.INGREDIENT_REPEATED", "Thành phần này đã có trong danh sách.", ErrorType.BusinessRule);
}

public static class FertilizerRules
{
    public const int DosageFormMaxLength = Fertilizer.DosageFormMaxLength;
    public const int ColorMaxLength = Fertilizer.ColorMaxLength;
    public const int CitationMaxLength = Fertilizer.CitationMaxLength;
    public const int DescriptionMaxLength = Fertilizer.DescriptionMaxLength;

    // Cột riêng nối vào allowlist sortBy chung.
    public static readonly IReadOnlyList<string> ExtraSortBy = ["class", "unit", "distributionForm", "supplierName"];

    public const string AuditSlug = "fertilizer";
}

// Tiêu chí danh sách phân bón: bộ lọc chung và ba bộ lọc riêng `class`, `supplierId`, `distributionForm`.
public sealed record FertilizerSearchCriteria(CatalogSearchCriteria Base, string? Class, Guid? SupplierId, string? DistributionForm);

public interface IFertilizerRepository : ICatalogRepository<Fertilizer>;

public interface IFertilizerQueryService : ICatalogQueryService<FertilizerDto, FertilizerSearchCriteria>
{
    Task<FertilizerDetailDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
