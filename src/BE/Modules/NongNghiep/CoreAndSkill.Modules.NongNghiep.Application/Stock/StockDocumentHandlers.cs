using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Attachments;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Stock;

// Chứng từ kho dùng chung phiếu nhập, phiếu xuất, phiếu điều chuyển — docs/contracts/du-an/material-receipts.md (khuôn), material-issues.md, material-transfers.md. Mỗi controller cố định `ItemKind` và `DocType`
// rồi gọi cùng các lệnh này (ADR-0180 quyết định 1.3): một bộ luật ghi, một bộ luật đọc.

public static class StockDocumentErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.STOCK_DOCUMENT.NOT_FOUND", "Không tìm thấy chứng từ.", ErrorType.NotFound);

    public static readonly Error RecipientNotFound = new(
        "NONGNGHIEP.STOCK_DOCUMENT.RECIPIENT_NOT_FOUND", "Không tìm thấy đối tượng nhận.", ErrorType.BusinessRule);

    // VTDC-TB-01. messageParams.LineNo.
    public static readonly Error SameWarehouse = new(
        "NONGNGHIEP.STOCK_DOCUMENT.SAME_WAREHOUSE", "Dòng {LineNo}: kho nhập phải khác kho xuất.", ErrorType.BusinessRule);

    // VTNK-TB-01. messageParams.LineNo.
    public static readonly Error ExpiryBeforeDate = new(
        "NONGNGHIEP.STOCK_DOCUMENT.EXPIRY_BEFORE_DATE", "Dòng {LineNo}: hạn sử dụng trước ngày nhập kho.", ErrorType.BusinessRule);

    // Điều chuyển nông sản chỉ giữa các kho vật lý (NSDC-BR-04).
    public static readonly Error WarehouseNotPhysical = new(
        "NONGNGHIEP.STOCK_DOCUMENT.WAREHOUSE_NOT_PHYSICAL", "Điều chuyển nông sản chỉ giữa các kho vật lý.", ErrorType.BusinessRule);

    // NSXK-TB-01. Dòng xuất huỷ phải có lý do.
    public static readonly Error WasteReasonRequired = new(
        "NONGNGHIEP.STOCK_DOCUMENT.WASTE_REASON_REQUIRED", "Dòng xuất hủy phải có lý do.", ErrorType.BusinessRule);

    // KHO-BR-22. Công tắc phân loại bật mà dòng thiếu phân loại.
    public static readonly Error ClassificationRequired = new(
        "NONGNGHIEP.STOCK_DOCUMENT.CLASSIFICATION_REQUIRED", "Dòng phải có phân loại sản phẩm.", ErrorType.BusinessRule);

    // NSCH-TB-05. Công tắc phân loại bật mà danh mục chưa có mục lá nào hoạt động.
    public static readonly Error ClassificationEmpty = new(
        "NONGNGHIEP.STOCK_DOCUMENT.CLASSIFICATION_EMPTY", "Chưa khai danh mục phân loại sản phẩm; khai ít nhất một phân loại trước.", ErrorType.BusinessRule);

    // VTCP-BR-06. Phiếu xuất sinh từ yêu cầu cấp phát: không thêm, xoá dòng.
    public static readonly Error RequisitionLinesFixed = new(
        "NONGNGHIEP.STOCK_DOCUMENT.REQUISITION_LINES_FIXED", "Phiếu xuất từ yêu cầu cấp phát không thêm hay xoá dòng.", ErrorType.BusinessRule);

    // VTCP-BR-06. Phiếu xuất sinh từ yêu cầu cấp phát: mặt hàng của dòng cố định.
    public static readonly Error RequisitionItemFixed = new(
        "NONGNGHIEP.STOCK_DOCUMENT.REQUISITION_ITEM_FIXED", "Phiếu xuất từ yêu cầu cấp phát chỉ sửa kho, lô, số lượng; mặt hàng của dòng không đổi.", ErrorType.BusinessRule);

    // Phiếu xuất sinh từ yêu cầu cấp phát chưa chọn kho mà đã Ghi sổ.
    public static readonly Error WarehouseRequired = new(
        "NONGNGHIEP.STOCK_DOCUMENT.WAREHOUSE_REQUIRED", "Phải chọn kho cho mọi dòng trước khi ghi sổ.", ErrorType.BusinessRule);
}

