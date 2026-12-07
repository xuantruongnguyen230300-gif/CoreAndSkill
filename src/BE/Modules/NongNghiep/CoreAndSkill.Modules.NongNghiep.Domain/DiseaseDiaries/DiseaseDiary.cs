using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.DiseaseDiaries;

// Bốn trạng thái yêu cầu cấp phát vật tư của nhật ký (NKDB-BR-02). Mã ASCII trên dây và trong database. Bản đầu chỉ có đường `None`/`Rejected` → `Pending` (người dùng bấm yêu cầu); `Approved`, `Rejected` do phiếu
// yêu cầu cấp phát của Pha 3 đặt (NKDB-BR-04) — Pha 2 chưa có phiếu nên chưa có đường nào tới hai giá trị đó.
public static class RequisitionStatuses
{
    public const string None = "NONE";
    public const string Pending = "PENDING";
    public const string Approved = "APPROVED";
    public const string Rejected = "REJECTED";

    public const int MaxLength = 10;

    public static readonly IReadOnlyList<string> All = [None, Pending, Approved, Rejected];

    // Nút "Yêu cầu cấp phát vật tư" chỉ hiện khi Không yêu cầu hay Từ chối (NKDB-AC-04.7).
    public static bool CanRequest(string status) => status is None or Rejected;
}

// Nhật ký dịch bệnh, dịch hại — bảng nong_nghiep.disease_diary (spec/nong-nghiep/nhat-ky-dich-benh/business-rules.md §6; card docs/contracts/du-an/disease-diaries.md §0). Một lần ghi nhận dịch bệnh ở MỘT vườn của MỘT nông hộ
// trong MỘT mùa vụ, ngày ghi nhận chỉ có ngày (P2-Q45). KHÔNG sửa, KHÔNG xoá (NKDB-BR-06): entity không có phương thức sửa nội dung, chỉ đổi trạng thái yêu cầu cấp phát. Có CHỦ THỂ NÔNG HỘ (IHouseholdOwned): hộ chỉ thấy nhật ký của mình.
// Việc cần đọc nơi khác — mùa vụ Trong mùa vụ, vườn thuộc mùa vụ và nông hộ, dịch bệnh tồn tại — là của handler; entity giữ độ dài và hai quan hệ ngày với hôm nay và ngày bắt đầu mùa vụ.
public sealed class DiseaseDiary : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public const int DescriptionMaxLength = 1000;

    public Guid TenantId { get; init; }

    public Guid SeasonId { get; private set; }

    public Guid HouseholdId { get; private set; }

    public Guid PlotId { get; private set; }

    public Guid DiseaseId { get; private set; }

    public DateOnly RecordedDate { get; private set; }

    public string? Description { get; private set; }

    public string RequisitionStatus { get; private set; } = RequisitionStatuses.None;

    public string? RequisitionRequestedBy { get; private set; }

    public DateTimeOffset? RequisitionRequestedAt { get; private set; }

    private DiseaseDiary()
    {
        // EF Core cần ctor không tham số.
    }

    // `today` theo giờ Việt Nam; `seasonStart` là ngày bắt đầu mùa vụ. Ngày ghi nhận không ở tương lai và không trước ngày bắt đầu mùa vụ (NKDB-AC-02.5, 02.6).
    public static Result<DiseaseDiary> Create(
        Guid seasonId,
        Guid householdId,
        Guid plotId,
        Guid diseaseId,
        DateOnly recordedDate,
        DateOnly today,
        DateOnly seasonStart,
        string? description)
    {
        if (seasonId == Guid.Empty || householdId == Guid.Empty || plotId == Guid.Empty || diseaseId == Guid.Empty)
            return Result.Failure<DiseaseDiary>(CatalogDomainErrors.ParentRequired);

        if (recordedDate > today)
            return Result.Failure<DiseaseDiary>(DiseaseDiaryDomainErrors.DateInFuture);

        if (recordedDate < seasonStart)
            return Result.Failure<DiseaseDiary>(DiseaseDiaryDomainErrors.DateBeforeSeason);

        var normalized = TextNormalizer.NormalizeOptional(description);
        if (normalized is { Length: > DescriptionMaxLength })
            return Result.Failure<DiseaseDiary>(DiseaseDiaryDomainErrors.ContentInvalid);

        return Result.Success(new DiseaseDiary
        {
            SeasonId = seasonId,
            HouseholdId = householdId,
            PlotId = plotId,
            DiseaseId = diseaseId,
            RecordedDate = recordedDate,
            Description = normalized,
        });
    }

    // Kết quả phiếu yêu cầu cấp phát của Pha 3 (NKDB-BR-04): đang Chờ phê duyệt thì sang Đã phê duyệt hay Từ chối; trạng thái khác thì giữ nguyên (không lỗi — nhật ký không gắn phiếu nào đang chờ).
    public void ApplyRequisitionResult(bool approved)
    {
        if (RequisitionStatus == RequisitionStatuses.Pending)
            RequisitionStatus = approved ? RequisitionStatuses.Approved : RequisitionStatuses.Rejected;
    }

    // Yêu cầu cấp phát vật tư (NKDB-US-04): chỉ khi Không yêu cầu hay Từ chối → Chờ phê duyệt; không tạo yêu cầu thứ hai khi đã Chờ phê duyệt hay Đã phê duyệt (NKDB-AC-04.4).
    public Result RequestRequisition(string? requestedBy, DateTimeOffset now)
    {
        if (!RequisitionStatuses.CanRequest(RequisitionStatus))
            return Result.Failure(DiseaseDiaryDomainErrors.InvalidRequisitionStatus.WithParams(("Status", RequisitionStatus)));

        RequisitionStatus = RequisitionStatuses.Pending;
        RequisitionRequestedBy = requestedBy;
        RequisitionRequestedAt = now;
        return Result.Success();
    }
}

public static class DiseaseDiaryDomainErrors
{
    public static readonly Error ContentInvalid = new(
        "NONGNGHIEP.DISEASE_DIARY.CONTENT_INVALID", "Nội dung nhật ký không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error DateInFuture = new(
        "NONGNGHIEP.DISEASE_DIARY.DATE_IN_FUTURE", "Ngày ghi nhận không được sau hôm nay.", ErrorType.BusinessRule);

    public static readonly Error DateBeforeSeason = new(
        "NONGNGHIEP.DISEASE_DIARY.DATE_BEFORE_SEASON", "Ngày ghi nhận không được trước ngày bắt đầu mùa vụ.", ErrorType.BusinessRule);

    // NKDB-AC-04.4. messageParams.Status.
    public static readonly Error InvalidRequisitionStatus = new(
        "NONGNGHIEP.DISEASE_DIARY.INVALID_REQUISITION_STATUS", "Nhật ký đang ở trạng thái yêu cầu cấp phát {Status} nên không yêu cầu thêm được.", ErrorType.BusinessRule);
}
