using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;

namespace CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;

// Quy trình sản xuất — bảng nong_nghiep.production_process (spec/nong-nghiep/quy-trinh-san-xuat/business-rules.md; card docs/contracts/du-an/production-processes.md §0). Bản canh tác chuẩn của một loài.
// KHÔNG phải danh mục: không mã, không nguồn, không thư viện mẫu theo khuôn CatalogEntity — nên không kế thừa nó.
//
// Mô hình hai lớp (card §0): hàng này giữ BẢN ĐANG SOẠN (mọi trường nội dung + cây ở ProductionProcessItem với VersionNo = 0); mỗi lần xuất bản chụp thành ProductionProcessVersion (trường nội dung)
// + một bản sao cây (VersionNo = n) KHÔNG BAO GIỜ sửa lại — mùa vụ (lượt sau) ghim (id, versionNo) nên sửa/xuất bản bản mới không đổi mùa vụ cũ (QT-BR-06).
// Aggregate: chỉ ProductionProcess tạo, sửa, gỡ nút của cây. Việc kiểm "loài, giống, tỉnh, vật tư có thật, còn Hoạt động" và "tên không trùng" là của handler (cần đọc nơi khác).
public sealed class ProductionProcess : BaseEntity, ITenantScoped
{
    public const int NameMaxLength = 200;
    public const int DescriptionMaxLength = 1000;
    public const int MaxStages = 50;
    public const int MaxSteps = 200;
    public const int MaxTasks = 500;
    public const int MaxProvinces = 70;
    public const decimal MaxExpectedYield = 999_999_999.99m;

    private readonly List<ProductionProcessItem> _items = [];

    public Guid TenantId { get; init; }

    public string Name { get; private set; } = string.Empty;

    // Dạng gập (không dấu, chữ thường) của Name — chỉ để index duy nhất "không phân biệt hoa thường và dấu" (P2-Q31); không bao giờ hiển thị hay nhận từ ngoài.
    public string NameKey { get; private set; } = string.Empty;

    public string Status { get; private set; } = ProcessStatus.Draft;

    // 0 khi chưa từng xuất bản; sau đó là số phiên bản MỚI NHẤT.
    public int PublishedVersionNo { get; private set; }

    // Có sửa sau lần xuất bản cuối. Luôn false khi Draft.
    public bool HasUnpublishedChanges { get; private set; }

    public string Field { get; private set; } = CatalogUnits.FieldCrop;

    public Guid CropSpeciesId { get; private set; }

    public Guid? CropVarietyId { get; private set; }

    public string Standard { get; private set; } = string.Empty;

    public List<string> ProvinceCodes { get; private set; } = [];

    public decimal? ExpectedYield { get; private set; }

    public string? YieldUnit { get; private set; }

    public string BaseUnit { get; private set; } = string.Empty;

    // 1, 2 hay 3 cấp.
    public int StructureLevels { get; private set; } = 3;

    public int TotalDays { get; private set; }

    public bool RequireTaskApproval { get; private set; }

    public string? Description { get; private set; }

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    // Mọi nút ĐÃ NẠP của quy trình, gồm cả nút của bản chụp — repository chỉ nạp bản đang soạn (VersionNo = 0, chưa xoá) bằng Include có lọc.
    public IReadOnlyCollection<ProductionProcessItem> Items => _items;

    private ProductionProcess()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<ProductionProcess> Create(ProcessContentInput content)
    {
        var process = new ProductionProcess();
        var applied = process.ApplyContent(content);
        return applied.IsFailure ? Result.Failure<ProductionProcess>(applied.Error!) : Result.Success(process);
    }

    // Thay TOÀN BỘ bản đang soạn. Quy trình đã xuất bản thì đánh dấu có thay đổi chưa xuất bản; trạng thái giữ nguyên (QT-AC-05.3). Thất bại thì KHÔNG đổi gì.
    public Result UpdateContent(ProcessContentInput content)
    {
        var applied = ApplyContent(content);
        if (applied.IsFailure)
            return applied;

        if (PublishedVersionNo > 0)
            HasUnpublishedChanges = true;

        return Result.Success();
    }

    // Những chỗ thiếu khiến chưa xuất bản được (QT-AC-02.9, QT-AC-03.2, QT-BR-08) — rỗng khi đủ.
    public IReadOnlyList<ProcessPublishIssue> FindPublishIssues() => ProcessTree.CheckPublish(StructureLevels, WorkingItems());

