using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Files;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Application.Attachments;

// Tệp đính kèm của chứng từ kho và phiếu thu mua — docs/contracts/du-an/document-attachments.md; ADR-0183, ADR-0184. Mười một loại chứng từ dùng cơ chế tệp của Core nguyên trạng: FE tải lên `/api/v1/core/files` với purpose của loại, handler gắn qua
// IFileAttachment trong cùng giao dịch lưu chứng từ, danh sách id nằm ở cột `attachment_file_ids` của bản ghi chủ.

// Mô tả một tệp trên dây — đúng bốn field của docs/contracts/files.md §1.
public sealed record AttachmentDto(Guid Id, string OriginalName, string ContentType, long SizeBytes);

public static class AttachmentErrors
{
    // Tệp tải lên với purpose khác purpose của loại chứng từ đang lưu. FE không sinh được lỗi này nếu gửi đúng purpose (card §3).
    public static readonly Error PurposeMismatch = new(
        "NONGNGHIEP.ATTACHMENT.PURPOSE_MISMATCH", "Tệp không thuộc loại chứng từ này.", ErrorType.Validation);
}

// Khoá `owner_table` của bốn bảng chủ — chuỗi `schema.table` mà checker khai và IFileAttachment ghi vào `core.file.owner_table`.
public static class AttachmentOwners
{
    public const string StockDocument = "nong_nghiep.stock_document";

    public const string Stocktake = "nong_nghiep.stocktake";

    public const string OpeningBalance = "nong_nghiep.opening_balance";

    public const string PurchaseOrder = "nong_nghiep.purchase_order";
}

// Mười một purpose, mỗi loại chứng từ một purpose (card §1), cùng một bộ kiểu tệp (ADR-0184).
public static class AttachmentPurposes
{
    public const string MaterialReceipt = "nong-nghiep-material-receipt";
    public const string MaterialIssue = "nong-nghiep-material-issue";
    public const string MaterialTransfer = "nong-nghiep-material-transfer";
    public const string MaterialStocktake = "nong-nghiep-material-stocktake";
    public const string MaterialOpeningStock = "nong-nghiep-material-opening-stock";
    public const string ProduceReceipt = "nong-nghiep-produce-receipt";
    public const string ProduceIssue = "nong-nghiep-produce-issue";
    public const string ProduceTransfer = "nong-nghiep-produce-transfer";
    public const string ProduceStocktake = "nong-nghiep-produce-stocktake";
    public const string ProduceOpeningStock = "nong-nghiep-produce-opening-stock";
    public const string PurchaseOrder = "nong-nghiep-purchase-order";

    // 50 MB mỗi tệp (card §1) — trần chung của host (`Core:File:MaxUploadMb`) phải >= giá trị này.
    public const long MaxBytes = 52_428_800;

    // Purpose của chứng từ kho theo (loại hàng, loại phiếu); null chỉ khi bộ đôi không phải loại chứng từ kho nào.
    public static string? ForStockDocument(string itemKind, string docType) => (itemKind, docType) switch
    {
        (StockItemKinds.Material, StockDocTypes.Receipt) => MaterialReceipt,
        (StockItemKinds.Material, StockDocTypes.Issue) => MaterialIssue,
        (StockItemKinds.Material, StockDocTypes.Transfer) => MaterialTransfer,
        (StockItemKinds.Produce, StockDocTypes.Receipt) => ProduceReceipt,
        (StockItemKinds.Produce, StockDocTypes.Issue) => ProduceIssue,
        (StockItemKinds.Produce, StockDocTypes.Transfer) => ProduceTransfer,
        _ => null,
    };

    public static string? ForStocktake(string itemKind) => itemKind switch
    {
        StockItemKinds.Material => MaterialStocktake,
        StockItemKinds.Produce => ProduceStocktake,
        _ => null,
    };

    public static string? ForOpeningStock(string itemKind) => itemKind switch
    {
        StockItemKinds.Material => MaterialOpeningStock,
        StockItemKinds.Produce => ProduceOpeningStock,
        _ => null,
    };
}

// Cửa duy nhất của handler và dịch vụ truy vấn tới tệp của Core (ADR-0183 quyết định 5): chỉ ĐỌC `StoredFile` qua IFileRepository.FindByIdAsync, đổi chủ chỉ qua IFileAttachment — không AttachTo, Remove, AddAsync.
public interface IDocumentAttachments
{
    // Tính danh sách tệp mới của chứng từ từ `requested` (null = giữ nguyên `current`, không đụng tệp nào) và gắn các tệp MỚI vào chứng từ `ownerId`. Thất bại ở bất kỳ tệp nào là lỗi `CORE.VALIDATION.FAILED` với `fieldErrors`
    // khoá `AttachmentIds[n]` — người gọi trả nguyên lỗi để cả lần Lưu hỏng (giao dịch của lệnh không commit, không tệp nào được gắn). `purpose` null nghĩa là loại chứng từ không có tệp: chỉ nhận danh sách rỗng.
    Task<Result<IReadOnlyList<Guid>>> ApplyAsync(
        string ownerTable, Guid ownerId, string? purpose, IReadOnlyList<Guid?>? requested, IReadOnlyList<Guid> current, CancellationToken ct);

