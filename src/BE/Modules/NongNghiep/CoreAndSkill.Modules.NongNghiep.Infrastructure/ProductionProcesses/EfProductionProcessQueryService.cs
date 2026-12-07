using System.Globalization;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.PriceBank;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ProductionProcesses;

// Hiện thực IProductionProcessQueryService — chỉ đọc, chiếu vào hàng tạm rồi ánh xạ sang DTO (token là chuỗi, không dịch được sang SQL). Loài và giống nối NGOÀI (left join): một phiên bản đã xuất bản có thể
// còn trỏ loài/giống mà quy trình hiện hành đã đổi đi và sau đó bị xoá mềm. Số giai đoạn/công đoạn/công việc của cả trang gom bằng MỘT câu; cây dựng từ danh sách nút phẳng bằng ProcessTree (cùng
// công thức số thứ tự, số ngày với aggregate). Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
internal sealed class EfProductionProcessQueryService(NongNghiepDbContext db, IAdministrativeUnitCatalog catalog) : IProductionProcessQueryService
{
    // Hàng tạm của phần tiêu đề — của bản đang soạn hay của một phiên bản (nội dung lấy từ bản chụp, tên/trạng thái/kiểm toán lấy từ quy trình).
    private sealed class Row
    {
        public Guid Id { get; init; }
        public string Name { get; init; } = string.Empty;
        public string Status { get; init; } = string.Empty;
        public int PublishedVersionNo { get; init; }
        public bool HasUnpublishedChanges { get; init; }
        public int? VersionNo { get; init; }
        public string Field { get; init; } = string.Empty;
        public Guid CropSpeciesId { get; init; }
        public string? CropSpeciesCode { get; init; }
        public string? CropSpeciesName { get; init; }
        public bool? CropSpeciesIsActive { get; init; }
        public Guid? CropVarietyId { get; init; }
        public string? CropVarietyCode { get; init; }
        public string? CropVarietyName { get; init; }
        public bool? CropVarietyIsActive { get; init; }
        public string Standard { get; init; } = string.Empty;
        public List<string> ProvinceCodes { get; init; } = [];
        public decimal? ExpectedYield { get; init; }
        public string? YieldUnit { get; init; }
        public string BaseUnit { get; init; } = string.Empty;
        public int StructureLevels { get; init; }
        public int TotalDays { get; init; }
        public bool RequireTaskApproval { get; init; }
        public string? Description { get; init; }
        public DateTimeOffset? CreatedAt { get; init; }
        public string? CreatedBy { get; init; }
        public DateTimeOffset? UpdatedAt { get; init; }
        public string? UpdatedBy { get; init; }
        public uint Version { get; init; }
    }

