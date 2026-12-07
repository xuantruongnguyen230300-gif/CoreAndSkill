using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Plots;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Households;

// Hiện thực IPlotRepository — KHÔNG SaveChanges. Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext: vườn của hộ khác, nông hộ ngoài phạm vi đều "không tồn tại".
internal sealed class EfPlotRepository(NongNghiepDbContext db) : IPlotRepository
{
    public async Task AddAsync(Plot plot, CancellationToken ct)
        => await db.Plots.AddAsync(plot, ct);

    public Task<Plot?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.Plots.FirstOrDefaultAsync(p => p.Id == id, ct);

    public void SetExpectedVersion(Plot plot, uint version)
    {
        var entry = db.Entry(plot);
        entry.Property(e => e.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        // Đánh dấu updated_at đổi để lượt sửa luôn UPDATE dòng (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public Task<PlotHouseholdState?> FindHouseholdAsync(Guid householdId, CancellationToken ct)
        => db.Households
            .AsNoTracking()
            .Where(h => h.Id == householdId)
            .Select(h => new PlotHouseholdState(h.Id, h.Code, h.IsActive))
            .SingleOrDefaultAsync(ct);

    // Đếm CẢ vườn đã xoá mềm: mã vườn `<mã nông hộ>.nnn` không dùng lại số của vườn đã xoá (VAC-BR-04). Chỉ bỏ bộ lọc xoá mềm — bộ lọc đơn vị và phạm vi vẫn áp.
    public Task<int> CountEverCreatedAsync(Guid householdId, CancellationToken ct)
        => db.Plots
            .AsNoTracking()
            .IgnoreQueryFilters(["SoftDelete"]) // đếm cả vườn đã xoá để không dùng lại số thứ tự
            .CountAsync(p => p.HouseholdId == householdId, ct);
}

// Hiện thực IPlotQueryService — chỉ đọc. Ghép chủ vườn lúc truy vấn (tên, mã, trạng thái, nhóm hiện tại của hộ). Phạm vi nông hộ áp tự động: tài khoản liên kết chỉ thấy vườn của hộ mình.
internal sealed class EfPlotQueryService(NongNghiepDbContext db, IAdministrativeUnitCatalog catalog) : IPlotQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public Guid HouseholdId { get; init; }
        public string HouseholdCode { get; init; } = string.Empty;
        public string HouseholdName { get; init; } = string.Empty;
        public bool HouseholdIsActive { get; init; }
        public Guid? ProductionGroupId { get; init; }
        public string ProvinceCode { get; init; } = string.Empty;
        public string ProvinceName { get; init; } = string.Empty;
        public string WardCode { get; init; } = string.Empty;
        public string WardName { get; init; } = string.Empty;
        public string? AddressDetail { get; init; }
        public decimal AreaHa { get; init; }
        public decimal? ProductionAreaHa { get; init; }
        public decimal? ProductionCapacity { get; init; }
        public string? LandTenure { get; init; }
        public DateOnly? LeaseExpiresOn { get; init; }
        public bool IsActive { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<PlotDto>> SearchAsync(PlotSearchCriteria criteria, CancellationToken ct)
    {
        var rows = FilterAndOrder(criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<PlotDto>
        {
            Items = page.Select(ToDto).ToList(),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<PlotDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.Plots.AsNoTracking().Where(p => p.Id == id)).SingleOrDefaultAsync(ct);
        return row is null ? null : ToDto(row);
    }

    // Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Row> FilterAndOrder(PlotSearchCriteria criteria)
    {
        var plots = db.Plots.AsNoTracking();

        if (criteria.HouseholdId is { } householdId)
            plots = plots.Where(p => p.HouseholdId == householdId);

        if (criteria.IsActive is { } isActive)
            plots = plots.Where(p => p.IsActive == isActive);

        var rows = Join(plots);

        if (criteria.ProductionGroupId is { } groupId)
            rows = rows.Where(r => r.ProductionGroupId == groupId);

        // Tìm một phần trên tên vườn, mã vườn HOẶC tên nông hộ, không phân biệt hoa thường và dấu (VAC-AC-01.2).
        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            rows = rows.Where(r =>
                EF.Functions.ILike(EF.Functions.Unaccent(r.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(r.Code), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(r.HouseholdName), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("householdName", false) => rows.OrderBy(r => r.HouseholdName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("householdName", true) => rows.OrderByDescending(r => r.HouseholdName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("areaHa", false) => rows.OrderBy(r => r.AreaHa).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("areaHa", true) => rows.OrderByDescending(r => r.AreaHa).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("productionCapacity", false) => rows.OrderBy(r => r.ProductionCapacity).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("productionCapacity", true) => rows.OrderByDescending(r => r.ProductionCapacity).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isActive", false) => rows.OrderBy(r => r.IsActive).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isActive", true) => rows.OrderByDescending(r => r.IsActive).ThenBy(r => r.Code).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.Code).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.Code).ThenBy(r => r.Id),
        };
    }

    private IQueryable<Row> Join(IQueryable<Plot> plots)
        => from p in plots
           join h in db.Households.AsNoTracking() on p.HouseholdId equals h.Id
           select new Row
           {
               Id = p.Id,
               Code = p.Code,
               Name = p.Name,
               HouseholdId = h.Id,
               HouseholdCode = h.Code,
               HouseholdName = h.Name,
               HouseholdIsActive = h.IsActive,
               ProductionGroupId = h.ProductionGroupId,
               ProvinceCode = p.Address.ProvinceCode,
               ProvinceName = p.Address.ProvinceName,
               WardCode = p.Address.WardCode,
               WardName = p.Address.WardName,
               AddressDetail = p.Address.Detail,
               AreaHa = p.AreaHa,
               ProductionAreaHa = p.ProductionAreaHa,
               ProductionCapacity = p.ProductionCapacity,
               LandTenure = p.LandTenure,
               LeaseExpiresOn = p.LeaseExpiresOn,
               IsActive = p.IsActive,
               CreatedAt = p.CreatedAt,
               CreatedBy = p.CreatedBy,
               UpdatedAt = p.UpdatedAt,
               UpdatedBy = p.UpdatedBy,
               Version = p.Version,
           };

    private PlotDto ToDto(Row r)
        => new(
            r.Id, r.Code, r.Name, r.HouseholdId, r.HouseholdCode, r.HouseholdName, r.HouseholdIsActive, r.ProductionGroupId,
            AddressResolver.ToDto(AdministrativeAddress.Create(r.ProvinceCode, r.ProvinceName, r.WardCode, r.WardName, r.AddressDetail).Value, catalog),
            r.AreaHa, r.ProductionAreaHa, r.ProductionCapacity, r.LandTenure, r.LeaseExpiresOn,
            r.IsActive, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy,
            r.Version.ToString(CultureInfo.InvariantCulture));
}
