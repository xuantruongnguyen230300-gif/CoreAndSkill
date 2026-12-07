using CoreAndSkill.Core.Application.Files;
using CoreAndSkill.Modules.NongNghiep.Application.Attachments;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Attachments;

// Mười một purpose của module — docs/contracts/du-an/document-attachments.md §1; ADR-0184 quyết định 1, 3. Mỗi loại chứng từ một purpose, mọi purpose dùng CHUNG một bộ kiểu, mỗi tệp tối đa 50 MB; kiểu xét theo NỘI DUNG
// do FileContentDetector của Core xác định (không theo đuôi): `jpeg` nghĩa là image/jpeg nên đuôi .jpg lẫn .jpeg đều nhận. Không nhận `.doc` (Core không nhận diện, người dùng chốt 2026-12-02), tệp nén (ADR-0050). `csv` chỉ được nhận khi tên tệp kết thúc `.csv` (Core dùng đuôi để tách text/csv khỏi text/plain; text/plain không nằm trong bộ).
internal sealed class NongNghiepFilePurposeSource : IFilePurposeSource
{
    // Bộ kiểu chung của mọi purpose — nơi DUY NHẤT khai kiểu tệp (bộ này có thể đổi sau; ADR-0184 *Rút lui nếu sai*).
    private static readonly string[] CommonContentTypes =
    [
        FileContentDetector.Pdf, FileContentDetector.Docx, FileContentDetector.Xlsx, FileContentDetector.Csv, FileContentDetector.Png, FileContentDetector.Jpeg,
    ];

    private static readonly IReadOnlyCollection<FilePurposeDefinition> Purposes =
    [
        Of(AttachmentPurposes.MaterialReceipt),
        Of(AttachmentPurposes.MaterialIssue),
        Of(AttachmentPurposes.MaterialTransfer),
        Of(AttachmentPurposes.MaterialStocktake),
        Of(AttachmentPurposes.MaterialOpeningStock),
        Of(AttachmentPurposes.ProduceReceipt),
        Of(AttachmentPurposes.ProduceIssue),
        Of(AttachmentPurposes.ProduceTransfer),
        Of(AttachmentPurposes.ProduceStocktake),
        Of(AttachmentPurposes.ProduceOpeningStock),
        Of(AttachmentPurposes.PurchaseOrder),
    ];

    public IReadOnlyCollection<FilePurposeDefinition> GetPurposes() => Purposes;

    private static FilePurposeDefinition Of(string key) => new(key, CommonContentTypes, AttachmentPurposes.MaxBytes);
}
