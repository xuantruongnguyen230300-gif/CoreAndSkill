using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.NongNghiep.Endpoints.Controllers;

// Menu Nông hộ — hợp đồng: card docs/contracts/du-an/households.md; nghiệp vụ: spec/nong-nghiep/nong-ho/business-rules.md, loai-tai-khoan-doi-tuong/business-rules.md.
// Quyền theo thao tác (NH §4): năm khoá. KHÔNG có nhập tệp (P1-Q11). Liên kết tài khoản đi qua lệnh Thêm, Sửa (ADR-0179 quyết định 1.3); ô chọn tài khoản cần `update`.
// Tài khoản liên kết nông hộ tự sửa hồ sơ của mình qua cùng PUT; không tự thêm, xoá, loại bỏ khỏi nhóm — handler trả 403 theo phạm vi, bất kể vai trò.
[ApiController]
[Route(HouseholdsRoute)]
public sealed class HouseholdsController(ISender mediator) : NongNghiepControllerBase
{
    private const string HouseholdsRoute = NongNghiepRoutes.V1 + "/households";

    [HttpGet]
    [RequirePermission(NongNghiepPermissions.HouseholdsRead)]
    public async Task<IActionResult> GetList([FromQuery] GetHouseholdsListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // docs/contracts/exports.md §1 — quyền xuất là quyền RIÊNG. [RequireAntiforgery]: GET này ghi nhật ký kiểm toán nên kiểm X-XSRF-TOKEN như lệnh ghi (ADR-0062, luật S20).
    // Hai đường tĩnh `export`, `account-candidates` không đụng `{id:guid}`.
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(NongNghiepPermissions.HouseholdsExport)]
    public async Task<IActionResult> Export([FromQuery] ExportHouseholdsCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    [HttpGet("account-candidates")]
    [RequirePermission(NongNghiepPermissions.HouseholdsUpdate)]
    public async Task<IActionResult> GetAccountCandidates([FromQuery] GetHouseholdAccountCandidatesQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.HouseholdsRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetHouseholdByIdQuery(id), ct));

    [HttpPost]
    [RequirePermission(NongNghiepPermissions.HouseholdsCreate)]
    public async Task<IActionResult> Create([FromBody] CreateHouseholdRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new CreateHouseholdCommand(
                body.Code, body.Name, body.Phone, body.Email, body.Gender, body.DateOfBirth, body.IdNumber, body.IdIssuePlace, body.IdIssueDate,
                body.ProductionGroupId, body.ProvinceCode, body.WardCode, body.AddressDetail, body.UserId, body.IsActive),
            ct);

        var location = result.IsSuccess ? $"/{HouseholdsRoute}/{result.Value.Id}" : string.Empty;
        return HandleCreated(result, location);
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.HouseholdsUpdate)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateHouseholdRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateHouseholdCommand(
                id, body.Code ?? string.Empty, body.Name, body.Phone, body.Email, body.Gender, body.DateOfBirth, body.IdNumber, body.IdIssuePlace, body.IdIssueDate,
                body.ProductionGroupId ?? Guid.Empty, body.ProvinceCode, body.WardCode, body.AddressDetail, body.UserId, body.IsActive, body.Version),
            ct));

    // Loại bỏ nông hộ ra khỏi nhóm — là một lần sửa nên dùng quyền `update`.
    [HttpPost("{id:guid}/remove-from-group")]
    [RequirePermission(NongNghiepPermissions.HouseholdsUpdate)]
    public async Task<IActionResult> RemoveFromGroup(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new RemoveHouseholdFromGroupCommand(id), ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(NongNghiepPermissions.HouseholdsDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteHouseholdCommand(id), ct));
}

// Thân request trên dây — ô chữ không nullable ở lệnh Thêm (validator bắt chuỗi rỗng). Thân PUT cho `Code`, `ProductionGroupId` NULLABLE: tài khoản liên kết nông hộ tự sửa hồ sơ
// không gửi hai ô đó (máy chủ bỏ qua); nhân viên thiếu hai ô đó nhận REQUIRED ở handler. `IsActive` vắng là true.
public sealed record CreateHouseholdRequest(
    string Code,
    string Name,
    string? Phone,
    string? Email,
    string? Gender,
    DateOnly? DateOfBirth,
    string? IdNumber,
    string? IdIssuePlace,
    DateOnly? IdIssueDate,
    Guid ProductionGroupId,
    string ProvinceCode,
    string WardCode,
    string? AddressDetail,
    Guid? UserId,
    bool IsActive = true);

public sealed record UpdateHouseholdRequest(
    string? Code,
    string Name,
    string? Phone,
    string? Email,
    string? Gender,
    DateOnly? DateOfBirth,
    string? IdNumber,
    string? IdIssuePlace,
    DateOnly? IdIssueDate,
    Guid? ProductionGroupId,
    string ProvinceCode,
    string WardCode,
    string? AddressDetail,
    Guid? UserId,
    bool IsActive = true,
    string? Version = null);
