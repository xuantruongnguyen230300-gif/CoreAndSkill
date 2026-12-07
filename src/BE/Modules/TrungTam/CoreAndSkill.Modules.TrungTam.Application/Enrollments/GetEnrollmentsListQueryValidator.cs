using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

internal sealed class GetEnrollmentsListQueryValidator : AbstractValidator<GetEnrollmentsListQuery>
{
    public GetEnrollmentsListQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.PageSize).InclusiveBetween(1, 200).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || EnrollmentRules.SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SearchText)
            .MaximumLength(EnrollmentRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal sealed class GetEnrollmentStudentOptionsQueryValidator : AbstractValidator<GetEnrollmentStudentOptionsQuery>
{
    public GetEnrollmentStudentOptionsQueryValidator()
    {
        RuleFor(x => x.SearchText)
            .MaximumLength(EnrollmentRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.Limit)
            .InclusiveBetween(1, EnrollmentRules.StudentOptionsMaxLimit).WithErrorCode(CommonErrors.Format.Code);
    }
}
