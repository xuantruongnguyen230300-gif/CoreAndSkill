using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Procurement;

// Ba trạng thái của phiếu yêu cầu bán hàng (YCBH-BR-01): Chờ tiếp nhận → Đã xác nhận hay Đã từ chối; đã xử lý thì KHÔNG đổi lại (P4-Q19). Mã ASCII trên dây và trong database.
public static class SaleRequestStatus
{
    public const string Pending = "PENDING";
    public const string Confirmed = "CONFIRMED";
    public const string Rejected = "REJECTED";

    public const int MaxLength = 20;

    public static readonly IReadOnlyList<string> All = [Pending, Confirmed, Rejected];
}

// Các tham chiếu của phiếu do HANDLER phân giải: nhóm lấy từ mùa vụ, sản phẩm là sản phẩm chính của mùa vụ, vườn phải thuộc mùa vụ và đúng nông hộ.
public sealed record SaleRequestRefs(Guid ProductionGroupId, Guid SeasonId, Guid HouseholdId, Guid PlotId, Guid AgriProductId, string? Unit);

// Nội dung nông hộ nhập (YCBH-US-01): số lượng dự kiến, ngày dự kiến thu hoạch, ghi chú; tên và mã do hệ thống sinh.
public sealed record SaleRequestContent(decimal Quantity, DateOnly? ExpectedHarvestDate, string? Note);