    public async Task<PagedList<ProductionProcessDto>> SearchAsync(ProductionProcessSearchCriteria criteria, CancellationToken ct)
    {
        var rows = FilterAndOrder(criteria);

        var totalCount = await rows.CountAsync(ct);
        var page = await rows.Skip((criteria.Page - 1) * criteria.PageSize).Take(criteria.PageSize).ToListAsync(ct);

        return new PagedList<ProductionProcessDto>
        {
            Items = await ToListDtosAsync(page, ct),
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public Task<bool> ExistsAsync(Guid id, CancellationToken ct)
        => db.ProductionProcesses.AsNoTracking().AnyAsync(p => p.Id == id, ct);

    public async Task<ProductionProcessDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        var row = await WorkingRows(db.ProductionProcesses.AsNoTracking().Where(p => p.Id == id)).SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var items = await db.ProductionProcessItems.AsNoTracking().Where(i => i.ProcessId == id && i.VersionNo == 0).ToListAsync(ct);
        return await ToDetailDtoAsync(row, items, ct);
    }

    public async Task<IReadOnlyList<ProcessVersionSummaryDto>> GetVersionsAsync(Guid id, CancellationToken ct)
    {
        var versions = await db.ProductionProcessVersions.AsNoTracking()
            .Where(v => v.ProcessId == id)
            .OrderByDescending(v => v.VersionNo)
            .Select(v => new { v.VersionNo, v.CreatedAt, v.CreatedBy, v.TotalDays })
            .ToListAsync(ct);

        if (versions.Count == 0)
            return [];

        var numbers = versions.Select(v => v.VersionNo).ToList();
        var counts = await db.ProductionProcessItems.AsNoTracking()
            .Where(i => i.ProcessId == id && numbers.Contains(i.VersionNo))
            .GroupBy(i => new { i.VersionNo, i.Kind })
            .Select(g => new { g.Key.VersionNo, g.Key.Kind, Count = g.Count() })
            .ToListAsync(ct);

        int CountOf(int versionNo, string kind) => counts.Where(c => c.VersionNo == versionNo && c.Kind == kind).Select(c => c.Count).FirstOrDefault();

        return [.. versions.Select(v => new ProcessVersionSummaryDto(
            v.VersionNo, v.CreatedAt, v.CreatedBy, v.TotalDays,
            CountOf(v.VersionNo, ProcessItemKind.Stage), CountOf(v.VersionNo, ProcessItemKind.Step), CountOf(v.VersionNo, ProcessItemKind.Task)))];
    }

    public async Task<ProductionProcessDto?> FindVersionAsync(Guid id, int versionNo, CancellationToken ct)
    {
        var row = await (
            from p in db.ProductionProcesses.AsNoTracking().Where(p => p.Id == id)
            join v in db.ProductionProcessVersions.AsNoTracking().Where(v => v.VersionNo == versionNo) on p.Id equals v.ProcessId
            join s in db.CropSpecies.AsNoTracking() on v.CropSpeciesId equals s.Id into species
            from s in species.DefaultIfEmpty()
            join c in db.CropVarieties.AsNoTracking() on v.CropVarietyId equals c.Id into varieties
            from c in varieties.DefaultIfEmpty()
            select new Row
            {
                Id = p.Id,
                Name = p.Name,
                Status = p.Status,
                PublishedVersionNo = p.PublishedVersionNo,
                HasUnpublishedChanges = false,
                VersionNo = v.VersionNo,
                Field = v.Field,
                CropSpeciesId = v.CropSpeciesId,
                CropSpeciesCode = s == null ? null : s.Code,
                CropSpeciesName = s == null ? null : s.Name,
                CropSpeciesIsActive = s == null ? null : s.IsActive,
                CropVarietyId = v.CropVarietyId,
                CropVarietyCode = c == null ? null : c.Code,
                CropVarietyName = c == null ? null : c.Name,
                CropVarietyIsActive = c == null ? null : c.IsActive,
                Standard = v.Standard,
                ProvinceCodes = v.ProvinceCodes,
                ExpectedYield = v.ExpectedYield,
                YieldUnit = v.YieldUnit,
                BaseUnit = v.BaseUnit,
                StructureLevels = v.StructureLevels,
                TotalDays = v.TotalDays,
                RequireTaskApproval = v.RequireTaskApproval,
                Description = v.Description,
                CreatedAt = p.CreatedAt,
                CreatedBy = p.CreatedBy,
                UpdatedAt = p.UpdatedAt,
                UpdatedBy = p.UpdatedBy,
                Version = p.Version,
            }).SingleOrDefaultAsync(ct);

        if (row is null)
            return null;

        var items = await db.ProductionProcessItems.AsNoTracking().Where(i => i.ProcessId == id && i.VersionNo == versionNo).ToListAsync(ct);
        return await ToDetailDtoAsync(row, items, ct);
    }

    // Tiêu chí phụ ổn định ThenBy(Id) — luật E28.
    private IQueryable<Row> FilterAndOrder(ProductionProcessSearchCriteria criteria)
    {
        var processes = db.ProductionProcesses.AsNoTracking();

        // Tìm một phần trên Tên, không phân biệt hoa thường và dấu (QT-AC-04.2).
        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = CatalogQueryFilters.Pattern(criteria.SearchText);
            processes = processes.Where(p => EF.Functions.ILike(EF.Functions.Unaccent(p.Name), EF.Functions.Unaccent(pattern), CatalogQueryFilters.EscapeCharacter));
        }

        if (criteria.Status is { } status)
            processes = processes.Where(p => p.Status == status);

        if (criteria.CropSpeciesId is { } speciesId)
            processes = processes.Where(p => p.CropSpeciesId == speciesId);

        if (criteria.Standard is { } standard)
            processes = processes.Where(p => p.Standard == standard);

        if (criteria.ProvinceCode is { } provinceCode)
            processes = processes.Where(p => p.ProvinceCodes.Contains(provinceCode));

        var rows = WorkingRows(processes);

        return (criteria.SortBy, criteria.SortDescending) switch
        {
            ("cropSpeciesName", false) => rows.OrderBy(r => r.CropSpeciesName).ThenBy(r => r.Id),
            ("cropSpeciesName", true) => rows.OrderByDescending(r => r.CropSpeciesName).ThenBy(r => r.Id),
            ("standard", false) => rows.OrderBy(r => r.Standard).ThenBy(r => r.Id),
            ("standard", true) => rows.OrderByDescending(r => r.Standard).ThenBy(r => r.Id),
            ("publishedVersionNo", false) => rows.OrderBy(r => r.PublishedVersionNo).ThenBy(r => r.Id),
            ("publishedVersionNo", true) => rows.OrderByDescending(r => r.PublishedVersionNo).ThenBy(r => r.Id),
            ("updatedAt", false) => rows.OrderBy(r => r.UpdatedAt).ThenBy(r => r.Id),
            ("updatedAt", true) => rows.OrderByDescending(r => r.UpdatedAt).ThenBy(r => r.Id),
            ("status", false) => rows.OrderBy(r => r.Status).ThenBy(r => r.Name).ThenBy(r => r.Id),
            ("status", true) => rows.OrderByDescending(r => r.Status).ThenBy(r => r.Name).ThenBy(r => r.Id),
            (_, true) => rows.OrderByDescending(r => r.Name).ThenBy(r => r.Id),
            _ => rows.OrderBy(r => r.Name).ThenBy(r => r.Id),
        };
    }

