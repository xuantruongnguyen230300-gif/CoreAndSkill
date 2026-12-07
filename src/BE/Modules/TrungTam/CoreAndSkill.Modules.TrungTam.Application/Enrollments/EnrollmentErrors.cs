using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

// Catalog lỗi của handler ghi danh — card docs/contracts/du-an/enrollments.md. Khuôn TRUNGTAM.<TÀI NGUYÊN>.<LÝ DO>.
// Mã lỗi ngày ra trước ngày vào nằm ở EnrollmentDomainErrors (đi trong fieldErrors của CORE.VALIDATION.FAILED, hoặc lỗi gốc khi đóng
// ghi danh từ lệnh Sửa học sinh). Lỗi gốc dưới đây không phải fieldErrors: FE gắn vào ô theo mã (cùng khuôn ClassErrors).
public static class EnrollmentErrors
{
    public static readonly Error NotFound = new(
        "TRUNGTAM.ENROLLMENT.NOT_FOUND", "Không tìm thấy ghi danh.", ErrorType.NotFound);

    // Id trong payload không phải học sinh / lớp của trung tâm này (không có, hoặc đã xoá) — id trong payload nên BusinessRule
    // (be-cqrs-handler.md §3.2). Không messageParams.
    public static readonly Error StudentNotFound = new(
        "TRUNGTAM.ENROLLMENT.STUDENT_NOT_FOUND", "Học sinh không tồn tại.", ErrorType.BusinessRule);

    public static readonly Error ClassNotFound = new(
        "TRUNGTAM.ENROLLMENT.CLASS_NOT_FOUND", "Lớp học không tồn tại.", ErrorType.BusinessRule);

    // GD-BR-03 / GD-TB-03, GD-AC-01.8: chỉ ghi danh học sinh Đang học. Hiện ở ô Học sinh. messageParams: Name (họ tên).
    public static readonly Error StudentNotStudying = new(
        "TRUNGTAM.ENROLLMENT.STUDENT_NOT_STUDYING",
        "Học sinh {Name} không ở trạng thái Đang học nên không ghi danh được.",
        ErrorType.BusinessRule);

    // GD-BR-02 / GD-TB-01, GD-AC-01.4: học sinh còn một ghi danh mở ở lớp này. Hiện ở ô Lớp. Conflict (cùng khuôn một lỗi "đã có").
    public static readonly Error DuplicateOpen = new(
        "TRUNGTAM.ENROLLMENT.DUPLICATE_OPEN", "Học sinh còn một ghi danh mở ở lớp này.", ErrorType.Conflict);

    // GD-BR-02 / GD-TB-04, GD-AC-01.12: khoảng ngày chồng một ghi danh khác của cùng học sinh ở cùng lớp — chốt 21/11/2026: ngày vào bằng
    // ngày ra của lần trước cũng là chồng. Hiện ở ô ngày đang nhập / vừa sửa. messageParams: OtherStartDate, OtherEndDate (yyyy-MM-dd) của
    // ghi danh kia, OtherEndDate rỗng khi ghi danh kia đang mở — do EnrollmentRules.CheckPlacement gắn.
    public static readonly Error StartDateOverlap = new(
        "TRUNGTAM.ENROLLMENT.START_DATE_OVERLAP",
        "Ngày vào phải sau hẳn ngày ra của lần ghi danh trước ở lớp này.",
        ErrorType.BusinessRule);

    // Chốt 21/11/2026: đổi ngày vào / ngày ra khiến buổi ĐÃ ĐIỂM DANH của ghi danh nằm ngoài khoảng ngày thì chặn. Hiện ở ô Ngày vào /
    // Ngày ra (lỗi gốc, FE gắn theo mã). messageParams: SessionCount (số buổi bị ảnh hưởng, luôn >= 1).
    public static readonly Error SessionsOutOfRange = new(
        "TRUNGTAM.ENROLLMENT.SESSIONS_OUT_OF_RANGE",
        "Có {SessionCount} buổi đã điểm danh của ghi danh này nằm ngoài khoảng ngày mới nên không đổi được.",
        ErrorType.BusinessRule);

    // GD-BR-06 / CH-TB-06. messageParams: StudentName, ClassName, AttendanceCount, ReceivableCount (số 0 vẫn có mặt).
    public static readonly Error InUse = new(
        "TRUNGTAM.ENROLLMENT.IN_USE",
        "Ghi danh của {StudentName} ở lớp {ClassName} đã có {AttendanceCount} lượt điểm danh, {ReceivableCount} khoản phải thu nên không xoá được.",
        ErrorType.BusinessRule);
}