// Phiếu yêu cầu bán hàng — bảng nong_nghiep.sale_request (spec/nong-nghiep/yeu-cau-ban-hang/business-rules.md §6; card docs/contracts/du-an/sale-requests.md §0). Nông hộ báo muốn bán sản phẩm từ MỘT vườn trong MỘT mùa vụ; cán bộ
// xác nhận hay từ chối. Bản ghi CẤP NÔNG HỘ (IHouseholdOwned, `household_id` ghi lúc tạo, YCBH-BR-04). Xác nhận KHÔNG tự tạo phiếu thu mua (YCBH-BR-03). Bản đầu chỉ Trồng trọt: đơn vị canh tác là vườn.
public sealed class SaleRequest : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public const int CodeMaxLength = 30;
    public const int NameMaxLength = 300;
    public const int NoteMaxLength = 1000;
    public const int RejectReasonMaxLength = 500;
    public const int UnitMaxLength = 20;
    public const decimal MaxQuantity = 9_999_999_999.9999m;

    public Guid TenantId { get; init; }

    // Mã tự sinh theo dãy của database lúc tạo (YCBH, P4-Q16), không sửa.
    public string Code { get; private set; } = string.Empty;

    // Tên tự sinh "<mã nông hộ> – <tên mùa vụ>" — do handler dựng (đọc hai bảng), entity chỉ giữ.
    public string Name { get; private set; } = string.Empty;

    public Guid ProductionGroupId { get; private set; }

    public Guid SeasonId { get; private set; }

    public Guid HouseholdId { get; private set; }

    public Guid PlotId { get; private set; }

    public Guid AgriProductId { get; private set; }

    public string? Unit { get; private set; }

    public decimal Quantity { get; private set; }

    public DateOnly? ExpectedHarvestDate { get; private set; }

    public string? Note { get; private set; }

    // Ngày gửi theo giờ Việt Nam (YCBH-AC-01.4: hôm nay).
    public DateOnly SubmittedDate { get; private set; }

    public string Status { get; private set; } = SaleRequestStatus.Pending;

    public Guid? HandledByUserId { get; private set; }

    public string? HandledBy { get; private set; }

    public DateTimeOffset? HandledAt { get; private set; }

    public string? RejectReason { get; private set; }

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private SaleRequest()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<SaleRequest> Create(string code, string name, SaleRequestRefs refs, SaleRequestContent content, DateOnly submittedDate)
    {
        var normalizedCode = code?.Trim() ?? string.Empty;
        if (normalizedCode.Length == 0 || normalizedCode.Length > CodeMaxLength)
            return Result.Failure<SaleRequest>(CatalogDomainErrors.CodeRequired);

        var normalizedName = TextNormalizer.CollapseWhitespace(name);
        if (normalizedName.Length == 0)
            return Result.Failure<SaleRequest>(CatalogDomainErrors.NameRequired);

        if (normalizedName.Length > NameMaxLength)
            normalizedName = normalizedName[..NameMaxLength];

        if (refs.ProductionGroupId == Guid.Empty || refs.SeasonId == Guid.Empty || refs.HouseholdId == Guid.Empty || refs.PlotId == Guid.Empty || refs.AgriProductId == Guid.Empty)
            return Result.Failure<SaleRequest>(CatalogDomainErrors.ParentRequired);

        if (!IsValidQuantity(content.Quantity))
            return Result.Failure<SaleRequest>(SaleRequestDomainErrors.QuantityInvalid);

        var note = TextNormalizer.CollapseWhitespace(content.Note);
        var unit = refs.Unit?.Trim();
        if (note.Length > NoteMaxLength || unit?.Length > UnitMaxLength)
            return Result.Failure<SaleRequest>(SaleRequestDomainErrors.ContentInvalid);

        return Result.Success(new SaleRequest
        {
            Code = normalizedCode,
            Name = normalizedName,
            ProductionGroupId = refs.ProductionGroupId,
            SeasonId = refs.SeasonId,
            HouseholdId = refs.HouseholdId,
            PlotId = refs.PlotId,
            AgriProductId = refs.AgriProductId,
            Unit = string.IsNullOrEmpty(unit) ? null : unit,
            Quantity = content.Quantity,
            ExpectedHarvestDate = content.ExpectedHarvestDate,
            Note = note.Length == 0 ? null : note,
            SubmittedDate = submittedDate,
        });
    }

    // Xác nhận: chỉ ĐỔI TRẠNG THÁI (YCBH-AC-03.3, P4-Q18) — không tự tạo phiếu thu mua. Đã xử lý thì không đổi lại.
    public Result Confirm(Guid userId, string? userName, DateTimeOffset now)
    {
        if (Status != SaleRequestStatus.Pending)
            return Result.Failure(SaleRequestDomainErrors.AlreadyHandled.WithParams(("Status", Status), ("HandledBy", HandledBy ?? string.Empty)));

        Status = SaleRequestStatus.Confirmed;
        MarkHandled(userId, userName, now);
        return Result.Success();
    }

    // Từ chối: lý do bắt buộc (YCBH-AC-03.4, P4-Q19). Nông hộ muốn gửi lại thì lập phiếu MỚI.
    public Result Reject(string? reason, Guid userId, string? userName, DateTimeOffset now)
    {
        if (Status != SaleRequestStatus.Pending)
            return Result.Failure(SaleRequestDomainErrors.AlreadyHandled.WithParams(("Status", Status), ("HandledBy", HandledBy ?? string.Empty)));

        var normalized = TextNormalizer.CollapseWhitespace(reason);
        if (normalized.Length == 0)
            return Result.Failure(SaleRequestDomainErrors.ReasonRequired);

        if (normalized.Length > RejectReasonMaxLength)
            return Result.Failure(SaleRequestDomainErrors.ContentInvalid);

        Status = SaleRequestStatus.Rejected;
        RejectReason = normalized;
        MarkHandled(userId, userName, now);
        return Result.Success();
    }

    // > 0, trong miền numeric(18,4) (YCBH-BR-05).
    public static bool IsValidQuantity(decimal quantity) => quantity is > 0 and <= MaxQuantity;

    private void MarkHandled(Guid userId, string? userName, DateTimeOffset now)
    {
        HandledByUserId = userId;
        HandledBy = userName;
        HandledAt = now;
    }
}

public static class SaleRequestDomainErrors
{
    public static readonly Error ContentInvalid = new(
        "NONGNGHIEP.SALE_REQUEST.CONTENT_INVALID", "Nội dung phiếu yêu cầu bán hàng không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error QuantityInvalid = new(
        "NONGNGHIEP.SALE_REQUEST.QUANTITY_INVALID", "Số lượng dự kiến phải lớn hơn 0.", ErrorType.BusinessRule);

    // YCBH-TB-01.
    public static readonly Error ReasonRequired = new(
        "NONGNGHIEP.SALE_REQUEST.REASON_REQUIRED", "Phải ghi lý do từ chối.", ErrorType.BusinessRule);

    // YCBH-TB-02. messageParams.Status, HandledBy.
    public static readonly Error AlreadyHandled = new(
        "NONGNGHIEP.SALE_REQUEST.ALREADY_HANDLED", "Phiếu đã được xử lý ({Status}) bởi {HandledBy}.", ErrorType.BusinessRule);
}
