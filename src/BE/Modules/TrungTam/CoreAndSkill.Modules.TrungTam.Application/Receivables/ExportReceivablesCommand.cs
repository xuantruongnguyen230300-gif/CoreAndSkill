using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Application.Tabular;
using CoreAndSkill.Modules.TrungTam.Application.Exports;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// GET /api/v1/trung-tam/receivables/export — xuất danh sách nợ; khuôn ở docs/contracts/exports.md §1, card docs/contracts/du-an/receivables.md. Nhận
// CÙNG tham số lọc và sắp xếp với GetReceivablesListQuery, trừ Page/PageSize (xuất là xuất cả tập), thêm Format và Columns. KHÔNG có `ids` (spec màn
// 42 — không chọn dòng). Vắng SortBy thì theo tháng giảm dần, như danh sách. ICommand vì xuất ghi một dòng nhật ký trong giao dịch của lệnh (ADR-0066).
public sealed record ExportReceivablesCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    DateOnly? Month = null,
    Guid? ClassId = null,
    Guid? StudentId = null,
    string? Status = null,
    IReadOnlyList<string>? Columns = null) : ICommand<ExportFile>;

// Bảng cột xuất của khoản phải thu — đúng các cột của danh sách (spec màn 42), theo thứ tự lưới. Tệp bằng TIẾNG VIỆT cả tiêu đề lẫn giá trị
// (ViExportText): tiêu đề là nhãn cột của màn, tháng MM/yyyy, trạng thái là nhãn (Chưa đóng · Đóng một phần · Đã đóng đủ). Tiền là số nguyên đồng
// không phân cách (ReceivableRules.Money) để bảng tính đọc được là số — ba cột tiền khai TabularColumnFormat.Number nên `.xlsx` ghi ô số, cộng được. Mã tham chiếu định dạng văn bản. Khoá cột `columns` trên dây vẫn là khoá kỹ thuật.
internal static class ReceivableExport
{
    public static readonly ExportDefinition<ReceivableDto> Definition = new(
        "danh-sach-no",
        TrungTamAuditActions.ReceivableExport,
        TrungTamAuditActions.ReceivableTarget,
        new ExportColumn<ReceivableDto>("studentName", "Học sinh", r => r.StudentName),
        new ExportColumn<ReceivableDto>("className", "Lớp", r => r.ClassName),
        new ExportColumn<ReceivableDto>("billingMonth", "Tháng", r => ViExportText.Month(r.BillingMonth)),
        new ExportColumn<ReceivableDto>("amount", "Phải thu", r => ReceivableRules.Money(r.Amount), TabularColumnFormat.Number),
        new ExportColumn<ReceivableDto>("paid", "Đã thu", r => ReceivableRules.Money(r.Paid), TabularColumnFormat.Number),
        new ExportColumn<ReceivableDto>("remaining", "Còn nợ", r => ReceivableRules.Money(r.Remaining), TabularColumnFormat.Number),
        new ExportColumn<ReceivableDto>("status", "Trạng thái", r => ViExportText.ReceivableStatus(r.Status)),
        new ExportColumn<ReceivableDto>("referenceCode", "Mã tham chiếu", r => r.ReferenceCode, TabularColumnFormat.Text));
}
