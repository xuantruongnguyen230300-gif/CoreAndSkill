using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Enrollments;

// Catalog lỗi mà chính entity Enrollment trả ra — cùng project với code trả nó (docs/quy-uoc/be-entity-domain.md §3.3).
// Validator của Application chặn ca này trước khi tới entity và gắn mã vào đúng khoá fieldErrors (EndDate); entity vẫn tự giữ bất biến
// để lối gọi bỏ qua validator (đóng ghi danh khi Sửa học sinh — HS-BR-04) không ghi được dữ liệu sai. Loại BusinessRule, KHÔNG
// Validation: lỗi Validation ở gốc envelope bắt buộc kèm fieldErrors (docs/contracts/auth.md §11), mà entity không biết tên trường
// trên dây.
public static class EnrollmentDomainErrors
{
    // GD-BR-01 / GD-TB-02: ngày ra không trước ngày vào.
    public static readonly Error EndDateBeforeStart = new(
        "TRUNGTAM.ENROLLMENT.END_DATE_BEFORE_START", "Ngày ra phải không trước ngày vào.", ErrorType.BusinessRule);
}
