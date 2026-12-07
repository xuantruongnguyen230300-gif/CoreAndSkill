using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Plots;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Vườn (vườn, ao, chuồng) — hợp đồng: card docs/contracts/du-an/gardens.md; nghiệp vụ: spec/nong-nghiep/vuon-ao-chuong/business-rules.md. Tên card là `gardens` nhưng đường dẫn và khoá
// quyền là `plots` (khoá đã seed, mục menu `/nong-nghiep/plots`). Quyền theo thao tác (VAC §4): bốn khoá. CHƯA có nhập tệp — khoá `plots.import` chưa seed. Tài khoản liên kết nông hộ
// thao tác trên vườn CỦA HỘ MÌNH (đọc, và thêm, sửa, xoá nếu vai trò có quyền — VAC-BR-12); vườn của hộ khác như không tồn tại.
[ApiController]
[Route(PlotsRoute)]
public sealed class PlotsController(ISender mediator) : NongNghiepControllerBase
{
    private const string PlotsRoute = NongNghiepRoutes.V1 + "/plots";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.PlotsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetPlotsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PlotsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetPlotByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.PlotsCreate)]
    public async Task<IActionResult> Create([FromBody] CreatePlotRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreatePlotCommand(
                body.HouseholdId, body.Name, body.ProvinceCode, body.WardCode, body.AddressDetail, body.AreaHa, body.ProductionAreaHa, body.ProductionCapacity,
                body.LandTenure, body.LeaseExpiresOn, body.IsActive),
            ct);

        var location = result.IsSuccess ? $"/{PlotsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PlotsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdatePlotRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdatePlotCommand(
                id, body.Name, body.ProvinceCode, body.WardCode, body.AddressDetail, body.AreaHa, body.ProductionAreaHa, body.ProductionCapacity,
                body.LandTenure, body.LeaseExpiresOn, body.IsActive, body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.PlotsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeletePlotCommand(id), ct));
}

// Thân request trên dây — diện tích `decimal?` để vắng thành REQUIRED. `HouseholdId` vắng thì tài khoản liên kết lấy hộ của mình, nhân viên nhận REQUIRED. Thân PUT không có
// `HouseholdId` (không đổi chủ vườn) — nếu client gửi, bị bỏ qua. `IsActive` vắng là true.
public sealed record CreatePlotRequest(
    Guid? HouseholdId,
    string Name,
    string ProvinceCode,
    string WardCode,
    string? AddressDetail,
    decimal? AreaHa,
    decimal? ProductionAreaHa,
    decimal? ProductionCapacity,
    string? LandTenure,
    DateOnly? LeaseExpiresOn,
    bool IsActive = true);

public sealed record UpdatePlotRequest(
    string Name,
    string ProvinceCode,
    string WardCode,
    string? AddressDetail,
    decimal? AreaHa,
    decimal? ProductionAreaHa,
    decimal? ProductionCapacity,
    string? LandTenure,
    DateOnly? LeaseExpiresOn,
    bool IsActive = true,
    string? Version = null);
