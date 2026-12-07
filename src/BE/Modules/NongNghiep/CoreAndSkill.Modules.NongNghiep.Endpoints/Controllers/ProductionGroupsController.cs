using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionGroups;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Nhóm sản xuất — hợp đồng: card docs/contracts/du-an/production-groups.md; nghiệp vụ: spec/nong-nghiep/nhom-san-xuat/business-rules.md. Quyền theo thao tác (NSX §4): bốn khoá.
// KHÔNG có xuất, nhập, thư viện mẫu (P1-Q29). Tài khoản liên kết nông hộ chỉ ĐỌC — handler ghi trả 403 theo phạm vi (ADR-0179), bất kể vai trò.
[ApiController]
[Route(ProductionGroupsRoute)]
public sealed class ProductionGroupsController(ISender mediator) : NongNghiepControllerBase
{
    private const string ProductionGroupsRoute = NongNghiepRoutes.V1 + "/production-groups";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.ProductionGroupsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetProductionGroupsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProductionGroupsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetProductionGroupByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.ProductionGroupsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateProductionGroupRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateProductionGroupCommand(
                body.Code, body.Name, body.Field, body.Standard, body.CropSpeciesId, body.MainProductId, body.PlantingAreaCode, body.IsPublic,
                body.Longitude, body.Latitude, body.ProvinceCode, body.WardCode, body.AddressDetail, body.IsActive),
            ct);

        var location = result.IsSuccess ? $"/{ProductionGroupsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProductionGroupsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProductionGroupRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateProductionGroupCommand(
                id, body.Name, body.Field, body.Standard, body.CropSpeciesId, body.MainProductId, body.PlantingAreaCode, body.IsPublic,
                body.Longitude, body.Latitude, body.ProvinceCode, body.WardCode, body.AddressDetail, body.IsActive, body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.ProductionGroupsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteProductionGroupCommand(id), ct));
}

// Thân request trên dây — ô chữ không nullable (validator bắt chuỗi rỗng), Guid vắng là Guid rỗng (validator bắt), kinh/vĩ độ `decimal?` để vắng thành REQUIRED. `IsPublic`,
// `IsActive` vắng là true. Thân PUT không có `Code` (mã khoá sau khi tạo) — nếu client gửi, bị bỏ qua.
public sealed record CreateProductionGroupRequest(
    string Code,
    string Name,
    string Field,
    string Standard,
    Guid CropSpeciesId,
    Guid MainProductId,
    string? PlantingAreaCode,
    decimal? Longitude,
    decimal? Latitude,
    string ProvinceCode,
    string WardCode,
    string? AddressDetail,
    bool IsPublic = true,
    bool IsActive = true);

public sealed record UpdateProductionGroupRequest(
    string Name,
    string Field,
    string Standard,
    Guid CropSpeciesId,
    Guid MainProductId,
    string? PlantingAreaCode,
    decimal? Longitude,
    decimal? Latitude,
    string ProvinceCode,
    string WardCode,
    string? AddressDetail,
    bool IsPublic = true,
    bool IsActive = true,
    string? Version = null);
