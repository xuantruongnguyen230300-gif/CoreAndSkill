using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Application.Attendances;

// Catalog lỗi của handler điểm danh — card docs/contracts/du-an/attendance.md. Khuôn TRUNGTAM.<TÀI NGUYÊN>.<LÝ DO>.
// Mã lỗi dòng trùng nằm ở AttendanceDomainErrors và chỉ đi trong fieldErrors của CORE.VALIDATION.FAILED. Hai người cùng lưu một buổi
// KHÔNG có mã riêng: là CORE.CONCURRENCY.CONFLICT (409) — màn đã xử lý bằng cách tải lại buổi.
public static class AttendanceErrors
{
    // Id trong payload / query không phải lớp của trung tâm này (không có, hoặc đã xoá) — BusinessRule (be-cqrs-handler.md §3.2).
    public static readonly Error ClassNotFound = new(
        "TRUNGTAM.ATTENDANCE.CLASS_NOT_FOUND", "Lớp học không tồn tại.", ErrorType.BusinessRule);

    public static readonly Error NotFound = new(
        "TRUNGTAM.ATTENDANCE.NOT_FOUND", "Không tìm thấy buổi học.", ErrorType.NotFound);

    // DD-BR-03 / DD-TB-01, DD-AC-01.5: không điểm danh ngày tương lai — chỉ xuất hiện ở fieldErrors["SessionDate"][].code.
    public static readonly Error SessionDateFuture = new(
        "TRUNGTAM.ATTENDANCE.SESSION_DATE_FUTURE", "Chỉ điểm danh được ngày đã tới.", ErrorType.Validation);

    // DD-BR-02: tập học sinh gửi lên không khớp ghi danh hiệu lực ngày buổi (ghi danh thêm / ra lớp giữa lúc mở và lúc lưu, hoặc ghi danh
    // không thuộc lớp). Không messageParams. FE hiện Alert kèm nút Tải lại.
    public static readonly Error RosterChanged = new(
        "TRUNGTAM.ATTENDANCE.ROSTER_CHANGED",
        "Danh sách học sinh của buổi đã thay đổi. Tải lại rồi điểm danh lại.",
        ErrorType.BusinessRule);
}
