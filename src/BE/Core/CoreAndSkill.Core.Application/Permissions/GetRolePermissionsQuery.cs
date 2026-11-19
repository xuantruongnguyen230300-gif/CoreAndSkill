using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Permissions;

// GET /api/v1/core/roles/{id}/permissions — docs/contracts/permissions.md §4.
public sealed record GetRolePermissionsQuery(Guid RoleId) : IQuery<RolePermissionsDto>;

internal sealed class GetRolePermissionsQueryHandler(IRolePermissionService rolePermissions)
    : IRequestHandler<GetRolePermissionsQuery, Result<RolePermissionsDto>>
{
    public async Task<Result<RolePermissionsDto>> Handle(GetRolePermissionsQuery query, CancellationToken ct)
    {
        var dto = await rolePermissions.GetAsync(query.RoleId, ct);
        return dto is null
            ? Result.Failure<RolePermissionsDto>(RoleErrors.NotFound)
            : Result.Success(dto);
    }
}
