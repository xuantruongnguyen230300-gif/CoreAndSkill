using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ProductionGroups;

// Hiện thực IProductionGroupQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL). Ghép loài và sản phẩm chính lúc truy vấn
// (tên hiện hành, không lưu lại — xoá loài, sản phẩm đang được nhóm dùng bị chặn nên nối trong luôn đủ dòng); số nông hộ, diện tích, năng lực gom bằng MỘT câu cho cả trang.
// Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext.
internal sealed class EfProductionGroupQueryService(NongNghiepDbContext db, IAdministrativeUnitCatalog catalog) : IProductionGroupQueryService
{
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;
        public string Field { get; init; } = string.Empty;
        public string Standard { get; init; } = string.Empty;
        public Guid CropSpeciesId { get; init; }
        public string CropSpeciesCode { get; init; } = string.Empty;
        public string CropSpeciesName { get; init; } = string.Empty;
        public bool CropSpeciesIsActive { get; init; }
        public Guid MainProductId { get; init; }
        public string MainProductCode { get; init; } = string.Empty;
        public string MainProductName { get; init; } = string.Empty;
        public bool MainProductIsActive { get; init; }
        public string? PlantingAreaCode { get; init; }
        public bool IsPublic { get; init; }
        public decimal Longitude { get; init; }
        public decimal Latitude { get; init; }
        public string ProvinceCode { get; init; } = string.Empty;
        public string ProvinceName { get; init; } = string.Empty;
        public string WardCode { get; init; } = string.Empty;
        public string WardName { get; init; } = string.Empty;
        public string? AddressDetail { get; init; }
        public bool IsActive { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<ProductionGroupDto>> SearchAsync(ProductionGroupSearchCriteria criteria, CancellationToken ct)
    {
        var rows = FilterAndOrder(criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<ProductionGroupDto>
        {
            Items = await ToDtosAsync(page, ct),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<ProductionGroupDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await Join(db.ProductionGroups.AsNoTracking().Where(g => g.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        return (await ToDtosAsync([row], ct)).Single();
    }

    // Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Row> FilterAndOrder(ProductionGroupSearchCriteria criteria)
    {
        var groups = db.ProductionGroups.AsNoTracking();

        // Tìm một phần trên Mã, Tên HOẶC địa chỉ (chi tiết, xã, tỉnh), không phân biệt hoa thường và dấu (NSX-AC-01.2, 01.3).
        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            groups = groups.Where(g =>
                EF.Functions.ILike(EF.Functions.Unaccent(g.Code), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(g.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || (g.Address.Detail != null && EF.Functions.ILike(EF.Functions.Unaccent(g.Address.Detail), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter))
                || EF.Functions.ILike(EF.Functions.Unaccent(g.Address.WardName), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(g.Address.ProvinceName), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        if (criteria.CropSpeciesId is { } speciesId)
            groups = groups.Where(g => g.CropSpeciesId == speciesId);

        if (criteria.Standard is { } standard)
            groups = groups.Where(g => g.Standard == standard);

        if (criteria.ProvinceCode is { } provinceCode)
            groups = groups.Where(g => g.Address.ProvinceCode == provinceCode);

        if (criteria.IsPublic is { } isPublic)
            groups = groups.Where(g => g.IsPublic == isPublic);

        if (criteria.IsActive is { } isActive)
            groups = groups.Where(g => g.IsActive == isActive);

        var rows = Join(groups);

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("name", false) => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
            ("name", true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            ("standard", false) => rows.OrderBy(r => r.Standard).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("standard", true) => rows.OrderByDescending(r => r.Standard).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("cropSpeciesName", false) => rows.OrderBy(r => r.CropSpeciesName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("cropSpeciesName", true) => rows.OrderByDescending(r => r.CropSpeciesName).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isPublic", false) => rows.OrderBy(r => r.IsPublic).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isPublic", true) => rows.OrderByDescending(r => r.IsPublic).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isActive", false) => rows.OrderBy(r => r.IsActive).ThenBy(r => r.Code).ThenBy(r => r.Id),
            ("isActive", true) => rows.OrderByDescending(r => r.IsActive).ThenBy(r => r.Code).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.Code).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.Code).ThenBy(r => r.Id),
        };
    }

    private IQueryable<Row> Join(IQueryable<ProductionGroup> groups)
        => from g in groups
           join s in db.CropSpecies.AsNoTracking() on g.CropSpeciesId equals s.Id
           join p in db.AgriProducts.AsNoTracking() on g.MainProductId equals p.Id
           select new Row
           {
               Id = g.Id,
               Code = g.Code,
               Name = g.Name,
               Field = g.Field,
               Standard = g.Standard,
               CropSpeciesId = s.Id,
               CropSpeciesCode = s.Code,
               CropSpeciesName = s.Name,
               CropSpeciesIsActive = s.IsActive,
               MainProductId = p.Id,
               MainProductCode = p.Code,
               MainProductName = p.Name,
               MainProductIsActive = p.IsActive,
               PlantingAreaCode = g.PlantingAreaCode,
               IsPublic = g.IsPublic,
               Longitude = g.Longitude,
               Latitude = g.Latitude,
               ProvinceCode = g.Address.ProvinceCode,
               ProvinceName = g.Address.ProvinceName,
               WardCode = g.Address.WardCode,
               WardName = g.Address.WardName,
               AddressDetail = g.Address.Detail,
               IsActive = g.IsActive,
               CreatedAt = g.CreatedAt,
               CreatedBy = g.CreatedBy,
               UpdatedAt = g.UpdatedAt,
               UpdatedBy = g.UpdatedBy,
               Version = g.Version,
           };

    private async Task<List<ProductionGroupDto>> ToDtosAsync(IReadOnlyList<Row> rows, CancellationToken ct)
    {
        if (rows.Count == 0)
            return [];

        var totals = await OrganizationTotals.ForGroupsAsync(db, [.. rows.Select(r => r.Id)], ct);

        return [.. rows.Select(r => ToDto(r, totals))];
    }

    private ProductionGroupDto ToDto(Row r, IReadOnlyDictionary<Guid, OrganizationTotal> totals)
    {
        var address = AddressResolver.ToDto(
            AdministrativeAddress.Create(r.ProvinceCode, r.ProvinceName, r.WardCode, r.WardName, r.AddressDetail).Value, catalog);

        totals.TryGetValue(r.Id, out var total);

        return new ProductionGroupDto(
            r.Id, r.Code, r.Name, r.Field, r.Standard,
            r.CropSpeciesId, r.CropSpeciesCode, r.CropSpeciesName, r.CropSpeciesIsActive,
            r.MainProductId, r.MainProductCode, r.MainProductName, r.MainProductIsActive,
            r.PlantingAreaCode, r.IsPublic, r.Longitude, r.Latitude, address,
            total?.Count ?? 0,
            total?.AreaHa ?? 0m,
            total?.Capacity,
            r.IsActive, r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy,
            r.Version.ToString(CultureInfo.InvariantCulture));
    }
}
