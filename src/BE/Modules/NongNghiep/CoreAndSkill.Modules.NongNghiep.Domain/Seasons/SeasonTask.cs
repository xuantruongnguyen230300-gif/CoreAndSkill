using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Seasons;

// Nội dung nhập của MỘT công việc phát sinh (card docs/contracts/du-an/tasks.md §5). Handler đã chuẩn hoá nhóm vật tư và đã kiểm vật tư tồn tại; entity giữ độ dài, quan hệ ngày và vòng đời.
public sealed record ExtraTaskContent(
    string? Reason,
    string? Name,
    string? Instruction,
    bool IsRequired,
    bool NeedsTechnicalCheck,
    DateOnly StartDate,
    DateOnly EndDate,
    string? LaborCostType,
    decimal? LaborNorm,
    IReadOnlyList<ProcessMaterial> Materials);

// Công việc — bảng nong_nghiep.season_task (spec/nong-nghiep/cong-viec/business-rules.md §6; card docs/contracts/du-an/tasks.md §0). MỘT dòng = MỘT vườn của MỘT nông hộ trong MỘT mùa vụ (CV-BR-04). Hai nguồn: theo quy trình
// (Khởi chạy sinh: công việc mẫu × vườn) và phát sinh (thêm tay, kèm lý do). Vòng đời: Chưa thực hiện → báo hoàn thành → Chờ duyệt (hay Hoàn thành khi không có cờ Cần phê duyệt) → Hoàn thành hoặc Yêu cầu làm lại → báo lại.
// "Quá hạn" KHÔNG lưu: nhãn tính khi đọc từ ngày dự kiến (CV-BR-07, IsOverdue). Việc theo quy trình KHÔNG sao chép định mức, vật tư — đọc lại từ công việc mẫu qua `TemplateItemId`; việc phát sinh lưu của chính nó.
// Có CHỦ THỂ NÔNG HỘ (IHouseholdOwned): hộ chỉ thấy việc của vườn mình. Việc cần đọc nơi khác — mùa vụ Trong mùa vụ, vườn thuộc mùa vụ, vật tư tồn tại — là của handler.
public sealed class SeasonTask : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public const int NameMaxLength = ProductionProcessItem.NameMaxLength;
    public const int InstructionMaxLength = ProductionProcessItem.InstructionMaxLength;
    public const int LaborCostTypeMaxLength = ProductionProcessItem.LaborCostTypeMaxLength;
    public const int NoteMaxLength = 500;
    public const int ReworkReasonMaxLength = 500;
    public const int MaxMaterials = ProductionProcessItem.MaxMaterials;

    public Guid TenantId { get; init; }

    public Guid SeasonId { get; private set; }

    public Guid HouseholdId { get; private set; }

    public Guid PlotId { get; private set; }

    // Công việc mẫu (ProductionProcessItem của phiên bản đã ghim) mà dòng này sinh ra từ. Null ở công việc phát sinh.
    public Guid? TemplateItemId { get; private set; }

    public string Source { get; private set; } = TaskSource.Process;

    // Lý do phát sinh (một trong 14 mã của ExtraTaskReasons); null ở việc theo quy trình.
    public string? Reason { get; private set; }

    public string Name { get; private set; } = string.Empty;

    public string? Instruction { get; private set; }

    public bool IsRequired { get; private set; }

    public bool NeedsTechnicalCheck { get; private set; }

    public bool NeedsApproval { get; private set; }

    public DateOnly PlannedStartDate { get; private set; }

    public DateOnly PlannedEndDate { get; private set; }

    public string Status { get; private set; } = SeasonTaskStatus.NotStarted;

    // Nhân công và vật tư của việc PHÁT SINH (việc theo quy trình đọc từ công việc mẫu).
    public string? LaborCostType { get; private set; }

    public decimal? LaborNorm { get; private set; }

    public List<ProcessMaterial> Materials { get; private set; } = [];

    // Báo hoàn thành (P2-Q15): ngày thực hiện, ghi chú, người báo, lúc báo.
    public DateOnly? ActualDate { get; private set; }

    public string? ReportNote { get; private set; }

    public Guid? ReportedByUserId { get; private set; }

    public string? ReportedBy { get; private set; }

    public DateTimeOffset? ReportedAt { get; private set; }

    // Duyệt (CV-AC-03.4): người, lúc; yêu cầu làm lại: lý do hiện cho người làm.
    public string? ApprovedBy { get; private set; }

    public DateTimeOffset? ApprovedAt { get; private set; }

    public string? ReworkReason { get; private set; }

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private SeasonTask()
    {
        // EF Core cần ctor không tham số.
    }

    // Ngày thứ N tương đối: ngày thứ 1 = ngày bắt đầu mùa vụ (P2-Q19), nên ngày thật = bắt đầu + (N − 1).
    public static DateOnly DayToDate(DateOnly seasonStart, int day) => seasonStart.AddDays(day - 1);

    public static Result<SeasonTask> CreateFromTemplate(
        Guid seasonId,
        Guid householdId,
        Guid plotId,
        Guid templateItemId,
        string? name,
        string? instruction,
        bool isRequired,
        bool needsTechnicalCheck,
        bool needsApproval,
        DateOnly plannedStartDate,
        DateOnly plannedEndDate)
    {
        if (seasonId == Guid.Empty || householdId == Guid.Empty || plotId == Guid.Empty || templateItemId == Guid.Empty)
            return Result.Failure<SeasonTask>(CatalogDomainErrors.ParentRequired);

        var normalized = TextNormalizer.CollapseWhitespace(name);
        if (normalized.Length == 0)
            return Result.Failure<SeasonTask>(CatalogDomainErrors.NameRequired);

        return Result.Success(new SeasonTask
        {
            SeasonId = seasonId,
            HouseholdId = householdId,
            PlotId = plotId,
            TemplateItemId = templateItemId,
            Source = TaskSource.Process,
            Name = normalized,
            Instruction = TextNormalizer.NormalizeOptional(instruction),
            IsRequired = isRequired,
            NeedsTechnicalCheck = needsTechnicalCheck,
            NeedsApproval = needsApproval,
            PlannedStartDate = plannedStartDate,
            PlannedEndDate = plannedEndDate < plannedStartDate ? plannedStartDate : plannedEndDate,
        });
    }

    // Công việc phát sinh (CV-US-04). `awaitingApproval`: hộ tạo và quy trình bật cờ duyệt phát sinh → Chờ duyệt phát sinh (chưa được làm, CV-AC-04.10); còn lại Chưa thực hiện.
    public static Result<SeasonTask> CreateExtra(Guid seasonId, Guid householdId, Guid plotId, ExtraTaskContent content, bool awaitingApproval)
    {
        if (seasonId == Guid.Empty || householdId == Guid.Empty || plotId == Guid.Empty)
            return Result.Failure<SeasonTask>(CatalogDomainErrors.ParentRequired);

        var task = new SeasonTask
        {
            SeasonId = seasonId,
            HouseholdId = householdId,
            PlotId = plotId,
            Source = TaskSource.Extra,
            NeedsApproval = false,
            Status = awaitingApproval ? SeasonTaskStatus.PendingExtra : SeasonTaskStatus.NotStarted,
        };

        var applied = task.ApplyExtra(content);
        return applied.IsFailure ? Result.Failure<SeasonTask>(applied.Error!) : Result.Success(task);
    }

    // Quá hạn (CV-BR-07, P2-Q43): ngày dự kiến đã qua mà việc còn Chưa thực hiện hay Yêu cầu làm lại. Chờ duyệt, Chờ duyệt phát sinh, Hoàn thành không bao giờ Quá hạn.
    public bool IsOverdue(DateOnly today) => Status is SeasonTaskStatus.NotStarted or SeasonTaskStatus.Rework && PlannedEndDate < today;

    // Sửa (CV-US-05, P2-Q17): việc phát sinh chưa Hoàn thành sửa mọi ô nội dung; việc theo quy trình chỉ sửa ngày dự kiến (`content` bị bỏ qua trừ hai ngày). Hoàn thành thì không sửa.
    public Result Update(ExtraTaskContent content)
    {
        if (Status == SeasonTaskStatus.Completed)
            return Result.Failure(TaskDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        if (content.EndDate < content.StartDate)
            return Result.Failure(TaskDomainErrors.EndBeforeStart);

        if (Source == TaskSource.Process)
        {
            PlannedStartDate = content.StartDate;
            PlannedEndDate = content.EndDate;
            return Result.Success();
        }

        return ApplyExtra(content);
    }

    // Báo hoàn thành (CV-US-03): chỉ từ Chưa thực hiện hay Yêu cầu làm lại (kể cả Quá hạn). Ngày thực hiện không ở tương lai (`today` theo giờ Việt Nam). Có cờ Cần phê duyệt → Chờ duyệt, không có → Hoàn thành luôn.
    public Result Report(DateOnly actualDate, DateOnly today, string? note, Guid? userId, string? userName, DateTimeOffset now)
    {
        if (Status is not (SeasonTaskStatus.NotStarted or SeasonTaskStatus.Rework))
            return Result.Failure(TaskDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        if (actualDate > today)
            return Result.Failure(TaskDomainErrors.DoneDateInFuture);

        var normalized = TextNormalizer.NormalizeOptional(note);
        if (normalized is { Length: > NoteMaxLength })
            return Result.Failure(TaskDomainErrors.ContentInvalid);

        ActualDate = actualDate;
        ReportNote = normalized;
        ReportedByUserId = userId;
        ReportedBy = userName;
        ReportedAt = now;
        ReworkReason = null;
        ApprovedBy = null;
        ApprovedAt = null;
        Status = NeedsApproval ? SeasonTaskStatus.PendingApproval : SeasonTaskStatus.Completed;
        return Result.Success();
    }

    // Duyệt (CV-AC-03.4, CV-AC-04.14): Chờ duyệt → Hoàn thành (người duyệt khác người báo, CV-AC-03.7); Chờ duyệt phát sinh → Chưa thực hiện (mở khoá cho hộ làm).
    public Result Approve(Guid? approverId, string? approverName, DateTimeOffset now)
    {
        switch (Status)
        {
            case SeasonTaskStatus.PendingApproval:
                if (IsReporter(approverId))
                    return Result.Failure(TaskDomainErrors.SelfApproval);

                Status = SeasonTaskStatus.Completed;
                ApprovedBy = approverName;
                ApprovedAt = now;
                return Result.Success();

            case SeasonTaskStatus.PendingExtra:
                Status = SeasonTaskStatus.NotStarted;
                return Result.Success();

            default:
                return Result.Failure(TaskDomainErrors.InvalidStatus.WithParams(("Status", Status)));
        }
    }

    // Yêu cầu làm lại (CV-AC-03.5, 03.6): chỉ từ Chờ duyệt; lý do bắt buộc ≤ 500; người duyệt khác người báo.
    public Result RequestRework(string? reason, Guid? approverId)
    {
        if (Status != SeasonTaskStatus.PendingApproval)
            return Result.Failure(TaskDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        if (IsReporter(approverId))
            return Result.Failure(TaskDomainErrors.SelfApproval);

        var normalized = TextNormalizer.NormalizeOptional(reason);
        if (normalized is null || normalized.Length > ReworkReasonMaxLength)
            return Result.Failure(TaskDomainErrors.ReworkReasonInvalid);

        ReworkReason = normalized;
        Status = SeasonTaskStatus.Rework;
        return Result.Success();
    }

    private bool IsReporter(Guid? userId) => userId is { } id && ReportedByUserId == id;

    private Result ApplyExtra(ExtraTaskContent content)
    {
        if (!ExtraTaskReasons.Choices.TryNormalize(content.Reason, out var reason))
            return Result.Failure(TaskDomainErrors.ContentInvalid);

        var name = TextNormalizer.CollapseWhitespace(content.Name);
        if (name.Length == 0)
            return Result.Failure(CatalogDomainErrors.NameRequired);

        var instruction = TextNormalizer.NormalizeOptional(content.Instruction);
        var laborType = TextNormalizer.NormalizeOptional(content.LaborCostType);
        if (name.Length > NameMaxLength || instruction is { Length: > InstructionMaxLength } || laborType is { Length: > LaborCostTypeMaxLength }
            || content.Materials.Count > MaxMaterials || content.LaborNorm is < 0)
        {
            return Result.Failure(TaskDomainErrors.ContentInvalid);
        }

        if (reason == ExtraTaskReasons.Other && instruction is null)
            return Result.Failure(TaskDomainErrors.OtherReasonNeedsNote);

        if (content.EndDate < content.StartDate)
            return Result.Failure(TaskDomainErrors.EndBeforeStart);

        Reason = reason;
        Name = name;
        Instruction = instruction;
        IsRequired = content.IsRequired;
        NeedsTechnicalCheck = content.NeedsTechnicalCheck;
        PlannedStartDate = content.StartDate;
        PlannedEndDate = content.EndDate;
        LaborCostType = laborType;
        LaborNorm = content.LaborNorm;
        Materials = [.. content.Materials];
        return Result.Success();
    }
}

// Catalog lỗi mà chính SeasonTask trả ra (docs/quy-uoc/be-entity-domain.md §3.3). Loại BusinessRule: lỗi nhập liệu người dùng thấy do validator bắt trước.
public static class TaskDomainErrors
{
    public static readonly Error ContentInvalid = new(
        "NONGNGHIEP.TASK.CONTENT_INVALID", "Nội dung công việc không hợp lệ.", ErrorType.BusinessRule);

    // P2-TB-05: thao tác không hợp với trạng thái hiện tại. messageParams.Status.
    public static readonly Error InvalidStatus = new(
        "NONGNGHIEP.TASK.INVALID_STATUS", "Công việc đang ở trạng thái {Status} nên không thực hiện được thao tác này.", ErrorType.BusinessRule);

    public static readonly Error EndBeforeStart = new(
        "NONGNGHIEP.TASK.END_BEFORE_START", "Ngày kết thúc phải sau hoặc bằng ngày bắt đầu thực hiện.", ErrorType.BusinessRule);

    public static readonly Error OtherReasonNeedsNote = new(
        "NONGNGHIEP.TASK.OTHER_REASON_NEEDS_NOTE", "Lý do \"Khác\" cần ghi rõ ở Hướng dẫn thực hiện.", ErrorType.BusinessRule);

    public static readonly Error DoneDateInFuture = new(
        "NONGNGHIEP.TASK.DONE_DATE_IN_FUTURE", "Ngày thực hiện không được sau hôm nay.", ErrorType.BusinessRule);

    public static readonly Error SelfApproval = new(
        "NONGNGHIEP.TASK.SELF_APPROVAL", "Người báo hoàn thành không tự duyệt công việc của mình.", ErrorType.BusinessRule);

    public static readonly Error ReworkReasonInvalid = new(
        "NONGNGHIEP.TASK.REWORK_REASON_INVALID", "Lý do yêu cầu làm lại bắt buộc và tối đa 500 ký tự.", ErrorType.BusinessRule);
}
