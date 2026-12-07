using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

internal sealed class GetStudentsListQueryValidator : AbstractValidator<GetStudentsListQuery>
{
    public GetStudentsListQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.PageSize).InclusiveBetween(1, 200).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || StudentRules.SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SearchText)
            .MaximumLength(StudentRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.Status)
            .Must(status => StudentStatusFilter.TryParse(status, out _))
            .WithErrorCode(CommonErrors.Format.Code);
    }
}

// Tách chuỗi status thành tập trạng thái; một mã lạ làm cả chuỗi không hợp lệ.
internal static class StudentStatusFilter
{
    public static bool TryParse(string? raw, out IReadOnlyList<StudentStatus> statuses)
    {
        var result = new List<StudentStatus>();
        statuses = result;
        if (string.IsNullOrWhiteSpace(raw))
            return true;

        foreach (var token in raw.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries))
        {
            if (!StudentStatusCodes.TryParse(token, out var status))
                return false;
            if (!result.Contains(status))
                result.Add(status);
        }

        return true;
    }
}
