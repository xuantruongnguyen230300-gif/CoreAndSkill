using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Bộ rule Mã, Tên dùng chung cho lệnh Thêm và Sửa của mọi danh mục (CH-BR-05, CH-BR-06). Độ dài đo trên chuỗi như người dùng gửi;
// chuỗi chỉ toàn khoảng trắng là REQUIRED. Public để project Application của dự án khác trong solution dùng được, như CatalogRules.
public static class CatalogFieldRules
{
    public static IRuleBuilderOptions<T, string> CodeRules<T>(this IRuleBuilder<T, string> rule)
        => rule
            .Must(code => !string.IsNullOrWhiteSpace(code)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(CatalogRules.CodeMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

    public static IRuleBuilderOptions<T, string> NameRules<T>(this IRuleBuilder<T, string> rule)
        => rule
            .Must(name => !string.IsNullOrWhiteSpace(name)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(CatalogRules.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
}
