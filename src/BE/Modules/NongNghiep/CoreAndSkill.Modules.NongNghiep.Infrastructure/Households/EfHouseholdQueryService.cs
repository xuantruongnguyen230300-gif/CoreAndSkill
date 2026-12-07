using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Households;

// Hiện thực IHouseholdQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL). Ghép nhóm lúc truy vấn (nối trái: hộ bị *Loại
// bỏ khỏi nhóm* không có nhóm); số vườn, diện tích, năng lực gom bằng MỘT câu cho cả trang; tài khoản đọc bằng MỘT lần FindByIdsAsync cho cả trang (ADR-0179 quyết định 1.5) —
// tài khoản đã xoá ở Core vắng trong kết quả nên `account` là null. Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext.
internal sealed class EfHouseholdQueryService(
    NongNghiepDbContext db,
    IAdministrativeUnitCatalog catalog,
    IUserLookupService userLookup,
    IUserQueryService userQuery) : IHouseholdQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string? Phone { get; init; }
        public string? Email { get; init; }
        public string? Gender { get; init; }
        public DateOnly? DateOfBirth { get; init; }
        public string? IdNumber { get; init; }
        public string? IdIssuePlace { get; init; }
        public DateOnly? IdIssueDate { get; init; }
        public Guid? ProductionGroupId { get; init; }
        public string? ProductionGroupCode { get; init; }
        public string? ProductionGroupName { get; init; }
        public bool? ProductionGroupIsActive { get; init; }
        public string ProvinceCode { get; init; } = string.Empty;
        public string ProvinceName { get; init; } = string.Empty;
        public string WardCode { get; init; } = string.Empty;
        public string WardName { get; init; } = string.Empty;
        public string? AddressDetail { get; init; }
        public Guid? UserId { get; init; }
        public bool IsActive { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<HouseholdDto>> SearchAsync(HouseholdSearchCriteria criteria, CancellationToken ct)
    {
        var rows = FilterAndOrder(criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<HouseholdDto>
        {
            Items = await ToDtosAsync(page, ct),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    // Đếm và duyệt CÙNG một FilterAndOrder với SearchAsync: xuất tệp theo đúng bộ lọc đang xem (docs/contracts/exports.md §1).
    public Task<int> CountAsync(HouseholdSearchCriteria criteria, CancellationToken ct)
        => FilterAndOrder(criteria).CountAsync(ct);

    public IAsyncEnumerable<HouseholdDto> StreamAsync(HouseholdSearchCriteria criteria, int maxRows, CancellationToken ct)
    {
        var ordered = FilterAndOrder(criteria);

        return CatalogQueryFilters.Stream<HouseholdDto>(
            maxRows,
            async (skip, take, token) => await ToDtosAsync(await ordered.Skip(skip).Take(take).ToListAsync(token), token),
            ct);
    }

    public async Task<HouseholdDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.Households.AsNoTracking().Where(h => h.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        return (await ToDtosAsync([row], ct)).Single();
    }

    public async Task<IReadOnlyList<HouseholdAccountDto>> SearchAccountCandidatesAsync(string? search, Guid? excludeHouseholdId, CancellationToken ct)
    {
        // Người đã liên kết nông hộ khác — bỏ khỏi ô chọn (trừ người của chính hộ đang sửa). Seam của Core không có tham số loại trừ nên lọc ở đây, duyệt từng trang cho tới đủ.
        var linked = await db.Households
            .AsNoTracking()
            .IgnoreQueryFilters([HouseholdScopeFilters.FilterKey]) // phải bỏ mọi người đã liên kết, không chỉ hộ trong phạm vi
            .Where(h => h.UserId != null && (excludeHouseholdId == null || h.Id != excludeHouseholdId))
            .Select(h => h.UserId!.Value)
            .ToListAsync(ct);
        var taken = linked.ToHashSet();

        var result = new List<HouseholdAccountDto>();
        const int pageSize = 100;
        const int maxPages = 20;

        for (var page = 1; page <= maxPages && result.Count < HouseholdRules.AccountCandidateLimit; page++)
        {
            var users = await userQuery.SearchAsync(
                new UserSearchCriteria(page, pageSize, "userName", false, string.IsNullOrWhiteSpace(search) ? null : search.Trim(), null, "active"), ct);

            foreach (var user in users.Items.Where(u => !taken.Contains(u.Id)))
            {
                if (result.Count == HouseholdRules.AccountCandidateLimit)
                    break;

                result.Add(new HouseholdAccountDto(user.Id, user.UserName, user.FullName));
            }

            if (page * pageSize >= users.TotalCount)
                break;
        }

        return result;
    }

    // MỘT chỗ dựng bộ lọc + thứ tự sắp xếp cho danh sách, đếm và xuất. Page/PageSize không đọc ở đây. Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Row> FilterAndOrder(HouseholdSearchCriteria criteria)
    {
        var households = db.Households.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            households = households.Where(h =>
                EF.Functions.ILike(EF.Functions.Unaccent(h.Code), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(h.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        if (criteria.ProductionGroupId is { } groupId)
            households = households.Where(h => h.ProductionGroupId == groupId);

        if (criteria.IsActive is { } isActive)
            households = households.Where(h => h.IsActive == isActive);

        var rows = Join(households);

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("productionGroupName", false) => rows.OrderBy(r => r.ProductionGroupName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("productionGroupName", true) => rows.OrderByDescending(r => r.ProductionGroupName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isActive", false) => rows.OrderBy(r => r.IsActive).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isActive", true) => rows.OrderByDescending(r => r.IsActive).ThenBy(r => r.Code).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.Code).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.Code).ThenBy(r => r.Id),
        };
    }

    // Nối trái nhóm sản xuất — hộ bị *Loại bỏ khỏi nhóm* (hay nhóm ngoài phạm vi) vẫn có dòng.
    private IQueryable<Row> Join(IQueryable<Household> households)
        => from h in households
           join g in db.ProductionGroups.AsNoTracking() on h.ProductionGroupId equals (Guid?)g.Id into groups
           from g in groups.DefaultIfEmpty()
           select new Row
           {
               Id = h.Id,
               Code = h.Code,
               Name = h.Name,
               Phone = h.Phone,
               Email = h.Email,
               Gender = h.Gender,
               DateOfBirth = h.DateOfBirth,
               IdNumber = h.IdNumber,
               IdIssuePlace = h.IdIssuePlace,
               IdIssueDate = h.IdIssueDate,
               ProductionGroupId = h.ProductionGroupId,
               ProductionGroupCode = g == null ? null : g.Code,
               ProductionGroupName = g == null ? null : g.Name,
               ProductionGroupIsActive = g == null ? null : (bool?)g.IsActive,
               ProvinceCode = h.Address.ProvinceCode,
               ProvinceName = h.Address.ProvinceName,
               WardCode = h.Address.WardCode,
               WardName = h.Address.WardName,
               AddressDetail = h.Address.Detail,
               UserId = h.UserId,
               IsActive = h.IsActive,
               CreatedAt = h.CreatedAt,
               CreatedBy = h.CreatedBy,
               UpdatedAt = h.UpdatedAt,
               UpdatedBy = h.UpdatedBy,
               Version = h.Version,
           };

    // Ghép số tổng hợp (một câu) và tài khoản (một lần tra) cho cả trang.
    private async Task<List<HouseholdDto>> ToDtosAsync(IReadOnlyList<Row> rows, CancellationToken ct)
    {
        if (rows.Count == 0)
            return [];

        var totals = await OrganizationTotals.ForHouseholdsAsync(db, [.. rows.Select(r => r.Id)], ct);

        var userIds = rows.Where(r => r.UserId is not null).Select(r => r.UserId!.Value).Distinct().ToList();
        var accounts = userIds.Count == 0
            ? new Dictionary<Guid, HouseholdAccountDto>()
            : (await userLookup.FindByIdsAsync(userIds, ct)).ToDictionary(u => u.Id, u => new HouseholdAccountDto(u.Id, u.UserName, u.FullName));

        return [.. rows.Select(r => ToDto(r, totals, accounts))];
    }

    private HouseholdDto ToDto(Row r, IReadOnlyDictionary<Guid, OrganizationTotal> totals, IReadOnlyDictionary<Guid, HouseholdAccountDto> accounts)
    {
        var address = AddressResolver.ToDto(
            AdministrativeAddress.Create(r.ProvinceCode, r.ProvinceName, r.WardCode, r.WardName, r.AddressDetail).Value, catalog);

        totals.TryGetValue(r.Id, out var total);

        return new HouseholdDto(
            r.Id, r.Code, r.Name, r.Phone, r.Email, r.Gender, r.DateOfBirth, r.IdNumber, r.IdIssuePlace, r.IdIssueDate,
            r.ProductionGroupId, r.ProductionGroupCode, r.ProductionGroupName, r.ProductionGroupIsActive,
            address,
            r.UserId is { } userId && accounts.TryGetValue(userId, out var account) ? account : null,
            total?.Count ?? 0,
            total?.AreaHa ?? 0m,
            total?.Capacity,
            r.IsActive, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy,
            r.Version.ToString(CultureInfo.InvariantCulture));
    }
}