    // Chụp bản đang soạn thành phiên bản mới (QT-AC-03.1, 03.3): trường nội dung vào ProductionProcessVersion, mỗi nút của cây thành một nút mới VersionNo = n. Trạng thái thành Hoạt động.
    // Người gọi đã gọi FindPublishIssues và thấy rỗng; vẫn kiểm lại để lối bỏ qua handler không xuất bản được cây thiếu.
    public Result<ProductionProcessVersion> Publish()
    {
        if (Status == ProcessStatus.Active && !HasUnpublishedChanges)
            return Result.Failure<ProductionProcessVersion>(ProductionProcessDomainErrors.NothingToPublish);

        if (FindPublishIssues().Count > 0)
            return Result.Failure<ProductionProcessVersion>(ProductionProcessDomainErrors.PublishIncomplete);

        var versionNo = PublishedVersionNo + 1;
        var working = WorkingItems().ToList();
        var newIds = working.ToDictionary(item => item.Id, _ => EntityId.New());

        foreach (var item in working)
            _items.Add(item.SnapshotAs(versionNo, newIds[item.Id], newIds));

        var version = ProductionProcessVersion.Capture(this, versionNo);

        PublishedVersionNo = versionNo;
        HasUnpublishedChanges = false;
        Status = ProcessStatus.Active;
        return Result.Success(version);
    }

    // Dừng hoạt động (QT-AC-03.4): chỉ quy trình Hoạt động; bản đang soạn và phiên bản đã xuất bản không đổi.
    public Result Deactivate()
    {
        if (Status != ProcessStatus.Active)
            return Result.Failure(ProductionProcessDomainErrors.NotActive);

        Status = ProcessStatus.Inactive;
        return Result.Success();
    }

    // Xoá mềm — kéo theo mọi nút ĐÃ NẠP (bản đang soạn). Nút của phiên bản và bản ghi phiên bản được xoá mềm riêng ở handler (cần đọc chúng). Việc chặn "mùa vụ đang dùng" là của handler.
    public void Remove()
    {
        IsDeleted = true;
        foreach (var item in _items)
            item.Remove();
    }

    // Tên + dạng gập — dùng ở truy vấn kiểm trùng tên để hai bên không lệch.
    public static string ToNameKey(string? name) => TextFolding.Fold(TextNormalizer.CollapseWhitespace(name));

    private IEnumerable<ProductionProcessItem> WorkingItems() => _items.Where(i => i.VersionNo == 0 && !i.IsDeleted);

