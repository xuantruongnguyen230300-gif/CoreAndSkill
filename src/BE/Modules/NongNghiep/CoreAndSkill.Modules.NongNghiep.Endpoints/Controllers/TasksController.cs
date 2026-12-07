using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Tasks;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Công việc (Đánh giá chất lượng công việc) — hợp đồng: card docs/contracts/du-an/tasks.md; nghiệp vụ: spec/nong-nghiep/cong-viec/business-rules.md. Quyền theo thao tác (CV §5): năm khoá, KHÔNG có Xoá (CV-BR-14) nên không có DELETE.
// `create` cho công việc phát sinh, `update` cho sửa, `report` cho báo hoàn thành (nông hộ báo việc của mình, người nhóm báo thay), `approve` cho Duyệt và Yêu cầu làm lại ("Phê duyệt nhật ký" của nguồn).
// Phạm vi nông hộ (ADR-0179): tài khoản liên kết thấy, báo và tạo việc phát sinh của hộ mình; Duyệt, Làm lại, Sửa bị chặn ở handler.
[ApiController]
[Route(TasksRoute)]
public sealed class TasksController(ISender mediator) : NongNghiepControllerBase
{
    private const string TasksRoute = NongNghiepRoutes.V1 + "/tasks";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.TasksRead)]
    public async Task<IActionResult> GetList([FromQuery] GetTasksListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Route cố định `summary` đứng trước `{id:guid}` về nghĩa, nhưng ràng buộc `:guid` đã đủ loại trùng.
    [HttpGet("summary")]
    [RequirePermission(NongNghiepPermissions.TasksRead)]
    public async Task<IActionResult> GetSummary([FromQuery] GetTasksSummaryQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.TasksRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetTaskByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.TasksCreate)]
    public async Task<IActionResult> Create([FromBody] CreateTaskRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateTaskCommand(
                body.SeasonId, body.Reason, body.Name, body.Instruction, body.IsRequired, body.NeedsTechnicalCheck, body.PlannedStartDate, body.PlannedEndDate,
                body.LaborCostType, body.LaborNorm, body.Materials, body.PlotIds),
            ct);

        return HandleCreated(result, $"/{TasksRoute}");
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.TasksUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateTaskRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateTaskCommand(
                id, body.Reason, body.Name, body.Instruction, body.IsRequired, body.NeedsTechnicalCheck, body.PlannedStartDate, body.PlannedEndDate,
                body.LaborCostType, body.LaborNorm, body.Materials, body.Version),
            ct));

    [HttpPost("{id:guid}/report")]
    [RequirePermission(NongNghiepPermissions.TasksReport)]
    public async Task<IActionResult> Report(Guid id, [FromBody] ReportTaskRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new ReportTaskCommand(id, body.DoneDate, body.Note, body.Version), ct));

    [HttpPost("{id:guid}/approve")]
    [RequirePermission(NongNghiepPermissions.TasksApprove)]
    public async Task<IActionResult> Approve(Guid id, [FromBody] TaskVersionRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new ApproveTaskCommand(id, body.Version), ct));

    [HttpPost("{id:guid}/rework")]
    [RequirePermission(NongNghiepPermissions.TasksApprove)]
    public async Task<IActionResult> Rework(Guid id, [FromBody] ReworkTaskRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new ReworkTaskCommand(id, body.Reason, body.Version), ct));
}

// Thân request trên dây — ô chữ nullable (validator bắt vắng), Guid vắng là Guid rỗng (validator bắt), ô ngày vắng là null (REQUIRED), hai cờ vắng là false, `PlotIds`, `Materials` vắng là null.
public sealed record CreateTaskRequest(
    Guid SeasonId,
    string? Reason,
    string? Name,
    string? Instruction,
    DateOnly? PlannedStartDate,
    DateOnly? PlannedEndDate,
    string? LaborCostType,
    decimal? LaborNorm,
    IReadOnlyList<TaskMaterialRow>? Materials,
    IReadOnlyList<Guid>? PlotIds,
    bool IsRequired = false,
    bool NeedsTechnicalCheck = false);

public sealed record UpdateTaskRequest(
    string? Reason,
    string? Name,
    string? Instruction,
    DateOnly? PlannedStartDate,
    DateOnly? PlannedEndDate,
    string? LaborCostType,
    decimal? LaborNorm,
    IReadOnlyList<TaskMaterialRow>? Materials,
    string? Version = null,
    bool IsRequired = false,
    bool NeedsTechnicalCheck = false);

public sealed record ReportTaskRequest(DateOnly? DoneDate, string? Note, string? Version = null);

public sealed record TaskVersionRequest(string? Version = null);

public sealed record ReworkTaskRequest(string? Reason, string? Version = null);
