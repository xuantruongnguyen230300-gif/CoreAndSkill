using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;

namespace CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;

// ---- Hình dạng trên dây (card docs/contracts/du-an/production-processes.md §1) ----------------------------------------------------------------------------------------------------

public sealed record ProcessProvinceDto(string Code, string Name);

public sealed record ProcessMaterialDto(
    string MaterialGroup,
    Guid MaterialId,
    string? MaterialCode,
    string? MaterialName,
    bool? MaterialIsActive,
    string? Unit,
    decimal Norm);

public sealed record ProcessTaskDto(
    Guid Id,
    string Number,
    string Name,
    string? Instruction,
    bool IsRequired,
    bool NeedsTechnicalCheck,
    bool NeedsApproval,
    bool IsRecurring,
    int? StartDay,
    int? EndDay,
    string? LaborCostType,
    decimal? LaborNorm,
    IReadOnlyList<ProcessMaterialDto> Materials);

public sealed record ProcessStepDto(Guid Id, string Number, string Name, IReadOnlyList<ProcessTaskDto> Tasks);

public sealed record ProcessStageDto(Guid Id, string Number, string Name, int Days, IReadOnlyList<ProcessStepDto> Steps);

// Danh sách và chi tiết dùng CHUNG một DTO: Stages/Steps/Tasks là null ở danh sách, và ở chi tiết chỉ MỘT trong ba khác null theo StructureLevels. VersionNo khác null chỉ ở bản chụp một phiên bản.
public sealed record ProductionProcessDto(
    Guid Id,
    string Name,
    string Field,
    string Status,
    int PublishedVersionNo,
    bool HasUnpublishedChanges,
    int? VersionNo,
    Guid CropSpeciesId,
    string CropSpeciesCode,
    string CropSpeciesName,
    bool CropSpeciesIsActive,
    Guid? CropVarietyId,
    string? CropVarietyCode,
    string? CropVarietyName,
    bool? CropVarietyIsActive,
    string Standard,
    IReadOnlyList<ProcessProvinceDto> Provinces,
    decimal? ExpectedYield,
    string? YieldUnit,
    string BaseUnit,
    int StructureLevels,
    int TotalDays,
    bool RequireTaskApproval,
    string? Description,
    int StageCount,
    int StepCount,
    int TaskCount,
    IReadOnlyList<ProcessStageDto>? Stages,
    IReadOnlyList<ProcessStepDto>? Steps,
    IReadOnlyList<ProcessTaskDto>? Tasks,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Một dòng của "Lịch sử phiên bản" (card §8): ngày và người xuất bản lấy từ kiểm toán của dòng phiên bản.
public sealed record ProcessVersionSummaryDto(
    int VersionNo,
    DateTimeOffset? PublishedAt,
    string? PublishedBy,
    int TotalDays,
    int StageCount,
    int StepCount,
    int TaskCount);

public sealed record ProcessPublishedDto(int VersionNo);

// Một bản mẫu của thư viện quy trình (card §12–§13). `Stages`/`Steps`/`Tasks` chỉ có ở "xem một mẫu".
public sealed record ProcessSampleDto(
    string Key,
    string Name,
    string CropSpeciesName,
    string CropSpeciesLibraryKey,
    string Standard,
    int StructureLevels,
    int TotalDays,
    int StageCount,
    int StepCount,
    int TaskCount,
    string? Description,
    IReadOnlyList<ProcessStageDto>? Stages,
    IReadOnlyList<ProcessStepDto>? Steps,
    IReadOnlyList<ProcessTaskDto>? Tasks);

// ---- Catalog lỗi riêng (card production-processes.md). Khuôn NONGNGHIEP.<TÀI NGUYÊN>.<LÝ DO> ---------------------------------------------------------------------------------------

public static class ProductionProcessErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.NOT_FOUND", "Không tìm thấy quy trình sản xuất.", ErrorType.NotFound);

    public static readonly Error VersionNotFound = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.VERSION_NOT_FOUND", "Không tìm thấy phiên bản của quy trình.", ErrorType.NotFound);

    // QT-AC-05.2, QT-TB-03. messageParams: Name, SeasonCount (chuỗi, luôn có mặt), SeasonNames (tối đa 5 tên, cách nhau bởi dấu phẩy).
    public static readonly Error InUse = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.IN_USE",
        "Quy trình {Name} đang được dùng ở {SeasonCount} mùa vụ ({SeasonNames}) nên không xoá được. Hãy dừng hoạt động thay vì xoá.",
        ErrorType.BusinessRule);

    // Trùng tên (P2-Q31, QT-AC-01.8) — đi trong fieldErrors["Name"]. messageParams.Name.
    public static readonly Error NameTaken = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.NAME_TAKEN", "Tên quy trình {Name} đã có trong đơn vị.", ErrorType.BusinessRule);

    public static readonly Error CropSpeciesNotFound = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.CROP_SPECIES_NOT_FOUND", "Không tìm thấy loài cây trồng.", ErrorType.BusinessRule);

    public static readonly Error CropSpeciesInactive = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.CROP_SPECIES_INACTIVE", "Loài cây trồng đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error CropVarietyNotFound = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.CROP_VARIETY_NOT_FOUND", "Không tìm thấy giống cây trồng.", ErrorType.BusinessRule);

    public static readonly Error CropVarietyInactive = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.CROP_VARIETY_INACTIVE", "Giống cây trồng đã ngừng hoạt động.", ErrorType.BusinessRule);

    public static readonly Error CropVarietyNotOfSpecies = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.CROP_VARIETY_NOT_OF_SPECIES", "Giống cây trồng không thuộc loài cây trồng đã chọn.", ErrorType.BusinessRule);

    public static readonly Error ProvinceNotFound = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.PROVINCE_NOT_FOUND", "Không tìm thấy tỉnh, thành phố trong danh mục hành chính.", ErrorType.BusinessRule);

    public static readonly Error MaterialNotFound = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.MATERIAL_NOT_FOUND", "Không tìm thấy vật tư trong nhóm đã chọn.", ErrorType.BusinessRule);

    public static readonly Error MaterialInactive = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.MATERIAL_INACTIVE", "Vật tư đã ngừng hoạt động.", ErrorType.BusinessRule);

    // Bốn lỗi của lệnh Xuất bản (QT-TB-01) — đi trong fieldErrors, khoá là đường dẫn tới nút thiếu.
    public static readonly Error NoTasks = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.NO_TASKS", "Quy trình chưa có công việc nào.", ErrorType.BusinessRule);

    public static readonly Error EmptyBranch = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.EMPTY_BRANCH", "Giai đoạn hay công đoạn này chưa có nội dung bên trong.", ErrorType.BusinessRule);

    public static readonly Error NodeNameRequired = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.NODE_NAME_REQUIRED", "Giai đoạn, công đoạn hay công việc này chưa có tên.", ErrorType.BusinessRule);

    public static readonly Error TaskDaysRequired = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.TASK_DAYS_REQUIRED", "Công việc này thiếu ngày bắt đầu hay ngày kết thúc.", ErrorType.BusinessRule);

    // Thư viện mẫu (card §13, §14).
    public static readonly Error SampleNotFound = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_NOT_FOUND", "Không tìm thấy quy trình mẫu.", ErrorType.NotFound);

    public static readonly Error SampleSpeciesMissing = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_SPECIES_MISSING", "Đơn vị chưa có loài cây trồng {SpeciesName} của quy trình mẫu.", ErrorType.BusinessRule);

    public static readonly Error SampleSpeciesInactive = new(
        "NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_SPECIES_INACTIVE", "Loài cây trồng {SpeciesName} của quy trình mẫu đã ngừng hoạt động.", ErrorType.BusinessRule);

    // Ánh xạ chỗ thiếu của miền → lỗi trên dây.
    public static Error For(ProcessPublishIssueKind kind) => kind switch
    {
        ProcessPublishIssueKind.NoTasks => NoTasks,
        ProcessPublishIssueKind.EmptyBranch => EmptyBranch,
        ProcessPublishIssueKind.NodeNameRequired => NodeNameRequired,
        ProcessPublishIssueKind.TaskDaysRequired => TaskDaysRequired,
        _ => throw new ArgumentOutOfRangeException(nameof(kind), kind, "Loại chỗ thiếu khi xuất bản chưa có lỗi tương ứng."),
    };
}

