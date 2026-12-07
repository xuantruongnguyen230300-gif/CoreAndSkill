using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Scope;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Stock;

public static class RequisitionStatusCodes
{
    public const string Pending = "PENDING";
    public const string Approved = "APPROVED";
    public const string Rejected = "REJECTED";

    public const int MaxLength = 10;

    public static readonly IReadOnlyList<string> All = [Pending, Approved, Rejected];
}

public sealed record RequisitionLineInput(string ItemType, Guid ItemId, string ItemCode, string ItemName, string Unit, decimal Quantity);

// Phiếu yêu cầu cấp phát vật tư của nông hộ — bảng nong_nghiep.material_requisition + material_requisition_line (spec vat-tu-yeu-cau-cap-phat; card material-requisitions.md). Bản ghi CẤP NÔNG HỘ
// (IHouseholdOwned, ADR-0179): hộ chỉ thấy, chỉ tạo phiếu của mình. Không sửa, không xoá; PENDING → APPROVED hoặc REJECTED một chiều (VTCP-BR-01). Duyệt KHÔNG trừ kho (VTCP-BR-03): handler sinh
// phiếu xuất DRAFT rồi `Approve` ghi id phiếu đó. Mỗi mặt hàng tối đa một dòng (VTCP-BR-05).
public sealed class MaterialRequisition : BaseEntity, ITenantScoped, IHouseholdOwned
{
    public const int NoteMaxLength = 500;
    public const int RejectReasonMaxLength = 500;
    public const int MaxLines = 100;
    public const decimal MaxQuantity = 99_999_999_999_999.9999m;

    private readonly List<MaterialRequisitionLine> _lines = [];

    public Guid TenantId { get; init; }

    public string DocNo { get; private set; } = string.Empty;

    public Guid HouseholdId { get; private set; }

    public DateOnly RequestDate { get; private set; }

    public string Status { get; private set; } = RequisitionStatusCodes.Pending;

    public string? Note { get; private set; }

    public Guid? DiseaseDiaryId { get; private set; }

    public string? ApprovedBy { get; private set; }

    public DateTimeOffset? ApprovedAt { get; private set; }

    public string? RejectReason { get; private set; }

    public Guid? IssueDocumentId { get; private set; }

    public IReadOnlyCollection<MaterialRequisitionLine> Lines => _lines;

    private MaterialRequisition()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<MaterialRequisition> Create(
        string docNo, Guid householdId, DateOnly requestDate, string? note, Guid? diseaseDiaryId, IReadOnlyList<RequisitionLineInput> lines)
    {
        var note1 = TextNormalizer.NormalizeOptional(note);
        if (householdId == Guid.Empty || diseaseDiaryId == Guid.Empty || docNo.Length is 0 or > StockDocument.DocNoMaxLength || note1 is { Length: > NoteMaxLength })
            return Result.Failure<MaterialRequisition>(MaterialRequisitionDomainErrors.ValueInvalid);

        if (lines.Count is 0 or > MaxLines)
            return Result.Failure<MaterialRequisition>(StockDocumentDomainErrors.NoLines);

        var seen = new HashSet<(string, Guid)>();
        foreach (var line in lines)
        {
            if (!(line.Quantity > 0m) || line.Quantity > MaxQuantity || decimal.Round(line.Quantity, 4) != line.Quantity)
                return Result.Failure<MaterialRequisition>(StockDomainErrors.QuantityInvalid);

            if (!StockItemTypes.IsOfKind(StockItemKinds.Material, line.ItemType) || line.ItemId == Guid.Empty || line.ItemCode.Length is 0 or > StockDocumentLine.ItemCodeMaxLength
                || line.ItemName.Length is 0 or > StockDocumentLine.ItemNameMaxLength || line.Unit.Length is 0 or > StockDocumentLine.UnitMaxLength)
            {
                return Result.Failure<MaterialRequisition>(StockDomainErrors.LineInvalid);
            }

            if (!seen.Add((line.ItemType, line.ItemId)))
                return Result.Failure<MaterialRequisition>(MaterialRequisitionDomainErrors.DuplicateItem);
        }

        var requisition = new MaterialRequisition
        {
            DocNo = docNo,
            HouseholdId = householdId,
            RequestDate = requestDate,
            Note = note1,
            DiseaseDiaryId = diseaseDiaryId,
        };

        for (var i = 0; i < lines.Count; i++)
            requisition._lines.Add(MaterialRequisitionLine.Create(requisition.Id, i + 1, lines[i]));

        return Result.Success(requisition);
    }