    // Mô tả các tệp theo thứ tự của `ids`; tệp không còn ở Core thì bỏ qua, không lỗi.
    Task<IReadOnlyList<AttachmentDto>> DescribeAsync(IReadOnlyList<Guid> ids, CancellationToken ct);
}

// Hiện thực mặc định — public ở Application (không dính EF) theo khuôn HouseholdScope; đăng ký ở Infrastructure.
public sealed class DocumentAttachments(IFileRepository files, IFileAttachment attachment) : IDocumentAttachments
{
    private const string FieldName = "AttachmentIds";

    public async Task<Result<IReadOnlyList<Guid>>> ApplyAsync(
        string ownerTable, Guid ownerId, string? purpose, IReadOnlyList<Guid?>? requested, IReadOnlyList<Guid> current, CancellationToken ct)
    {
        if (requested is null)
            return Result.Success<IReadOnlyList<Guid>>([.. current]);

        // Hình dạng đã qua validator (AttachmentRules): ở đây chỉ phòng thủ — một phần tử rỗng hay quá giới hạn không bao giờ tới được lệnh gắn.
        if (requested.Count > AttachmentFiles.MaxFiles || requested.Any(id => id is null || id == Guid.Empty) || (purpose is null && requested.Count > 0))
            return Result.Failure<IReadOnlyList<Guid>>(CatalogFailures.At(FieldName, CommonErrors.Format));

        var ids = requested.Select(id => id!.Value).ToList();
        var existing = current.ToHashSet();
        var errors = new List<(string, Error)>();

        for (var index = 0; index < ids.Count; index++)
        {
            if (existing.Contains(ids[index]))
                continue;

            // Gắn TRƯỚC khi đọc purpose: tệp của người khác (chưa gắn, hay gắn vào bản ghi người gọi không sửa được) ra NOT_FOUND như nhau, không lộ nó có tồn tại với purpose nào.
            var attached = await attachment.AttachAsync(ids[index], ownerTable, ownerId, ct);
            if (attached.IsFailure)
            {
                errors.Add(($"{FieldName}[{index}]", attached.Error!));
                continue;
            }

            var file = await files.FindByIdAsync(ids[index], ct);
            if (file is null || !string.Equals(file.Purpose, purpose, StringComparison.Ordinal))
                errors.Add(($"{FieldName}[{index}]", AttachmentErrors.PurposeMismatch));
        }

        return errors.Count > 0
            ? Result.Failure<IReadOnlyList<Guid>>(CatalogFailures.At(errors))
            : Result.Success<IReadOnlyList<Guid>>(ids);
    }

    public async Task<IReadOnlyList<AttachmentDto>> DescribeAsync(IReadOnlyList<Guid> ids, CancellationToken ct)
    {
        var described = new List<AttachmentDto>(ids.Count);
        foreach (var id in ids)
        {
            var file = await files.FindByIdAsync(id, ct);
            if (file is not null)
                described.Add(new AttachmentDto(file.Id, file.OriginalName, file.ContentType, file.SizeBytes));
        }

        return described;
    }
}

// Luật hình dạng của `attachmentIds` trong thân POST/PUT (card §3) — dùng chung bốn nhóm chứng từ. Mã lấy từ catalog của Core; lỗi vào khoá `AttachmentIds` (cả danh sách) hay `AttachmentIds[n]` (một phần tử).
internal static class AttachmentRules
{
    public static void AddRules<T>(AbstractValidator<T> validator, Func<T, IReadOnlyList<Guid?>?> ids)
    {
        // Một luật trên cả danh sách (không RuleForEach): quá 5 id và trùng id báo ở khoá của danh sách, phần tử hỏng báo ở khoá của chính nó.
        validator.RuleFor(x => ids(x)!)
            .MaximumItems(AttachmentFiles.MaxFiles)
            .Must(list => list is null || !HasDuplicate(list)).WithErrorCode(CommonErrors.DuplicateItems.Code)
            .OverridePropertyName(FieldName);

        validator.RuleForEach(x => ids(x)!)
            .Must(id => id is { } value && value != Guid.Empty).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName(FieldName);
    }

    private const string FieldName = "AttachmentIds";

    // Chỉ id hợp lệ mới tính trùng — hai phần tử null/rỗng đã bị luật phần tử báo FORMAT, không báo thêm DUPLICATE_ITEMS.
    private static bool HasDuplicate(IReadOnlyList<Guid?> list)
    {
        var real = list.Where(id => id is { } value && value != Guid.Empty).ToList();
        return real.Distinct().Count() != real.Count;
    }
}
