using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Application.Households;

// Tài khoản đăng nhập liên kết với nông hộ — `userId`, `userName`, `fullName` của người dùng Core (ADR-0179 quyết định 1.5). Dùng cho DTO nông hộ lẫn ô chọn tài khoản.
public sealed record HouseholdAccountDto(Guid UserId, string UserName, string FullName);

// Hình dạng một nông hộ trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/households.md §0). Nhóm, địa chỉ, tài khoản đọc ghép lúc truy vấn;
// PlotCount, TotalAreaHa, ProductionCapacity TÍNH khi đọc (NH-BR-03…05), không lưu.
public sealed record HouseholdDto(
    Guid Id,
    string Code,
    string Name,
    string? Phone,
    string? Email,
    string? Gender,
    DateOnly? DateOfBirth,
    string? IdNumber,
    string? IdIssuePlace,
    DateOnly? IdIssueDate,
    Guid? ProductionGroupId,
    string? ProductionGroupCode,
    string? ProductionGroupName,
    bool? ProductionGroupIsActive,
    AddressDto Address,
    HouseholdAccountDto? Account,
    int PlotCount,
    decimal TotalAreaHa,
    decimal? ProductionCapacity,
    bool IsActive,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của nông hộ — card docs/contracts/du-an/households.md. Khuôn NONGNGHIEP.<TÀI NGUYÊN>.<LÝ DO>.
public static class HouseholdErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.HOUSEHOLD.NOT_FOUND", "Không tìm thấy nông hộ.", ErrorType.NotFound);

    // CH-TB-06 / NH-AC-03.3. messageParams: Name, PlotCount, BoardMemberCount — số luôn có mặt, kể cả 0.
    public static readonly Error InUse = new(
        "NONGNGHIEP.HOUSEHOLD.IN_USE",
        "Nông hộ {Name} đang được dùng ({PlotCount} vườn, {BoardMemberCount} chức vụ ban quản lý) nên không xoá được.",
        ErrorType.BusinessRule);

    // Hai lỗi của ô Nhóm — đi trong fieldErrors["ProductionGroupId"] (NH-BR-01).
    public static readonly Error ProductionGroupNotFound = new(
        "NONGNGHIEP.HOUSEHOLD.PRODUCTION_GROUP_NOT_FOUND", "Không tìm thấy nhóm sản xuất.", ErrorType.BusinessRule);

    public static readonly Error ProductionGroupInactive = new(
        "NONGNGHIEP.HOUSEHOLD.PRODUCTION_GROUP_INACTIVE", "Nhóm sản xuất đã ngừng hoạt động.", ErrorType.BusinessRule);

    // Hai lỗi của ô Tài khoản — đi trong fieldErrors["UserId"] (NH-AC-05.3).
    public static readonly Error AccountNotFound = new(
        "NONGNGHIEP.HOUSEHOLD.ACCOUNT_NOT_FOUND", "Không tìm thấy người dùng trong đơn vị.", ErrorType.BusinessRule);

    public static readonly Error AccountLocked = new(
        "NONGNGHIEP.HOUSEHOLD.ACCOUNT_LOCKED", "Người dùng đang bị khoá.", ErrorType.BusinessRule);

    // CH-TB-12 / NH-AC-05.2: người dùng đã liên kết một nông hộ chưa xoá khác (ADR-0179 quyết định 1.3). 422 kèm fieldErrors["UserId"] — như AddressErrors.
    public static readonly Error AccountTaken = OnField(new Error(
        "NONGNGHIEP.HOUSEHOLD.ACCOUNT_TAKEN", "Tài khoản này đã liên kết với một nông hộ khác.", ErrorType.BusinessRule), "UserId");

    public static readonly Error NotInGroup = new(
        "NONGNGHIEP.HOUSEHOLD.NOT_IN_GROUP", "Nông hộ không thuộc nhóm sản xuất nào.", ErrorType.BusinessRule);

    private static Error OnField(Error error, string field)
        => error.WithFieldErrors(new Dictionary<string, IReadOnlyList<FieldError>>(StringComparer.Ordinal)
        {
            [field] = [new FieldError(error.Code, error.Params)],
        });
}

public static class HouseholdRules
{
    public const int GenderMaxLength = Household.GenderMaxLength;

    // Cột riêng nối vào allowlist sortBy.
    public static readonly IReadOnlyList<string> SortByAllowlist = ["code", "name", "productionGroupName", "isActive"];

    public const string DefaultSortBy = "code";

    public const string AuditSlug = "household";

    // Tối đa dòng của ô chọn tài khoản (ADR-0179 quyết định 1.4).
    public const int AccountCandidateLimit = 20;
}

// Tiêu chí danh sách nông hộ — dùng chung cho danh sách, đếm và xuất.
public sealed record HouseholdSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    Guid? ProductionGroupId,
    bool? IsActive);

// Kết quả lưu sớm: null = đã lưu; còn lại là chỉ mục duy nhất mà lượt này thua trong ca đua.
public enum HouseholdSaveConflict
{
    None,
    Code,
    Account,
}

