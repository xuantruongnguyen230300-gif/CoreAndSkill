using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.QuestionGroups;
using CoreAndSkill.Modules.NongNghiep.Application.Questions;
using CoreAndSkill.Modules.NongNghiep.Application.QuestionSets;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Nhóm câu hỏi — hợp đồng: card docs/contracts/du-an/question-groups.md (khuôn catalog.md); nghiệp vụ: spec/nong-nghiep/nhom-cau-hoi/business-rules.md. KHÔNG có nhập/xuất tệp, KHÔNG có thư viện mẫu.
[ApiController]
[Route(QuestionGroupsRoute)]
public sealed class QuestionGroupsController(ISender mediator) : NongNghiepControllerBase
{
    private const string QuestionGroupsRoute = NongNghiepRoutes.V1 + "/question-groups";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.QuestionGroupsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetQuestionGroupsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.QuestionGroupsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetQuestionGroupByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.QuestionGroupsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateQuestionGroupRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(new CreateQuestionGroupCommand(body.Code, body.Name, body.Description, body.IsActive), ct);

        var location = result.IsSuccess ? $"/{QuestionGroupsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.QuestionGroupsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateQuestionGroupRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new UpdateQuestionGroupCommand(id, body.Code, body.Name, body.Description, body.IsActive, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.QuestionGroupsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteQuestionGroupCommand(id), ct));
}

public sealed record CreateQuestionGroupRequest(string Code, string Name, string? Description, bool IsActive = true);

public sealed record UpdateQuestionGroupRequest(string Code, string Name, string? Description, bool IsActive = true, string? Version = null);

// Menu Câu hỏi — hợp đồng: card docs/contracts/du-an/questions.md (khuôn catalog.md); nghiệp vụ: spec/nong-nghiep/cau-hoi/business-rules.md. Có xuất, nhập tệp và xem trước.
[ApiController]
[Route(QuestionsRoute)]
public sealed class QuestionsController(ISender mediator) : NongNghiepControllerBase
{
    private const string QuestionsRoute = NongNghiepRoutes.V1 + "/questions";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.QuestionsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetQuestionsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất là quyền RIÊNG. [RequireAntiforgery]: GET này ghi nhật ký kiểm toán (ADR-0062, luật S20). Đường tĩnh `export` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.QuestionsExport)]
    public async Task<IActionResult> Export([FromQuery] ExportQuestionsCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.QuestionsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetQuestionByIdQuery(id), ct));

    // Xem trước (CQ-AC-02.9): không lưu gì. Quyền Thêm hoặc Sửa đều dùng form nên cổng là `read`; kiểm bộ quy tắc như lúc lưu.
    [HttpPost("preview")]
    [RequirePermission(NongNghiepPermissions.QuestionsRead)]
    public async Task<IActionResult> Preview([FromBody] PreviewQuestionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new PreviewQuestionQuery(body.Code, body.Content, body.Type, body.HasCorrectAnswer, body.ScoringGuide, body.Options), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.QuestionsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateQuestionRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateQuestionCommand(body.Code, body.Content, body.Type, body.HasCorrectAnswer, body.ScoringGuide, body.Options, body.IsActive), ct);

        var location = result.IsSuccess ? $"/{QuestionsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.QuestionsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateQuestionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateQuestionCommand(id, body.Code, body.Content, body.Type, body.HasCorrectAnswer, body.ScoringGuide, body.Options, body.IsActive, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.QuestionsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteQuestionCommand(id), ct));

    // Nhập từ tệp — docs/contracts/exports.md §2. Cả hai action đòi quyền nhập VÀ quyền tạo (CH-BR-08, ADR-0158 quyết định 13).
    [HttpPost("import/template")]
    [RequirePermission(NongNghiepPermissions.QuestionsImport)]
    [RequirePermission(NongNghiepPermissions.QuestionsCreate)]
    public async Task<IActionResult> ImportTemplate(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(NongNghiepImportTypes.Question, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(NongNghiepPermissions.QuestionsImport)]
    [RequirePermission(NongNghiepPermissions.QuestionsCreate)]
    public async Task<IActionResult> Import([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, NongNghiepImportTypes.Question, ct));
}

