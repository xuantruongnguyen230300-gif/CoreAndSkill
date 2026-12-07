using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;

// Năm trạng thái của kế hoạch kiểm soát (KS-BR-01): Mới → Chờ đánh giá → Đang đánh giá → Hoàn thành; Hủy từ Mới, Chờ đánh giá, Đang đánh giá. Hoàn thành và Hủy là cuối. Mã ASCII trên dây.
public static class ControlPlanStatus
{
    public const string New = "NEW";
    public const string Pending = "PENDING";
    public const string InProgress = "IN_PROGRESS";
    public const string Completed = "COMPLETED";
    public const string Cancelled = "CANCELLED";

    public const int MaxLength = 15;

    public static readonly IReadOnlyList<string> All = [New, Pending, InProgress, Completed, Cancelled];
}

// Tần suất chỉ là NHÃN (KS-BR-04): không sinh đợt lặp, *Tái đánh giá* không gắn kế hoạch cũ.
public static class ControlFrequencies
{
    public const string Periodic = "PERIODIC";
    public const string AdHoc = "AD_HOC";
    public const string ReAssessment = "RE_ASSESSMENT";

    public const int MaxLength = 15;

    public static readonly FixedChoices Choices = new((Periodic, "dinh ky"), (AdHoc, "dot xuat"), (ReAssessment, "tai danh gia"));
}

public sealed record ControlPlanHouseholdInput(Guid HouseholdId, DateOnly? PlannedDate);

// Toàn bộ nội dung nhập của kế hoạch. Mã do máy chủ sinh (KS-BR-03) nên không nằm ở đây.
public sealed record ControlPlanContent(
    string? Name,
    Guid QuestionSetId,
    string? Frequency,
    DateOnly StartDate,
    DateOnly EndDate,
    string? Note,
    IReadOnlyList<Guid> AssessorUserIds,
    IReadOnlyList<ControlPlanHouseholdInput> Households);

// Kế hoạch kiểm soát nội bộ — bảng nong_nghiep.control_plan kèm control_plan_assessor, control_plan_household (spec/nong-nghiep/ke-hoach-kiem-soat/business-rules.md §5; card docs/contracts/du-an/control-plans.md).
// Dữ liệu CHUNG của đơn vị (không có cột nông hộ/nhóm): tài khoản liên kết nông hộ thấy kế hoạch qua dòng `control_plan_household` CỦA HỘ MÌNH (bộ lọc HouseholdScope trên dòng đó), không qua bộ lọc của chính bảng này.
// Việc cần đọc nơi khác — bộ câu hỏi còn Hoạt động, người phụ trách là người dùng Hoạt động, nông hộ Hoạt động — là của handler; entity giữ vòng đời trạng thái và quan hệ giữa các ô ngày.
public sealed class ControlPlan : BaseEntity, ITenantScoped
{
    public const int NameMaxLength = 200;
    public const int NoteMaxLength = 1000;
    public const int MaxHouseholds = 2000;
    public const int MaxAssessors = 50;

    private readonly List<ControlPlanAssessor> _assessors = [];
    private readonly List<ControlPlanHousehold> _households = [];

    public Guid TenantId { get; init; }

    public string Code { get; private set; } = string.Empty;

    // Chữ hoa bất biến của Code — chỉ để index duy nhất.
    public string CodeKey { get; private set; } = string.Empty;

    public string Name { get; private set; } = string.Empty;

    public Guid QuestionSetId { get; private set; }

    public string Frequency { get; private set; } = ControlFrequencies.Periodic;

    public DateOnly StartDate { get; private set; }

    public DateOnly EndDate { get; private set; }

    public string Status { get; private set; } = ControlPlanStatus.New;

    public string? Note { get; private set; }

    // Có giá trị từ lúc Chốt — kế hoạch đã từng chốt không xoá được (KS-AC-05.5) và khoá bộ câu hỏi (BCH-BR-06).
    public DateTimeOffset? LockedAt { get; private set; }

    public DateTimeOffset? CompletedAt { get; private set; }

    public DateTimeOffset? CancelledAt { get; private set; }

