using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.TrungTam.Application.Attendances;
using CoreAndSkill.Modules.TrungTam.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.TrungTam.Endpoints.Controllers;

// Menu Điểm danh — hợp đồng: card của tài nguyên attendance (docs/contracts/du-an/attendance.md); nghiệp vụ:
// spec/trung-tam-day-them/diem-danh/business-rules.md. Quyền theo thao tác (DD §4): xem = read, buổi MỚI = create, sửa buổi đã lưu = update.
// Không có Xoá — buổi và điểm danh không xoá, sửa trạng thái thay vì xoá. Một lần lưu gửi cả buổi.
[ApiController]
[Route(AttendanceRoute)]
public sealed class AttendanceController(ISender mediator) : ApiControllerBase
{
    private const string AttendanceRoute = TrungTamRoutes.V1 + "/attendance";

    // Bảng điểm danh của (lớp, ngày) — buổi đã có chưa, danh sách học sinh hiệu lực ngày đó, điểm danh đã lưu.
    [HttpGet]
    [RequirePermission(TrungTamPermissions.AttendanceRead)]
    public async Task<IActionResult> GetSheet([FromQuery] GetAttendanceSheetQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Nguồn ô chọn Lớp — chỉ đòi quyền Xem điểm danh, không đòi quyền Xem lớp học. Đường tĩnh `class-options` không đụng `{id:guid}`.
    [HttpGet("class-options")]
    [RequirePermission(TrungTamPermissions.AttendanceRead)]
    public async Task<IActionResult> GetClassOptions(CancellationToken ct)
        => HandleResult(await mediator.Send(new GetAttendanceClassOptionsQuery(), ct));

    [HttpPost]
    [RequirePermission(TrungTamPermissions.AttendanceCreate)]
    public async Task<IActionResult> Create([FromBody] CreateAttendanceRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateAttendanceCommand(body.ClassId, body.SessionDate, body.Note, body.Rows ?? []),
            ct);

        // Không có GET theo id: Location trỏ vào bảng điểm danh của (lớp, ngày) vừa lưu.
        var location = result.IsSuccess
            ? $"/{AttendanceRoute}?classId={body.ClassId}&sessionDate={body.SessionDate:yyyy-MM-dd}"
            : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(TrungTamPermissions.AttendanceUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateAttendanceRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateAttendanceCommand(id, body.Note, body.Rows ?? [], body.Version),
            ct));
}

// Thân request trên dây. Id, ngày nullable: thân thiếu trường ra CORE.VALIDATION.REQUIRED dưới khoá của trường thay vì lỗi đọc thân.
// `rows` vắng hay null cũng ra REQUIRED dưới khoá `Rows`. Không có trường tên trơn `class` (ADR-0167 quyết định 3): khoá của lớp là `classId`.
public sealed record CreateAttendanceRequest(
    Guid? ClassId,
    DateOnly? SessionDate,
    string? Note,
    IReadOnlyList<AttendanceRowInput>? Rows);

public sealed record UpdateAttendanceRequest(
    string? Note,
    IReadOnlyList<AttendanceRowInput>? Rows,
    string? Version);
