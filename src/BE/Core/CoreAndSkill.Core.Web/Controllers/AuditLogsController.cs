using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Core.Web.Controllers;

// docs/contracts/audit-logs.md — màn Nhật ký hoạt động, CHỈ ĐỌC, hai endpoint; docs/adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md.
// Cùng một khoá core.audit.read cho cả hai (khoá nối menu, tuyến, endpoint — ADR-0159 quyết định 5). Không có nhánh ghi, không
// xuất (người dùng chốt: không khai core.audit.export). Đọc nhật ký không ghi nhật ký.
[ApiController]
[Route(CoreRoutes.AuditLogs)]
public sealed class AuditLogsController(ISender mediator) : ApiControllerBase
{
    [HttpGet]
    [RequirePermission(CorePermissions.AuditRead)]
    public async Task<IActionResult> GetList([FromQuery] GetAuditLogsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(CorePermissions.AuditRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetAuditLogByIdQuery(id), ct));
}
