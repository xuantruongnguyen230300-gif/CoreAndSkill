using System.Globalization;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Procurement;

// Ba trạng thái của kế hoạch thu mua (P4-Q01): Lưu → Khởi tạo; Chốt kế hoạch → Đang tiến hành (khoá); Hoàn thành do người dùng bấm. Mã ASCII trên dây và trong database.
public static class ProcurementPlanStatus
{
    public const string Created = "CREATED";
    public const string InProgress = "IN_PROGRESS";
    public const string Completed = "COMPLETED";

    public const int MaxLength = 20;

    public static readonly IReadOnlyList<string> All = [Created, InProgress, Completed];
}

// Nội dung nhập của kế hoạch thu mua. Nhóm, sản phẩm, kỳ dự báo căn cứ và tên do máy chủ lấy từ mùa vụ nên không nằm ở đây (KHTM-BR-02).
public sealed record ProcurementPlanContent(DateOnly StartDate, DateOnly EndDate, int? DelayDays, string? Note);

// Kế hoạch thu mua — bảng nong_nghiep.procurement_plan (spec/nong-nghiep/ke-hoach-thu-mua/business-rules.md §6; card docs/contracts/du-an/procurement-plans.md §0). Kế hoạch mua MỘT sản phẩm của MỘT mùa vụ của MỘT nhóm sản xuất,
// chia các đợt (ProcurementPeriod). Bản ghi CẤP NHÓM (IProductionGroupOwned, KHTM-BR-08): nông hộ của nhóm đọc được, nhóm khác không. Tên, sản phẩm, kỳ dự báo căn cứ SAO từ mùa vụ lúc tạo và lúc sửa ở Khởi tạo (P4-Q04).
// Việc cần đọc nơi khác — mùa vụ, kỳ dự báo, đợt, phiếu thu mua đã dùng kế hoạch — là của handler; entity giữ vòng đời trạng thái và quan hệ giữa các ngày.
public sealed class ProcurementPlan : BaseEntity, ITenantScoped, IProductionGroupOwned
{
    public const int NameMaxLength = 300;
    public const int NoteMaxLength = 1000;
    public const int MaxDelayDays = 365;

    public Guid TenantId { get; init; }

    public Guid SeasonId { get; private set; }

    public Guid ProductionGroupId { get; private set; }

    // Tên tự sinh "<tên mùa vụ> – KHTM <bắt đầu> – <kết thúc>" (P4-Q04). KHTM là MÃ tiền tố, không phải câu hiển thị tiếng Việt (luật R8) — như `MONTH` trong tên kỳ dự báo.
    public string Name { get; private set; } = string.Empty;

    // Kỳ dự báo gần nhất của mùa vụ lúc tạo (căn cứ); null khi mùa vụ chưa có kỳ.
    public Guid? ForecastPeriodId { get; private set; }

    public Guid AgriProductId { get; private set; }

    public DateOnly StartDate { get; private set; }

    public DateOnly EndDate { get; private set; }

    // Thời gian trễ thu mua (ngày) — chỉ là thông tin, không chặn gì (P4-Q05).
    public int? DelayDays { get; private set; }

    public string? Note { get; private set; }

    public string Status { get; private set; } = ProcurementPlanStatus.Created;

    public DateTimeOffset? ConfirmedAt { get; private set; }

    public DateTimeOffset? CompletedAt { get; private set; }

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private ProcurementPlan()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<ProcurementPlan> Create(
        Guid seasonId, Guid productionGroupId, Guid agriProductId, Guid? forecastPeriodId, string seasonName, ProcurementPlanContent content)
    {
        if (seasonId == Guid.Empty || productionGroupId == Guid.Empty || agriProductId == Guid.Empty)
            return Result.Failure<ProcurementPlan>(CatalogDomainErrors.ParentRequired);

        var plan = new ProcurementPlan { SeasonId = seasonId, ProductionGroupId = productionGroupId, AgriProductId = agriProductId };
        var applied = plan.ApplyAll(forecastPeriodId, seasonName, content);
        return applied.IsFailure ? Result.Failure<ProcurementPlan>(applied.Error!) : Result.Success(plan);
    }

    // Sửa ĐỦ — chỉ ở Khởi tạo (KHTM-BR-05); đã chốt thì chỉ sửa ghi chú (UpdateNote). Thất bại thì KHÔNG đổi gì.
    public Result Update(Guid? forecastPeriodId, string seasonName, ProcurementPlanContent content)
        => Status == ProcurementPlanStatus.Created
            ? ApplyAll(forecastPeriodId, seasonName, content)
            : Result.Failure(ProcurementDomainErrors.InvalidStatus.WithParams(("Status", Status)));

    // Ghi chú sửa được ở mọi trạng thái (KHTM-AC-02.1, đề xuất P4-Q01).
    public Result UpdateNote(string? note)
    {
        var normalized = TextNormalizer.CollapseWhitespace(note);
        if (normalized.Length > NoteMaxLength)
            return Result.Failure(ProcurementDomainErrors.ContentInvalid);

        Note = normalized.Length == 0 ? null : normalized;
        return Result.Success();
    }

