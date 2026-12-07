using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Reports;

// Không chặn phạm vi nghiệp vụ của tháng; chỉ chặn tháng mà cửa sổ 12 tháng lùi ra ngoài miền của DateOnly (sẽ ném ngoại lệ → 500).
internal sealed class GetReportOverviewQueryValidator : AbstractValidator<GetReportOverviewQuery>
{
    public GetReportOverviewQueryValidator()
    {
        RuleFor(x => x.Month)
            .Must(month => month is null || month.Value >= ReportRules.MinMonth)
            .WithErrorCode(CommonErrors.Format.Code);
    }
}
