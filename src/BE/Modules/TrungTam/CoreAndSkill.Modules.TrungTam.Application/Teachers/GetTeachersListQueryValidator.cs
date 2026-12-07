using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

internal sealed class GetTeachersListQueryValidator : AbstractValidator<GetTeachersListQuery>
{
    public GetTeachersListQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.PageSize).InclusiveBetween(1, 200).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || TeacherRules.SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SearchText)
            .MaximumLength(TeacherRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.Status)
            .Must(status => TeacherStatusFilter.TryParse(status, out _))
            .WithErrorCode(CommonErrors.Format.Code);
    }
}

// Tách chuỗi status thành tập trạng thái; một mã lạ làm cả chuỗi không hợp lệ.
internal static class TeacherStatusFilter
{
    public static bool TryParse(string? raw, out IReadOnlyList<TeacherStatus> statuses)
    {
        var result = new List<TeacherStatus>();
        statuses = result;
        if (string.IsNullOrWhiteSpace(raw))
            return true;

        foreach (var token in raw.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries))
        {
            if (!TeacherStatusCodes.TryParse(token, out var status))
                return false;
            if (!result.Contains(status))
                result.Add(status);
        }

        return true;
    }
}