    // Duyệt: ghi người, lúc và phiếu xuất DRAFT vừa sinh (VTCP-AC-03.3). Đã xử lý rồi thì ALREADY_PROCESSED kèm trạng thái và người xử lý (VTCP-TB-02).
    public Result Approve(string? by, DateTimeOffset now, Guid issueDocumentId)
    {
        if (Status != RequisitionStatusCodes.Pending)
            return Result.Failure(AlreadyProcessedError());

        Status = RequisitionStatusCodes.Approved;
        ApprovedBy = by;
        ApprovedAt = now;
        IssueDocumentId = issueDocumentId;
        return Result.Success();
    }

    public Result Reject(string? by, DateTimeOffset now, string? reason)
    {
        if (Status != RequisitionStatusCodes.Pending)
            return Result.Failure(AlreadyProcessedError());

        var normalized = TextNormalizer.NormalizeOptional(reason);
        if (normalized is null || normalized.Length > RejectReasonMaxLength)
            return Result.Failure(MaterialRequisitionDomainErrors.RejectReasonRequired);

        Status = RequisitionStatusCodes.Rejected;
        ApprovedBy = by;
        ApprovedAt = now;
        RejectReason = normalized;
        return Result.Success();
    }

    public IReadOnlyList<MaterialRequisitionLine> ActiveLines => [.. _lines.Where(line => !line.IsDeleted).OrderBy(line => line.SortOrder)];

    private Error AlreadyProcessedError()
        => MaterialRequisitionDomainErrors.AlreadyProcessed.WithParams(("Status", Status), ("ProcessedBy", ApprovedBy ?? string.Empty));
}

public sealed class MaterialRequisitionLine : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid RequisitionId { get; private set; }

    public int SortOrder { get; private set; }

    public string ItemType { get; private set; } = string.Empty;

    public Guid ItemId { get; private set; }

    public string ItemCode { get; private set; } = string.Empty;

    public string ItemName { get; private set; } = string.Empty;

    public string Unit { get; private set; } = string.Empty;

    public decimal Quantity { get; private set; }

    private MaterialRequisitionLine()
    {
        // EF Core cần ctor không tham số.
    }

    internal static MaterialRequisitionLine Create(Guid requisitionId, int sortOrder, RequisitionLineInput input)
        => new()
        {
            RequisitionId = requisitionId,
            SortOrder = sortOrder,
            ItemType = input.ItemType,
            ItemId = input.ItemId,
            ItemCode = input.ItemCode,
            ItemName = input.ItemName,
            Unit = input.Unit,
            Quantity = input.Quantity,
        };
}

public static class MaterialRequisitionDomainErrors
{
    public static readonly Error ValueInvalid = new(
        "NONGNGHIEP.MATERIAL_REQUISITION.VALUE_INVALID", "Dữ liệu phiếu yêu cầu cấp phát không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error DuplicateItem = new(
        "NONGNGHIEP.MATERIAL_REQUISITION.DUPLICATE_ITEM", "Mỗi vật tư chỉ một dòng.", ErrorType.BusinessRule);

    public static readonly Error RejectReasonRequired = new(
        "NONGNGHIEP.MATERIAL_REQUISITION.REJECT_REASON_REQUIRED", "Phải ghi lý do từ chối.", ErrorType.BusinessRule);

    // messageParams.Status, ProcessedBy — VTCP-TB-02.
    public static readonly Error AlreadyProcessed = new(
        "NONGNGHIEP.MATERIAL_REQUISITION.ALREADY_PROCESSED", "Phiếu đã được xử lý ({Status}).", ErrorType.Conflict);
}
