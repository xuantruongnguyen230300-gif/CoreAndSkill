using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.ControlAssessments;
using CoreAndSkill.Modules.NongNghiep.Application.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Kế hoạch kiểm soát nội bộ — hợp đồng: card docs/contracts/du-an/control-plans.md; nghiệp vụ: spec/nong-nghiep/ke-hoach-kiem-soat/business-rules.md. Quyền (KS §4): `read`, `create`, `update`, `delete`, `lock` (Chốt kế hoạch), `cancel` (Hủy).
// Phạm vi nông hộ (ADR-0179): tài khoản liên kết chỉ thấy kế hoạch có hộ mình; mọi thao tác ghi bị chặn ở handler.
[ApiController]
[Route(ControlPlansRoute)]
public sealed class ControlPlansController(ISender mediator) : NongNghiepControllerBase
{
    private const string ControlPlansRoute = NongNghiepRoutes.V1 + "/control-plans";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ControlPlansRead)]
    public async Task<IActionResult> GetList([FromQuery] GetControlPlansListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Ô chọn người phụ trách — người dùng Hoạt động của đơn vị; người lập kế hoạch có thể không có quyền xem màn Người dùng của Core.
    [HttpGet("assessor-options")]
    [RequirePermission(NongNghiepPermissions.ControlPlansRead)]
    public async Task<IActionResult> GetAssessorOptions([FromQuery] GetControlPlanAssessorOptionsQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ControlPlansRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetControlPlanByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.ControlPlansCreate)]
    public async Task<IActionResult> Create([FromBody] CreateControlPlanRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateControlPlanCommand(body.Name, body.QuestionSetId, body.Frequency, body.StartDate, body.EndDate, body.Note, body.AssessorUserIds, body.Households), ct);

        var location = result.IsSuccess ? $"/{ControlPlansRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ControlPlansUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateControlPlanRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateControlPlanCommand(id, body.Name, body.QuestionSetId, body.Frequency, body.StartDate, body.EndDate, body.Note, body.AssessorUserIds, body.Households, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ControlPlansDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteControlPlanCommand(id), ct));

    [HttpPost("{id:guid}/lock")]
    [RequirePermission(NongNghiepPermissions.ControlPlansLock)]
    public async Task<IActionResult> Lock(Guid id, [FromBody] ControlPlanVersionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new LockControlPlanCommand(id, body.Version), ct));

    [HttpPost("{id:guid}/cancel")]
    [RequirePermission(NongNghiepPermissions.ControlPlansCancel)]
    public async Task<IActionResult> Cancel(Guid id, [FromBody] ControlPlanVersionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CancelControlPlanCommand(id, body.Version), ct));
}

// Thân request trên dây — Guid vắng là Guid rỗng, ô ngày vắng là null (validator bắt REQUIRED).
public sealed record CreateControlPlanRequest(
    string Name,
    Guid QuestionSetId,
    string Frequency,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string? Note,
    IReadOnlyList<Guid>? AssessorUserIds,
    IReadOnlyList<ControlPlanHouseholdRow>? Households);

public sealed record UpdateControlPlanRequest(
    string Name,
    Guid QuestionSetId,
    string Frequency,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string? Note,
    IReadOnlyList<Guid>? AssessorUserIds,
    IReadOnlyList<ControlPlanHouseholdRow>? Households,
    string? Version = null);

public sealed record ControlPlanVersionRequest(string? Version = null);

// Thực hiện đánh giá — hợp đồng: card docs/contracts/du-an/control-assessments.md; nghiệp vụ: spec/nong-nghiep/thuc-hien-danh-gia/business-rules.md. Quyền (DG §4): `read` xem phiếu và kết quả, `perform` mở phiếu, trả lời, hoàn thành —
// và chỉ người phụ trách của kế hoạch làm được (DG-BR-02, kiểm ở handler). Xem phiếu KHÔNG đổi trạng thái — chỉ lệnh `start` mới đổi (DG-BR-08). Phạm vi nông hộ: tài khoản liên kết chỉ thấy phiếu của hộ mình và không làm phiếu.
[ApiController]
[Route(ControlAssessmentsRoute)]
public sealed class ControlAssessmentsController(ISender mediator) : NongNghiepControllerBase
{
    private const string ControlAssessmentsRoute = NongNghiepRoutes.V1 + "/control-assessments";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ControlAssessmentsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetControlAssessmentsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("summary")]
    [RequirePermission(NongNghiepPermissions.ControlAssessmentsRead)]
    public async Task<IActionResult> GetSummary([FromQuery] GetControlAssessmentSummaryQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ControlAssessmentsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetControlAssessmentByIdQuery(id), ct));

    [HttpPost("{id:guid}/start")]
    [RequirePermission(NongNghiepPermissions.ControlAssessmentsPerform)]
    public async Task<IActionResult> Start(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new StartControlAssessmentCommand(id), ct));

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ControlAssessmentsPerform)]
    public async Task<IActionResult> Save(Guid id, [FromBody] SaveControlAssessmentRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new SaveControlAssessmentCommand(id, body.Note, body.Answers), ct));

    [HttpPost("{id:guid}/complete")]
    [RequirePermission(NongNghiepPermissions.ControlAssessmentsPerform)]
    public async Task<IActionResult> Complete(Guid id, [FromBody] SaveControlAssessmentRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CompleteControlAssessmentCommand(id, body.Note, body.Answers), ct));
}

public sealed record SaveControlAssessmentRequest(string? Note, IReadOnlyList<AssessmentAnswerRow>? Answers);
