using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;

// Một nút của cây quy trình — bảng nong_nghiep.production_process_item (card production-processes.md §1). Giai đoạn, công đoạn, công việc cùng MỘT bảng, phân biệt bằng `Kind`; cha–con bằng
// `ParentId` (giai đoạn không có cha; ở 2 cấp công đoạn không có cha; ở 1 cấp công việc không có cha). Cột công việc (ngày, cờ, vật tư…) chỉ có nghĩa ở Kind = TASK, các nút khác để mặc định.
// `VersionNo = 0` là bản ĐANG SOẠN (sửa được, thay theo id ở UpdateContent); `VersionNo ≥ 1` là bản chụp lúc xuất bản (không bao giờ sửa lại). Thuộc aggregate ProductionProcess: chỉ nó tạo, sửa, gỡ.
public sealed class ProductionProcessItem : BaseEntity, ITenantScoped
{
    public const int NameMaxLength = 200;
    public const int InstructionMaxLength = 1000;
    public const int LaborCostTypeMaxLength = 100;
    public const int MaxDay = 3650;
    public const int MaxMaterials = 50;
    public const decimal MaxLaborNorm = 9_999_999_999.99m;
    public const decimal MaxMaterialNorm = 9_999_999_999.9999m;

    public Guid TenantId { get; init; }

    public Guid ProcessId { get; private set; }

    public int VersionNo { get; private set; }

    public Guid? ParentId { get; private set; }

    public string Kind { get; private set; } = ProcessItemKind.Task;

    // 1…n liên tục trong cùng cha.
    public int SortOrder { get; private set; }

    public string Name { get; private set; } = string.Empty;

    public string? Instruction { get; private set; }

    public bool IsRequired { get; private set; }

    public bool NeedsTechnicalCheck { get; private set; }

    public bool NeedsApproval { get; private set; }

    public bool IsRecurring { get; private set; }

    public int? StartDay { get; private set; }

    public int? EndDay { get; private set; }

    public string? LaborCostType { get; private set; }

    public decimal? LaborNorm { get; private set; }

    public List<ProcessMaterial> Materials { get; private set; } = [];

    private ProductionProcessItem()
    {
        // EF Core cần ctor không tham số.
    }

    internal static ProductionProcessItem NewStructure(Guid processId, Guid? id, string kind, Guid? parentId, int sortOrder, string? name)
    {
        var item = Blank(processId, id, 0, kind);
        item.SetStructure(parentId, sortOrder, name);
        return item;
    }

    internal static ProductionProcessItem NewTask(Guid processId, Guid? id, Guid? parentId, int sortOrder, ProcessTaskInput input)
    {
        var item = Blank(processId, id, 0, ProcessItemKind.Task);
        item.SetTask(parentId, sortOrder, input);
        return item;
    }

    // Bản chụp của nút này ở phiên bản `versionNo`: id MỚI do người gọi cấp, cha là id mới tương ứng trong `newIds` (cũ → mới).
    internal ProductionProcessItem SnapshotAs(int versionNo, Guid newId, IReadOnlyDictionary<Guid, Guid> newIds)
        => new()
        {
            Id = newId,
            ProcessId = ProcessId,
            VersionNo = versionNo,
            Kind = Kind,
            ParentId = ParentId is { } parent ? newIds[parent] : null,
            SortOrder = SortOrder,
            Name = Name,
            Instruction = Instruction,
            IsRequired = IsRequired,
            NeedsTechnicalCheck = NeedsTechnicalCheck,
            NeedsApproval = NeedsApproval,
            IsRecurring = IsRecurring,
            StartDay = StartDay,
            EndDay = EndDay,
            LaborCostType = LaborCostType,
            LaborNorm = LaborNorm,
            Materials = [.. Materials],
        };

    internal void SetStructure(Guid? parentId, int sortOrder, string? name)
    {
        ParentId = parentId;
        SortOrder = sortOrder;
        Name = TextNormalizer.CollapseWhitespace(name);
        IsDeleted = false;
    }

    internal void SetTask(Guid? parentId, int sortOrder, ProcessTaskInput input)
    {
        SetStructure(parentId, sortOrder, input.Name);
        Instruction = TextNormalizer.NormalizeOptional(input.Instruction);
        IsRequired = input.IsRequired;
        NeedsTechnicalCheck = input.NeedsTechnicalCheck;
        NeedsApproval = input.NeedsApproval;
        IsRecurring = input.IsRecurring;
        StartDay = input.StartDay;
        EndDay = input.EndDay;
        LaborCostType = TextNormalizer.NormalizeOptional(input.LaborCostType);
        LaborNorm = input.LaborNorm;
        Materials = [.. input.Materials];
    }

    internal void Remove() => IsDeleted = true;

    private static ProductionProcessItem Blank(Guid processId, Guid? id, int versionNo, string kind)
        => id is { } given && given != Guid.Empty
            ? new ProductionProcessItem { Id = given, ProcessId = processId, VersionNo = versionNo, Kind = kind }
            : new ProductionProcessItem { ProcessId = processId, VersionNo = versionNo, Kind = kind };
}
