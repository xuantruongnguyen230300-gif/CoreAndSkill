using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Enrollments;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

// Bộ rule dùng chung cho lệnh Ghi danh và Sửa ghi danh (GD-BR-01). Mỗi ô chỉ ra MỘT mã.
internal static class EnrollmentFieldRules
{
    // Id bắt buộc: vắng, null hay Guid.Empty đều là REQUIRED.
    public static IRuleBuilderOptions<T, Guid?> RequiredId<T>(this IRuleBuilder<T, Guid?> rule)
        => rule.Must(id => id is not null && id.Value != Guid.Empty).WithErrorCode(CommonErrors.Required.Code);

    public static IRuleBuilderOptions<T, DateOnly?> RequiredDate<T>(this IRuleBuilder<T, DateOnly?> rule)
        => rule.NotNull().WithErrorCode(CommonErrors.Required.Code);

    // GD-BR-01: ngày ra (nếu có) không trước ngày vào. Ngày vào vắng thì để rule bắt buộc của nó báo.
    public static IRuleBuilderOptions<T, DateOnly?> EndDateNotBeforeStart<T>(
        this IRuleBuilder<T, DateOnly?> rule, Func<T, DateOnly?> startDate)
        => rule
            .Must((command, endDate) =>
            {
                var start = startDate(command);
                return endDate is null || start is null || endDate.Value >= start.Value;
            })
            .WithErrorCode(EnrollmentDomainErrors.EndDateBeforeStart.Code);

    public static IRuleBuilderOptions<T, string?> OptionalNote<T>(this IRuleBuilder<T, string?> rule)
        => rule.MaximumLength(EnrollmentRules.NoteMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
}
