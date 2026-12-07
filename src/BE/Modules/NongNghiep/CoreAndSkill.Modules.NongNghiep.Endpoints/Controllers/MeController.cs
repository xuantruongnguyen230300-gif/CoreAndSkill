using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Endpoint CỦA BẢN THÂN trong module — hợp đồng: card docs/contracts/du-an/me-household.md; quyết định: ADR-0179 quyết định 6.
[ApiController]
[Route(MeRoute)]
public sealed class MeController(ISender mediator) : NongNghiepControllerBase
{
    private const string MeRoute = NongNghiepRoutes.V1 + "/me";

    // Đúng định nghĩa của mức [AuthenticatedOnly] — endpoint của bản thân, không phải ngoại lệ có tên. `data` là null khi phiên không bị giới hạn theo hộ nào.
    [HttpGet("household")]
    [AuthenticatedOnly("Phạm vi nông hộ của chính phiên đang đăng nhập (ADR-0179 quyết định 6)")]
    public async Task<IActionResult> GetMyHousehold(CancellationToken ct)
        => HandleResult(await mediator.Send(new GetMyHouseholdQuery(), ct));
}
