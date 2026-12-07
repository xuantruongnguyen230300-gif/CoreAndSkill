using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Attendances;

// Catalog lỗi mà chính entity ClassSession trả ra — cùng project với code trả nó (docs/quy-uoc/be-entity-domain.md §3.3). Validator của
// Application chặn ca này trước khi tới entity và gắn mã vào đúng khoá fieldErrors (Rows[i].EnrollmentId); entity vẫn tự giữ bất biến để
// lối gọi bỏ qua validator không ghi được dữ liệu sai. Loại BusinessRule, KHÔNG Validation (cùng lý do EnrollmentDomainErrors): entity không
// biết tên trường trên dây.
public static class AttendanceDomainErrors
{
    // DD-BR-02: mỗi học sinh (ghi danh) tối đa một dòng điểm danh trong một buổi.
    public static readonly Error RowDuplicate = new(
        "TRUNGTAM.ATTENDANCE.ROW_DUPLICATE", "Một học sinh chỉ có một dòng điểm danh trong một buổi.", ErrorType.BusinessRule);
}
