using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Subjects;

// Catalog lỗi mà chính entity Subject trả ra — cùng project với code trả nó (docs/quy-uoc/be-entity-domain.md §3.3).
public static class SubjectDomainErrors
{
    // Loại BusinessRule, KHÔNG Validation — lý do ở StudentDomainErrors.FullNameRequired (cùng khuôn).
    public static readonly Error NameRequired = new(
        "TRUNGTAM.SUBJECT.NAME_REQUIRED", "Tên môn học bắt buộc.", ErrorType.BusinessRule);
}