    // Hàng tiêu đề của BẢN ĐANG SOẠN (nội dung ở chính hàng quy_trinh).
    private IQueryable<Row> WorkingRows(IQueryable<ProductionProcess> processes)
        => from p in processes
           join s in db.CropSpecies.AsNoTracking() on p.CropSpeciesId equals s.Id into species
           from s in species.DefaultIfEmpty()
           join c in db.CropVarieties.AsNoTracking() on p.CropVarietyId equals c.Id into varieties
           from c in varieties.DefaultIfEmpty()
           select new Row
           {
               Id = p.Id,
               Name = p.Name,
               Status = p.Status,
               PublishedVersionNo = p.PublishedVersionNo,
               HasUnpublishedChanges = p.HasUnpublishedChanges,
               VersionNo = null,
               Field = p.Field,
               CropSpeciesId = p.CropSpeciesId,
               CropSpeciesCode = s == null ? null : s.Code,
               CropSpeciesName = s == null ? null : s.Name,
               CropSpeciesIsActive = s == null ? null : s.IsActive,
               CropVarietyId = p.CropVarietyId,
               CropVarietyCode = c == null ? null : c.Code,
               CropVarietyName = c == null ? null : c.Name,
               CropVarietyIsActive = c == null ? null : c.IsActive,
               Standard = p.Standard,
               ProvinceCodes = p.ProvinceCodes,
               ExpectedYield = p.ExpectedYield,
               YieldUnit = p.YieldUnit,
               BaseUnit = p.BaseUnit,
               StructureLevels = p.StructureLevels,
               TotalDays = p.TotalDays,
               RequireTaskApproval = p.RequireTaskApproval,
               Description = p.Description,
               CreatedAt = p.CreatedAt,
               CreatedBy = p.CreatedBy,
               UpdatedAt = p.UpdatedAt,
               UpdatedBy = p.UpdatedBy,
               Version = p.Version,
           };

    // Danh sách: không có cây, đếm bằng một câu cho cả trang.
    private async Task<List<ProductionProcessDto>> ToListDtosAsync(IReadOnlyList<Row> rows, CancellationToken ct)
    {
        if (rows.Count == 0)
            return [];

        var ids = rows.Select(r => r.Id).ToList();
        var counts = await db.ProductionProcessItems.AsNoTracking()
            .Where(i => ids.Contains(i.ProcessId) && i.VersionNo == 0)
            .GroupBy(i => new { i.ProcessId, i.Kind })
            .Select(g => new { g.Key.ProcessId, g.Key.Kind, Count = g.Count() })
            .ToListAsync(ct);

        int CountOf(Guid id, string kind) => counts.Where(c => c.ProcessId == id && c.Kind == kind).Select(c => c.Count).FirstOrDefault();

        return [.. rows.Select(r => ToDto(r, CountOf(r.Id, ProcessItemKind.Stage), CountOf(r.Id, ProcessItemKind.Step), CountOf(r.Id, ProcessItemKind.Task), null, null, null))];
    }