    // Số tên đợt chưa có giá nêu trong thông báo PERIOD_PRICE_MISSING.
    public const int MaxMissingPriceNames = 5;

    // Chốt kế hoạch: Khởi tạo → Đang tiến hành, cần ít nhất một đợt (KHTM-AC-02.2) và mọi đợt có đơn giá — trống HOẶC 0 đều là chưa có giá (người dùng chốt 04/12/2026, xem HasPrice).
    // Thứ tự kiểm INVALID_STATUS → NO_PERIODS → PERIOD_PRICE_MISSING; lỗi nào cũng không đổi trạng thái. `periods` theo thứ tự nhập.
    public Result Confirm(DateTimeOffset now, IReadOnlyList<ProcurementPeriod> periods)
    {
        if (Status != ProcurementPlanStatus.Created)
            return Result.Failure(ProcurementDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        if (periods.Count < 1)
            return Result.Failure(ProcurementDomainErrors.NoPeriods);

        var missing = periods.Where(period => !period.HasPrice).ToList();
        if (missing.Count > 0)
        {
            var names = string.Join(", ", missing.Select(period => period.Name).Take(MaxMissingPriceNames));
            return Result.Failure(ProcurementDomainErrors.PeriodPriceMissing.WithParams(
                ("Count", missing.Count.ToString(CultureInfo.InvariantCulture)), ("Periods", names)));
        }

        Status = ProcurementPlanStatus.InProgress;
        ConfirmedAt = now;
        return Result.Success();
    }

    // Hoàn thành: Đang tiến hành → Hoàn thành, do người dùng bấm (KHTM-AC-02.4, P4-Q01).
    public Result Complete(DateTimeOffset now)
    {
        if (Status != ProcurementPlanStatus.InProgress)
            return Result.Failure(ProcurementDomainErrors.InvalidStatus.WithParams(("Status", Status)));

        Status = ProcurementPlanStatus.Completed;
        CompletedAt = now;
        return Result.Success();
    }

    // Xoá mềm kế hoạch (KHTM-AC-02.5): handler đã kiểm không còn phiếu thu mua dùng.
    public void Remove() => IsDeleted = true;

    // Đợt phải nằm trong thời gian kế hoạch (KHTM-BR-03); đợt được chồng nhau.
    public bool Contains(DateOnly start, DateOnly end) => start >= StartDate && end <= EndDate;

    public static string NameOf(string seasonName, DateOnly start, DateOnly end)
        => string.Create(CultureInfo.InvariantCulture, $"{seasonName} – KHTM {start:dd/MM/yyyy} – {end:dd/MM/yyyy}");

    private Result ApplyAll(Guid? forecastPeriodId, string seasonName, ProcurementPlanContent content)
    {
        if (content.EndDate < content.StartDate)
            return Result.Failure(ProcurementDomainErrors.EndBeforeStart);

        var note = TextNormalizer.CollapseWhitespace(content.Note);
        if (note.Length > NoteMaxLength || content.DelayDays is < 0 or > MaxDelayDays)
            return Result.Failure(ProcurementDomainErrors.ContentInvalid);

        var name = NameOf(seasonName, content.StartDate, content.EndDate);
        if (name.Length > NameMaxLength)
            name = name[..NameMaxLength];

        ForecastPeriodId = forecastPeriodId;
        StartDate = content.StartDate;
        EndDate = content.EndDate;
        DelayDays = content.DelayDays;
        Note = note.Length == 0 ? null : note;
        Name = name;
        return Result.Success();
    }
}

// Nội dung nhập của một đợt thu mua (KHTM-US-01). Sản lượng dự báo NHẬP TAY (P4-Q02); `PlannedQuantity` là sản lượng định mua (kg — P4-Q06); đơn giá có thể chưa điền (KHTM-BR-07).
public sealed record ProcurementPeriodContent(
    string? Name,
    DateOnly StartDate,
    DateOnly EndDate,
    decimal? ForecastQuantity,
    decimal? PlannedQuantity,
    decimal? UnitPrice,
    Guid ResponsibleUserId);

// Đợt thu mua — bảng nong_nghiep.procurement_period. Cũng CẤP NHÓM (`production_group_id` sao từ kế hoạch): nông hộ của nhóm thấy đợt và đơn giá kế hoạch (KHTM-BR-04, KHTM-BR-08). Không phải collection của kế hoạch:
// việc thêm, sửa, gỡ do handler làm qua repository. Gỡ = xoá mềm; id đợt giữ nguyên qua các lần sửa kế hoạch ở Khởi tạo để phiếu thu mua trỏ vào không đứt.
public sealed class ProcurementPeriod : BaseEntity, ITenantScoped, IProductionGroupOwned
{
    public const int NameMaxLength = 200;
    public const decimal MaxQuantity = 9_999_999_999.9999m;
    public const decimal MaxMoney = 9_999_999_999_999_999m;