public static class StockDocumentRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist = ["docNo", "docDate", "businessType", "status", "lineCount", "createdAt"];

    public const string DefaultSortBy = "docDate";

    public const string AuditSlug = "stock-document";

    public const string PostedAction = "nong-nghiep.stock-document.posted";

    // Kho nhận duyệt, từ chối phiếu nhập chờ duyệt (pha 5).
    public const string ReceivedAction = "nong-nghiep.stock-document.received";

    public const string RejectedAction = "nong-nghiep.stock-document.rejected";

    public static IReadOnlyList<string> UserBusinessTypes(string itemKind, string docType) => (itemKind, docType) switch
    {
        (StockItemKinds.Produce, StockDocTypes.Receipt) => StockBusinessTypes.UserReceiptProduce,
        (StockItemKinds.Produce, StockDocTypes.Issue) => StockBusinessTypes.UserIssueProduce,
        (_, StockDocTypes.Receipt) => StockBusinessTypes.UserReceipt,
        (_, StockDocTypes.Issue) => StockBusinessTypes.UserIssue,
        _ => [],
    };

    public static IReadOnlyList<string> FilterBusinessTypes(string itemKind, string docType) => (itemKind, docType) switch
    {
        (StockItemKinds.Produce, StockDocTypes.Receipt) => StockBusinessTypes.ProduceReceipt,
        (StockItemKinds.Produce, StockDocTypes.Issue) => StockBusinessTypes.ProduceIssue,
        (_, StockDocTypes.Receipt) => StockBusinessTypes.AllReceipt,
        (_, StockDocTypes.Issue) => StockBusinessTypes.AllIssue,
        _ => [StockBusinessTypes.Transfer],
    };
}

// Dòng ghi trong thân request — mọi ô tuỳ chọn để vắng thành REQUIRED đúng ô (card material-receipts.md §1.2).
public sealed record StockLineRequest(
    Guid? WarehouseId,
    Guid? CounterWarehouseId,
    string? ItemType,
    Guid? ItemId,
    string? LotNo,
    DateOnly? ExpiryDate,
    Guid? SeasonId,
    decimal? Quantity,
    string? Unit,
    string? Reason,
    Guid? GradeId = null);

public sealed record CreateStockDocumentCommand(
    string ItemKind,
    string DocType,
    string? BusinessType,
    DateOnly? DocDate,
    string? Note,
    string? RecipientType,
    Guid? RecipientId,
    IReadOnlyList<StockLineRequest>? Lines,
    string? SourceParty = null,
    string? OriginType = null,
    Guid? OriginId = null,
    IReadOnlyList<Guid?>? AttachmentIds = null) : ICommand<StockDocumentCreatedDto>;

public sealed record UpdateStockDocumentCommand(
    string ItemKind,
    string DocType,
    Guid Id,
    string? BusinessType,
    DateOnly? DocDate,
    string? Note,
    string? RecipientType,
    Guid? RecipientId,
    IReadOnlyList<StockLineRequest>? Lines,
    string? Version,
    string? SourceParty = null,
    IReadOnlyList<Guid?>? AttachmentIds = null) : ICommand;

public sealed record DeleteStockDocumentCommand(string ItemKind, string DocType, Guid Id) : ICommand;

public sealed record PostStockDocumentCommand(string ItemKind, string DocType, Guid Id) : ICommand<PostedDocumentResult>;

public sealed record GetStockDocumentsListQuery(
    string ItemKind = StockItemKinds.Material,
    string DocType = StockDocTypes.Receipt,
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = true,
    string? SearchText = null,
    IReadOnlyList<string>? BusinessType = null,
    IReadOnlyList<string>? Status = null,
    DateOnly? DocDateFrom = null,
    DateOnly? DocDateTo = null,
    bool? IsSystemGenerated = null,
    Guid? WarehouseId = null) : IOrgListQuery, IQuery<PagedList<StockDocumentDto>>;

public sealed record GetStockDocumentByIdQuery(string ItemKind, string DocType, Guid Id) : IQuery<StockDocumentDto>;

// Ngữ cảnh kiểm dòng — theo loại chứng từ và cấu hình.
internal sealed record StockLineContext(
    string ItemKind,
    WarehouseConfig Config,
    DateOnly DocDate,
    bool IsReceipt,
    bool IsTransfer,
    bool RequireWarehouse,
    bool RequireExpiry,
    bool TakeExpiryFromLot,
    string FieldPrefix = "Lines",
    string? BusinessType = null);

