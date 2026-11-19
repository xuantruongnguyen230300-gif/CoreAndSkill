using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Core.Application.ListViews;

// Khuôn `listKey` dùng chung cho query và command — docs/contracts/list-views.md §1. Cascade Stop: khoá quá dài chỉ báo MAX_LENGTH,
// và phép so khuôn không bao giờ chạy trên chuỗi dài hơn 100 ký tự.
internal static class ListKeyRuleExtensions
{
    public static IRuleBuilderOptions<T, string> MustBeAListKey<T>(this IRuleBuilderInitial<T, string> rule)
        => rule
            .Cascade(CascadeMode.Stop)
            .NotEmpty().WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(ListViewLimits.MaxListKeyLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .Matches(ListViewLimits.ListKeyPattern).WithErrorCode(CommonErrors.Format.Code);
}
