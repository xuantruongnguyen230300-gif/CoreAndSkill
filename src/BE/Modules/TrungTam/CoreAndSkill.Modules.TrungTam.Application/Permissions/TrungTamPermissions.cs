namespace CoreAndSkill.Modules.TrungTam.Application.Permissions;

// Hằng số CHUỖI của khoá quyền do module Trung tâm khai — cùng khuôn CorePermissions của Core
// (docs/quy-uoc/be-api-controller.md §4.3). Mỗi hằng số PHẢI khớp đúng chuỗi một dòng core.permission.code; nguồn thao tác là mục
// *Quyền* của từng spec/trung-tam-day-them/<menu>/business-rules.md. Một tài nguyên là MỘT MÀN HÌNH, mã là
// `trung-tam.<tài nguyên>.<thao tác>` (ADR-0167 quyết định 1, 5; ADR-0159 quyết định 1–3). Khoá dòng seed ở migration
// SeedKhoaQuyenTrungTam lấy từ đúng danh mục này (TrungTamPermissionCatalogSource) — đối chiếu hai chiều là luật B9, hiện do review canh.
public static class TrungTamResourceKeys
{
    public const string Students = "trung-tam.students";
    public const string Teachers = "trung-tam.teachers";
    public const string Subjects = "trung-tam.subjects";
    public const string Classes = "trung-tam.classes";
    public const string Enrollments = "trung-tam.enrollments";
    public const string Attendance = "trung-tam.attendance";
    public const string Receivables = "trung-tam.receivables";
    public const string Payments = "trung-tam.payments";
}

public static class TrungTamPermissions
{
    public const string StudentsRead = "trung-tam.students.read";
    public const string StudentsCreate = "trung-tam.students.create";
    public const string StudentsUpdate = "trung-tam.students.update";
    public const string StudentsDelete = "trung-tam.students.delete";
    public const string StudentsExport = "trung-tam.students.export";
    public const string StudentsImport = "trung-tam.students.import";
    public const string TeachersRead = "trung-tam.teachers.read";
    public const string TeachersCreate = "trung-tam.teachers.create";
    public const string TeachersUpdate = "trung-tam.teachers.update";
    public const string TeachersDelete = "trung-tam.teachers.delete";
    public const string TeachersImport = "trung-tam.teachers.import";
    public const string SubjectsRead = "trung-tam.subjects.read";
    public const string SubjectsCreate = "trung-tam.subjects.create";
    public const string SubjectsUpdate = "trung-tam.subjects.update";
    public const string SubjectsDelete = "trung-tam.subjects.delete";
    public const string SubjectsImport = "trung-tam.subjects.import";
    public const string ClassesRead = "trung-tam.classes.read";
    public const string ClassesCreate = "trung-tam.classes.create";
    public const string ClassesUpdate = "trung-tam.classes.update";
    public const string ClassesDelete = "trung-tam.classes.delete";
    public const string ClassesExport = "trung-tam.classes.export";
    public const string ClassesSetFee = "trung-tam.classes.set-fee";
    public const string EnrollmentsRead = "trung-tam.enrollments.read";
    public const string EnrollmentsCreate = "trung-tam.enrollments.create";
    public const string EnrollmentsUpdate = "trung-tam.enrollments.update";
    public const string EnrollmentsDelete = "trung-tam.enrollments.delete";
    public const string AttendanceRead = "trung-tam.attendance.read";
    public const string AttendanceCreate = "trung-tam.attendance.create";
    public const string AttendanceUpdate = "trung-tam.attendance.update";
    public const string ReceivablesRead = "trung-tam.receivables.read";
    public const string ReceivablesCreate = "trung-tam.receivables.create";
    public const string ReceivablesUpdate = "trung-tam.receivables.update";
    public const string ReceivablesDelete = "trung-tam.receivables.delete";
    public const string ReceivablesExport = "trung-tam.receivables.export";
    public const string ReceivablesMarkPaid = "trung-tam.receivables.mark-paid";
    public const string PaymentsRead = "trung-tam.payments.read";
    public const string PaymentsCreate = "trung-tam.payments.create";
    public const string PaymentsDelete = "trung-tam.payments.delete";
}