// Kiểm và chuẩn hoá các dòng ghi thành StockLineInput: tra kho, mặt hàng, mùa vụ; áp công tắc cấu hình (chiều tắt thì bỏ giá trị, chiều bật thì bắt buộc); đơn vị = đơn vị gốc; hạn sử dụng. Mọi lỗi gom theo khoá
// `Lines[n].<Ô>` (CatalogFailures.At) để FE đặt dưới đúng ô. Dùng chung phiếu nhập/xuất/điều chuyển và tồn đầu kỳ.
internal static class StockLineResolver
{
    public static async Task<(List<StockLineInput> Lines, List<(string, Error)> Errors)> ResolveAsync(
        IReadOnlyList<StockLineRequest> requests, StockLineContext context, IStockLookup lookup, CancellationToken ct)
    {
        var errors = new List<(string, Error)>();
        var config = context.Config;

        var warehouseIds = requests.SelectMany(r => new[] { r.WarehouseId, r.CounterWarehouseId }).OfType<Guid>().Where(id => id != Guid.Empty).Distinct().ToList();
        var itemKeys = requests
            .Where(r => r.ItemType is not null && r.ItemId is { } id && id != Guid.Empty && StockItemTypes.IsOfKind(context.ItemKind, r.ItemType))
            .Select(r => (r.ItemType!, r.ItemId!.Value))
            .Distinct()
            .ToList();
        var seasonIds = config.TrackBySeason ? requests.Select(r => r.SeasonId).OfType<Guid>().Where(id => id != Guid.Empty).Distinct().ToList() : [];

        var warehouses = await lookup.FindWarehousesAsync(context.ItemKind, warehouseIds, ct);
        var items = await lookup.FindItemsAsync(context.ItemKind, itemKeys, ct);
        var seasons = await lookup.FindExistingSeasonsAsync(seasonIds, ct);
        var grades = await StockGradeRules.LoadAsync(config, requests.Select(r => r.GradeId), lookup, ct);
        var physicalOnly = context.IsTransfer && context.ItemKind == StockItemKinds.Produce;
        var isProduceIssue = context.ItemKind == StockItemKinds.Produce && !context.IsReceipt && !context.IsTransfer;

        var lines = new List<StockLineInput>(requests.Count);
        for (var i = 0; i < requests.Count; i++)
        {
            var r = requests[i];
            var path = $"{context.FieldPrefix}[{i}]";
            var before = errors.Count;

            if (string.IsNullOrWhiteSpace(r.ItemType))
                errors.Add(($"{path}.ItemType", CommonErrors.Required));
            else if (!StockItemTypes.IsOfKind(context.ItemKind, r.ItemType))
                errors.Add(($"{path}.ItemType", CommonErrors.Format));

            StockItemRef? item = null;
            if (r.ItemId is null || r.ItemId == Guid.Empty)
            {
                errors.Add(($"{path}.ItemId", CommonErrors.Required));
            }
            else if (r.ItemType is not null && StockItemTypes.IsOfKind(context.ItemKind, r.ItemType))
            {
                if (!items.TryGetValue((r.ItemType, r.ItemId.Value), out item))
                    errors.Add(($"{path}.ItemId", StockErrors.ItemNotFound));
                else if (!item.IsActive)
                    errors.Add(($"{path}.ItemId", StockErrors.ItemInactive));
            }

            if (r.Quantity is null)
                errors.Add(($"{path}.Quantity", CommonErrors.Required));
            else if (!(r.Quantity > 0m) || r.Quantity > StockDocumentLine.MaxQuantity || decimal.Round(r.Quantity.Value, 4) != r.Quantity.Value)
                errors.Add(($"{path}.Quantity", CommonErrors.Format));

            CheckWarehouse(r.WarehouseId, $"{path}.WarehouseId", context.RequireWarehouse, warehouses, errors, physicalOnly);

            if (context.IsTransfer)
            {
                CheckWarehouse(r.CounterWarehouseId, $"{path}.CounterWarehouseId", true, warehouses, errors, physicalOnly);
                if (r.WarehouseId is { } from && from != Guid.Empty && r.CounterWarehouseId == from)
                    errors.Add(($"{path}.CounterWarehouseId", StockDocumentErrors.SameWarehouse.WithParams(("LineNo", i + 1))));
            }

            // Chiều tồn theo cấu hình: tắt thì bỏ giá trị người dùng gửi, bật thì bắt buộc.
            var lotNo = Normalize(r.LotNo);
            if (!config.TrackByLot)
            {
                lotNo = null;
            }
            else if (lotNo is null)
            {
                errors.Add(($"{path}.LotNo", CommonErrors.Required));
            }
            else if (lotNo.Length > StockDocumentLine.LotNoMaxLength)
            {
                errors.Add(($"{path}.LotNo", CommonErrors.MaxLength.WithParams(("MaxLength", StockDocumentLine.LotNoMaxLength))));
            }

            Guid? seasonId = null;
            if (config.TrackBySeason)
            {
                if (r.SeasonId is null || r.SeasonId == Guid.Empty)
                    errors.Add(($"{path}.SeasonId", CommonErrors.Required));
                else if (!seasons.Contains(r.SeasonId.Value))
                    errors.Add(($"{path}.SeasonId", StockErrors.SeasonNotFound));
                else
                    seasonId = r.SeasonId;
            }

            var gradeId = await StockGradeRules.CheckAsync(config, r.GradeId, grades, $"{path}.GradeId", errors);

            DateOnly? expiry = null;
            if (context.IsReceipt && config.TrackExpiry)
            {
                if (r.ExpiryDate is null)
                {
                    if (context.RequireExpiry)
                        errors.Add(($"{path}.ExpiryDate", CommonErrors.Required));
                }
                else if (r.ExpiryDate < context.DocDate)
                {
                    errors.Add(($"{path}.ExpiryDate", StockDocumentErrors.ExpiryBeforeDate.WithParams(("LineNo", i + 1))));
                }
                else
                {
                    expiry = r.ExpiryDate;
                }
            }

            var reason = Normalize(r.Reason);
            if (isProduceIssue)
            {
                // Lý do huỷ chỉ có nghĩa ở phiếu xuất huỷ: bắt buộc ở đó, loại khác bỏ giá trị gửi lên (NSXK-BR-02).
                if (context.BusinessType == StockBusinessTypes.Disposal)
                {
                    if (reason is null)
                        errors.Add(($"{path}.Reason", StockDocumentErrors.WasteReasonRequired));
                }
                else
                {
                    reason = null;
                }
            }

            if (reason is { Length: > StockDocumentLine.ReasonMaxLength })
                errors.Add(($"{path}.Reason", CommonErrors.MaxLength.WithParams(("MaxLength", StockDocumentLine.ReasonMaxLength))));

            // Đơn vị: danh mục chưa khai bảng quy đổi nên chỉ nhận đơn vị gốc (P3-Q08, KHO-TB-06).
            var unit = Normalize(r.Unit);
            if (item is not null && unit is not null && !string.Equals(unit, item.BaseUnit, StringComparison.OrdinalIgnoreCase))
                errors.Add(($"{path}.Unit", StockErrors.UnitNotConvertible.WithParams(("ItemCode", item.Code), ("Unit", unit), ("BaseUnit", item.BaseUnit))));

            if (errors.Count > before || item is null || r.Quantity is null)
                continue;

            lines.Add(new StockLineInput(
                r.WarehouseId, context.IsTransfer ? r.CounterWarehouseId : null, item.ItemType, item.Id, item.Code, item.Name, item.BaseUnit, item.BaseUnit, r.Quantity.Value,
                lotNo, expiry, seasonId, gradeId, reason));
        }

        // Dòng xuất, điều chuyển: hạn sử dụng lấy từ lô trong kho xuất (VTXK-BR-05) — chỉ để lưu và hiển thị, không là điều kiện.
        if (errors.Count == 0 && context.TakeExpiryFromLot && config.TrackExpiry)
        {
            var dimensions = lines.Where(l => l.WarehouseId is not null).Select(l => new StockDimension(l.WarehouseId!.Value, l.ItemType, l.ItemId, l.LotNo, l.SeasonId, l.GradeId)).Distinct().ToList();
            var expiries = await lookup.FindLotExpiriesAsync(dimensions, ct);
            for (var i = 0; i < lines.Count; i++)
            {
                var l = lines[i];
                if (l.WarehouseId is { } w && expiries.TryGetValue(new StockDimension(w, l.ItemType, l.ItemId, l.LotNo, l.SeasonId, l.GradeId), out var lotExpiry))
                    lines[i] = l with { ExpiryDate = lotExpiry };
            }
        }

        return (lines, errors);
    }

