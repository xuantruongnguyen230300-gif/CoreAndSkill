using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Đơn vị hành chính Tỉnh → Xã — hợp đồng: card docs/contracts/du-an/administrative-units.md; nghiệp vụ: spec/nong-nghiep/dia-chi-hanh-chinh/business-rules.md.
// Chỉ đọc, dữ liệu chung mọi đơn vị nhúng trong mã module (ADR-0178).
//
// KHÔNG khoá quyền: dữ liệu hành chính chung mọi đơn vị, chỉ đọc, không nhạy cảm — mọi màn có địa chỉ của nhiều tài nguyên cần nó, mà nhiều [RequirePermission] trên
// một action là phép VÀ nên không có khoá nào dùng chung được. Lý do viết thẳng trong attribute: luật R8 (hình dạng 4) chỉ cho câu tiếng Việt ở đối số attribute. Đây là ngoại lệ có tên của mức [AuthenticatedOnly] (ADR-0178 quyết định 3, ghi ở
// docs/quy-uoc/be-api-controller.md §4.2), cùng cách ADR-0175 làm cho trang chủ của trung-tam.
[ApiController]
[Route(AdministrativeUnitsRoute)]
public sealed class AdministrativeUnitsController(ISender mediator) : NongNghiepControllerBase
{
    private const string AdministrativeUnitsRoute = NongNghiepRoutes.V1 + "/administrative-units";

    [HttpGet("provinces")]
    [AuthenticatedOnly("ADR-0178 quyết định 3: dữ liệu hành chính chung mọi đơn vị, chỉ đọc, không nhạy cảm; mọi màn có địa chỉ cần nó nên không có khoá quyền riêng")]
    public async Task<IActionResult> GetProvinces(CancellationToken ct)
        => HandleResult(await mediator.Send(new GetProvincesQuery(), ct));

    // `{provinceCode}` là chuỗi mã (giữ số 0 đầu) — không ràng buộc guid.
    [HttpGet("provinces/{provinceCode}/wards")]
    [AuthenticatedOnly("ADR-0178 quyết định 3: dữ liệu hành chính chung mọi đơn vị, chỉ đọc, không nhạy cảm; mọi màn có địa chỉ cần nó nên không có khoá quyền riêng")]
    public async Task<IActionResult> GetWards(string provinceCode, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetWardsQuery(provinceCode), ct));
}
