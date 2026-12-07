using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Diseases;

namespace CoreAndSkill.Modules.NongNghiep.Application.Diseases;

// Một loài mắc bệnh ở chi tiết dịch bệnh. Mã, tên của loài và nhóm đọc ghép lúc truy vấn (tên hiện hành).
public sealed record DiseaseSpeciesDto(
    Guid CropSpeciesId,
    string CropSpeciesCode,
    string CropSpeciesName,
    bool CropSpeciesIsActive,
    Guid CropGroupId,
    string CropGroupCode,
    string CropGroupName);

// Hình dạng một dịch bệnh ở DANH SÁCH — mang SpeciesNames thay cho danh sách loài. Chi tiết là DiseaseDetailDto.
public sealed record DiseaseDto(
    Guid Id,
    string Code,
    string Name,
    string? ScientificName,
    string Field,
    Guid? PathogenId,
    string? PathogenCode,
    string? PathogenName,
    string? PathogenGroup,
    bool? PathogenIsActive,
    Guid? DiseaseLocationId,
    string? DiseaseLocationCode,
    string? DiseaseLocationName,
    bool? DiseaseLocationIsActive,
    string? LegalCategory,
    string? Citation,
    string? Description,
    IReadOnlyList<string> SpeciesNames,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Hình dạng một dịch bệnh ở CHI TIẾT — cùng trường với DiseaseDto, `Species` thay cho `SpeciesNames`.
public sealed record DiseaseDetailDto(
    Guid Id,
    string Code,
    string Name,
    string? ScientificName,
    string Field,
    Guid? PathogenId,
    string? PathogenCode,
    string? PathogenName,
    string? PathogenGroup,
    bool? PathogenIsActive,
    Guid? DiseaseLocationId,
    string? DiseaseLocationCode,
    string? DiseaseLocationName,
    bool? DiseaseLocationIsActive,
    string? LegalCategory,
    string? Citation,
    string? Description,
    IReadOnlyList<DiseaseSpeciesDto> Species,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của dịch bệnh, dịch hại — card docs/contracts/du-an/diseases.md. Khuôn NONGNGHIEP.<TÀI NGUYÊN>.<LÝ DO>.
public static class DiseaseErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.DISEASE.NOT_FOUND", "Không tìm thấy dịch bệnh, dịch hại.", ErrorType.NotFound);

    // DBH-AC-03.6 (CH-TB-06). messageParams: Name, PesticideCount, DiseaseRegulationCount, DiseaseDiaryCount — số luôn có mặt, kể cả 0.
    public static readonly Error InUse = new(
        "NONGNGHIEP.DISEASE.IN_USE",
        "Dịch bệnh, dịch hại {Name} đang được dùng ({PesticideCount} thuốc bảo vệ thực vật, {DiseaseRegulationCount} quy định xử lý dịch bệnh, {DiseaseDiaryCount} nhật ký) nên không xoá được.",
        ErrorType.BusinessRule);

    // Lỗi của ô Tác nhân — fieldErrors["PathogenId"] (DBH-BR-01).
    public static readonly Error PathogenNotFound = new(
        "NONGNGHIEP.DISEASE.PATHOGEN_NOT_FOUND", "Không tìm thấy tác nhân gây hại.", ErrorType.BusinessRule);

    public static readonly Error PathogenInactive = new(
        "NONGNGHIEP.DISEASE.PATHOGEN_INACTIVE", "Tác nhân gây hại đã ngừng hoạt động.", ErrorType.BusinessRule);

    // Lỗi của ô Vị trí gây bệnh — fieldErrors["DiseaseLocationId"] (DBH-BR-02).
    public static readonly Error LocationNotFound = new(
        "NONGNGHIEP.DISEASE.LOCATION_NOT_FOUND", "Không tìm thấy vị trí gây bệnh.", ErrorType.BusinessRule);

    public static readonly Error LocationInactive = new(
        "NONGNGHIEP.DISEASE.LOCATION_INACTIVE", "Vị trí gây bệnh đã ngừng hoạt động.", ErrorType.BusinessRule);

    // Ba lỗi của dòng loài — fieldErrors["SpeciesIds[i]"] (P1-Q17).
    public static readonly Error SpeciesNotFound = new(
        "NONGNGHIEP.DISEASE.SPECIES_NOT_FOUND", "Không tìm thấy loài cây trồng.", ErrorType.BusinessRule);

    public static readonly Error SpeciesInactive = new(
        "NONGNGHIEP.DISEASE.SPECIES_INACTIVE", "Loài cây trồng đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error SpeciesRepeated = new(
        "NONGNGHIEP.DISEASE.SPECIES_REPEATED", "Loài cây trồng này đã có trong danh sách.", ErrorType.BusinessRule);
}

public static class DiseaseRules
{
    public const int ScientificNameMaxLength = Disease.ScientificNameMaxLength;
    public const int CitationMaxLength = Disease.CitationMaxLength;
    public const int DescriptionMaxLength = Disease.DescriptionMaxLength;
    public const int MaxSpecies = Disease.MaxSpecies;

    // Cột riêng nối vào allowlist sortBy chung.
    public static readonly IReadOnlyList<string> ExtraSortBy = ["scientificName", "pathogenName", "legalCategory"];

    public const string AuditSlug = "disease";
}

// Nơi đang dùng một dịch bệnh — đủ cho messageParams của DiseaseErrors.InUse: thuốc (đối tượng phòng trừ), quy định xử lý dịch bệnh, nhật ký dịch bệnh (Pha 2).
public sealed record DiseaseUsage(int PesticideCount, int DiseaseRegulationCount = 0, int DiseaseDiaryCount = 0)
{
    public bool IsInUse => PesticideCount > 0 || DiseaseRegulationCount > 0 || DiseaseDiaryCount > 0;
}

// Tiêu chí danh sách: bộ lọc chung và năm bộ lọc riêng. `PathogenGroup` lọc theo nhóm của tác nhân đang chọn; `CropGroupId` — có ÍT NHẤT một loài thuộc nhóm.
public sealed record DiseaseSearchCriteria(
    CatalogSearchCriteria Base,
    string? PathogenGroup,
    Guid? CropGroupId,
    Guid? PathogenId,
    Guid? DiseaseLocationId,
    string? LegalCategory);

public interface IDiseaseRepository : ICatalogRepository<Disease>
{
    // Trạng thái của tác nhân, vị trí; null khi không có (hay đã xoá, của đơn vị khác).
    Task<ParentState?> FindPathogenStateAsync(Guid pathogenId, CancellationToken ct);

    Task<ParentState?> FindLocationStateAsync(Guid diseaseLocationId, CancellationToken ct);

    // Trạng thái của từng loài CÓ THẬT trong các id đã cho; id không có vắng trong kết quả.
    Task<IReadOnlyDictionary<Guid, ParentState>> FindSpeciesStatesAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct);

    // Số thuốc bảo vệ thực vật CHƯA XOÁ có dòng đối tượng phòng trừ trỏ tới dịch bệnh — mỗi thuốc đếm một lần.
    Task<DiseaseUsage> GetUsageAsync(Guid diseaseId, CancellationToken ct);
}

// Seam tra dịch bệnh cho dòng đối tượng phòng trừ của thuốc bảo vệ thực vật: một seam chỉ hỏi "có không, còn Hoạt động không". Bộ lọc đơn vị và xoá mềm áp tự động.
public interface IDiseaseLookup
{
    // Trạng thái của từng dịch bệnh CÓ THẬT trong các id đã cho; id không có (đã xoá, của đơn vị khác) vắng trong kết quả.
    Task<IReadOnlyDictionary<Guid, ParentState>> FindStatesAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct);
}

public interface IDiseaseQueryService : ICatalogQueryService<DiseaseDto, DiseaseSearchCriteria>
{
    Task<DiseaseDetailDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
