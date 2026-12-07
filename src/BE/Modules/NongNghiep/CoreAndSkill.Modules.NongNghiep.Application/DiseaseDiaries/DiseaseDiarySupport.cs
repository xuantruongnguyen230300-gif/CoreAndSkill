using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseDiaries;

namespace CoreAndSkill.Modules.NongNghiep.Application.DiseaseDiaries;

// ---- Hình dạng trên dây (card docs/contracts/du-an/disease-diaries.md §1) -----------------------------------------------------------------------------------------------------

// Quy định xử lý của mùa vụ cùng bệnh với nhật ký (NKDB-US-03, P2-Q51) — chỉ để tham khảo.
public sealed record DiseaseDiaryRegulationDto(Guid Id, string Name, string Description, bool IsActive);

// Danh sách và chi tiết dùng CHUNG một DTO: `Regulation` chỉ có ở chi tiết, danh sách để null.
public sealed record DiseaseDiaryDto(
    Guid Id,
    Guid SeasonId,
    string? SeasonName,
    Guid HouseholdId,
    string? HouseholdCode,
    string? HouseholdName,
    Guid PlotId,
    string? PlotCode,
    string? PlotName,
    Guid DiseaseId,
    string? DiseaseCode,
    string? DiseaseName,
    DateOnly RecordedDate,
    string? Description,
    string RequisitionStatus,
    string? RequisitionRequestedBy,
    DateTimeOffset? RequisitionRequestedAt,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    DiseaseDiaryRegulationDto? Regulation);

// ---- Catalog lỗi riêng (card disease-diaries.md). Khuôn NONGNGHIEP.DISEASE_DIARY.<LÝ DO>. Lỗi do chính DiseaseDiary trả ra nằm ở DiseaseDiaryDomainErrors --------------------------------------------

public static class DiseaseDiaryErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.DISEASE_DIARY.NOT_FOUND", "Không tìm thấy nhật ký.", ErrorType.NotFound);

    public static readonly Error SeasonNotFound = new(
        "NONGNGHIEP.DISEASE_DIARY.SEASON_NOT_FOUND", "Không tìm thấy mùa vụ.", ErrorType.BusinessRule);

    // NKDB-BR-05, NKDB-AC-05.4. messageParams.Status.
    public static readonly Error SeasonNotInSeason = new(
        "NONGNGHIEP.DISEASE_DIARY.SEASON_NOT_IN_SEASON", "Mùa vụ đang ở trạng thái {Status} nên không ghi nhật ký mới được.", ErrorType.BusinessRule);

    // NKDB-AC-02.10: nông hộ không có, hay (tài khoản liên kết) của hộ khác — như bản ghi không tồn tại.
    public static readonly Error HouseholdNotFound = new(
        "NONGNGHIEP.DISEASE_DIARY.HOUSEHOLD_NOT_FOUND", "Không tìm thấy nông hộ.", ErrorType.BusinessRule);

    // NKDB-BR-03: vườn phải thuộc mùa vụ và nông hộ đã chọn.
    public static readonly Error PlotNotInSeason = new(
        "NONGNGHIEP.DISEASE_DIARY.PLOT_NOT_IN_SEASON", "Vườn không thuộc mùa vụ và nông hộ đã chọn.", ErrorType.BusinessRule);

    public static readonly Error DiseaseNotFound = new(
        "NONGNGHIEP.DISEASE_DIARY.DISEASE_NOT_FOUND", "Không tìm thấy dịch bệnh, dịch hại.", ErrorType.BusinessRule);

    public static readonly Error DiseaseInactive = new(
        "NONGNGHIEP.DISEASE_DIARY.DISEASE_INACTIVE", "Dịch bệnh, dịch hại đã ngừng hoạt động.", ErrorType.BusinessRule);

    // P2-Q42: tài khoản liên kết có hộ Ngừng hoạt động xem được nhật ký cũ nhưng không ghi mới.
    public static readonly Error HouseholdInactive = new(
        "NONGNGHIEP.DISEASE_DIARY.HOUSEHOLD_INACTIVE", "Nông hộ đã ngừng hoạt động nên không ghi nhật ký mới được.", ErrorType.BusinessRule);
}

public static class DiseaseDiaryRules
{
    public const int DescriptionMaxLength = DiseaseDiary.DescriptionMaxLength;

    public static readonly IReadOnlyList<string> SortByAllowlist = ["recordedDate", "householdName", "diseaseName", "plotName", "seasonName", "requisitionStatus"];

    public const string DefaultSortBy = "recordedDate";

    public const string AuditSlug = "disease-diary";

    public const string RequestRequisitionAction = "request-requisition";
}

// Tiêu chí danh sách đã qua kiểm. SearchText khớp tên nông hộ, tên vườn HOẶC tên dịch bệnh, không phân biệt hoa thường và dấu (P2-Q51). Khoảng ngày gồm cả hai biên.
public sealed record DiseaseDiarySearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    IReadOnlyList<string> RequisitionStatuses,
    Guid? SeasonId,
    Guid? HouseholdId,
    Guid? PlotId,
    Guid? DiseaseId,
    DateOnly? RecordedFrom,
    DateOnly? RecordedTo);

// Mùa vụ cho việc ghi nhật ký: trạng thái, ngày bắt đầu (ngày ghi nhận không trước đó).
public sealed record DiarySeasonState(Guid Id, string Status, DateOnly StartDate);

// Vườn đang gắn vào mùa vụ cùng nông hộ của nó — đọc qua bộ lọc phạm vi nên vườn của hộ khác là "không có".
public sealed record DiaryPlotState(Guid PlotId, Guid HouseholdId, bool HouseholdIsActive);

public interface IDiseaseDiaryRepository
{
    Task AddAsync(DiseaseDiary diary, CancellationToken ct);

    // Bản ghi được theo dõi để ghi; null khi không có, đã xoá, của đơn vị khác hay của hộ khác (tài khoản liên kết).
    Task<DiseaseDiary?> FindByIdAsync(Guid id, CancellationToken ct);

    // Mùa vụ trong phạm vi người gọi (tài khoản liên kết: mùa vụ có vườn của hộ mình); null khi không có.
    Task<DiarySeasonState?> FindSeasonAsync(Guid seasonId, CancellationToken ct);

    // Vườn gắn vào mùa vụ trong phạm vi người gọi; null khi không có.
    Task<DiaryPlotState?> FindSeasonPlotAsync(Guid seasonId, Guid plotId, CancellationToken ct);

    // Còn Hoạt động không; null khi dịch bệnh không có.
    Task<bool?> FindDiseaseIsActiveAsync(Guid diseaseId, CancellationToken ct);
}

public interface IDiseaseDiaryQueryService
{
    Task<PagedList<DiseaseDiaryDto>> SearchAsync(DiseaseDiarySearchCriteria criteria, CancellationToken ct);

    Task<DiseaseDiaryDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