public static class ProductionProcessRules
{
    public const int NameMaxLength = ProductionProcess.NameMaxLength;
    public const int DescriptionMaxLength = ProductionProcess.DescriptionMaxLength;

    public static readonly IReadOnlyList<string> SortByAllowlist = ["name", "cropSpeciesName", "standard", "publishedVersionNo", "updatedAt", "status"];

    public const string DefaultSortBy = "name";

    public const string AuditSlug = "production-process";


    // Số tên mùa vụ tối đa nêu trong IN_USE.
    public const int MaxSeasonNamesInError = 5;
}

// Tiêu chí danh sách đã qua kiểm. SearchText khớp một phần tên, không phân biệt hoa thường và dấu (CH-BR-09).
public sealed record ProductionProcessSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    string? Status,
    Guid? CropSpeciesId,
    string? Standard,
    string? ProvinceCode);

// Loài được chọn: tên, còn Hoạt động không, đơn vị cơ sở (QT: "Đơn vị cơ sở" của form lấy từ loài).
public sealed record ProcessSpeciesState(Guid Id, string Name, bool IsActive, string BaseUnit);

// Giống được chọn: loài của nó và còn Hoạt động không.
public sealed record ProcessVarietyState(Guid CropSpeciesId, bool IsActive);

// Những mùa vụ đang dùng một quy trình — seam nơi dùng (card production-processes.md §10). Hiện thực thật ở Infrastructure/Seasons (SeasonProductionProcessUsage): đếm mùa vụ chưa xoá, mọi trạng thái.
public sealed record SeasonUsage(int Count, IReadOnlyList<string> Names)
{
    public static readonly SeasonUsage None = new(0, []);

