using System.Globalization;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.YieldForecasts;

// Bốn loại kỳ dự báo (DBSL-BR-02) — chỉ là NHÃN, không ép độ dài kỳ (DBSL-BR-04). Nhận cả nhãn tiếng Việt đã gập dấu.
public static class YieldPeriodTypes
{
    public const string Month = "MONTH";
    public const string Week = "WEEK";
    public const string Quarter = "QUARTER";
    public const string Custom = "CUSTOM";

    public const int MaxLength = 10;

    public static readonly FixedChoices Choices = new((Month, "thang"), (Week, "tuan"), (Quarter, "quy"), (Custom, "tu chon"));
}

// Ba trạng thái hiển thị của kỳ (P2-Q30): Chưa diễn ra và Đang diễn ra TÍNH theo ngày; Đã đóng khi bấm Đóng kỳ hoặc kỳ đã hết hạn. Mã ASCII trên dây.
public static class YieldPeriodStatus
{
    public const string Upcoming = "UPCOMING";
    public const string Running = "RUNNING";
    public const string Closed = "CLOSED";

    public static readonly IReadOnlyList<string> All = [Upcoming, Running, Closed];
}

public sealed record YieldPeriodContent(string? PeriodType, DateOnly StartDate, DateOnly EndDate);

// Kỳ dự báo sản lượng — bảng nong_nghiep.yield_forecast_period (spec/nong-nghiep/du-bao-san-luong/business-rules.md §6; card docs/contracts/du-an/yield-forecasts.md §0). Một khoảng ngày của một mùa vụ có một con số sản lượng
// dự báo (cộng các nông hộ — YieldForecastEntry). Bản ghi CẤP NHÓM (IProductionGroupOwned): `production_group_id` sao từ mùa vụ lúc tạo. Sáu ô loài, giống, sản phẩm chính, quy trình, tiêu chuẩn, sản lượng dự kiến KHÔNG lưu ở kỳ
// (đọc từ mùa vụ, P2-Q50). Không xoá kỳ (DBSL-BR-07). Việc cần đọc nơi khác — mùa vụ, khoảng ngày mùa vụ, kỳ chồng — là của handler; entity giữ vòng đời và quan hệ giữa hai ngày.
public sealed class YieldForecastPeriod : BaseEntity, ITenantScoped, IProductionGroupOwned
{
    public const int NameMaxLength = 300;

    public Guid TenantId { get; init; }

    public Guid SeasonId { get; private set; }

    public Guid ProductionGroupId { get; private set; }

    // Tên tự sinh "<tên mùa vụ> – <MÃ loại kỳ> <bắt đầu> – <kết thúc>" (DBSL-AC-01.10); sinh lại khi sửa loại kỳ hay ngày. Loại kỳ là MÃ (MONTH, WEEK, QUARTER, CUSTOM), không phải nhãn tiếng Việt: luật R8 cấm câu hiển thị tiếng Việt trong BE — FE dựng nhãn từ `periodType` khi cần.
    public string Name { get; private set; } = string.Empty;

    public string PeriodType { get; private set; } = YieldPeriodTypes.Custom;

    public DateOnly StartDate { get; private set; }

    public DateOnly EndDate { get; private set; }

    public bool IsClosed { get; private set; }

    public DateTimeOffset? ClosedAt { get; private set; }

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private YieldForecastPeriod()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<YieldForecastPeriod> Create(Guid seasonId, Guid productionGroupId, string seasonName, YieldPeriodContent content)
    {
        if (seasonId == Guid.Empty || productionGroupId == Guid.Empty)
            return Result.Failure<YieldForecastPeriod>(CatalogDomainErrors.ParentRequired);

        var period = new YieldForecastPeriod { SeasonId = seasonId, ProductionGroupId = productionGroupId };
        var applied = period.ApplyAll(seasonName, content);
        return applied.IsFailure ? Result.Failure<YieldForecastPeriod>(applied.Error!) : Result.Success(period);
    }

    // `today` theo giờ Việt Nam. Kỳ hết hạn (hôm nay sau ngày kết thúc) cũng là Đã đóng.
    public string StatusOn(DateOnly today)
        => IsClosed || today > EndDate ? YieldPeriodStatus.Closed : today < StartDate ? YieldPeriodStatus.Upcoming : YieldPeriodStatus.Running;

    // Sửa theo trạng thái (DBSL-US-04, P2-Q30): Chưa diễn ra sửa loại kỳ và hai ngày; Đang diễn ra CHỈ ngày kết thúc; Đã đóng không sửa. Thất bại thì KHÔNG đổi gì. Ở Đang diễn ra các ô khác của `content`
    // bị BỎ QUA — việc báo "ô bị khoá đổi giá trị" là của handler (LockedFieldsChangedBy).
    public Result Update(string seasonName, YieldPeriodContent content, DateOnly today)
    {
        var status = StatusOn(today);
        switch (status)
        {
            case YieldPeriodStatus.Upcoming:
                return ApplyAll(seasonName, content);

            case YieldPeriodStatus.Running:
                {
                    if (content.EndDate < StartDate)
                        return Result.Failure(YieldForecastDomainErrors.EndBeforeStart);

                    EndDate = content.EndDate;
                    Name = NameOf(seasonName, PeriodType, StartDate, EndDate);
                    return Result.Success();
                }

            default:
                return Result.Failure(YieldForecastDomainErrors.InvalidStatus.WithParams(("Status", status)));
        }
    }

