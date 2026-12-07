using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.NoticeHistory;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.SystemNotices;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Thông báo hệ thống — hợp đồng: card docs/contracts/du-an/system-notices.md; nghiệp vụ: spec/nong-nghiep/thong-bao-he-thong/business-rules.md; cơ chế gửi: ADR-0181. Quyền (THT §4): `read`, `create`, `update`, `delete`, `send`.
// Khu thông báo CỦA NGƯỜI NHẬN (danh sách của tôi, số chưa đọc, đánh dấu đã đọc) là endpoint của Core — docs/contracts/notifications.md — không nằm ở đây.
[ApiController]
[Route(SystemNoticesRoute)]
public sealed class SystemNoticesController(ISender mediator) : NongNghiepControllerBase
{
    private const string SystemNoticesRoute = NongNghiepRoutes.V1 + "/system-notices";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.SystemNoticesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetSystemNoticesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Ô chọn người nhận của form soạn — cổng là `create`/`update`? RequirePermission chỉ có nghĩa "tất cả", nên cổng là `read`; người soạn nào cũng có `read` để thấy màn.
    [HttpGet("recipient-options/roles")]
    [RequirePermission(NongNghiepPermissions.SystemNoticesRead)]
    public async Task<IActionResult> GetRoleOptions([FromQuery] GetNoticeRoleOptionsQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("recipient-options/users")]
    [RequirePermission(NongNghiepPermissions.SystemNoticesRead)]
    public async Task<IActionResult> GetUserOptions([FromQuery] GetNoticeUserOptionsQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.SystemNoticesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetSystemNoticeByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.SystemNoticesCreate)]
    public async Task<IActionResult> Create([FromBody] CreateSystemNoticeRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateSystemNoticeCommand(body.Code, body.Title, body.Content, body.RecipientType, body.RecipientIds, body.IsActive), ct);

        var location = result.IsSuccess ? $"/{SystemNoticesRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.SystemNoticesUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateSystemNoticeRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateSystemNoticeCommand(id, body.Code, body.Title, body.Content, body.RecipientType, body.RecipientIds, body.IsActive, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.SystemNoticesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteSystemNoticeCommand(id), ct));

    // Gửi NGAY (ADR-0181 quyết định 2): quyền riêng `send`, không dùng lại `update` (THT-AC-03.9).
    [HttpPost("{id:guid}/send")]
    [RequirePermission(NongNghiepPermissions.SystemNoticesSend)]
    public async Task<IActionResult> Send(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new SendSystemNoticeCommand(id), ct));
}

public sealed record CreateSystemNoticeRequest(string Code, string Title, string Content, string RecipientType, IReadOnlyList<Guid>? RecipientIds, bool IsActive = true);

public sealed record UpdateSystemNoticeRequest(
    string Code, string Title, string Content, string RecipientType, IReadOnlyList<Guid>? RecipientIds, bool IsActive = true, string? Version = null);

// Menu Lịch sử thông báo — hợp đồng: card docs/contracts/du-an/notice-history.md; nghiệp vụ: spec/nong-nghiep/lich-su-thong-bao/business-rules.md. Chỉ đọc (LSTB-BR-01): quyền `read` duy nhất, không POST/PUT/DELETE.
[ApiController]
[Route(NoticeHistoryRoute)]
public sealed class NoticeHistoryController(ISender mediator) : NongNghiepControllerBase
{
    private const string NoticeHistoryRoute = NongNghiepRoutes.V1 + "/notice-history";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.NoticeHistoryRead)]
    public async Task<IActionResult> GetList([FromQuery] GetNoticeHistoryListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("summary")]
    [RequirePermission(NongNghiepPermissions.NoticeHistoryRead)]
    public async Task<IActionResult> GetSummary([FromQuery] GetNoticeHistorySummaryQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.NoticeHistoryRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetNoticeLogByIdQuery(id), ct));
}
