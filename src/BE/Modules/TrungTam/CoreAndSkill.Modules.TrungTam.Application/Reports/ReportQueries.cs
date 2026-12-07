using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Reports;

// GET /api/v1/trung-tam/reports/overview — docs/contracts/du-an/reports.md. Month: ngày bất kỳ của tháng cần xem (chỉ năm, tháng được dùng); vắng =
// tháng hiện tại (giờ trung tâm). Máy chủ không chặn phạm vi tháng (giới hạn 24 tháng do FE giữ).
public sealed record GetReportOverviewQuery(DateOnly? Month = null) : IQuery<ReportOverviewDto>;
