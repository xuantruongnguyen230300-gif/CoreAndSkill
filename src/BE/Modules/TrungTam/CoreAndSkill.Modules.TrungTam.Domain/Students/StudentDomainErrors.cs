using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Students;

// Catalog lỗi mà chính entity Student trả ra — cùng project với code trả nó (docs/quy-uoc/be-entity-domain.md §3.3).
// Khuôn mã TRUNGTAM.<TÀI NGUYÊN>.<LÝ DO> (docs/quy-uoc/be-cqrs-handler.md §7.3).
public static class StudentDomainErrors
{
    // Validator của Application chặn họ tên rỗng trước khi tới entity, nên lỗi này chỉ ra nếu có lối gọi bỏ qua validator. Loại
    // BusinessRule, KHÔNG Validation: lỗi Validation ở gốc envelope bắt buộc kèm fieldErrors (docs/contracts/auth.md §11), mà
    // entity không biết tên trường trên dây.
    public static readonly Error FullNameRequired = new(
        "TRUNGTAM.STUDENT.FULL_NAME_REQUIRED", "Họ tên học sinh bắt buộc.", ErrorType.BusinessRule);
}
