using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;

namespace CoreAndSkill.Modules.NongNghiep.Application.Species;

// Một dòng giai đoạn sinh trưởng trên dây (request Thêm / Sửa) — card docs/contracts/du-an/crop-species.md §1.
public sealed record CropSpeciesStageRow(string? Name, string? Description);

// Một giai đoạn ở chi tiết loài. SortOrder bắt đầu từ 1.
public sealed record CropSpeciesStageDto(int SortOrder, string Name, string? Description);

// Hình dạng một loài ở DANH SÁCH — mang StageCount thay cho danh sách giai đoạn. Chi tiết là CropSpeciesDetailDto.
public sealed record CropSpeciesDto(
    Guid Id,
    string Code,
    string Name,
    string? ScientificName,
    Guid CropGroupId,
    string CropGroupCode,
    string CropGroupName,
    bool CropGroupIsActive,
    string YieldUnit,
    string BaseUnit,
    int? GrowthDays,
    int? HarvestDays,
    int? RestDays,
    string? Citation,
    string? Description,
    int StageCount,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Hình dạng một loài ở CHI TIẾT — cùng trường với CropSpeciesDto, `Stages` thay cho `StageCount`.
public sealed record CropSpeciesDetailDto(
    Guid Id,
    string Code,
    string Name,
    string? ScientificName,
    Guid CropGroupId,
    string CropGroupCode,
    string CropGroupName,
    bool CropGroupIsActive,
    string YieldUnit,
    string BaseUnit,
    int? GrowthDays,
    int? HarvestDays,
    int? RestDays,
    string? Citation,
    string? Description,
    IReadOnlyList<CropSpeciesStageDto> Stages,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của loài cây trồng — card docs/contracts/du-an/crop-species.md. Khuôn NONGNGHIEP.<TÀI NGUYÊN>.<LÝ DO>.
public static class CropSpeciesErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.CROP_SPECIES.NOT_FOUND", "Không tìm thấy loài cây trồng.", ErrorType.NotFound);

    // CH-TB-06 / LCT-AC-03.6. messageParams: Name, VarietyCount, ProductCount, DiseaseCount, ProductionGroupCount, ProductionProcessCount, DiseaseRegulationCount — số luôn có mặt, kể cả 0.
    public static readonly Error InUse = new(
        "NONGNGHIEP.CROP_SPECIES.IN_USE",
        "Loài cây trồng {Name} đang được dùng ({VarietyCount} giống cây trồng, {ProductCount} sản phẩm nông nghiệp, {DiseaseCount} dịch bệnh, {ProductionGroupCount} nhóm sản xuất, {ProductionProcessCount} quy trình sản xuất, {DiseaseRegulationCount} quy định xử lý dịch bệnh) nên không xoá được.",
        ErrorType.BusinessRule);

    // Hai lỗi của ô Nhóm — đi trong fieldErrors["CropGroupId"] (LCT-BR-01, LCT-AC-02.10).
    public static readonly Error CropGroupNotFound = new(
        "NONGNGHIEP.CROP_SPECIES.CROP_GROUP_NOT_FOUND", "Không tìm thấy nhóm nuôi trồng.", ErrorType.BusinessRule);

    public static readonly Error CropGroupInactive = new(
        "NONGNGHIEP.CROP_SPECIES.CROP_GROUP_INACTIVE", "Nhóm nuôi trồng đã ngừng hoạt động.", ErrorType.BusinessRule);
}

public static class CropSpeciesRules
{
    public const int ScientificNameMaxLength = CropSpecies.ScientificNameMaxLength;
    public const int CitationMaxLength = CropSpecies.CitationMaxLength;
    public const int DescriptionMaxLength = CropSpecies.DescriptionMaxLength;
    public const int StageNameMaxLength = CropSpecies.StageNameMaxLength;
    public const int StageDescriptionMaxLength = CropSpecies.StageDescriptionMaxLength;
    public const int MaxStages = CropSpecies.MaxStages;
    public const int MaxDays = CropSpecies.MaxDays;

    // Cột riêng nối vào allowlist sortBy chung.
    public static readonly IReadOnlyList<string> ExtraSortBy = ["scientificName", "cropGroupName"];

    public const string AuditSlug = "crop-species";
}

// Nơi đang dùng một loài — đủ cho messageParams của CropSpeciesErrors.InUse.
public sealed record CropSpeciesUsage(int VarietyCount, int ProductCount, int DiseaseCount, int ProductionGroupCount, int ProductionProcessCount = 0, int DiseaseRegulationCount = 0)
{
    public bool IsInUse => VarietyCount > 0 || ProductCount > 0 || DiseaseCount > 0 || ProductionGroupCount > 0 || ProductionProcessCount > 0 || DiseaseRegulationCount > 0;
}

// Tiêu chí danh sách loài: bộ lọc chung và bộ lọc riêng `cropGroupId`.
public sealed record CropSpeciesSearchCriteria(CatalogSearchCriteria Base, Guid? CropGroupId);

public interface ICropSpeciesRepository : ICatalogRepository<CropSpecies>
{
    // Trạng thái của nhóm; null khi nhóm không có (hay đã xoá, của đơn vị khác).
    Task<ParentState?> FindCropGroupStateAsync(Guid cropGroupId, CancellationToken ct);

    // Số giống, sản phẩm, dịch bệnh (loài mắc bệnh) và nhóm sản xuất chưa xoá của loài.
    Task<CropSpeciesUsage> GetUsageAsync(Guid cropSpeciesId, CancellationToken ct);
}

public interface ICropSpeciesQueryService : ICatalogQueryService<CropSpeciesDto, CropSpeciesSearchCriteria>
{
    Task<CropSpeciesDetailDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