    // Chi tiết: dựng cây từ nút phẳng, làm giàu vật tư (mã, tên, đơn vị hiện hành).
    private async Task<ProductionProcessDto> ToDetailDtoAsync(Row row, IReadOnlyList<ProductionProcessItem> items, CancellationToken ct)
    {
        var roots = ProcessTree.Build(row.StructureLevels, items);
        var materials = await ReadMaterialsAsync(items, ct);
        var (stageCount, stepCount, taskCount) = ProcessTree.Count(items);

        IReadOnlyList<ProcessStageDto>? stages = null;
        IReadOnlyList<ProcessStepDto>? steps = null;
        IReadOnlyList<ProcessTaskDto>? tasks = null;
        switch (row.StructureLevels)
        {
            case 3:
                stages = [.. roots.Select(node => ToStageDto(node, materials))];
                break;
            case 2:
                steps = [.. roots.Select(node => ToStepDto(node, materials))];
                break;
            default:
                tasks = [.. roots.Select(node => ToTaskDto(node, materials))];
                break;
        }

        return ToDto(row, stageCount, stepCount, taskCount, stages, steps, tasks);
    }

    private ProductionProcessDto ToDto(
        Row r,
        int stageCount,
        int stepCount,
        int taskCount,
        IReadOnlyList<ProcessStageDto>? stages,
        IReadOnlyList<ProcessStepDto>? steps,
        IReadOnlyList<ProcessTaskDto>? tasks)
        => new(
            r.Id, r.Name, r.Field, r.Status, r.PublishedVersionNo, r.HasUnpublishedChanges, r.VersionNo,
            r.CropSpeciesId, r.CropSpeciesCode ?? string.Empty, r.CropSpeciesName ?? string.Empty, r.CropSpeciesIsActive ?? false,
            r.CropVarietyId, r.CropVarietyCode, r.CropVarietyName, r.CropVarietyIsActive,
            r.Standard,
            [.. r.ProvinceCodes.Select(code => new ProcessProvinceDto(code, catalog.FindProvince(code)?.Name ?? code))],
            r.ExpectedYield, r.YieldUnit, r.BaseUnit, r.StructureLevels, r.TotalDays, r.RequireTaskApproval, r.Description,
            stageCount, stepCount, taskCount, stages, steps, tasks,
            r.CreatedAt, r.CreatedBy, r.UpdatedAt, r.UpdatedBy, r.Version.ToString(CultureInfo.InvariantCulture));

    private static ProcessStageDto ToStageDto(ProcessNode node, IReadOnlyDictionary<(string, Guid), MaterialRow> materials)
        => new(node.Item.Id, node.Number, node.Item.Name, ProcessTree.DaysOf(node), [.. node.Children.Select(child => ToStepDto(child, materials))]);

    private static ProcessStepDto ToStepDto(ProcessNode node, IReadOnlyDictionary<(string, Guid), MaterialRow> materials)
        => new(node.Item.Id, node.Number, node.Item.Name, [.. node.Children.Select(child => ToTaskDto(child, materials))]);

    private static ProcessTaskDto ToTaskDto(ProcessNode node, IReadOnlyDictionary<(string, Guid), MaterialRow> materials)
    {
        var item = node.Item;
        return new ProcessTaskDto(
            item.Id, node.Number, item.Name, item.Instruction, item.IsRequired, item.NeedsTechnicalCheck, item.NeedsApproval, item.IsRecurring,
            item.StartDay, item.EndDay, item.LaborCostType, item.LaborNorm,
            [.. item.Materials.Select(m =>
            {
                materials.TryGetValue((m.MaterialGroup, m.MaterialId), out var material);
                return new ProcessMaterialDto(m.MaterialGroup, m.MaterialId, material?.Code, material?.Name, material?.IsActive, material?.Unit, m.Norm);
            })]);
    }

    // Tên, mã, đơn vị hiện hành của mọi vật tư xuất hiện trong cây — mỗi nhóm một câu. Vật tư đã xoá mềm vắng trong kết quả (DTO để null).
    private async Task<IReadOnlyDictionary<(string, Guid), MaterialRow>> ReadMaterialsAsync(IReadOnlyList<ProductionProcessItem> items, CancellationToken ct)
    {
        var result = new Dictionary<(string, Guid), MaterialRow>();

        var byGroup = items
            .Where(i => !i.IsDeleted)
            .SelectMany(i => i.Materials)
            .GroupBy(m => m.MaterialGroup)
            .ToList();

        foreach (var group in byGroup)
        {
            // Nhóm lạ (không thuộc năm nhóm) chỉ có thể do dữ liệu hỏng — bỏ qua thay vì làm hỏng cả trang.
            if (!DiseaseChoices.PriceMaterialGroups.Contains(group.Key))
                continue;

            var ids = group.Select(m => m.MaterialId).Distinct().ToList();
            var found = await PriceMaterialRows.Query(db, group.Key).Where(m => ids.Contains(m.Id)).ToListAsync(ct);
            foreach (var material in found)
                result[(group.Key, material.Id)] = material;
        }

        return result;
    }
}
