using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// Catalog lỗi của handler lớp học — card docs/contracts/du-an/classes.md. Khuôn TRUNGTAM.<TÀI NGUYÊN>.<LÝ DO>.
// Mã lỗi từng trường (ngày kết thúc, giờ, lịch trùng…) nằm ở ClassDomainErrors và chỉ đi trong fieldErrors của CORE.VALIDATION.FAILED.
public static class ClassErrors
{
    public static readonly Error NotFound = new(
        "TRUNGTAM.CLASS.NOT_FOUND", "Không tìm thấy lớp học.", ErrorType.NotFound);

    // Id trong payload không phải môn / giáo viên của trung tâm này (không có, hoặc đã xoá) — id trong payload nên BusinessRule
    // (be-cqrs-handler.md §3.2). Không messageParams.
    public static readonly Error SubjectNotFound = new(
        "TRUNGTAM.CLASS.SUBJECT_NOT_FOUND", "Môn học của lớp không tồn tại trong danh mục môn học.", ErrorType.BusinessRule);

    public static readonly Error TeacherNotFound = new(
        "TRUNGTAM.CLASS.TEACHER_NOT_FOUND", "Giáo viên của lớp không tồn tại.", ErrorType.BusinessRule);

    // GV-BR-02, LH-AC-01.9: giáo viên Đã nghỉ không được chọn cho lớp mới. Khi sửa, giữ nguyên giáo viên hiện tại (dù đã nghỉ) là hợp lệ;
    // chỉ ĐỔI sang một giáo viên đã nghỉ mới bị chặn.
    public static readonly Error TeacherInactive = new(
        "TRUNGTAM.CLASS.TEACHER_INACTIVE", "Giáo viên đã nghỉ nên không chọn được cho lớp.", ErrorType.BusinessRule);

    // LH-BR-08 / CH-TB-06. messageParams: Name (tên lớp), EnrollmentCount (số lượt ghi danh của lớp).
    public static readonly Error InUse = new(
        "TRUNGTAM.CLASS.IN_USE", "Lớp {Name} đã có {EnrollmentCount} lượt ghi danh nên không xoá được.", ErrorType.BusinessRule);
}
