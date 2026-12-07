using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Procurement;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Thu hoạch — hợp đồng: card docs/contracts/du-an/harvests.md; nghiệp vụ: spec/nong-nghiep/thu-hoach/business-rules.md. Bản đầu CHỈ XEM (P4-Q07, TH-AC-02.1: không có nút Thêm mới): một khoá `read`, hai endpoint GET
// với hai chế độ (theo kế hoạch / khác); thêm GET chi tiết kèm bảng sản lượng theo nông hộ. Sản lượng do pha 2 ghi (kỳ dự báo, công việc thu hoạch). Phạm vi (ADR-0179, TH-BR-05): mùa vụ cấp nhóm; số cộng chỉ tính dòng của hộ mình với tài khoản liên kết.
[ApiController]
[Route(HarvestsRoute)]
public sealed class HarvestsController(ISender mediator) : NongNghiepControllerBase
{
    private const string HarvestsRoute = NongNghiepRoutes.V1 + "/harvests";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.HarvestsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetHarvestsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Hộp xem: `mode` đi kèm id vì id kỳ dự báo và id mùa vụ cùng là uuid (card §3). Ngoài phạm vi của tài khoản liên kết nông hộ là 404.
    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.HarvestsRead)]
    public async Task<IActionResult> GetById(Guid id, [FromQuery] string mode = HarvestModes.Planned, CancellationToken ct = default)
        => HandleResult(await mediator.Send(new GetHarvestByIdQuery(id, mode), ct));
}
