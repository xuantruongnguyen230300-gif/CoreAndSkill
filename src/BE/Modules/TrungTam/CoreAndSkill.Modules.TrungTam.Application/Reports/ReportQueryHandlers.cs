using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Application.Receivables;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Reports;

internal sealed class GetReportOverviewQueryHandler(IReportQueryService reports, TimeProvider timeProvider)
    : IRequestHandler<GetReportOverviewQuery, Result<ReportOverviewDto>>
{
    public async Task<Result<ReportOverviewDto>> Handle(GetReportOverviewQuery query, CancellationToken ct)
    {
        var month = ReceivableRules.FirstDayOfMonth(query.Month ?? ReceivableRules.Today(timeProvider));

        return Result.Success(await reports.GetOverviewAsync(month, ct));
    }
}