    private static string? Normalize(string? value) => CoreAndSkill.Modules.NongNghiep.Domain.Common.TextNormalizer.NormalizeOptional(value);

    private static void CheckWarehouse(Guid? id, string path, bool required, IReadOnlyDictionary<Guid, WarehouseRef> warehouses, List<(string, Error)> errors, bool physicalOnly = false)
    {
        if (id is null || id == Guid.Empty)
        {
            if (required)
                errors.Add((path, CommonErrors.Required));

            return;
        }

        if (!warehouses.TryGetValue(id.Value, out var warehouse))
            errors.Add((path, StockErrors.WarehouseNotFound));
        else if (!warehouse.IsActive)
            errors.Add((path, StockErrors.WarehouseInactive));
        else if (physicalOnly && warehouse.WarehouseType != WarehouseTypes.Physical)
            errors.Add((path, StockDocumentErrors.WarehouseNotPhysical));
    }

    // Gom dòng xuất theo bộ chiều rồi chuyển các bộ chiều thiếu tồn thành lỗi ở dòng đầu tiên của bộ chiều đó (KHO-AC-02.3, 02.4 — so TỔNG các dòng cùng lô).
    public static async Task AddShortageErrorsAsync(
        IReadOnlyList<StockLineInput> lines, WarehouseConfig config, string itemKind, IStockPosting posting, List<(string, Error)> errors, string fieldPrefix, CancellationToken ct)
    {
        if (config.NegativeAllowed)
            return;

        var quantities = lines
            .Where(l => l.WarehouseId is not null)
            .Select(l => new StockLineQuantity(new StockDimension(l.WarehouseId!.Value, l.ItemType, l.ItemId, l.LotNo, l.SeasonId, l.GradeId), l.ItemCode, l.Quantity))
            .ToList();

        var shortages = await posting.FindShortagesAsync(itemKind, quantities, ct);
        foreach (var shortage in shortages)
        {
            var index = lines.ToList().FindIndex(l => l.WarehouseId == shortage.Dimension.WarehouseId && l.ItemType == shortage.Dimension.ItemType
                && l.ItemId == shortage.Dimension.ItemId && l.LotNo == shortage.Dimension.LotNo && l.SeasonId == shortage.Dimension.SeasonId && l.GradeId == shortage.Dimension.GradeId);

            errors.Add(($"{fieldPrefix}[{Math.Max(index, 0)}].Quantity", StockErrors.Insufficient.WithParams(
                ("ItemCode", shortage.ItemCode),
                ("LotNo", shortage.Dimension.LotNo ?? string.Empty),
                ("Available", StockFormat.Number(shortage.Available)),
                ("Requested", StockFormat.Number(shortage.Requested)))));
        }
    }
}