    public Guid TenantId { get; init; }

    public Guid ProcurementPlanId { get; private set; }

    public Guid ProductionGroupId { get; private set; }

    public string Name { get; private set; } = string.Empty;

    public DateOnly StartDate { get; private set; }

    public DateOnly EndDate { get; private set; }

    public decimal? ForecastQuantity { get; private set; }

    public decimal? PlannedQuantity { get; private set; }

    // Đồng/đơn vị tính, số nguyên, không âm (P4-Q03); null khi chưa điền. Lưu được 0, nhưng 0 tính là chưa có giá khi chốt (HasPrice).
    public decimal? UnitPrice { get; private set; }

    // Đợt đã có đơn giá khi giá lớn hơn 0: trống và 0 đều là chưa có giá (người dùng chốt 04/12/2026) — chặn chốt kế hoạch (KHTM-BR-07).
    public bool HasPrice => UnitPrice is > 0;

    public Guid ResponsibleUserId { get; private set; }

    public int SortOrder { get; private set; }

    private ProcurementPeriod()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<ProcurementPeriod> Create(Guid planId, Guid productionGroupId, ProcurementPeriodContent content, int sortOrder)
    {
        if (planId == Guid.Empty || productionGroupId == Guid.Empty)
            return Result.Failure<ProcurementPeriod>(CatalogDomainErrors.ParentRequired);

        var period = new ProcurementPeriod { ProcurementPlanId = planId, ProductionGroupId = productionGroupId };
        var applied = period.Update(content, sortOrder);
        return applied.IsFailure ? Result.Failure<ProcurementPeriod>(applied.Error!) : Result.Success(period);
    }

    public Result Update(ProcurementPeriodContent content, int sortOrder)
    {
        var name = TextNormalizer.CollapseWhitespace(content.Name);
        if (name.Length == 0 || name.Length > NameMaxLength)
            return Result.Failure(CatalogDomainErrors.NameRequired);

        if (content.EndDate < content.StartDate)
            return Result.Failure(ProcurementDomainErrors.EndBeforeStart);

        if (content.ResponsibleUserId == Guid.Empty)
            return Result.Failure(ProcurementDomainErrors.ResponsibleRequired);

        if (!IsValidQuantity(content.ForecastQuantity) || !IsValidQuantity(content.PlannedQuantity) || !IsValidMoney(content.UnitPrice))
            return Result.Failure(ProcurementDomainErrors.ContentInvalid);

        Name = name;
        StartDate = content.StartDate;
        EndDate = content.EndDate;
        ForecastQuantity = content.ForecastQuantity;
        PlannedQuantity = content.PlannedQuantity;
        UnitPrice = content.UnitPrice;
        ResponsibleUserId = content.ResponsibleUserId;
        SortOrder = sortOrder;
        return Result.Success();
    }

    // Gỡ đợt: xoá mềm.
    public void Remove() => IsDeleted = true;

    // ≥ 0, trong miền numeric(18,4); null (chưa nhập) hợp lệ.
    public static bool IsValidQuantity(decimal? quantity) => quantity is null or (>= 0 and <= MaxQuantity);

    // Đồng, số nguyên, không âm (P4-Q03); null (chưa điền giá) hợp lệ.
    public static bool IsValidMoney(decimal? amount) => amount is null || (amount >= 0 && amount <= MaxMoney && decimal.Truncate(amount.Value) == amount);
}

public static class ProcurementDomainErrors
{
    public static readonly Error ContentInvalid = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.CONTENT_INVALID", "Nội dung kế hoạch thu mua không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error EndBeforeStart = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.END_BEFORE_START", "Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.", ErrorType.BusinessRule);

    // KHTM-TB-05. messageParams.Status.
    public static readonly Error InvalidStatus = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.INVALID_STATUS", "Kế hoạch thu mua đang ở trạng thái {Status} nên không thực hiện được thao tác này.", ErrorType.BusinessRule);

    // KHTM-TB-03.
    public static readonly Error NoPeriods = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.NO_PERIODS", "Cần ít nhất một đợt thu mua trước khi chốt kế hoạch.", ErrorType.BusinessRule);

    // Mọi đợt phải có đơn giá mới chốt được (sau chốt không sửa giá). messageParams.Count, Periods (tối đa 5 tên đầu).
    public static readonly Error PeriodPriceMissing = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING", "Còn {Count} đợt thu mua chưa có đơn giá ({Periods}) nên chưa chốt được kế hoạch.", ErrorType.BusinessRule);

    public static readonly Error ResponsibleRequired = new(
        "NONGNGHIEP.PROCUREMENT_PLAN.RESPONSIBLE_REQUIRED", "Đợt thu mua phải có người phụ trách.", ErrorType.BusinessRule);
}
