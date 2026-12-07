using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Modules.TrungTam.Application.Exports;
using CoreAndSkill.Modules.TrungTam.Application.Receivables;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// GET /api/v1/trung-tam/classes/export — khuôn ở docs/contracts/exports.md §1, card docs/contracts/du-an/classes.md. Nhận CÙNG tham số lọc và sắp xếp
// với GetClassesListQuery (chỉ `searchText`), trừ Page/PageSize, thêm Format và Columns. KHÔNG có `ids` (spec màn 41 — không bySelection).
// ICommand vì xuất ghi một dòng nhật ký trong giao dịch của lệnh (ADR-0066).
public sealed record ExportClassesCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    IReadOnlyList<string>? Columns = null) : ICommand<ExportFile>;

// Bảng cột xuất của lớp — đúng các cột của danh sách (spec màn 41), theo thứ tự lưới. Tệp bằng TIẾNG VIỆT cả tiêu đề lẫn giá trị (ViExportText):
// tiêu đề là nhãn cột của màn, ngày dd/MM/yyyy. Lịch học là các dòng "<thứ> <bắt đầu>-<kết thúc>" nối bằng "; ", thứ viết tắt T2…T7, CN. Khoá cột
// `columns` trên dây vẫn là khoá kỹ thuật ổn định.
internal static class ClassExport
{
    public static readonly ExportDefinition<ClassDto> Definition = new(
        "lop-hoc",
        TrungTamAuditActions.ClassExport,
        TrungTamAuditActions.ClassTarget,
        new ExportColumn<ClassDto>("name", "Tên lớp", c => c.Name),
        new ExportColumn<ClassDto>("subjectName", "Môn", c => c.SubjectName),
        new ExportColumn<ClassDto>("teacherName", "Giáo viên", c => c.TeacherName),
        new ExportColumn<ClassDto>("schedule", "Lịch học", c => ScheduleText(c.Schedules)),
        new ExportColumn<ClassDto>("startDate", "Ngày bắt đầu", c => ViExportText.Date(c.StartDate)),
        new ExportColumn<ClassDto>("endDate", "Ngày kết thúc", c => ViExportText.Date(c.EndDate)));

    // Rỗng khi lớp chưa xếp lịch (LH-BR-02). Thứ ngoài 1..7 không thể có (validator của lệnh tạo / sửa chặn) nên không xử lý riêng.
    internal static string? ScheduleText(IReadOnlyList<ClassScheduleDto> schedules)
        => schedules.Count == 0
            ? null
            : string.Join("; ", schedules.Select(s => $"{ViExportText.DayOfWeek(s.DayOfWeek)} {s.StartTime}-{s.EndTime}"));
}
