using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Pesticides;

namespace CoreAndSkill.Modules.NongNghiep.Application.Pesticides;

// Một dòng đối tượng phòng trừ trên dây (request Thêm / Sửa) — card docs/contracts/du-an/pesticides.md §1.
public sealed record PesticideTargetRow(Guid? CropGroupId, Guid? CropSpeciesId, Guid DiseaseId, int? PreHarvestDays, int? ReentryDays);

// Một dòng đối tượng phòng trừ ở chi tiết. Mã, tên của nhóm, loài và dịch bệnh đọc ghép lúc truy vấn (tên hiện hành).
public sealed record PesticideTargetDto(
    Guid? CropGroupId,
    string? CropGroupCode,
    string? CropGroupName,
    Guid? CropSpeciesId,
    string? CropSpeciesCode,
    string? CropSpeciesName,
    Guid DiseaseId,
    string DiseaseCode,
    string DiseaseName,
    bool DiseaseIsActive,
    int? PreHarvestDays,
    int? ReentryDays);

// Hình dạng một thuốc ở DANH SÁCH — mang IngredientNames thay cho danh sách hoạt chất và đối tượng. Chi tiết là PesticideDetailDto.
public sealed record PesticideDto(
    Guid Id,
    string Code,
    string Name,
    string Class,
    string Unit,
    string? DosageForm,
    string? PackageForm,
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

// Hình dạng một thuốc ở CHI TIẾT — cùng trường với PesticideDto, `Ingredients` và `Targets` thay cho `IngredientNames`.
public sealed record PesticideDetailDto(
    Guid Id,
    string Code,
    string Name,
    string Class,
    string Unit,
    string? DosageForm,
    string? PackageForm,
    string DistributionForm,
    string OriginCountry,
    Guid? SupplierId,
    string? SupplierCode,
    string? SupplierName,
    bool? SupplierIsActive,
    string? Citation,
    string? Description,
    IReadOnlyList<MaterialIngredientDto> Ingredients,
    IReadOnlyList<PesticideTargetDto> Targets,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của thuốc bảo vệ thực vật — card docs/contracts/du-an/pesticides.md.
public static class PesticideErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.PESTICIDE.NOT_FOUND", "Không tìm thấy thuốc bảo vệ thực vật.", ErrorType.NotFound);

    // CH-TB-06: thuốc có dòng giá ở Ngân hàng giá. messageParams: Name, PriceCount — số luôn có mặt, kể cả 0. Phiếu kho, công việc, quy trình (Pha 2–3) thêm nơi dùng sau.
    public static readonly Error InUse = new(
        "NONGNGHIEP.PESTICIDE.IN_USE",
        "Thuốc bảo vệ thực vật {Name} đang được dùng ({PriceCount} dòng giá ở ngân hàng giá) nên không xoá được.",
        ErrorType.BusinessRule);

    // Hai lỗi của dòng đối tượng phòng trừ về ô Dịch bệnh — fieldErrors["Targets[i].DiseaseId"] (TBV-BR-04).
    public static readonly Error DiseaseNotFound = new(
        "NONGNGHIEP.PESTICIDE.DISEASE_NOT_FOUND", "Không tìm thấy dịch bệnh, dịch hại.", ErrorType.BusinessRule);

    public static readonly Error DiseaseInactive = new(
        "NONGNGHIEP.PESTICIDE.DISEASE_INACTIVE", "Dịch bệnh, dịch hại đã ngừng hoạt động.", ErrorType.BusinessRule);

    // Hai lỗi của ô Doanh nghiệp — đi trong fieldErrors["SupplierId"] (TBV-BR-02).
    public static readonly Error SupplierNotFound = new(
        "NONGNGHIEP.PESTICIDE.SUPPLIER_NOT_FOUND", "Không tìm thấy doanh nghiệp vật tư đầu vào.", ErrorType.BusinessRule);

    public static readonly Error SupplierInactive = new(
        "NONGNGHIEP.PESTICIDE.SUPPLIER_INACTIVE", "Doanh nghiệp vật tư đầu vào đã ngừng hoạt động.", ErrorType.BusinessRule);

    // Ba lỗi của dòng hoạt chất — fieldErrors["Ingredients[i].ActiveIngredientId"] (TBV-BR-03).
    public static readonly Error IngredientNotFound = new(
        "NONGNGHIEP.PESTICIDE.INGREDIENT_NOT_FOUND", "Không tìm thấy hoạt chất.", ErrorType.BusinessRule);

    public static readonly Error IngredientInactive = new(
        "NONGNGHIEP.PESTICIDE.INGREDIENT_INACTIVE", "Hoạt chất đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error IngredientRepeated = new(
        "NONGNGHIEP.PESTICIDE.INGREDIENT_REPEATED", "Hoạt chất này đã có trong danh sách.", ErrorType.BusinessRule);

    // Ba lỗi của dòng đối tượng phòng trừ — fieldErrors["Targets[i].CropGroupId" | "Targets[i].CropSpeciesId"] (TBV-BR-04).
    public static readonly Error CropGroupNotFound = new(
        "NONGNGHIEP.PESTICIDE.CROP_GROUP_NOT_FOUND", "Không tìm thấy nhóm nuôi trồng.", ErrorType.BusinessRule);

    public static readonly Error CropSpeciesNotFound = new(
        "NONGNGHIEP.PESTICIDE.CROP_SPECIES_NOT_FOUND", "Không tìm thấy loài cây trồng.", ErrorType.BusinessRule);

    public static readonly Error TargetSpeciesNotInGroup = new(
        "NONGNGHIEP.PESTICIDE.TARGET_SPECIES_NOT_IN_GROUP", "Loài cây trồng không thuộc nhóm đã chọn.", ErrorType.BusinessRule);
}

public static class PesticideRules
{
    public const int DosageFormMaxLength = Pesticide.DosageFormMaxLength;
    public const int CitationMaxLength = Pesticide.CitationMaxLength;
    public const int DescriptionMaxLength = Pesticide.DescriptionMaxLength;
    public const int MaxRows = Pesticide.MaxRows;
    public const int MaxDays = Pesticide.MaxDays;

    // Cột riêng nối vào allowlist sortBy chung.
    public static readonly IReadOnlyList<string> ExtraSortBy = ["class", "unit", "distributionForm", "supplierName"];

    public const string AuditSlug = "pesticide";
}

// Tiêu chí danh sách thuốc: bộ lọc chung và ba bộ lọc riêng `class`, `supplierId`, `distributionForm`. SearchText của Base khớp thêm tên hoạt chất (TBV-BR-06).
public sealed record PesticideSearchCriteria(CatalogSearchCriteria Base, string? Class, Guid? SupplierId, string? DistributionForm);

public interface IPesticideRepository : ICatalogRepository<Pesticide>
{
    // Trong các id nhóm đã cho, những nhóm CÓ THẬT (chưa xoá, của đơn vị).
    Task<IReadOnlySet<Guid>> FindExistingCropGroupIdsAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct);

    // Loài CÓ THẬT trong các id đã cho → id nhóm của loài đó.
    Task<IReadOnlyDictionary<Guid, Guid>> FindCropSpeciesGroupsAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct);
}

public interface IPesticideQueryService : ICatalogQueryService<PesticideDto, PesticideSearchCriteria>
{
    Task<PesticideDetailDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
