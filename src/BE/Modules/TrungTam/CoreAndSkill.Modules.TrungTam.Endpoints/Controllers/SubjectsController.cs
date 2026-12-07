using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.TrungTam.Application;
using CoreAndSkill.Modules.TrungTam.Application.Permissions;
using CoreAndSkill.Modules.TrungTam.Application.Subjects;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.TrungTam.Endpoints.Controllers;

// Menu Môn học — hợp đồng: card của tài nguyên subjects (docs/contracts/du-an/subjects.md); nghiệp vụ:
// spec/trung-tam-day-them/mon-hoc/business-rules.md. Quyền theo thao tác (MH §4).
[ApiController]
[Route(SubjectsRoute)]
public sealed class SubjectsController(ISender mediator) : ApiControllerBase
{
    private const string SubjectsRoute = TrungTamRoutes.V1 + "/subjects";

    [HttpGet]
    [RequirePermission(TrungTamPermissions.SubjectsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetSubjectsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(TrungTamPermissions.SubjectsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetSubjectByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(TrungTamPermissions.SubjectsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateSubjectRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(new CreateSubjectCommand(body.Name), ct);

        var location = result.IsSuccess ? $"/{SubjectsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(TrungTamPermissions.SubjectsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateSubjectRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new UpdateSubjectCommand(id, body.Name, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(TrungTamPermissions.SubjectsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteSubjectCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2, card của tài nguyên. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-15, ADR-0158 quyết định 13); dòng
    // đúng được ghi bởi việc nền qua lệnh tạo, nên không quyền nào khác cần ở đây. Đường tĩnh `import` không đụng `{id:guid}`.
    [HttpPost("import/template")]
    [RequirePermission(TrungTamPermissions.SubjectsImport)]
    [RequirePermission(TrungTamPermissions.SubjectsCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(TrungTamImportTypes.Subject, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(TrungTamPermissions.SubjectsImport)]
    [RequirePermission(TrungTamPermissions.SubjectsCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, TrungTamImportTypes.Subject, ct));
}

// Thân request trên dây — Name không nullable, validator bắt chuỗi rỗng.
public sealed record CreateSubjectRequest(string Name);

public sealed record UpdateSubjectRequest(string Name, string? Version);
