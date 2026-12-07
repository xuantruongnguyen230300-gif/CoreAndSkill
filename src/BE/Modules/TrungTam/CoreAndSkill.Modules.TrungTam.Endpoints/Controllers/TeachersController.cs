using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.TrungTam.Application;
using CoreAndSkill.Modules.TrungTam.Application.Permissions;
using CoreAndSkill.Modules.TrungTam.Application.Teachers;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.TrungTam.Endpoints.Controllers;

// Menu Giáo viên — hợp đồng: card của tài nguyên teachers (docs/contracts/du-an/teachers.md); nghiệp vụ:
// spec/trung-tam-day-them/giao-vien/business-rules.md. Quyền theo thao tác (GV §4).
[ApiController]
[Route(TeachersRoute)]
public sealed class TeachersController(ISender mediator) : ApiControllerBase
{
    private const string TeachersRoute = TrungTamRoutes.V1 + "/teachers";

    [HttpGet]
    [RequirePermission(TrungTamPermissions.TeachersRead)]
    public async Task<IActionResult> GetList([FromQuery] GetTeachersListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(TrungTamPermissions.TeachersRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetTeacherByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(TrungTamPermissions.TeachersCreate)]
    public async Task<IActionResult> Create([FromBody] CreateTeacherRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateTeacherCommand(body.FullName, body.Phone, body.Note, body.SubjectIds ?? []),
            ct);

        var location = result.IsSuccess ? $"/{TeachersRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(TrungTamPermissions.TeachersUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateTeacherRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateTeacherCommand(id, body.FullName, body.Phone, body.Status, body.Note, body.SubjectIds ?? [], body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(TrungTamPermissions.TeachersDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteTeacherCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2, card của tài nguyên. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-15, ADR-0158 quyết định 13); dòng
    // đúng được ghi bởi việc nền qua lệnh tạo, nên không quyền nào khác cần ở đây. Đường tĩnh `import` không đụng `{id:guid}`.
    [HttpPost("import/template")]
    [RequirePermission(TrungTamPermissions.TeachersImport)]
    [RequirePermission(TrungTamPermissions.TeachersCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(TrungTamImportTypes.Teacher, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(TrungTamPermissions.TeachersImport)]
    [RequirePermission(TrungTamPermissions.TeachersCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, TrungTamImportTypes.Teacher, ct));
}

// Thân request trên dây — FullName không nullable, validator bắt chuỗi rỗng. SubjectIds thiếu hoặc null nghĩa là không có môn dạy nào.
public sealed record CreateTeacherRequest(
    string FullName,
    string? Phone,
    string? Note,
    IReadOnlyList<Guid>? SubjectIds);

public sealed record UpdateTeacherRequest(
    string FullName,
    string? Phone,
    string? Status,
    string? Note,
    IReadOnlyList<Guid>? SubjectIds,
    string? Version);
