using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Core.Application.Permissions;

// PUT /api/v1/core/roles/{id}/permissions — docs/contracts/permissions.md §6. Ghi đè TOÀN BỘ tập quyền cấp được của MỘT vai trò.
// Version: token của VAI TRÒ (không validator: thiếu là 409, không phải 400 — 06-concurrency-control.md §6.3 luật 3).
public sealed record UpdateRolePermissionsEntry(Guid PermissionId, bool? Granted);

public sealed record UpdateRolePermissionsCommand(
    Guid RoleId, string? Version, IReadOnlyList<UpdateRolePermissionsEntry>? Entries) : ICommand<UpdateRolePermissionsResultDto>;

// Chỉ kiểm thứ tính được từ payload — Entries null, phần tử null và granted vắng (granted là field bắt buộc). Phủ đủ danh mục
// và trùng lặp là mã RIÊNG, chặn ở handler/service trước khi ghi (permissions.md §6 "Ghi chú").
internal sealed class UpdateRolePermissionsCommandValidator : AbstractValidator<UpdateRolePermissionsCommand>
{
    public UpdateRolePermissionsCommandValidator()
    {
        RuleFor(x => x.Entries).NotNull().WithErrorCode(CommonErrors.Required.Code);

        RuleForEach(x => x.Entries)
            .NotNull().WithErrorCode(CommonErrors.Required.Code)
            .ChildRules(entry => entry.RuleFor(e => e.Granted).NotNull().WithErrorCode(CommonErrors.Required.Code));
    }
}

internal sealed class UpdateRolePermissionsCommandHandler(IRolePermissionService rolePermissions)
    : IRequestHandler<UpdateRolePermissionsCommand, Result<UpdateRolePermissionsResultDto>>
{
    public async Task<Result<UpdateRolePermissionsResultDto>> Handle(UpdateRolePermissionsCommand command, CancellationToken ct)
    {
        // ValidationBehavior đã chặn Entries null, phần tử null và granted vắng trước khi tới đây.
        var entries = command.Entries!;

        // Trùng permissionId — chặn TRƯỚC khi ghi, tính được từ payload. messageParams nêu id lặp ĐẦU TIÊN theo thứ tự payload.
        var seen = new HashSet<Guid>();
        foreach (var entry in entries)
        {
            if (!seen.Add(entry.PermissionId))
                return Result.Failure<UpdateRolePermissionsResultDto>(PermissionErrors.DuplicateEntryOf(entry.PermissionId));
        }

        var byPermission = entries.ToDictionary(e => e.PermissionId, e => e.Granted!.Value);

        var result = await rolePermissions.ReplaceAsync(command.RoleId, command.Version, byPermission, ct);

        return result.IsSuccess
            ? Result.Success(new UpdateRolePermissionsResultDto(result.Value))
            : Result.Failure<UpdateRolePermissionsResultDto>(result.Error!);
    }
}
