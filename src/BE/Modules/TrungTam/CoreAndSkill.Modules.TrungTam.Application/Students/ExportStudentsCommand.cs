using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Application.Tabular;
using CoreAndSkill.Modules.TrungTam.Application.Exports;
using CoreAndSkill.Modules.TrungTam.Application.Receivables;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// GET /api/v1/trung-tam/students/export — khuôn ở docs/contracts/exports.md §1, card docs/contracts/du-an/students.md. Nhận CÙNG tham số lọc và
// sắp xếp với GetStudentsListQuery, trừ Page/PageSize (xuất là xuất cả tập), thêm Format và Columns. KHÔNG có `ids`: màn không chọn dòng để xuất
// (spec màn 40 — không bySelection).
//
// Là ICommand (không phải IQuery) có chủ đích: xuất GHI một dòng nhật ký, nên phải nằm trong giao dịch của TransactionBehavior (ADR-0066).
public sealed record ExportStudentsCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Status = null,
    IReadOnlyList<string>? Columns = null) : ICommand<ExportFile>;

// Bảng cột xuất của học sinh — đúng các cột của danh sách (spec màn 40), theo thứ tự lưới. Tệp bằng TIẾNG VIỆT cả tiêu đề lẫn giá trị
// (ViExportText): tiêu đề là nhãn cột của màn, ngày dd/MM/yyyy, trạng thái là nhãn (Đang học · Bảo lưu · Nghỉ). Khoá cột `columns` trên dây vẫn là
// khoá kỹ thuật ổn định. SĐT phụ huynh định dạng văn bản để bảng tính không làm mất số 0 đầu.
internal static class StudentExport
{
    public static readonly ExportDefinition<StudentDto> Definition = new(
        "hoc-sinh",
        TrungTamAuditActions.StudentExport,
        TrungTamAuditActions.StudentTarget,
        new ExportColumn<StudentDto>("fullName", "Họ tên", s => s.FullName),
        new ExportColumn<StudentDto>("birthDate", "Ngày sinh", s => ViExportText.Date(s.BirthDate)),
        new ExportColumn<StudentDto>("schoolClass", "Lớp phổ thông", s => s.SchoolClass),
        new ExportColumn<StudentDto>("parentName", "Phụ huynh", s => s.ParentName),
        new ExportColumn<StudentDto>(
            "parentPhone", "SĐT phụ huynh", s => s.ParentPhone, TabularColumnFormat.Text),
        new ExportColumn<StudentDto>("status", "Trạng thái", s => ViExportText.StudentStatus(s.Status)),
        new ExportColumn<StudentDto>("note", "Ghi chú", s => s.Note));
}