internal static class StockDocumentCommandRules
{
    public static void AddRules<T>(
        AbstractValidator<T> validator,
        Func<T, string> itemKind,
        Func<T, string> docType,
        Func<T, string?> businessType,
        Func<T, DateOnly?> docDate,
        Func<T, string?> note,
        Func<T, IReadOnlyList<StockLineRequest>?> lines)
    {
        validator.RuleFor(x => docDate(x)).Must(d => d is not null).WithErrorCode(CommonErrors.Required.Code).OverridePropertyName("DocDate");
        validator.RuleFor(x => note(x)).MaximumLength(StockDocument.NoteMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("Note");

        validator.RuleFor(x => lines(x))
            .Must(l => l is { Count: > 0 }).WithErrorCode(CommonErrors.Required.Code)
            .Must(l => l is null || l.Count <= StockDocument.MaxLines).WithErrorCode(CommonErrors.MaxItems.Code)
            .OverridePropertyName("Lines");

        // Loại nghiệp vụ tạo tay theo loại chứng từ (VTNK-BR-02, VTXK-BR-02); phiếu điều chuyển không có loại để chọn. Sửa: để trống = giữ nguyên.
        validator.RuleFor(x => businessType(x))
            .Must((x, b) => b is null || StockDocumentRules.UserBusinessTypes(itemKind(x), docType(x)).Contains(b)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("BusinessType");
    }
}

internal sealed class CreateStockDocumentCommandValidator : AbstractValidator<CreateStockDocumentCommand>
{
    public CreateStockDocumentCommandValidator()
    {
        StockDocumentCommandRules.AddRules(this, x => x.ItemKind, x => x.DocType, x => x.BusinessType, x => x.DocDate, x => x.Note, x => x.Lines);
        AttachmentRules.AddRules(this, x => x.AttachmentIds);
        RuleFor(x => x.BusinessType)
            .Must(b => !string.IsNullOrWhiteSpace(b)).WithErrorCode(CommonErrors.Required.Code)
            .When(x => x.DocType != StockDocTypes.Transfer)
            .OverridePropertyName("BusinessType");
    }
}

internal sealed class UpdateStockDocumentCommandValidator : AbstractValidator<UpdateStockDocumentCommand>
{
    public UpdateStockDocumentCommandValidator()
    {
        StockDocumentCommandRules.AddRules(this, x => x.ItemKind, x => x.DocType, x => x.BusinessType, x => x.DocDate, x => x.Note, x => x.Lines);
        AttachmentRules.AddRules(this, x => x.AttachmentIds);
    }
}

// Phần chung của Thêm và Sửa: đối tượng nhận của phiếu xuất, rồi các dòng. Trả (đối tượng nhận, dòng, lỗi).
internal static class StockDocumentPreparation
{
    public static async Task<(string? RecipientType, Guid? RecipientId, List<StockLineInput> Lines, List<(string, Error)> Errors)> PrepareAsync(
        string itemKind,
        string docType,
        string effectiveBusinessType,
        DateOnly docDate,
        Guid? recipientId,
        IReadOnlyList<StockLineRequest> requests,
        WarehouseConfig config,
        IStockLookup lookup,
        IStockPosting posting,
        CancellationToken ct)
    {
        var errors = new List<(string, Error)>();
        string? recipientType = null;
        Guid? recipient = null;

        // Xuất cấp phát cho nhóm sản xuất bắt buộc đối tượng nhận (VTXK-BR-03, P3-Q14); loại khác không nhận.
        if (docType == StockDocTypes.Issue && effectiveBusinessType == StockBusinessTypes.ToGroup)
        {
            if (recipientId is null || recipientId == Guid.Empty)
            {
                errors.Add(("RecipientId", CommonErrors.Required));
            }
            else if (await lookup.FindProductionGroupNameAsync(recipientId.Value, ct) is null)
            {
                errors.Add(("RecipientId", StockDocumentErrors.RecipientNotFound));
            }
            else
            {
                recipientType = StockRecipientTypes.ProductionGroup;
                recipient = recipientId;
            }
        }

        var context = new StockLineContext(
            itemKind, config, docDate,
            IsReceipt: docType == StockDocTypes.Receipt,
            IsTransfer: docType == StockDocTypes.Transfer,
            RequireWarehouse: true,
            RequireExpiry: true,
            TakeExpiryFromLot: docType != StockDocTypes.Receipt,
            BusinessType: effectiveBusinessType);

        var (lines, lineErrors) = await StockLineResolver.ResolveAsync(requests, context, lookup, ct);
        errors.AddRange(lineErrors);

        // Kiểm tồn sớm (không khoá, không giữ chỗ) cho phiếu xuất, điều chuyển — chỉ khi các dòng đã hợp lệ.
        if (errors.Count == 0 && docType != StockDocTypes.Receipt)
            await StockLineResolver.AddShortageErrorsAsync(lines, config, itemKind, posting, errors, "Lines", ct);

        return (recipientType, recipient, lines, errors);
    }
}

// VTCP-BR-06 — phiếu xuất sinh từ yêu cầu cấp phát: số dòng giữ nguyên, mỗi dòng giữ mặt hàng; kho, lô, số lượng (và mùa vụ — một phần của lô khi theo dõi mùa vụ) sửa được.
internal static class StockRequisitionLock
{
    public static List<(string, Error)> Check(IReadOnlyList<StockDocumentLine> current, IReadOnlyList<StockLineRequest> requested)
    {
        var errors = new List<(string, Error)>();
        if (requested.Count != current.Count)
        {
            errors.Add(("Lines", StockDocumentErrors.RequisitionLinesFixed));
            return errors;
        }

        for (var i = 0; i < current.Count; i++)
        {
            if (requested[i].ItemId != current[i].ItemId || requested[i].ItemType != current[i].ItemType)
                errors.Add(($"Lines[{i}].ItemId", StockDocumentErrors.RequisitionItemFixed));
        }

        return errors;
    }
}

internal sealed class CreateStockDocumentCommandHandler(
    IStockDocumentRepository documents,
    IWarehouseConfigStore configs,
    IStockNumbering numbering,
    IStockLookup lookup,
    IStockPosting posting,
    IDocumentAttachments attachments,
    IAuditTrail audit)
    : IRequestHandler<CreateStockDocumentCommand, Result<StockDocumentCreatedDto>>
{
    public async Task<Result<StockDocumentCreatedDto>> Handle(CreateStockDocumentCommand command, CancellationToken ct)
    {
        var config = (await configs.LoadAsync(command.ItemKind, ct)).Config;
        var businessType = command.DocType == StockDocTypes.Transfer ? StockBusinessTypes.Transfer : command.BusinessType!;

        var (recipientType, recipientId, lines, errors) = await StockDocumentPreparation.PrepareAsync(
            command.ItemKind, command.DocType, businessType, command.DocDate!.Value, command.RecipientId, command.Lines!, config, lookup, posting, ct);

        string? sourceParty = null;
        string? originType = null;
        Guid? originId = null;
        if (command.ItemKind == StockItemKinds.Produce && errors.Count == 0)
        {
            if (command.DocType == StockDocTypes.Receipt)
                (sourceParty, originType, originId) = await ProduceReceiptRules.CheckAsync(businessType, command.SourceParty, command.OriginType, command.OriginId, lines, null, lookup, errors, ct);
            else if (command.DocType == StockDocTypes.Transfer && await ProduceTransferRules.CheckAvailabilityAsync(config, lookup, ct) is { } unavailable)
                return Result.Failure<StockDocumentCreatedDto>(unavailable);
        }

        if (errors.Count > 0)
            return Result.Failure<StockDocumentCreatedDto>(CatalogFailures.At(errors));

        // Số cấp lúc Lưu lần đầu, trong giao dịch của lệnh — không lỗ hổng do mở form rồi bỏ (KHO-AC-03.1y).
        var docNo = await numbering.NextDocNoAsync(command.ItemKind, command.DocType, ct);

        var created = StockDocument.Create(
            command.ItemKind, command.DocType, businessType, docNo, command.DocDate.Value, command.Note, recipientType, recipientId, lines,
            originType: originType, originId: originId, sourceParty: sourceParty);
        if (created.IsFailure)
            return Result.Failure<StockDocumentCreatedDto>(created.Error!);

        var document = created.Value;

        // Tệp đính kèm gắn trong cùng giao dịch lưu phiếu: hỏng tệp nào thì cả lần Lưu hỏng (card document-attachments.md §3).
        var attached = await attachments.ApplyAsync(
            AttachmentOwners.StockDocument, document.Id, AttachmentPurposes.ForStockDocument(command.ItemKind, command.DocType), command.AttachmentIds, [], ct);
        if (attached.IsFailure)
            return Result.Failure<StockDocumentCreatedDto>(attached.Error!);

        var attachmentsSet = document.SetAttachmentFileIds(attached.Value);
        if (attachmentsSet.IsFailure)
            return Result.Failure<StockDocumentCreatedDto>(attachmentsSet.Error!);

        await documents.AddAsync(document, ct);
        audit.Record(CatalogAudit.Of(
            StockDocumentRules.AuditSlug, CatalogAudit.Create, document.Id, document.DocNo, new { docNo = document.DocNo, docType = document.DocType, businessType, lineCount = lines.Count }));
        return Result.Success(new StockDocumentCreatedDto(document.Id, document.DocNo));
    }
}

internal sealed class UpdateStockDocumentCommandHandler(
    IStockDocumentRepository documents,
    IWarehouseConfigStore configs,
    IStockLookup lookup,
    IStockPosting posting,
    IDocumentAttachments attachments,
    IAuditTrail audit)
    : IRequestHandler<UpdateStockDocumentCommand, Result>
{
    public async Task<Result> Handle(UpdateStockDocumentCommand command, CancellationToken ct)
    {
        var document = await documents.FindByIdAsync(command.ItemKind, command.DocType, command.Id, ct);
        if (document is null)
            return Result.Failure(StockDocumentErrors.NotFound);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        documents.SetExpectedVersion(document, version);

        var editable = document.CheckEditable();
        if (editable.IsFailure)
            return editable;

        // Phiếu xuất cấp phát nông hộ sinh từ yêu cầu: loại nghiệp vụ và đối tượng nhận giữ nguyên (card material-issues.md §0).
        var fromRequisition = document.OriginType == StockOriginTypes.Requisition;
        var businessType = fromRequisition || document.DocType == StockDocTypes.Transfer ? document.BusinessType : command.BusinessType ?? document.BusinessType;

        // VTCP-BR-06: phiếu xuất sinh từ yêu cầu cấp phát khi còn Khởi tạo chỉ sửa kho, lô, số lượng — không thêm, xoá dòng, mặt hàng của dòng cố định.
        if (fromRequisition)
        {
            var locked = StockRequisitionLock.Check(document.ActiveLines, command.Lines!);
            if (locked.Count > 0)
                return Result.Failure(CatalogFailures.At(locked));
        }

        string? sourceParty = null;
        var config = (await configs.LoadAsync(command.ItemKind, ct)).Config;
        var (recipientType, recipientId, lines, errors) = await StockDocumentPreparation.PrepareAsync(
            command.ItemKind, command.DocType, businessType, command.DocDate!.Value, fromRequisition ? document.RecipientId : command.RecipientId, command.Lines!, config, lookup, posting, ct);

        if (command.ItemKind == StockItemKinds.Produce && errors.Count == 0)
        {
            if (command.DocType == StockDocTypes.Receipt)
            {
                var wasPurchase = document.BusinessType == StockBusinessTypes.PurchaseIn;
                if (wasPurchase != (businessType == StockBusinessTypes.PurchaseIn))
                {
                    errors.Add(("BusinessType", CommonErrors.Format));
                }
                else
                {
                    var (party, _, _) = await ProduceReceiptRules.CheckAsync(
                        businessType, command.SourceParty, document.OriginType, document.OriginId, lines, document.Id, lookup, errors, ct);
                    sourceParty = party;
                }
            }
            else if (command.DocType == StockDocTypes.Transfer && await ProduceTransferRules.CheckAvailabilityAsync(config, lookup, ct) is { } unavailable)
            {
                return Result.Failure(unavailable);
            }
        }

        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        if (fromRequisition)
        {
            recipientType = document.RecipientType;
            recipientId = document.RecipientId;
        }

        var updated = document.UpdateDraft(fromRequisition ? null : command.BusinessType, command.DocDate.Value, command.Note, recipientType, recipientId, lines);
        if (updated.IsFailure)
            return updated;

        if (command.ItemKind == StockItemKinds.Produce && command.DocType == StockDocTypes.Receipt)
        {
            var party = document.SetSourceParty(sourceParty);
            if (party.IsFailure)
                return party;
        }

        // Vắng `attachmentIds` = giữ nguyên danh sách tệp, `[]` = gỡ hết (card document-attachments.md §3). Phiếu đã qua CheckEditable nên không còn khoá.
        var attached = await attachments.ApplyAsync(
            AttachmentOwners.StockDocument, document.Id, AttachmentPurposes.ForStockDocument(command.ItemKind, command.DocType), command.AttachmentIds, document.AttachmentFileIds, ct);
        if (attached.IsFailure)
            return Result.Failure(attached.Error!);

        var attachmentsSet = document.SetAttachmentFileIds(attached.Value);
        if (attachmentsSet.IsFailure)
            return attachmentsSet;

        audit.Record(CatalogAudit.Of(
            StockDocumentRules.AuditSlug, CatalogAudit.Update, document.Id, document.DocNo, new { docNo = document.DocNo, docType = document.DocType, lineCount = lines.Count }));
        return Result.Success();
    }
}

internal sealed class DeleteStockDocumentCommandHandler(IStockDocumentRepository documents, IAuditTrail audit) : IRequestHandler<DeleteStockDocumentCommand, Result>
{
    public async Task<Result> Handle(DeleteStockDocumentCommand command, CancellationToken ct)
    {
        var document = await documents.FindByIdAsync(command.ItemKind, command.DocType, command.Id, ct);
        if (document is null)
            return Result.Failure(StockDocumentErrors.NotFound);

        var removed = document.Remove();
        if (removed.IsFailure)
            return removed;

        audit.Record(CatalogAudit.Of(StockDocumentRules.AuditSlug, CatalogAudit.Delete, document.Id, document.DocNo, new { docNo = document.DocNo, docType = document.DocType }));
        return Result.Success();
    }
}

internal sealed class PostStockDocumentCommandHandler(IStockPosting posting) : IRequestHandler<PostStockDocumentCommand, Result<PostedDocumentResult>>
{
    public Task<Result<PostedDocumentResult>> Handle(PostStockDocumentCommand command, CancellationToken ct)
        => posting.PostAsync(command.ItemKind, command.Id, command.DocType, ct);
}

internal sealed class GetStockDocumentsListQueryValidator : OrgListQueryValidator<GetStockDocumentsListQuery>
{
    public GetStockDocumentsListQueryValidator()
        : base(StockDocumentRules.SortByAllowlist)
    {
        RuleFor(x => x.BusinessType!)
            .Must((q, values) => values is null || values.All(v => StockDocumentRules.FilterBusinessTypes(q.ItemKind, q.DocType).Contains(v?.Trim().ToUpperInvariant() ?? string.Empty)))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("BusinessType");

        RuleFor(x => x.Status!)
            .Must(values => values is null || values.All(v => StockDocStatuses.All.Contains(v?.Trim().ToUpperInvariant() ?? string.Empty)))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Status");

        RuleFor(x => x.DocDateTo)
            .Must((model, value) => value is null || model.DocDateFrom is not { } start || start <= value).WithErrorCode(CommonErrors.DateRangeInvalid.Code)
            .OverridePropertyName("DocDateTo");
    }
}

internal sealed class GetStockDocumentsListQueryHandler(IStockDocumentQueryService documents)
    : IRequestHandler<GetStockDocumentsListQuery, Result<PagedList<StockDocumentDto>>>
{
    public async Task<Result<PagedList<StockDocumentDto>>> Handle(GetStockDocumentsListQuery query, CancellationToken ct)
    {
        static IReadOnlyList<string> Normalize(IReadOnlyList<string>? values) => values is null ? [] : [.. values.Select(v => v.Trim().ToUpperInvariant()).Distinct()];

        return Result.Success(await documents.SearchAsync(
            new StockDocumentSearchCriteria(
                query.ItemKind, query.DocType, query.Page, query.PageSize, query.SortBy ?? StockDocumentRules.DefaultSortBy, query.SortDescending, query.SearchText,
                Normalize(query.BusinessType), Normalize(query.Status), query.DocDateFrom, query.DocDateTo, query.IsSystemGenerated, query.WarehouseId),
            ct));
    }
}

internal sealed class GetStockDocumentByIdQueryHandler(IStockDocumentQueryService documents) : IRequestHandler<GetStockDocumentByIdQuery, Result<StockDocumentDto>>
{
    public async Task<Result<StockDocumentDto>> Handle(GetStockDocumentByIdQuery query, CancellationToken ct)
    {
        var document = await documents.FindByIdAsync(query.ItemKind, query.DocType, query.Id, ct);
        return document is null ? Result.Failure<StockDocumentDto>(StockDocumentErrors.NotFound) : Result.Success(document);
    }
}
