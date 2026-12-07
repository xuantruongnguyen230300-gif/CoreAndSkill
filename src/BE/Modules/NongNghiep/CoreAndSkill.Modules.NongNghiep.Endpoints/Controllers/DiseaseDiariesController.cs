using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseDiaries;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Nhật ký dịch bệnh, dịch hại — hợp đồng: card docs/contracts/du-an/disease-diaries.md; nghiệp vụ: spec/nong-nghiep/nhat-ky-dich-benh/business-rules.md. Quyền (NKDB §5): `read`, `create`; KHÔNG có sửa, xoá (NKDB-BR-06)
// nên không có PUT, DELETE. Gửi yêu cầu cấp phát vật tư từ nhật ký dùng `create` (Pha 3 sẽ đổi sang quyền của phiếu yêu cầu cấp phát). Phạm vi nông hộ (ADR-0179): hộ chỉ thấy và chỉ ghi nhật ký của hộ mình.
[ApiController]
[Route(DiseaseDiariesRoute)]
public sealed class DiseaseDiariesController(ISender mediator) : NongNghiepControllerBase
{
    private const string DiseaseDiariesRoute = NongNghiepRoutes.V1 + "/disease-diaries";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.DiseaseDiariesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetDiseaseDiariesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.DiseaseDiariesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetDiseaseDiaryByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.DiseaseDiariesCreate)]
    public async Task<IActionResult> Create([FromBody] CreateDiseaseDiaryRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateDiseaseDiaryCommand(body.SeasonId, body.HouseholdId, body.PlotId, body.DiseaseId, body.RecordedDate, body.Description),
            ct);

        var location = result.IsSuccess ? $"/{DiseaseDiariesRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPost("{id:guid}/request-requisition")]
    [RequirePermission(NongNghiepPermissions.DiseaseDiariesCreate)]
    public async Task<IActionResult> RequestRequisition(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new RequestRequisitionCommand(id), ct));
}

// Thân request trên dây — Guid vắng là Guid rỗng (validator bắt; `HouseholdId` rỗng được với tài khoản liên kết), ô ngày vắng là null (REQUIRED).
public sealed record CreateDiseaseDiaryRequest(
    Guid SeasonId,
    Guid HouseholdId,
    Guid PlotId,
    Guid DiseaseId,
    DateOnly? RecordedDate,
    string? Description);
