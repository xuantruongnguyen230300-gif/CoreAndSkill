using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

// Catalog lỗi của handler/validator giáo viên — card docs/contracts/du-an/teachers.md. Khuôn TRUNGTAM.<TÀI NGUYÊN>.<LÝ DO>.
public static class TeacherErrors
{
    public static readonly Error NotFound = new(
        "TRUNGTAM.TEACHER.NOT_FOUND", "Không tìm thấy giáo viên.", ErrorType.NotFound);

    // Một id trong subjectIds không phải môn của trung tâm này (không có, hoặc đã xoá) — id trong payload nên BusinessRule
    // (be-cqrs-handler.md §3.2). Không messageParams.
    public static readonly Error SubjectNotFound = new(
        "TRUNGTAM.TEACHER.SUBJECT_NOT_FOUND", "Có môn dạy không tồn tại trong danh mục môn học.", ErrorType.BusinessRule);

    // Ba lỗi của ĐƯỜNG NHẬP (GV-BR-07, Q-47) — chỉ xuất hiện ở cột Lỗi của tệp dòng lỗi, không bao giờ ở response HTTP. messageParams `Names`: tên môn trong ô,
    // đúng chữ người dùng gõ, nối ", ". GV-TB-01: tên không có môn nào (hoặc môn đã xoá).
    public static readonly Error ImportSubjectNotFound = new(
        "TRUNGTAM.TEACHER.IMPORT_SUBJECT_NOT_FOUND",
        "Môn dạy không tồn tại: {Names}. Thêm môn ở màn Môn học trước rồi nhập lại.",
        ErrorType.BusinessRule);

    // GV-TB-02: tên khớp từ hai môn — không tự chọn một môn.
    public static readonly Error ImportSubjectAmbiguous = new(
        "TRUNGTAM.TEACHER.IMPORT_SUBJECT_AMBIGUOUS",
        "Có nhiều môn trùng tên nên không xác định được môn nào: {Names}. Đổi tên một trong các môn trùng rồi nhập lại.",
        ErrorType.BusinessRule);

    // GV-TB-03: một môn ghi hai lần trong ô Môn dạy (kể cả khác hoa/thường).
    public static readonly Error ImportSubjectRepeated = new(
        "TRUNGTAM.TEACHER.IMPORT_SUBJECT_REPEATED",
        "Môn dạy ghi lặp: {Names}.",
        ErrorType.BusinessRule);

    // GV-BR-04 / CH-TB-06. messageParams: Name (họ tên), ClassCount (tổng số lớp giáo viên đang phụ trách), ClassNames (tối đa
    // TeacherRules.MaxClassNamesInUseMessage tên lớp đầu theo thứ tự tên, nối ", ").
    public static readonly Error InUse = new(
        "TRUNGTAM.TEACHER.IN_USE",
        "Giáo viên {Name} đang phụ trách {ClassCount} lớp ({ClassNames}) nên không xoá được.",
        ErrorType.BusinessRule);
}