// Repository của Household — KHÔNG SaveChanges, trừ MỘT ngoại lệ có tên: SaveEarlyAsync (docs/quy-uoc/be-performance.md §2.1; ADR-0179 quyết định 1.3).
public interface IHouseholdRepository
{
    Task AddAsync(Household household, CancellationToken ct);

    // Bản ghi được theo dõi để ghi; null khi không có, đã xoá, đơn vị khác hay ngoài phạm vi nông hộ.
    Task<Household?> FindByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(Household household, uint version);

    // Mã (đã cắt khoảng trắng) trùng một nông hộ CHƯA XOÁ khác của đơn vị, không phân biệt hoa thường (CH-BR-05). Nhìn TOÀN đơn vị — bỏ bộ lọc phạm vi nông hộ.
    Task<bool> CodeTakenAsync(string code, Guid? excludeId, CancellationToken ct);

    // Người dùng đã liên kết một nông hộ chưa xoá KHÁC `excludeHouseholdId` (NH-BR-07). Nhìn TOÀN đơn vị — bỏ bộ lọc phạm vi nông hộ.
    Task<bool> UserLinkedElsewhereAsync(Guid userId, Guid? excludeHouseholdId, CancellationToken ct);

    // Tập id người dùng đã liên kết nông hộ chưa xoá (trừ `excludeHouseholdId`) — để ô chọn tài khoản bỏ họ đi.
    Task<IReadOnlySet<Guid>> GetLinkedUserIdsAsync(Guid? excludeHouseholdId, CancellationToken ct);

    // Trạng thái của nhóm; null khi nhóm không có (hay đã xoá, ngoài phạm vi).
    Task<ParentState?> FindGroupStateAsync(Guid groupId, CancellationToken ct);

    // Số vườn chưa xoá và số dòng ban quản lý của hộ (NH-BR-09).
    Task<HouseholdUsage> GetUsageAsync(Guid householdId, CancellationToken ct);

    // Gỡ hẳn mọi dòng ban quản lý của hộ (BQL-AC-02.7): hộ ngừng hoạt động, đổi nhóm hay bị loại khỏi nhóm.
    Task RemoveBoardMembershipsAsync(Guid householdId, CancellationToken ct);

    // Lưu SỚM để lượt thua một ca đua trên chỉ mục duy nhất nhận kết quả thay vì 500 ở bước commit (ca e của ADR-0179 quyết định 7).
    Task<HouseholdSaveConflict> SaveEarlyAsync(CancellationToken ct);
}

public sealed record HouseholdUsage(int PlotCount, int BoardMemberCount)
{
    public bool IsInUse => PlotCount > 0 || BoardMemberCount > 0;
}

public interface IHouseholdQueryService
{
    Task<PagedList<HouseholdDto>> SearchAsync(HouseholdSearchCriteria criteria, CancellationToken ct);

    Task<int> CountAsync(HouseholdSearchCriteria criteria, CancellationToken ct);

    IAsyncEnumerable<HouseholdDto> StreamAsync(HouseholdSearchCriteria criteria, int maxRows, CancellationToken ct);

    Task<HouseholdDto?> FindByIdAsync(Guid id, CancellationToken ct);

    // Ô chọn tài khoản: người dùng Hoạt động của đơn vị chưa liên kết nông hộ nào (trừ `excludeHouseholdId`), tối đa HouseholdRules.AccountCandidateLimit dòng.
    Task<IReadOnlyList<HouseholdAccountDto>> SearchAccountCandidatesAsync(string? search, Guid? excludeHouseholdId, CancellationToken ct);
}

// Bộ rule nhập liệu của sáu trường hồ sơ + SĐT — dùng ở validator lệnh Thêm, Sửa, tự sửa (NH-AC-02.5, P1-Q26).
public static class HouseholdProfileRules
{
    public static void AddProfileRules<T>(
        this AbstractValidator<T> validator,
        Func<T, string?> phone,
        Func<T, string?> email,
        Func<T, string?> gender,
        Func<T, string?> idNumber,
        Func<T, string?> idIssuePlace)
    {
        ArgumentNullException.ThrowIfNull(validator);

        validator.RuleFor(x => phone(x))
            .Cascade(CascadeMode.Stop)
            .MaximumLength(Household.PhoneMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .Must(value => string.IsNullOrWhiteSpace(value) || Household.IsValidPhone(value.Trim())).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Phone");

        validator.RuleFor(x => email(x))
            .Cascade(CascadeMode.Stop)
            .MaximumLength(Household.EmailMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .Must(value => string.IsNullOrWhiteSpace(value) || Household.IsValidEmail(value.Trim()))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Email");

        validator.RuleFor(x => gender(x))
            .Must(value => string.IsNullOrWhiteSpace(value) || Household.Genders.Contains(value)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Gender");

        validator.RuleFor(x => idNumber(x))
            .MaximumLength(Household.IdNumberMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("IdNumber");

        validator.RuleFor(x => idIssuePlace(x))
            .MaximumLength(Household.IdIssuePlaceMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("IdIssuePlace");
    }
}
