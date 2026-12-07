using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.TrungTam.Application.Enrollments;
using CoreAndSkill.Modules.TrungTam.Application;
using CoreAndSkill.Modules.TrungTam.Application.Permissions;
using CoreAndSkill.Modules.TrungTam.Application.Students;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.TrungTam.Endpoints.Controllers;

// Menu Học sinh — hợp đồng: card của tài nguyên students (docs/contracts/du-an/students.md); nghiệp vụ:
// spec/trung-tam-day-them/hoc-sinh/business-rules.md. Quyền theo thao tác (HS §4).
[ApiController]
[Route(StudentsRoute)]
public sealed class StudentsController(ISender mediator) : ApiControllerBase
{
    private const string StudentsRoute = TrungTamRoutes.V1 + "/students";

    [HttpGet]
    [RequirePermission(TrungTamPermissions.StudentsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetStudentsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất là quyền RIÊNG, không dùng lại quyền đọc. Nhánh lỗi là envelope; nhánh thành công là chính tệp, cả hai do
    // HandleExport dựng (ADR-0064). [RequireAntiforgery]: GET này ghi nhật ký kiểm toán nên kiểm X-XSRF-TOKEN như lệnh ghi (ADR-0062, luật S20).
    // Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(TrungTamPermissions.StudentsExport)]
    public async Task<IActionResult> Export([FromQuery] ExportStudentsCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(TrungTamPermissions.StudentsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetStudentByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(TrungTamPermissions.StudentsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateStudentRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateStudentCommand(
                body.FullName,
                body.BirthDate,
                body.SchoolClass,
                body.ParentName,
                body.ParentPhone,
                body.Note),
            ct);

        var location = result.IsSuccess ? $"/{StudentsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(TrungTamPermissions.StudentsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateStudentRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateStudentCommand(
                id,
                body.FullName,
                body.BirthDate,
                body.SchoolClass,
                body.ParentName,
                body.ParentPhone,
                body.Note,
                body.Status,
                body.Version,
                body.CloseEnrollments,
                body.EnrollmentEndDate),
            ct));

    // Khối "ghi danh đang mở" của hộp Sửa học sinh (HS-BR-04, HS-TB-01) — chỉ dùng khi sửa nên đòi quyền Sửa học sinh, không đòi quyền xem
    // ghi danh.
    [HttpGet("{id:guid}/open-enrollments")]
    [RequirePermission(TrungTamPermissions.StudentsUpdate)]
    public async Task<IActionResult> GetOpenEnrollments(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetStudentOpenEnrollmentsQuery(id), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(TrungTamPermissions.StudentsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteStudentCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2, card của tài nguyên. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-15, ADR-0158 quyết định 13); dòng
    // đúng được ghi bởi việc nền qua lệnh tạo, nên không quyền nào khác cần ở đây. Đường tĩnh `import` không đụng `{id:guid}`.
    [HttpPost("import/template")]
    [RequirePermission(TrungTamPermissions.StudentsImport)]
    [RequirePermission(TrungTamPermissions.StudentsCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(TrungTamImportTypes.Student, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(TrungTamPermissions.StudentsImport)]
    [RequirePermission(TrungTamPermissions.StudentsCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, TrungTamImportTypes.Student, ct));
}

// Thân request trên dây — cùng khuôn request của RolesController (Core): FullName không nullable, validator NotEmpty bắt chuỗi rỗng.
public sealed record CreateStudentRequest(
    string FullName,
    DateOnly? BirthDate,
    string? SchoolClass,
    string? ParentName,
    string? ParentPhone,
    string? Note);

public sealed record UpdateStudentRequest(
    string FullName,
    DateOnly? BirthDate,
    string? SchoolClass,
    string? ParentName,
    string? ParentPhone,
    string? Note,
    string? Status,
    string? Version,
    bool? CloseEnrollments = null,
    DateOnly? EnrollmentEndDate = null);
