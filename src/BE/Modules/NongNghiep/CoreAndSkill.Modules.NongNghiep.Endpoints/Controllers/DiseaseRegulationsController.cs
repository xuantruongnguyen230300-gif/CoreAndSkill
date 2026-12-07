using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Quy định xử lý dịch bệnh, dịch hại — hợp đồng: card docs/contracts/du-an/disease-regulations.md; nghiệp vụ: spec/nong-nghiep/quy-dinh-dich-benh/business-rules.md. Quyền theo thao tác (QD §5):
// năm khoá — bật/tắt Hoạt động là quyền RIÊNG `update-status`. KHÔNG có xuất, nhập tệp, thư viện mẫu. Tài khoản liên kết nông hộ chỉ ĐỌC — handler ghi trả 403 theo phạm vi (ADR-0179), bất kể vai trò.
[ApiController]
[Route(DiseaseRegulationsRoute)]
public sealed class DiseaseRegulationsController(ISender mediator) : NongNghiepControllerBase
{
    private const string DiseaseRegulationsRoute = NongNghiepRoutes.V1 + "/disease-regulations";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.DiseaseRegulationsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetDiseaseRegulationsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.DiseaseRegulationsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetDiseaseRegulationByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.DiseaseRegulationsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateDiseaseRegulationRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateDiseaseRegulationCommand(body.Name, body.Field, body.CropSpeciesId, body.DiseaseId, body.Standard, body.Description, body.IsActive),
            ct);

        var location = result.IsSuccess ? $"/{DiseaseRegulationsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.DiseaseRegulationsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateDiseaseRegulationRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateDiseaseRegulationCommand(id, body.Name, body.Field, body.CropSpeciesId, body.DiseaseId, body.Standard, body.Description, body.Version),
            ct));

    [HttpPut("{id:guid}/status")]
    [RequirePermission(NongNghiepPermissions.DiseaseRegulationsUpdateStatus)]
    public async Task<IActionResult> SetStatus(Guid id, [FromBody] SetDiseaseRegulationStatusRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new SetDiseaseRegulationStatusCommand(id, body.IsActive, body.Version), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.DiseaseRegulationsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteDiseaseRegulationCommand(id), ct));
}

// Thân request trên dây — ô chữ nullable (validator bắt vắng), Guid vắng là Guid rỗng (validator bắt). `IsActive` của Thêm vắng là true; thân Sửa không có `IsActive` (đổi trạng thái là lệnh riêng).
public sealed record CreateDiseaseRegulationRequest(
    string? Name,
    string? Field,
    Guid CropSpeciesId,
    Guid? DiseaseId,
    string? Standard,
    string? Description,
    bool IsActive = true);

public sealed record UpdateDiseaseRegulationRequest(
    string? Name,
    string? Field,
    Guid CropSpeciesId,
    Guid? DiseaseId,
    string? Standard,
    string? Description,
    string? Version = null);

public sealed record SetDiseaseRegulationStatusRequest(bool? IsActive, string? Version = null);
