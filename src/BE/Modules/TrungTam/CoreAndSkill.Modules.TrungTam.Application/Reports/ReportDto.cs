namespace CoreAndSkill.Modules.TrungTam.Application.Reports;

// Tổng quan của trang chủ doanh thu (TC-US-01…05), đọc MỘT lượt trong một giao dịch chỉ đọc. Month: ngày ĐẦU tháng đã dùng. StudyingStudents: học sinh
// trạng thái Đang học HIỆN TẠI (BC-BR-02, Q-56) — không theo Month. Subjects: MỌI môn chưa xoá (kể cả môn chưa thu đồng nào), theo tên (core.vi_vn) rồi id. Months: đúng 12 phần tử tăng dần, phần tử cuối là Month (cửa sổ trượt, Q-60).
// PaidBySubject: đã thu của Month theo môn HIỆN TẠI của lớp (Q-61), chỉ phần > 0. TopClassesByPaid: tối đa 10 lớp đã thu > 0 của Month (Q-62).
public sealed record ReportOverviewDto(
    DateOnly Month,
    int StudyingStudents,
    IReadOnlyList<ReportMonthDto> Months,
    IReadOnlyList<ReportSubjectPaidDto> PaidBySubject,
    IReadOnlyList<ReportClassPaidDto> TopClassesByPaid,
    IReadOnlyList<ReportSubjectDto> Subjects);

// Một tháng của cửa sổ 12 tháng. Ba số tiền theo BC-BR-04 (tháng học phí, không theo ngày thu); tháng chưa có khoản nào: 0 · 0 · 0. AttendancePresent,
// AttendanceTotal: số lượt Có mặt và tổng lượt điểm danh của mọi lớp có buổi trong tháng (BC-BR-05, gộp theo lượt — Q-57). AttendanceRate = tỉ lệ 0..1,
// null khi AttendanceTotal = 0 ("chưa có dữ liệu", khác 0%).
public sealed record ReportMonthDto(
    DateOnly Month,
    decimal ReceivableAmount,
    decimal ReceivablePaid,
    decimal ReceivableRemaining,
    int AttendancePresent,
    int AttendanceTotal,
    decimal? AttendanceRate);

public sealed record ReportSubjectPaidDto(Guid SubjectId, string SubjectName, decimal Paid);

public sealed record ReportClassPaidDto(Guid ClassId, string ClassName, Guid SubjectId, string SubjectName, decimal Paid);

// Một môn chưa xoá của đơn vị — để FE gán màu môn theo thứ tự ổn định (spec màn 43). Chỉ id và tên; không theo tháng.
public sealed record ReportSubjectDto(Guid SubjectId, string SubjectName);