// Thân request trên dây — ô chữ không nullable ở Thêm/Sửa (validator bắt chuỗi rỗng). `HasCorrectAnswer` vắng là false (công tắc tắt); `IsActive` vắng là true.
public sealed record CreateQuestionRequest(
    string Code,
    string Content,
    string Type,
    bool HasCorrectAnswer,
    string? ScoringGuide,
    IReadOnlyList<QuestionOptionRow>? Options,
    bool IsActive = true);

public sealed record UpdateQuestionRequest(
    string Code,
    string Content,
    string Type,
    bool HasCorrectAnswer,
    string? ScoringGuide,
    IReadOnlyList<QuestionOptionRow>? Options,
    bool IsActive = true,
    string? Version = null);

public sealed record PreviewQuestionRequest(
    string? Code,
    string? Content,
    string? Type,
    bool HasCorrectAnswer,
    string? ScoringGuide,
    IReadOnlyList<QuestionOptionRow>? Options);

// Menu Bộ câu hỏi — hợp đồng: card docs/contracts/du-an/question-sets.md (khuôn catalog.md); nghiệp vụ: spec/nong-nghiep/bo-cau-hoi/business-rules.md. Có xuất, KHÔNG có nhập tệp (nguồn chỉ có Xuất dữ liệu).
// Hai endpoint `group-options`, `question-options` phục vụ hộp chọn của màn lập bộ: người có Thêm HOẶC Sửa bộ đọc được ngân hàng câu hỏi (BCH-BR-09) — kiểm ở handler.
[ApiController]
[Route(QuestionSetsRoute)]
public sealed class QuestionSetsController(ISender mediator) : NongNghiepControllerBase
{
    private const string QuestionSetsRoute = NongNghiepRoutes.V1 + "/question-sets";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.QuestionSetsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetQuestionSetsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.QuestionSetsExport)]
    public async Task<IActionResult> Export([FromQuery] ExportQuestionSetsCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    // Nút *Đặt mã tự động* (BCH-AC-02.11) — chỉ người thêm bộ cần.
    [HttpGet("suggest-code")]
    [RequirePermission(NongNghiepPermissions.QuestionSetsCreate)]
    public async Task<IActionResult> SuggestCode(CancellationToken ct)
        => HandleResult(await mediator.Send(new SuggestQuestionSetCodeQuery(), ct));

    [HttpGet("group-options")]
    [RequirePermission(NongNghiepPermissions.QuestionSetsRead)]
    public async Task<IActionResult> GetGroupOptions([FromQuery] GetQuestionSetGroupOptionsQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("question-options")]
    [RequirePermission(NongNghiepPermissions.QuestionSetsRead)]
    public async Task<IActionResult> GetQuestionOptions([FromQuery] GetQuestionSetQuestionOptionsQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.QuestionSetsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetQuestionSetByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.QuestionSetsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateQuestionSetRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateQuestionSetCommand(body.Code, body.Name, body.ControlType, body.PassThreshold, body.ScoringMethod, body.Note, body.Groups, body.IsActive), ct);

        var location = result.IsSuccess ? $"/{QuestionSetsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.QuestionSetsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateQuestionSetRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateQuestionSetCommand(id, body.Code, body.Name, body.ControlType, body.PassThreshold, body.ScoringMethod, body.Note, body.Groups, body.IsActive, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.QuestionSetsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteQuestionSetCommand(id), ct));
}

public sealed record CreateQuestionSetRequest(
    string Code,
    string Name,
    string ControlType,
    int? PassThreshold,
    string ScoringMethod,
    string? Note,
    IReadOnlyList<QuestionSetGroupRow>? Groups,
    bool IsActive = true);

public sealed record UpdateQuestionSetRequest(
    string Code,
    string Name,
    string ControlType,
    int? PassThreshold,
    string ScoringMethod,
    string? Note,
    IReadOnlyList<QuestionSetGroupRow>? Groups,
    bool IsActive = true,
    string? Version = null);
