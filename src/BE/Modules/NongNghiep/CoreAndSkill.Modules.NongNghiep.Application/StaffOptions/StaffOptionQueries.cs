using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.StaffOptions;

// GET /api/v1/nong-nghiep/staff-options — card docs/contracts/du-an/staff-options.md. Ô chọn *Người phụ trách* của kho vật tư, kho nông sản, đợt thu mua và *Nhân viên phụ trách* của kế hoạch kiểm soát:
// người dùng Hoạt động của đơn vị, chỉ id và tên, tìm chữ, tối đa 20 dòng. Thay lối `GET /core/users` đòi `core.user.read` mà người làm kho không có.
public sealed record GetStaffOptionsQuery(string? Search = null) : IQuery<IReadOnlyList<StaffOptionDto>>;

public sealed record StaffOptionDto(Guid UserId, string UserName, string FullName);

public static class StaffOptionRules
{
    public const int Limit = 20;

    // Cổng: Thêm HOẶC Sửa của ít nhất một màn có ô người phụ trách. Cổng là Thêm/Sửa, không phải Xem — danh sách, chi tiết đã hiện tên người phụ trách ngay trên bản ghi, ô chọn chỉ cần khi mở form.
    // `[RequirePermission]` có nghĩa "tất cả các khoá" nên không diễn đạt được "một trong tám khoá": kiểm ở handler, cùng khuôn question-sets/group-options.
    public static readonly IReadOnlyList<string> GateKeys =
    [
        NongNghiepPermissions.MaterialWarehousesCreate,
        NongNghiepPermissions.MaterialWarehousesUpdate,
        NongNghiepPermissions.ProduceWarehousesCreate,
        NongNghiepPermissions.ProduceWarehousesUpdate,
        NongNghiepPermissions.ProcurementPlansCreate,
        NongNghiepPermissions.ProcurementPlansUpdate,
        NongNghiepPermissions.ControlPlansCreate,
        NongNghiepPermissions.ControlPlansUpdate,
    ];
}

internal sealed class GetStaffOptionsQueryValidator : AbstractValidator<GetStaffOptionsQuery>
{
    public GetStaffOptionsQueryValidator()
    {
        RuleFor(x => x.Search).MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal sealed class GetStaffOptionsQueryHandler(IUserQueryService users, IPermissionChecker permissions, ICurrentUser user, IHouseholdScope scope)
    : IRequestHandler<GetStaffOptionsQuery, Result<IReadOnlyList<StaffOptionDto>>>
{
    public async Task<Result<IReadOnlyList<StaffOptionDto>>> Handle(GetStaffOptionsQuery query, CancellationToken ct)
    {
        // Người dùng không xác định (tiến trình hệ thống) không đi qua đường này.
        if (user.UserId is not { } userId)
            return Result.Failure<IReadOnlyList<StaffOptionDto>>(CommonErrors.Forbidden);

        var granted = await permissions.GetEffectivePermissionsAsync(userId, ct);
        if (!StaffOptionRules.GateKeys.Any(granted.Contains))
            return Result.Failure<IReadOnlyList<StaffOptionDto>>(CommonErrors.Forbidden);

        // Tài khoản liên kết nông hộ nhận mảng rỗng dù vai trò có Thêm/Sửa — không lộ người dùng khác của đơn vị (cùng khuôn households/account-candidates).
        if (scope.IsRestricted)
            return Result.Success<IReadOnlyList<StaffOptionDto>>([]);

        var search = string.IsNullOrWhiteSpace(query.Search) ? null : query.Search.Trim();
        var found = await users.SearchAsync(new UserSearchCriteria(1, StaffOptionRules.Limit, "fullName", false, search, null, "active"), ct);

        return Result.Success<IReadOnlyList<StaffOptionDto>>([.. found.Items.Select(u => new StaffOptionDto(u.Id, u.UserName, u.FullName))]);
    }
}
