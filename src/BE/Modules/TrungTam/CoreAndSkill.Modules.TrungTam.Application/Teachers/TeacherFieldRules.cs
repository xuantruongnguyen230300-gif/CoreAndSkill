using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

// Bộ rule hồ sơ dùng chung cho lệnh Thêm và Sửa — một chỗ giữ độ dài và luật tập môn dạy (GV-BR-01, GV-BR-03).
internal static class TeacherFieldRules
{
    public static IRuleBuilderOptions<T, string> FullNameRules<T>(this IRuleBuilder<T, string> rule)
        => rule
            .Must(name => !string.IsNullOrWhiteSpace(name)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(TeacherRules.FullNameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

    public static IRuleBuilderOptions<T, string?> OptionalText<T>(this IRuleBuilder<T, string?> rule, int maxLength)
        => rule.MaximumLength(maxLength).WithErrorCode(CommonErrors.MaxLength.Code);

    // Danh sách môn dạy: không bắt buộc (rỗng hợp lệ), tối đa 50, không trùng id.
    public static IRuleBuilderOptions<T, IReadOnlyList<Guid>> SubjectIdsRules<T>(this IRuleBuilder<T, IReadOnlyList<Guid>> rule)
        => rule
            .MaximumItems(TeacherRules.MaxSubjectIds)
            .DistinctItems(id => id);
}
