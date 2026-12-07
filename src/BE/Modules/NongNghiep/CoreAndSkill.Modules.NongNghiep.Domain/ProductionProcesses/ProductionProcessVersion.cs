using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;

// Một phiên bản ĐÃ XUẤT BẢN của quy trình — bảng nong_nghiep.production_process_version (card production-processes.md §0). Bản chụp trường nội dung của quy trình lúc xuất bản; cây của phiên bản là các
// ProductionProcessItem có VersionNo = VersionNo của hàng này. KHÔNG BAO GIỜ sửa sau khi tạo (không phương thức nào đổi trường) — mùa vụ ghim (ProcessId, VersionNo) để sửa, xuất bản bản mới không đổi mùa vụ cũ
// (QT-BR-06). Tên và trạng thái là của quy trình hiện hành, không chụp. Xoá mềm cùng quy trình.
public sealed class ProductionProcessVersion : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid ProcessId { get; private set; }

    public int VersionNo { get; private set; }

    public string Field { get; private set; } = string.Empty;

    public Guid CropSpeciesId { get; private set; }

    public Guid? CropVarietyId { get; private set; }

    public string Standard { get; private set; } = string.Empty;

    public List<string> ProvinceCodes { get; private set; } = [];

    public decimal? ExpectedYield { get; private set; }

    public string? YieldUnit { get; private set; }

    public string BaseUnit { get; private set; } = string.Empty;

    public int StructureLevels { get; private set; }

    public int TotalDays { get; private set; }

    public bool RequireTaskApproval { get; private set; }

    public string? Description { get; private set; }

    private ProductionProcessVersion()
    {
        // EF Core cần ctor không tham số.
    }

    internal static ProductionProcessVersion Capture(ProductionProcess process, int versionNo)
        => new()
        {
            ProcessId = process.Id,
            VersionNo = versionNo,
            Field = process.Field,
            CropSpeciesId = process.CropSpeciesId,
            CropVarietyId = process.CropVarietyId,
            Standard = process.Standard,
            ProvinceCodes = [.. process.ProvinceCodes],
            ExpectedYield = process.ExpectedYield,
            YieldUnit = process.YieldUnit,
            BaseUnit = process.BaseUnit,
            StructureLevels = process.StructureLevels,
            TotalDays = process.TotalDays,
            RequireTaskApproval = process.RequireTaskApproval,
            Description = process.Description,
        };

    // Xoá mềm cùng quy trình — việc duy nhất được phép làm với một phiên bản.
    public void Remove() => IsDeleted = true;
}
