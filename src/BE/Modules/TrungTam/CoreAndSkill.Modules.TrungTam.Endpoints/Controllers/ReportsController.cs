using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.TrungTam.Application.Reports;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.TrungTam.Endpoints.Controllers;

// Trang chủ doanh thu — hợp đồng: card của tài nguyên reports (docs/contracts/du-an/reports.md); nghiệp vụ:
// spec/trung-tam-day-them/trang-chu/business-rules.md. Chỉ đọc, không bảng riêng (TC-BR-01). Không có khoá quyền: mở cho mọi người dùng đã xác thực trong đơn vị
// (Q-53 đổi 2026-11-27, TC-BR-07); không có xuất (Q-67). Bảng học sinh còn nợ là endpoint khác, vẫn đòi receivables.read.
[ApiController]
[Route(ReportsRoute)]
public sealed class ReportsController(ISender mediator) : ApiControllerBase
{
    private const string ReportsRoute = TrungTamRoutes.V1 + "/reports";

    // Tổng quan một lượt: học sinh đang học, chuỗi 12 tháng, đã thu theo môn, top lớp theo đã thu.
    [HttpGet("overview")]
    [AuthenticatedOnly("Q-53 (đổi 2026-11-27), ADR-0175: mọi người dùng đã xác thực trong đơn vị được xem trang chủ doanh thu, không có khoá quyền riêng")]
    public async Task<IActionResult> GetOverview([FromQuery] GetReportOverviewQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));
}
