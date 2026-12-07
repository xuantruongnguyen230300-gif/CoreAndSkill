using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.ManagementBoards;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ProductionGroups;

// Hiện thực IManagementBoardRepository — KHÔNG SaveChanges, trừ AddAsync lưu sớm (ngoại lệ có tên của be-performance.md §2.1): hai lượt cùng gán một nông hộ vào một nhóm thì
// lượt thua vướng chỉ mục duy nhất (nhóm, nông hộ) và nhận false thay vì 500 ở commit. Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext.
internal sealed class EfManagementBoardRepository(NongNghiepDbContext db) : IManagementBoardRepository
{
    public async Task<bool> AddAsync(ManagementBoardMember member, CancellationToken ct)
    {
        await db.ManagementBoardMembers.AddAsync(member, ct);
        return await UniqueViolations.TrySaveAsync(db, [UniqueViolations.BoardMemberKey], ct) is null;
    }

    public Task<ManagementBoardMember?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.ManagementBoardMembers.FirstOrDefaultAsync(m => m.Id == id, ct);

    public void SetExpectedVersion(ManagementBoardMember member, uint version)
    {
        var entry = db.Entry(member);
        entry.Property(e => e.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        // Đánh dấu updated_at đổi để lượt sửa luôn UPDATE dòng (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public Task<bool> GroupExistsAsync(Guid groupId, CancellationToken ct)
        => db.ProductionGroups.AsNoTracking().AnyAsync(g => g.Id == groupId, ct);

    public Task<BoardHouseholdState?> FindHouseholdAsync(Guid householdId, CancellationToken ct)
        => db.Households
            .AsNoTracking()
            .Where(h => h.Id == householdId)
            .Select(h => new BoardHouseholdState(h.ProductionGroupId, h.IsActive))
            .SingleOrDefaultAsync(ct);

    public Task<bool> MemberExistsAsync(Guid groupId, Guid householdId, CancellationToken ct)
        => db.ManagementBoardMembers
            .AsNoTracking()
            .IgnoreQueryFilters([HouseholdScopeFilters.FilterKey]) // phép kiểm trùng phải nhìn toàn đơn vị
            .AnyAsync(m => m.ProductionGroupId == groupId && m.HouseholdId == householdId, ct);
}

// Hiện thực IManagementBoardQueryService — chỉ đọc. Ghép nông hộ lúc truy vấn (tên, mã hiện hành). Phạm vi nông hộ áp tự động: tài khoản liên kết chỉ thấy dòng của hộ mình.
internal sealed class EfManagementBoardQueryService(NongNghiepDbContext db) : IManagementBoardQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public Guid ProductionGroupId { get; init; }
        public Guid HouseholdId { get; init; }
        public string HouseholdCode { get; init; } = string.Empty;
        public string HouseholdName { get; init; } = string.Empty;
        public string RoleType { get; init; } = string.Empty;
        public string RoleName { get; init; } = string.Empty;
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<ManagementBoardMemberDto>> SearchAsync(ManagementBoardSearchCriteria criteria, CancellationToken ct)
    {
        var rows = FilterAndOrder(criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<ManagementBoardMemberDto>
        {
            Items = page.Select(ToDto).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<ManagementBoardMemberDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.ManagementBoardMembers.AsNoTracking().Where(m => m.Id == id)).SingleOrDefaultAsync(ct);
        return row is null ? null : ToDto(row);
    }

    public async Task<IReadOnlyList<string>> RoleNamesAsync(Guid groupId, CancellationToken ct)
        => await db.ManagementBoardMembers
            .AsNoTracking()
            .Where(m => m.ProductionGroupId == groupId)
            .Select(m => m.RoleName)
            .Distinct()
            .OrderBy(name => name)
            .ToListAsync(ct);

    public async Task<IReadOnlyList<BoardHouseholdCandidateDto>> HouseholdCandidatesAsync(Guid groupId, string? searchText, CancellationToken ct)
    {
        // Nhóm không nằm trong phạm vi thì không có hộ nào để gán — nối với ProductionGroups để bộ lọc nhóm áp (tài khoản liên kết cũng không gọi được endpoint này vì thiếu `create`).
        var households = db.Households.AsNoTracking().Where(h => h.IsActive && h.ProductionGroupId == groupId);

        if (!string.IsNullOrWhiteSpace(searchText))
        {
            var pattern = CatalogQueryFilters.Pattern(searchText);
            households = households.Where(h =>
                EF.Functions.ILike(EF.Functions.Unaccent(h.Code), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(h.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        return await households
            .Where(h => !db.ManagementBoardMembers.Any(m => m.ProductionGroupId == groupId && m.HouseholdId == h.Id))
            .OrderBy(h => h.Name)
            .ThenBy(h => h.Id)
            .Take(ManagementBoardRules.CandidateLimit)
            .Select(h => new BoardHouseholdCandidateDto(h.Id, h.Code, h.Name))
            .ToListAsync(ct);
    }

    // Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Row> FilterAndOrder(ManagementBoardSearchCriteria criteria)
    {
        var members = db.ManagementBoardMembers.AsNoTracking().Where(m => m.ProductionGroupId == criteria.ProductionGroupId);

        if (!string.IsNullOrWhiteSpace(criteria.RoleName))
        {
            // Khớp ĐÚNG chữ Vai trò, không phân biệt hoa thường và dấu (ILIKE không ký tự đại diện: % và _ đã thoát) — bộ lọc là ô chọn các vai trò đang có.
            var role = criteria.RoleName.Trim()
                .Replace("\\", "\\\\", StringComparison.Ordinal)
                .Replace("%", "\\%", StringComparison.Ordinal)
                .Replace("_", "\\_", StringComparison.Ordinal);
            members = members.Where(m => EF.Functions.ILike(EF.Functions.Unaccent(m.RoleName), EF.Functions.Unaccent(role), CatalogQueryFilters.EscapeCharacter));
        }

        var rows = Join(members);

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            rows = rows.Where(r =>
                EF.Functions.ILike(EF.Functions.Unaccent(r.HouseholdCode), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(r.HouseholdName), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("roleType", false) => rows.OrderBy(r => r.RoleType).ThenBy(r => r.HouseholdName).ThenBy(r => r.Id),
            ("roleType", true) => rows.OrderByDescending(r => r.RoleType).ThenBy(r => r.HouseholdName).ThenBy(r => r.Id),
            ("roleName", false) => rows.OrderBy(r => r.RoleName).ThenBy(r => r.HouseholdName).ThenBy(r => r.Id),
            ("roleName", true) => rows.OrderByDescending(r => r.RoleName).ThenBy(r => r.HouseholdName).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.HouseholdName).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.HouseholdName).ThenBy(r => r.Id),
        };
    }

    private IQueryable<Row> Join(IQueryable<ManagementBoardMember> members)
        => from m in members
           join h in db.Households.AsNoTracking() on m.HouseholdId equals h.Id
           select new Row
           {
               Id = m.Id,
               ProductionGroupId = m.ProductionGroupId,
               HouseholdId = h.Id,
               HouseholdCode = h.Code,
               HouseholdName = h.Name,
               RoleType = m.RoleType,
               RoleName = m.RoleName,
               CreatedAt = m.CreatedAt,
               CreatedBy = m.CreatedBy,
               UpdatedAt = m.UpdatedAt,
               UpdatedBy = m.UpdatedBy,
               Version = m.Version,
           };

    private static ManagementBoardMemberDto ToDto(Row r)
        => new(
            r.Id, r.ProductionGroupId, r.HouseholdId, r.HouseholdCode, r.HouseholdName, r.RoleType, r.RoleName,
            r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture));
}
