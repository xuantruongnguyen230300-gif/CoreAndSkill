using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;

namespace CoreAndSkill.Modules.NongNghiep.Application.ManagementBoards;

// Hình dạng một thành viên ban quản lý trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/management-boards.md §0). Tên, mã nông hộ đọc ghép
// lúc truy vấn.
public sealed record ManagementBoardMemberDto(
    Guid Id,
    Guid ProductionGroupId,
    Guid HouseholdId,
    string HouseholdCode,
    string HouseholdName,
    string RoleType,
    string RoleName,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Một dòng của ô chọn nông hộ ở hộp Thêm thành viên (BQL-AC-02.2).
public sealed record BoardHouseholdCandidateDto(Guid HouseholdId, string HouseholdCode, string HouseholdName);

// Catalog lỗi riêng của ban quản lý — card docs/contracts/du-an/management-boards.md.
public static class ManagementBoardErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.MANAGEMENT_BOARD.NOT_FOUND", "Không tìm thấy thành viên ban quản lý.", ErrorType.NotFound);

    // Các lỗi của ô Nhóm, Nông hộ — đi trong fieldErrors["ProductionGroupId"], ["HouseholdId"] (BQL-BR-01, BQL-BR-02).
    public static readonly Error ProductionGroupNotFound = new(
        "NONGNGHIEP.MANAGEMENT_BOARD.PRODUCTION_GROUP_NOT_FOUND", "Không tìm thấy nhóm sản xuất.", ErrorType.BusinessRule);

    public static readonly Error HouseholdNotFound = new(
        "NONGNGHIEP.MANAGEMENT_BOARD.HOUSEHOLD_NOT_FOUND", "Không tìm thấy nông hộ.", ErrorType.BusinessRule);

    public static readonly Error HouseholdNotInGroup = new(
        "NONGNGHIEP.MANAGEMENT_BOARD.HOUSEHOLD_NOT_IN_GROUP", "Nông hộ không thuộc nhóm sản xuất này hoặc đã ngừng hoạt động.", ErrorType.BusinessRule);

    // CH-TB-12 / BQL-AC-02.4: một nông hộ tối đa một vai trò trong một nhóm.
    public static readonly Error MemberExists = new(
        "NONGNGHIEP.MANAGEMENT_BOARD.MEMBER_EXISTS", "Nông hộ đã có trong ban quản lý của nhóm.", ErrorType.BusinessRule);
}

public static class ManagementBoardRules
{
    public const int RoleMaxLength = ManagementBoardMember.RoleMaxLength;

    // Cột riêng nối vào allowlist sortBy.
    public static readonly IReadOnlyList<string> SortByAllowlist = ["householdName", "roleType", "roleName"];

    public const string DefaultSortBy = "householdName";

    public const string AuditSlug = "management-board";

    // Tối đa dòng của ô chọn nông hộ (card §4).
    public const int CandidateLimit = 50;
}

// Tiêu chí danh sách ban quản lý của MỘT nhóm: tìm chữ trên tên hoặc mã nông hộ, lọc đúng chữ Vai trò.
public sealed record ManagementBoardSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    Guid ProductionGroupId,
    string? RoleName);

// Trạng thái của nông hộ được gán: thuộc nhóm nào, còn Hoạt động không.
public sealed record BoardHouseholdState(Guid? ProductionGroupId, bool IsActive);

// Repository của ManagementBoardMember — KHÔNG SaveChanges, trừ MỘT ngoại lệ có tên: AddAsync lưu sớm (docs/quy-uoc/be-performance.md §2.1) để hai lượt cùng gán một nông hộ
// vào một nhóm thì lượt thua nhận false (`MEMBER_EXISTS`) thay vì 500 ở commit.
public interface IManagementBoardRepository
{
    // false = lượt này thua ca đua trên chỉ mục duy nhất (nhóm, nông hộ).
    Task<bool> AddAsync(ManagementBoardMember member, CancellationToken ct);

    // Bản ghi được theo dõi để ghi; null khi không có, đã xoá, đơn vị khác hay ngoài phạm vi nông hộ.
    Task<ManagementBoardMember?> FindByIdAsync(Guid id, CancellationToken ct);

    void SetExpectedVersion(ManagementBoardMember member, uint version);

    Task<bool> GroupExistsAsync(Guid groupId, CancellationToken ct);

    // null khi nông hộ không có (hay đã xoá, ngoài phạm vi).
    Task<BoardHouseholdState?> FindHouseholdAsync(Guid householdId, CancellationToken ct);

    // Nông hộ đã có dòng ở ban quản lý của nhóm (chưa xoá) — nhìn toàn đơn vị.
    Task<bool> MemberExistsAsync(Guid groupId, Guid householdId, CancellationToken ct);
}

public interface IManagementBoardQueryService
{
    Task<PagedList<ManagementBoardMemberDto>> SearchAsync(ManagementBoardSearchCriteria criteria, CancellationToken ct);

    Task<ManagementBoardMemberDto?> FindByIdAsync(Guid id, CancellationToken ct);

    // Các Vai trò đang có trong ban quản lý của nhóm, không trùng, sắp theo chữ cái.
    Task<IReadOnlyList<string>> RoleNamesAsync(Guid groupId, CancellationToken ct);

    // Nông hộ có thể gán: Hoạt động, thuộc đúng nhóm, chưa có dòng nào — tối đa ManagementBoardRules.CandidateLimit.
    Task<IReadOnlyList<BoardHouseholdCandidateDto>> HouseholdCandidatesAsync(Guid groupId, string? searchText, CancellationToken ct);
}
