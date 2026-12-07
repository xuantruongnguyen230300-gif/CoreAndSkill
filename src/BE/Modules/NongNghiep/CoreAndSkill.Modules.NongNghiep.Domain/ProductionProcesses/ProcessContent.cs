namespace CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;

// Ba trạng thái của quy trình (card production-processes.md §0). Mã ASCII trên dây và trong database.
public static class ProcessStatus
{
    public const string Draft = "DRAFT";
    public const string Active = "ACTIVE";
    public const string Inactive = "INACTIVE";

    public const int MaxLength = 10;

    public static readonly IReadOnlyList<string> All = [Draft, Active, Inactive];
}

// Ba tầng của cây: giai đoạn, công đoạn, công việc (QT-US-02). Cây lưu PHẲNG ở bảng production_process_item, tầng nằm ở `kind`.
public static class ProcessItemKind
{
    public const string Stage = "STAGE";
    public const string Step = "STEP";
    public const string Task = "TASK";

    public const int MaxLength = 10;
}

// Một dòng vật tư của công việc mẫu (QT-AC-02.8, tab Danh sách nguyên vật liệu): vật tư thuộc một trong năm nhóm của Ngân hàng giá (nhóm + id, đa hình, không khoá ngoại), định mức trên MỘT đơn vị cơ sở
// của quy trình (P2-Q24). Lưu trong cột jsonb của công việc — dòng con không có đời sống riêng và không ai truy vấn theo nó ở bản đầu.
public sealed record ProcessMaterial(string MaterialGroup, Guid MaterialId, decimal Norm);

// ---- Đầu vào do người dùng nhập — mảng theo thứ tự hiển thị; `Id` có thể vắng (dòng mới) hay là id dòng đã có (giữ dòng đó) ----------------------------------------------------------

public sealed record ProcessTaskInput(
    Guid? Id,
    string? Name,
    string? Instruction,
    bool IsRequired,
    bool NeedsTechnicalCheck,
    bool NeedsApproval,
    bool IsRecurring,
    int? StartDay,
    int? EndDay,
    string? LaborCostType,
    decimal? LaborNorm,
    IReadOnlyList<ProcessMaterial> Materials);

public sealed record ProcessStepInput(Guid? Id, string? Name, IReadOnlyList<ProcessTaskInput> Tasks);

public sealed record ProcessStageInput(Guid? Id, string? Name, IReadOnlyList<ProcessStepInput> Steps);

// Toàn bộ nội dung có thể sửa của quy trình. `BaseUnit` do máy chủ lấy từ loài (handler), không nhận từ người dùng. Chỉ MỘT trong ba mảng cây được dùng, theo StructureLevels
// (3 → Stages, 2 → Steps, 1 → Tasks); mảng khác phải rỗng.
public sealed record ProcessContentInput(
    string? Name,
    string? Field,
    Guid CropSpeciesId,
    Guid? CropVarietyId,
    string? Standard,
    IReadOnlyList<string> ProvinceCodes,
    decimal? ExpectedYield,
    string? YieldUnit,
    string BaseUnit,
    int StructureLevels,
    bool RequireTaskApproval,
    string? Description,
    IReadOnlyList<ProcessStageInput> Stages,
    IReadOnlyList<ProcessStepInput> Steps,
    IReadOnlyList<ProcessTaskInput> Tasks);