    public bool IsInUse => Count > 0;

    // Tên cách nhau bởi dấu phẩy, tối đa MaxSeasonNamesInError — tham số của InUse.
    public string NamesForError => string.Join(", ", Names.Take(ProductionProcessRules.MaxSeasonNamesInError));
}

public interface IProductionProcessUsage
{
    Task<SeasonUsage> FindSeasonsAsync(Guid processId, CancellationToken ct);
}

// Repository của ProductionProcess — KHÔNG SaveChanges (docs/quy-uoc/be-cqrs-handler.md §3.1). Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
public interface IProductionProcessRepository
{
    Task AddAsync(ProductionProcess process, CancellationToken ct);

    Task AddVersionAsync(ProductionProcessVersion version, CancellationToken ct);

    // Bản ghi được theo dõi để ghi, KÈM các nút của BẢN ĐANG SOẠN (version_no = 0, chưa xoá); null khi không có, đã xoá hay của đơn vị khác.
    Task<ProductionProcess?> FindByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(ProductionProcess process, uint version);

    // Tên (đã cắt khoảng trắng) trùng một quy trình CHƯA XOÁ khác của đơn vị, không phân biệt hoa thường và dấu (P2-Q31).
    Task<bool> NameTakenAsync(string name, Guid? excludeId, CancellationToken ct);

    Task<ProcessSpeciesState?> FindSpeciesAsync(Guid speciesId, CancellationToken ct);

    // Loài của đơn vị mang đúng `library_key` (loài kế thừa từ thư viện mẫu); null khi chưa có.
    Task<ProcessSpeciesState?> FindSpeciesByLibraryKeyAsync(string libraryKey, CancellationToken ct);

    Task<ProcessVarietyState?> FindVarietyAsync(Guid varietyId, CancellationToken ct);

    // Số quy trình chưa xoá chọn giống này — cho IN_USE của giống cây trồng. Bản đang soạn là nơi lưu giống của quy trình.
    Task<int> CountUsingVarietyAsync(Guid varietyId, CancellationToken ct);

    // Xoá mềm mọi phiên bản và nút của phiên bản (version_no ≥ 1) của quy trình — đi kèm ProductionProcess.Remove.
    Task RemoveSnapshotsAsync(Guid processId, CancellationToken ct);
}

public interface IProductionProcessQueryService
{
    Task<PagedList<ProductionProcessDto>> SearchAsync(ProductionProcessSearchCriteria criteria, CancellationToken ct);

    Task<bool> ExistsAsync(Guid id, CancellationToken ct);

    // Bản đang soạn kèm cây; null khi không có.
    Task<ProductionProcessDto?> FindByIdAsync(Guid id, CancellationToken ct);

    // Mới nhất trước; rỗng khi chưa xuất bản (kể cả quy trình không có — người gọi đã kiểm ExistsAsync).
    Task<IReadOnlyList<ProcessVersionSummaryDto>> GetVersionsAsync(Guid id, CancellationToken ct);

    // Bản chụp một phiên bản kèm cây; null khi quy trình hay phiên bản không có.
    Task<ProductionProcessDto?> FindVersionAsync(Guid id, int versionNo, CancellationToken ct);
}
