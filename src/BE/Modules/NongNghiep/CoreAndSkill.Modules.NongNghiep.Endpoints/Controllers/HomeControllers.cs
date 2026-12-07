using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Home;
using CoreAndSkill.Modules.NongNghiep.Application.StaffOptions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Trang chủ nông nghiệp — hợp đồng: card docs/contracts/du-an/home.md; nghiệp vụ: spec/nong-nghiep/trang-chu/business-rules.md. Chỉ đọc.
//
// KHÔNG khoá quyền của trang (TC-BR-01): mọi người dùng đã đăng nhập của đơn vị mở được, kể cả người không có quyền ở menu nào (TC-AC-01.2) — nhiều [RequirePermission] trên một action là phép VÀ
// nên không có khoá nào dùng chung được. Quyền thật nằm ở MỖI KHỐI: handler đọc tập quyền hiệu lực một lần và khối thiếu quyền Xem nguồn là null (TC-BR-02). Lý do viết thẳng trong attribute: luật R8 (hình dạng 4).
// Ngoại lệ có tên mới của mức [AuthenticatedOnly], cùng cách ADR-0175 làm cho trang chủ của trung-tam — ADR-0182 quyết định 3 (dòng `[AuthenticatedOnly]` ở docs/quy-uoc/be-api-controller.md §4.2).
[ApiController]
[Route(HomeRoute)]
public sealed class HomeController(ISender mediator) : NongNghiepControllerBase
{
    private const string HomeRoute = NongNghiepRoutes.V1 + "/home";

    [HttpGet("overview")]
    [AuthenticatedOnly("ADR-0182, TC-BR-01: trang chủ mở cho mọi người dùng đã đăng nhập của đơn vị, không khoá quyền riêng; quyền Xem của tài nguyên nguồn kiểm theo từng khối ở handler (TC-BR-02)")]
    public async Task<IActionResult> GetOverview(CancellationToken ct)
        => HandleResult(await mediator.Send(new GetHomeOverviewQuery(), ct));

    // Trang của tài khoản liên kết nông hộ; `data` là null khi phiên không liên kết hộ nào (cùng quy ước me/household).
    [HttpGet("farmer")]
    [AuthenticatedOnly("ADR-0182, TC-BR-01: trang chủ mở cho mọi người dùng đã đăng nhập của đơn vị, không khoá quyền riêng; quyền Xem của tài nguyên nguồn kiểm theo từng khối ở handler (TC-BR-02)")]
    public async Task<IActionResult> GetFarmer(CancellationToken ct)
        => HandleResult(await mediator.Send(new GetHomeFarmerQuery(), ct));
}

// Ô chọn người phụ trách — hợp đồng: card docs/contracts/du-an/staff-options.md. Cổng thật ở handler: Thêm HOẶC Sửa của ít nhất một màn có ô người phụ trách (kho vật tư, kho nông sản, kế hoạch thu mua,
// kế hoạch kiểm soát) — `[RequirePermission]` có nghĩa "tất cả các khoá" nên không diễn đạt được "một trong tám khoá" (cùng khuôn question-sets/group-options). Ngoại lệ có tên của mức [AuthenticatedOnly],
// ADR-0182 quyết định 3.
[ApiController]
[Route(StaffOptionsRoute)]
public sealed class StaffOptionsController(ISender mediator) : NongNghiepControllerBase
{
    private const string StaffOptionsRoute = NongNghiepRoutes.V1 + "/staff-options";

    [HttpGet]
    [AuthenticatedOnly("ADR-0182: cổng quyền là Thêm hoặc Sửa của một trong bốn màn có ô người phụ trách, kiểm ở handler vì RequirePermission chỉ có nghĩa tất cả; tránh bắt người làm kho có core.user.read")]
    public async Task<IActionResult> GetStaffOptions([FromQuery] GetStaffOptionsQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));
}
