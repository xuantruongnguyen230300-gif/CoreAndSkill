using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// Bộ rule hồ sơ dùng chung cho lệnh Thêm và Sửa — một chỗ giữ độ dài và luật ngày sinh (HS-BR-02).
internal static class StudentFieldRules
{
    public static IRuleBuilderOptions<T, string> FullNameRules<T>(this IRuleBuilder<T, string> rule)
        => rule
            .NotEmpty().WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(StudentRules.FullNameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

    public static IRuleBuilderOptions<T, string?> OptionalText<T>(this IRuleBuilder<T, string?> rule, int maxLength)
        => rule.MaximumLength(maxLength).WithErrorCode(CommonErrors.MaxLength.Code);

    // Ngày sinh (nếu có) không sau hôm nay — hôm nay tính theo giờ của trung tâm (StudentRules.CenterUtcOffset).
    public static IRuleBuilderOptions<T, DateOnly?> BirthDateNotInFuture<T>(this IRuleBuilder<T, DateOnly?> rule, TimeProvider timeProvider)
        => rule
            .Must(birthDate => birthDate is null || birthDate.Value <= Today(timeProvider))
            .WithErrorCode(StudentErrors.BirthDateFuture.Code);

    private static DateOnly Today(TimeProvider timeProvider)
        => DateOnly.FromDateTime(timeProvider.GetUtcNow().ToOffset(StudentRules.CenterUtcOffset).DateTime);
}
