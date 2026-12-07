using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// Catalog lỗi của handler/validator học sinh — card docs/contracts/du-an/students.md. Khuôn TRUNGTAM.<TÀI NGUYÊN>.<LÝ DO>.
public static class StudentErrors
{
    public static readonly Error NotFound = new(
        "TRUNGTAM.STUDENT.NOT_FOUND", "Không tìm thấy học sinh.", ErrorType.NotFound);

    // HS-BR-03 / CH-TB-06. messageParams: Name (họ tên), EnrollmentCount (số lượt ghi danh, kể cả đã có ngày ra).
    public static readonly Error InUse = new(
        "TRUNGTAM.STUDENT.IN_USE", "Học sinh {Name} đã có {EnrollmentCount} lượt ghi danh nên không xoá được.", ErrorType.BusinessRule);

    // HS-BR-02 / HS-TB-02 — chỉ xuất hiện ở fieldErrors["BirthDate"][].code.
    public static readonly Error BirthDateFuture = new(
        "TRUNGTAM.STUDENT.BIRTH_DATE_FUTURE", "Ngày sinh không được ở tương lai.", ErrorType.Validation);
}