    // Tên các ô BỊ KHOÁ mà `content` đổi giá trị — chỉ có nghĩa khi Đang diễn ra (P2-Q30). Khoá là tên thuộc tính PascalCase của body.
    public IReadOnlyList<string> LockedFieldsChangedBy(YieldPeriodContent content)
    {
        var changed = new List<string>();
        if (YieldPeriodTypes.Choices.TryNormalize(content.PeriodType, out var type) && type != PeriodType)
            changed.Add("PeriodType");

        if (content.StartDate != StartDate)
            changed.Add("StartDate");

        return changed;
    }

    // Đóng kỳ (DBSL-AC-04.3, P2-Q50): Chưa diễn ra hay Đang diễn ra → Đã đóng, không mở lại.
    public Result Close(DateTimeOffset now, DateOnly today)
    {
        var status = StatusOn(today);
        if (status == YieldPeriodStatus.Closed)
            return Result.Failure(YieldForecastDomainErrors.InvalidStatus.WithParams(("Status", status)));

        IsClosed = true;
        ClosedAt = now;
        return Result.Success();
    }

    public static string NameOf(string seasonName, string periodType, DateOnly start, DateOnly end)
        => string.Create(CultureInfo.InvariantCulture, $"{seasonName} – {periodType} {start:dd/MM/yyyy} – {end:dd/MM/yyyy}");

    private Result ApplyAll(string seasonName, YieldPeriodContent content)
    {
        if (!YieldPeriodTypes.Choices.TryNormalize(content.PeriodType, out var type))
            return Result.Failure(YieldForecastDomainErrors.ContentInvalid);

        if (content.EndDate < content.StartDate)
            return Result.Failure(YieldForecastDomainErrors.EndBeforeStart);

        var name = NameOf(seasonName, type, content.StartDate, content.EndDate);
        if (name.Length > NameMaxLength)
            return Result.Failure(YieldForecastDomainErrors.ContentInvalid);

        PeriodType = type;
        StartDate = content.StartDate;
        EndDate = content.EndDate;
        Name = name;
        return Result.Success();
    }
}

// Số dự báo của MỘT nông hộ cho MỘT kỳ — bảng nong_nghiep.yield_forecast_entry. Một dòng cho mỗi (kỳ, nông hộ), GHI ĐÈ khi nhập lại (DBSL-BR-05; không lưu lịch sử — nhật ký hoạt động của Core ghi người sửa và lúc sửa).
// Có CHỦ THỂ NÔNG HỘ (IHouseholdOwned). Đơn vị là đơn vị tính của sản phẩm chính của mùa vụ, đọc từ mùa vụ — không lưu ở dòng.
public sealed class YieldForecastEntry : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public const decimal MaxQuantity = 9_999_999_999.9999m;

    public Guid TenantId { get; init; }

    public Guid PeriodId { get; private set; }

    public Guid HouseholdId { get; private set; }

    public decimal Quantity { get; private set; }

    private YieldForecastEntry()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<YieldForecastEntry> Create(Guid periodId, Guid householdId, decimal quantity)
    {
        if (periodId == Guid.Empty || householdId == Guid.Empty)
            return Result.Failure<YieldForecastEntry>(CatalogDomainErrors.ParentRequired);

        if (!IsValid(quantity))
            return Result.Failure<YieldForecastEntry>(YieldForecastDomainErrors.QuantityInvalid);

        return Result.Success(new YieldForecastEntry { PeriodId = periodId, HouseholdId = householdId, Quantity = quantity });
    }

    public Result SetQuantity(decimal quantity)
    {
        if (!IsValid(quantity))
            return Result.Failure(YieldForecastDomainErrors.QuantityInvalid);

        Quantity = quantity;
        return Result.Success();
    }

    // ≥ 0 (0 hợp lệ — DBSL-AC-02.4), trong miền cột numeric(18,4).
    public static bool IsValid(decimal quantity) => quantity is >= 0 and <= MaxQuantity;
}

public static class YieldForecastDomainErrors
{
    public static readonly Error ContentInvalid = new(
        "NONGNGHIEP.YIELD_FORECAST.CONTENT_INVALID", "Nội dung kỳ dự báo không hợp lệ.", ErrorType.BusinessRule);

    // P2-TB-05. messageParams.Status.
    public static readonly Error InvalidStatus = new(
        "NONGNGHIEP.YIELD_FORECAST.INVALID_STATUS", "Kỳ dự báo đang ở trạng thái {Status} nên không thực hiện được thao tác này.", ErrorType.BusinessRule);

    public static readonly Error EndBeforeStart = new(
        "NONGNGHIEP.YIELD_FORECAST.END_BEFORE_START", "Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.", ErrorType.BusinessRule);

    public static readonly Error QuantityInvalid = new(
        "NONGNGHIEP.YIELD_FORECAST.QUANTITY_INVALID", "Sản lượng dự báo phải là số không âm.", ErrorType.BusinessRule);
}
