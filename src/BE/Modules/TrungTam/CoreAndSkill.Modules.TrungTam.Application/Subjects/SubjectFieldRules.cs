using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

// Bộ rule tên môn dùng chung cho lệnh Thêm và Sửa. Độ dài đo trên chuỗi như người dùng gửi; chuỗi chỉ toàn khoảng trắng là REQUIRED.
internal static class SubjectFieldRules
{
    public static IRuleBuilderOptions<T, string> NameRules<T>(this IRuleBuilder<T, string> rule)
        => rule
            .Must(name => !string.IsNullOrWhiteSpace(name)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(SubjectRules.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
}
