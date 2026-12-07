using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseRegulations;

namespace CoreAndSkill.Modules.NongNghiep.Application.DiseaseRegulations;

// Hình dạng một quy định trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/disease-regulations.md §0). Loài, dịch bệnh đọc ghép lúc truy vấn (tên hiện hành, không lưu lại).
// Tệp đính kèm chưa có ở lượt này.
public sealed record DiseaseRegulationDto(
    Guid Id,
    string Name,
    string Field,
    Guid CropSpeciesId,
    string CropSpeciesCode,
    string CropSpeciesName,
    bool CropSpeciesIsActive,
    Guid? DiseaseId,
    string? DiseaseCode,
    string? DiseaseName,
    bool? DiseaseIsActive,
    string? Standard,
    string Description,
    bool IsActive,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của quy định xử lý dịch bệnh — card docs/contracts/du-an/disease-regulations.md. Khuôn NONGNGHIEP.<TÀI NGUYÊN>.<LÝ DO>.
public static class DiseaseRegulationErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.DISEASE_REGULATION.NOT_FOUND", "Không tìm thấy quy định xử lý dịch bệnh.", ErrorType.NotFound);

    // QD-AC-03.2, P2-TB-03. messageParams: Name, SeasonCount (chuỗi, luôn có mặt), SeasonNames (tối đa 5 tên, cách nhau bởi dấu phẩy).
    public static readonly Error InUse = new(
        "NONGNGHIEP.DISEASE_REGULATION.IN_USE",
        "Quy định {Name} đang được {SeasonCount} mùa vụ chọn ({SeasonNames}) nên không xoá được. Hãy chuyển sang ngừng hoạt động.",
        ErrorType.BusinessRule);

    // Trùng tên (P2-Q31, QD-AC-01.8) — đi trong fieldErrors["Name"]. messageParams.Name.
    public static readonly Error NameTaken = new(
        "NONGNGHIEP.DISEASE_REGULATION.NAME_TAKEN", "Tên quy định {Name} đã có trong đơn vị.", ErrorType.BusinessRule);

    public static readonly Error CropSpeciesNotFound = new(
        "NONGNGHIEP.DISEASE_REGULATION.CROP_SPECIES_NOT_FOUND", "Không tìm thấy loài cây trồng.", ErrorType.BusinessRule);

    public static readonly Error CropSpeciesInactive = new(
        "NONGNGHIEP.DISEASE_REGULATION.CROP_SPECIES_INACTIVE", "Loài cây trồng đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error DiseaseNotFound = new(
        "NONGNGHIEP.DISEASE_REGULATION.DISEASE_NOT_FOUND", "Không tìm thấy dịch bệnh, dịch hại.", ErrorType.BusinessRule);

    public static readonly Error DiseaseInactive = new(
        "NONGNGHIEP.DISEASE_REGULATION.DISEASE_INACTIVE", "Dịch bệnh, dịch hại đã ngừng hoạt động.", ErrorType.BusinessRule);
}

public static class DiseaseRegulationRules
{
    public const int NameMaxLength = DiseaseRegulation.NameMaxLength;
    public const int DescriptionMaxLength = DiseaseRegulation.DescriptionMaxLength;

    public static readonly IReadOnlyList<string> SortByAllowlist = ["name", "cropSpeciesName", "diseaseName", "standard", "updatedAt", "isActive"];

    public const string DefaultSortBy = "name";

    public const string AuditSlug = "disease-regulation";
}

// Tiêu chí danh sách đã qua kiểm. SearchText khớp một phần tên, không phân biệt hoa thường và dấu (CH-BR-09).
public sealed record DiseaseRegulationSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    Guid? CropSpeciesId,
    Guid? DiseaseId,
    string? Standard,
    bool? IsActive);

// Những mùa vụ đang chọn một quy định — seam nơi dùng (card disease-regulations.md §6). Hiện thực thật ở Infrastructure/Seasons (SeasonDiseaseRegulationUsage): đếm mùa vụ chưa xoá, mọi trạng thái.
public interface IDiseaseRegulationUsage
{
    Task<SeasonUsage> FindSeasonsAsync(Guid regulationId, CancellationToken ct);
}

// Repository của DiseaseRegulation — KHÔNG SaveChanges (docs/quy-uoc/be-cqrs-handler.md §3.1). Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
public interface IDiseaseRegulationRepository
{
    Task AddAsync(DiseaseRegulation regulation, CancellationToken ct);

    // Bản ghi được theo dõi để ghi; null khi không có, đã xoá hay của đơn vị khác.
    Task<DiseaseRegulation?> FindByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(DiseaseRegulation regulation, uint version);

    // Tên (đã cắt khoảng trắng) trùng một quy định CHƯA XOÁ khác của đơn vị, không phân biệt hoa thường và dấu (P2-Q31).
    Task<bool> NameTakenAsync(string name, Guid? excludeId, CancellationToken ct);

    // Trạng thái của dịch bệnh; null khi không có (hay đã xoá, của đơn vị khác).
    Task<ParentState?> FindDiseaseAsync(Guid diseaseId, CancellationToken ct);
}

public interface IDiseaseRegulationQueryService
{
    Task<PagedList<DiseaseRegulationDto>> SearchAsync(DiseaseRegulationSearchCriteria criteria, CancellationToken ct);

    Task<DiseaseRegulationDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
