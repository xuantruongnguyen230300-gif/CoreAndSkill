using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.TrungTam.Application.Enrollments;
using CoreAndSkill.Modules.TrungTam.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.TrungTam.Endpoints.Controllers;

// Menu Ghi danh — hợp đồng: card của tài nguyên enrollments (docs/contracts/du-an/enrollments.md); nghiệp vụ:
// spec/trung-tam-day-them/ghi-danh/business-rules.md. Quyền theo thao tác (GD §4). Đổi lớp KHÔNG có endpoint riêng (GD-BR-05): sửa ghi
// danh cũ để ghi ngày ra, rồi thêm ghi danh mới.
[ApiController]
[Route(EnrollmentsRoute)]
public sealed class EnrollmentsController(ISender mediator) : ApiControllerBase
{
    private const string EnrollmentsRoute = TrungTamRoutes.V1 + "/enrollments";

    [HttpGet]
    [RequirePermission(TrungTamPermissions.EnrollmentsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetEnrollmentsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Nguồn ô chọn Học sinh của hộp Ghi danh — dùng ở form Thêm nên đòi quyền Thêm. Đường tĩnh `student-options` không đụng `{id:guid}`.
    [HttpGet("student-options")]
    [RequirePermission(TrungTamPermissions.EnrollmentsCreate)]
    public async Task<IActionResult> GetStudentOptions([FromQuery] GetEnrollmentStudentOptionsQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(TrungTamPermissions.EnrollmentsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetEnrollmentByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(TrungTamPermissions.EnrollmentsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateEnrollmentRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateEnrollmentCommand(body.StudentId, body.ClassId, body.StartDate, body.EndDate, body.Note),
            ct);

        var location = result.IsSuccess ? $"/{EnrollmentsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(TrungTamPermissions.EnrollmentsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateEnrollmentRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateEnrollmentCommand(id, body.StartDate, body.EndDate, body.Note, body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(TrungTamPermissions.EnrollmentsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteEnrollmentCommand(id), ct));
}

// Thân request trên dây. Id, ngày vào nullable: thân thiếu trường ra CORE.VALIDATION.REQUIRED dưới khoá của trường thay vì lỗi đọc thân.
// Không có trường tên trơn `class` (ADR-0167 quyết định 3): khoá của lớp trên dây là `classId`.
public sealed record CreateEnrollmentRequest(
    Guid? StudentId,
    Guid? ClassId,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string? Note);

public sealed record UpdateEnrollmentRequest(
    DateOnly? StartDate,
    DateOnly? EndDate,
    string? Note,
    string? Version);
