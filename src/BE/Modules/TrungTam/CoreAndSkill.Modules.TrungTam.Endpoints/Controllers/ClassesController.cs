using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.TrungTam.Application.Classes;
using CoreAndSkill.Modules.TrungTam.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.TrungTam.Endpoints.Controllers;

// Menu Lớp học — hợp đồng: card của tài nguyên classes (docs/contracts/du-an/classes.md); nghiệp vụ:
// spec/trung-tam-day-them/lop-hoc/business-rules.md. Quyền theo thao tác (LH §4). Thêm lớp đòi CẢ `create` lẫn `set-fee` (LH-BR-07):
// hai [RequirePermission] trên cùng action nghĩa là đòi TẤT CẢ (RequirePermissionAttribute).
[ApiController]
[Route(ClassesRoute)]
public sealed class ClassesController(ISender mediator) : ApiControllerBase
{
    private const string ClassesRoute = TrungTamRoutes.V1 + "/classes";

    [HttpGet]
    [RequirePermission(TrungTamPermissions.ClassesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetClassesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất là quyền RIÊNG, không dùng lại quyền đọc. Nhánh lỗi là envelope; nhánh thành công là chính tệp, cả hai do
    // HandleExport dựng (ADR-0064). [RequireAntiforgery]: GET này ghi nhật ký kiểm toán nên kiểm X-XSRF-TOKEN như lệnh ghi (ADR-0062, luật S20).
    // Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(TrungTamPermissions.ClassesExport)]
    public async Task<IActionResult> Export([FromQuery] ExportClassesCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(TrungTamPermissions.ClassesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetClassByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(TrungTamPermissions.ClassesCreate)]
    [RequirePermission(TrungTamPermissions.ClassesSetFee)]
    public async Task<IActionResult> Create([FromBody] CreateClassRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateClassCommand(
                body.Name,
                body.SubjectId,
                body.TeacherId,
                body.StartDate,
                body.EndDate,
                body.Note,
                body.Schedules ?? [],
                body.InitialFee),
            ct);

        var location = result.IsSuccess ? $"/{ClassesRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(TrungTamPermissions.ClassesUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateClassRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateClassCommand(
                id,
                body.Name,
                body.SubjectId,
                body.TeacherId,
                body.StartDate,
                body.EndDate,
                body.Note,
                body.Schedules ?? [],
                body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(TrungTamPermissions.ClassesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteClassCommand(id), ct));

    // Học phí lớp theo tháng (LH-US-02). Xem mức — kể cả mức đã đặt và mức hiệu lực — chỉ cần quyền xem lớp (LH §4).
    [HttpGet("{id:guid}/fees")]
    [RequirePermission(TrungTamPermissions.ClassesRead)]
    public async Task<IActionResult> GetFees(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetClassFeesQuery(id), ct));

    [HttpGet("{id:guid}/fees/effective")]
    [RequirePermission(TrungTamPermissions.ClassesRead)]
    public async Task<IActionResult> GetEffectiveFee(Guid id, [FromQuery] EffectiveFeeQueryString query, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetClassEffectiveFeeQuery(id, query.Month), ct));

    [HttpPut("{id:guid}/fees")]
    [RequirePermission(TrungTamPermissions.ClassesSetFee)]
    public async Task<IActionResult> SetFee(Guid id, [FromBody] SetClassFeeRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new SetClassFeeCommand(id, body.FeeMonth, body.Amount), ct));
}

// Thân request trên dây — Name không nullable, validator bắt chuỗi rỗng. Schedules thiếu hoặc null nghĩa là chưa xếp lịch.
// Không có trường tên trơn `class` (ADR-0167 quyết định 3): khoá của lớp trên dây là `id`, `classId`, `name`.
public sealed record CreateClassRequest(
    string Name,
    Guid? SubjectId,
    Guid? TeacherId,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string? Note,
    IReadOnlyList<ClassScheduleRow>? Schedules,
    decimal? InitialFee);

public sealed record UpdateClassRequest(
    string Name,
    Guid? SubjectId,
    Guid? TeacherId,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string? Note,
    IReadOnlyList<ClassScheduleRow>? Schedules,
    string? Version);

public sealed record SetClassFeeRequest(DateOnly? FeeMonth, decimal? Amount);

// Tham số query của mức hiệu lực — tách thành record để khoá lỗi ra dây là `Month` (PascalCase, như mọi tham số danh sách).
public sealed record EffectiveFeeQueryString(DateOnly? Month);
