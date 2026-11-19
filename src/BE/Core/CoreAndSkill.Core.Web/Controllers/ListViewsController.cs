using System.Text.Json;
using CoreAndSkill.Core.Application.ListViews;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Identity;
using CoreAndSkill.Core.Web.Permissions;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Core.Web.Controllers;

// docs/contracts/list-views.md, ADR-0134. Hai endpoint chỉ của CHÍNH người gọi (luật S32): người dùng lấy từ phiên bởi handler,
// không tham số nào của route, query hay thân chỉ định người dùng — thân thừa trường `userId` bị bỏ qua, không phải bị đọc.
[ApiController]
[HomeTenantOnly]
[Route(CoreRoutes.ListViews)]
public sealed class ListViewsController(ISender mediator) : ApiControllerBase
{
    // Trần thân request của PUT, thay cho mặc định ~30 MB của Kestrel: tài liệu dài tối đa MaxDocumentLength KÝ TỰ, và một ký tự
    // chiếm tối đa 3 byte UTF-8 (chữ có dấu tiếng Việt; cặp thay thế chỉ 2 byte/ký tự), nên văn bản tài liệu chiếm tối đa
    // 3 × MaxDocumentLength byte. Thêm 4 KiB cho phần bọc `{"document":…}` và khoảng trắng ngoài tài liệu. Vượt trần thì Kestrel
    // ngắt khi đọc thân (413) — thân lớn hơn mức này chắc chắn vượt trần ký tự của validator, nên không có ca hợp lệ nào bị chặn.
    internal const long MaxRequestBodyBytes = ListViewLimits.MaxDocumentLength * 3L + 4 * 1024;

    [HttpGet("{listKey}")]
    [AuthenticatedOnly("Chế độ xem của chính người gọi — định danh lấy từ phiên")]
    [ProducesResponseType(typeof(ApiEnvelope<UserListViewDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiEnvelope<object>), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiEnvelope<object>), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Get(string listKey, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetUserListViewQuery(listKey), ct));

    [HttpPut("{listKey}")]
    [AuthenticatedOnly("Ghi chế độ xem của chính người gọi — định danh lấy từ phiên")]
    [RequestSizeLimit(MaxRequestBodyBytes)]
    [ProducesResponseType(typeof(ApiEnvelope<UserListViewDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiEnvelope<object>), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiEnvelope<object>), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ApiEnvelope<object>), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ApiEnvelope<object>), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ApiEnvelope<object>), StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> Save(string listKey, [FromBody] SaveUserListViewRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new SaveUserListViewCommand(listKey, body.Document), ct));
}

// Hình dạng dây của PUT. `JsonElement?` do model binder dựng từ chính thân request (không qua JsonDocument bị giải phóng), nên
// không cần Clone(); thiếu `document` hay gửi JSON null đều ra null — validator báo REQUIRED (card §2).
public sealed record SaveUserListViewRequest(JsonElement? Document);