    private Result ApplyContent(ProcessContentInput content)
    {
        var name = TextNormalizer.CollapseWhitespace(content.Name);
        if (name.Length == 0)
            return Result.Failure(CatalogDomainErrors.NameRequired);

        if (!CatalogUnits.TryNormalizeField(content.Field, out var fieldCode))
            return Result.Failure(CatalogDomainErrors.FieldInvalid);

        if (!ProductionStandards.Choices.TryNormalize(content.Standard, out var standardCode))
            return Result.Failure(ProductionGroupDomainErrors.StandardInvalid);

        if (content.CropSpeciesId == Guid.Empty || content.CropVarietyId == Guid.Empty)
            return Result.Failure(CatalogDomainErrors.ParentRequired);

        if (!CatalogUnits.TryNormalizeBaseUnit(content.BaseUnit, out var baseUnit))
            return Result.Failure(CatalogDomainErrors.UnitInvalid);

        var provinces = content.ProvinceCodes.Select(code => code?.Trim() ?? string.Empty).ToList();
        if (provinces.Count == 0 || provinces.Count > MaxProvinces || provinces.Any(code => code.Length == 0) || provinces.Distinct(StringComparer.Ordinal).Count() != provinces.Count)
            return Result.Failure(ProductionProcessDomainErrors.ContentInvalid);

        // Sản lượng dự kiến và đơn vị: cùng có hay cùng vắng; có thì ≥ 0 và đơn vị thuộc danh mục.
        string? yieldUnit = null;
        if (content.ExpectedYield is { } expected)
        {
            if (expected < 0 || expected > MaxExpectedYield || !CatalogUnits.TryNormalizeYieldUnit(content.YieldUnit, out var unit))
                return Result.Failure(ProductionProcessDomainErrors.ContentInvalid);

            yieldUnit = unit;
        }
        else if (!string.IsNullOrWhiteSpace(content.YieldUnit))
        {
            return Result.Failure(ProductionProcessDomainErrors.ContentInvalid);
        }

        if (content.StructureLevels is < 1 or > 3)
            return Result.Failure(ProductionProcessDomainErrors.ContentInvalid);

        // Chỉ mảng ứng với số cấp được khác rỗng (card §4).
        var wrongTier = content.StructureLevels switch
        {
            3 => content.Steps.Count > 0 || content.Tasks.Count > 0,
            2 => content.Stages.Count > 0 || content.Tasks.Count > 0,
            _ => content.Stages.Count > 0 || content.Steps.Count > 0,
        };
        if (wrongTier)
            return Result.Failure(ProductionProcessDomainErrors.ContentInvalid);

        var description = TextNormalizer.NormalizeOptional(content.Description);
        if (description is { Length: > DescriptionMaxLength })
            return Result.Failure(ProductionProcessDomainErrors.ContentInvalid);

        Name = name;
        NameKey = ToNameKey(name);
        Field = fieldCode;
        CropSpeciesId = content.CropSpeciesId;
        CropVarietyId = content.CropVarietyId;
        Standard = standardCode;
        ProvinceCodes = provinces;
        ExpectedYield = content.ExpectedYield;
        YieldUnit = yieldUnit;
        BaseUnit = baseUnit;
        StructureLevels = content.StructureLevels;
        RequireTaskApproval = content.RequireTaskApproval;
        Description = description;

        ReplaceTree(content);
        TotalDays = ProcessTree.TotalDays(WorkingItems());
        return Result.Success();
    }

    // Thay cây đang soạn bằng cây trong `content`: nút khớp (id đã có, cùng tầng, chưa dùng) giữ id và ghi đè; nút còn lại là nút mới; nút cũ không khớp bị xoá mềm.
    // SortOrder là 1…n liên tục theo thứ tự mảng, tính trong từng cha.
    private void ReplaceTree(ProcessContentInput content)
    {
        var available = WorkingItems().ToDictionary(item => item.Id);
        var used = new HashSet<Guid>();

        ProductionProcessItem? Take(Guid? id, string kind)
        {
            if (id is { } given && available.TryGetValue(given, out var existing) && existing.Kind == kind && used.Add(given))
                return existing;

            return null;
        }

        ProductionProcessItem Structure(Guid? id, string kind, Guid? parentId, int sortOrder, string? name)
        {
            var item = Take(id, kind);
            if (item is not null)
            {
                item.SetStructure(parentId, sortOrder, name);
                return item;
            }

            item = ProductionProcessItem.NewStructure(Id, null, kind, parentId, sortOrder, name);
            _items.Add(item);
            return item;
        }

        void Tasks(IReadOnlyList<ProcessTaskInput> tasks, Guid? parentId)
        {
            for (var i = 0; i < tasks.Count; i++)
            {
                var existing = Take(tasks[i].Id, ProcessItemKind.Task);
                if (existing is not null)
                {
                    existing.SetTask(parentId, i + 1, tasks[i]);
                    continue;
                }

                _items.Add(ProductionProcessItem.NewTask(Id, null, parentId, i + 1, tasks[i]));
            }
        }

        void Steps(IReadOnlyList<ProcessStepInput> steps, Guid? parentId)
        {
            for (var i = 0; i < steps.Count; i++)
            {
                var step = Structure(steps[i].Id, ProcessItemKind.Step, parentId, i + 1, steps[i].Name);
                Tasks(steps[i].Tasks, step.Id);
            }
        }

        switch (content.StructureLevels)
        {
            case 3:
                for (var i = 0; i < content.Stages.Count; i++)
                {
                    var stage = Structure(content.Stages[i].Id, ProcessItemKind.Stage, null, i + 1, content.Stages[i].Name);
                    Steps(content.Stages[i].Steps, stage.Id);
                }

                break;
            case 2:
                Steps(content.Steps, null);
                break;
            default:
                Tasks(content.Tasks, null);
                break;
        }

        foreach (var (id, item) in available)
        {
            if (!used.Contains(id))
                item.Remove();
        }
    }
}
