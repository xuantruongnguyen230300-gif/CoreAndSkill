using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Teachers;

// Catalog lỗi mà chính entity Teacher trả ra — cùng project với code trả nó (docs/quy-uoc/be-entity-domain.md §3.3).
public static class TeacherDomainErrors
{
    // Validator của Application chặn họ tên rỗng trước khi tới entity, nên lỗi này chỉ ra nếu có lối gọi bỏ qua validator. Loại
    // BusinessRule, KHÔNG Validation: lỗi Validation ở gốc envelope bắt buộc kèm fieldErrors (docs/contracts/auth.md §11), mà
    // entity không biết tên trường trên dây.
    public static readonly Error FullNameRequired = new(
        "TRUNGTAM.TEACHER.FULL_NAME_REQUIRED", "Họ tên giáo viên bắt buộc.", ErrorType.BusinessRule);
}