    // Concurrency token — cột hệ thống xmin của PostgreSQL. Chỉ EF ghi.
    public uint Version { get; private set; }

    public IReadOnlyCollection<ControlPlanAssessor> Assessors => _assessors;

    public IReadOnlyCollection<ControlPlanHousehold> Households => _households;

    private ControlPlan()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<ControlPlan> Create(string code, ControlPlanContent content)
    {
        var trimmedCode = TextNormalizer.TrimCode(code);
        if (trimmedCode.Length == 0)
            return Result.Failure<ControlPlan>(CatalogDomainErrors.CodeRequired);

        var plan = new ControlPlan { Code = trimmedCode, CodeKey = ToCodeKey(trimmedCode) };
        var applied = plan.ApplyAll(content);
        return applied.IsFailure ? Result.Failure<ControlPlan>(applied.Error!) : Result.Success(plan);
    }

    // Sửa mọi ô — chỉ khi còn Mới (KS-AC-05.1). Thất bại thì KHÔNG đổi gì.
    public Result UpdateDraft(ControlPlanContent content)
        => Status == ControlPlanStatus.New
            ? ApplyAll(content)
            : Result.Failure(ControlPlanDomainErrors.InvalidStatus.WithParams(("Status", Status)));

    // Sau khi chốt chỉ sửa Ghi chú và Người phụ trách (KS-AC-04.3).
    public Result UpdateOpen(string? note, IReadOnlyList<Guid> assessorUserIds)
    {
        if (Status is not (ControlPlanStatus.Pending or ControlPlanStatus.InProgress))
            return Result.Failure(ControlPlanDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        var noteText = TextNormalizer.NormalizeOptional(note);
        if (noteText is not null && noteText.Length > NoteMaxLength)
            return Result.Failure(ControlPlanDomainErrors.ContentInvalid);

        var assessors = CheckAssessors(assessorUserIds);
        if (assessors.IsFailure)
            return Result.Failure(assessors.Error!);

        Note = noteText;
        SyncAssessors(assessors.Value);
        return Result.Success();
    }

    // Chốt: Mới → Chờ đánh giá (KS-AC-04.1). Cần ≥ 1 nông hộ (KS-AC-04.2). Bộ còn Hoạt động là việc của handler (KS-AC-04.4).
    public Result Lock(DateTimeOffset now)
    {
        if (Status != ControlPlanStatus.New)
            return Result.Failure(ControlPlanDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        if (_households.All(h => h.IsDeleted))
            return Result.Failure(ControlPlanDomainErrors.NoHousehold);

        Status = ControlPlanStatus.Pending;
        LockedAt = now;
        return Result.Success();
    }

    // Phiếu đầu tiên được mở: Chờ đánh giá → Đang đánh giá. Đã Đang đánh giá thì không làm gì.
    public Result StartAssessing()
    {
        if (Status == ControlPlanStatus.InProgress)
            return Result.Success();

        if (Status != ControlPlanStatus.Pending)
            return Result.Failure(ControlPlanDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        Status = ControlPlanStatus.InProgress;
        return Result.Success();
    }

    // Mọi phiếu đã hoàn thành: Đang đánh giá → Hoàn thành (DG-AC-02.12).
    public Result Complete(DateTimeOffset now)
    {
        if (Status != ControlPlanStatus.InProgress)
            return Result.Failure(ControlPlanDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        Status = ControlPlanStatus.Completed;
        CompletedAt = now;
        return Result.Success();
    }

    // Hủy từ Mới, Chờ đánh giá, Đang đánh giá; không hoàn tác (KS-AC-05.2, 05.3).
    public Result Cancel(DateTimeOffset now)
    {
        if (Status is ControlPlanStatus.Completed or ControlPlanStatus.Cancelled)
            return Result.Failure(ControlPlanDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        Status = ControlPlanStatus.Cancelled;
        CancelledAt = now;
        return Result.Success();
    }

    // Xoá mềm — chỉ kế hoạch còn Mới, chưa từng chốt (KS-AC-05.4, 05.5). Kéo theo người phụ trách và nông hộ.
    public Result Remove()
    {
        if (Status != ControlPlanStatus.New)
            return Result.Failure(ControlPlanDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        IsDeleted = true;
        foreach (var assessor in _assessors)
            assessor.IsDeleted = true;

        foreach (var household in _households)
            household.IsDeleted = true;

        return Result.Success();
    }

    public static string ToCodeKey(string trimmedCode) => trimmedCode.ToUpperInvariant();

    private Result ApplyAll(ControlPlanContent content)
    {
        var name = TextNormalizer.CollapseWhitespace(content.Name);
        if (name.Length == 0 || name.Length > NameMaxLength)
            return Result.Failure(ControlPlanDomainErrors.ContentInvalid);

        if (content.QuestionSetId == Guid.Empty)
            return Result.Failure(CatalogDomainErrors.ParentRequired);

        if (!ControlFrequencies.Choices.TryNormalize(content.Frequency, out var frequency))
            return Result.Failure(ControlPlanDomainErrors.FrequencyInvalid);

        if (content.EndDate < content.StartDate)
            return Result.Failure(ControlPlanDomainErrors.EndBeforeStart);

        var note = TextNormalizer.NormalizeOptional(content.Note);
        if (note is not null && note.Length > NoteMaxLength)
            return Result.Failure(ControlPlanDomainErrors.ContentInvalid);

        var assessors = CheckAssessors(content.AssessorUserIds);
        if (assessors.IsFailure)
            return Result.Failure(assessors.Error!);

        // Nông hộ: mỗi hộ một lần (KS-BR-07); ngày dự kiến (tuỳ chọn) nằm trong khoảng kế hoạch (KS-BR-06).
        if (content.Households.Count > MaxHouseholds)
            return Result.Failure(ControlPlanDomainErrors.ContentInvalid);

        if (content.Households.Any(h => h.HouseholdId == Guid.Empty))
            return Result.Failure(CatalogDomainErrors.ParentRequired);

        if (content.Households.Select(h => h.HouseholdId).Distinct().Count() != content.Households.Count)
            return Result.Failure(ControlPlanDomainErrors.DuplicateHousehold);

        if (content.Households.Any(h => h.PlannedDate is { } date && (date < content.StartDate || date > content.EndDate)))
            return Result.Failure(ControlPlanDomainErrors.PlannedDateOutOfRange);

        Name = name;
        QuestionSetId = content.QuestionSetId;
        Frequency = frequency;
        StartDate = content.StartDate;
        EndDate = content.EndDate;
        Note = note;
        SyncAssessors(assessors.Value);
        SyncHouseholds(content.Households);
        return Result.Success();
    }

    private static Result<IReadOnlyList<Guid>> CheckAssessors(IReadOnlyList<Guid> ids)
    {
        var distinct = ids.Where(id => id != Guid.Empty).Distinct().ToList();
        if (distinct.Count == 0)
            return Result.Failure<IReadOnlyList<Guid>>(ControlPlanDomainErrors.NoAssessor);

        if (distinct.Count > MaxAssessors)
            return Result.Failure<IReadOnlyList<Guid>>(ControlPlanDomainErrors.ContentInvalid);

        return Result.Success<IReadOnlyList<Guid>>(distinct);
    }

    // Đồng bộ theo KHOÁ (user): dòng thừa xoá mềm, dòng thiếu thêm mới. Khoá không đổi thì giữ dòng.
    private void SyncAssessors(IReadOnlyList<Guid> wanted)
    {
        foreach (var row in _assessors.Where(a => !a.IsDeleted && !wanted.Contains(a.UserId)))
            row.IsDeleted = true;

        var present = _assessors.Where(a => !a.IsDeleted).Select(a => a.UserId).ToHashSet();
        foreach (var userId in wanted.Where(id => !present.Contains(id)))
            _assessors.Add(ControlPlanAssessor.Create(Id, userId));
    }

    private void SyncHouseholds(IReadOnlyList<ControlPlanHouseholdInput> wanted)
    {
        var wantedIds = wanted.Select(h => h.HouseholdId).ToHashSet();
        foreach (var row in _households.Where(h => !h.IsDeleted && !wantedIds.Contains(h.HouseholdId)))
            row.IsDeleted = true;

        var live = _households.Where(h => !h.IsDeleted).ToDictionary(h => h.HouseholdId);
        foreach (var input in wanted)
        {
            if (live.TryGetValue(input.HouseholdId, out var existing))
                existing.SetPlannedDate(input.PlannedDate);
            else
                _households.Add(ControlPlanHousehold.Create(Id, input.HouseholdId, input.PlannedDate));
        }
    }
}

// Người phụ trách của kế hoạch — bảng nong_nghiep.control_plan_assessor. `UserId` là id trần tới người dùng Core (không khoá ngoại).
public sealed class ControlPlanAssessor : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid ControlPlanId { get; private set; }

    public Guid UserId { get; private set; }

    private ControlPlanAssessor()
    {
        // EF Core cần ctor không tham số.
    }

    internal static ControlPlanAssessor Create(Guid controlPlanId, Guid userId) => new() { ControlPlanId = controlPlanId, UserId = userId };
}

// Nông hộ cần kiểm tra của kế hoạch — bảng nong_nghiep.control_plan_household. Có CHỦ THỂ NÔNG HỘ (IHouseholdOwned): tài khoản liên kết chỉ thấy dòng của hộ mình.
public sealed class ControlPlanHousehold : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public Guid TenantId { get; init; }

    public Guid ControlPlanId { get; private set; }

    public Guid HouseholdId { get; private set; }

    public DateOnly? PlannedDate { get; private set; }

    private ControlPlanHousehold()
    {
        // EF Core cần ctor không tham số.
    }

    internal static ControlPlanHousehold Create(Guid controlPlanId, Guid householdId, DateOnly? plannedDate)
        => new() { ControlPlanId = controlPlanId, HouseholdId = householdId, PlannedDate = plannedDate };

    internal void SetPlannedDate(DateOnly? plannedDate) => PlannedDate = plannedDate;
}

public static class ControlPlanDomainErrors
{
    public static readonly Error ContentInvalid = new(
        "NONGNGHIEP.CONTROL_PLAN.CONTENT_INVALID", "Nội dung kế hoạch kiểm soát không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error FrequencyInvalid = new(
        "NONGNGHIEP.CONTROL_PLAN.FREQUENCY_INVALID", "Tần suất không hợp lệ.", ErrorType.BusinessRule);

    // KS-AC-02.4.
    public static readonly Error EndBeforeStart = new(
        "NONGNGHIEP.CONTROL_PLAN.END_BEFORE_START", "Thời gian kết thúc phải từ ngày bắt đầu trở đi.", ErrorType.BusinessRule);

    // KS-TB-02 (KS-AC-03.4).
    public static readonly Error PlannedDateOutOfRange = new(
        "NONGNGHIEP.CONTROL_PLAN.PLANNED_DATE_OUT_OF_RANGE", "Ngày thực hiện dự kiến phải nằm giữa thời gian bắt đầu và kết thúc của kế hoạch.", ErrorType.BusinessRule);

    public static readonly Error NoAssessor = new(
        "NONGNGHIEP.CONTROL_PLAN.NO_ASSESSOR", "Kế hoạch cần ít nhất một người phụ trách.", ErrorType.BusinessRule);

    public static readonly Error DuplicateHousehold = new(
        "NONGNGHIEP.CONTROL_PLAN.DUPLICATE_HOUSEHOLD", "Mỗi nông hộ chỉ có một lần trong một kế hoạch.", ErrorType.BusinessRule);

    // KS-AC-04.2.
    public static readonly Error NoHousehold = new(
        "NONGNGHIEP.CONTROL_PLAN.NO_HOUSEHOLD", "Kế hoạch cần ít nhất một nông hộ trước khi chốt.", ErrorType.BusinessRule);

    // KS-TB-01. messageParams.Status.
    public static readonly Error InvalidStatus = new(
        "NONGNGHIEP.CONTROL_PLAN.INVALID_STATUS", "Kế hoạch đang ở trạng thái {Status} nên không thực hiện được thao tác này.", ErrorType.BusinessRule);
}
