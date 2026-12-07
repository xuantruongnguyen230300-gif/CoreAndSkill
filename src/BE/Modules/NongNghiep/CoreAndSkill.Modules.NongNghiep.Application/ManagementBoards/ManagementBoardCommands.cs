using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.ManagementBoards;

// POST /api/v1/nong-nghiep/management-boards — docs/contracts/du-an/management-boards.md §5. Gán một nông hộ của nhóm vào ban quản lý.
public sealed record CreateManagementBoardMemberCommand(
    Guid ProductionGroupId,
    Guid HouseholdId,
    string RoleType,
    string RoleName) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/management-boards/{id} — §6. Chỉ đổi vai trò.
public sealed record UpdateManagementBoardMemberCommand(Guid Id, string RoleType, string RoleName, string? Version) : ICommand;

// DELETE — §7. Gỡ khỏi ban quản lý.
public sealed record DeleteManagementBoardMemberCommand(Guid Id) : ICommand;

internal static class ManagementBoardRoleRules
{
    // Ô chữ vai trò: bắt buộc (chỉ khoảng trắng là REQUIRED), tối đa 100 ký tự đo trên chuỗi như người dùng gửi (BQL-BR-06).
    public static IRuleBuilderOptions<T, string> RoleRules<T>(this IRuleBuilder<T, string> rule)
        => rule
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(ManagementBoardRules.RoleMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
}

internal sealed class CreateManagementBoardMemberCommandValidator : AbstractValidator<CreateManagementBoardMemberCommand>
{
    public CreateManagementBoardMemberCommandValidator()
    {
        RuleFor(x => x.ProductionGroupId).RequiredId();
        RuleFor(x => x.HouseholdId).RequiredId();
        RuleFor(x => x.RoleType).RoleRules();
        RuleFor(x => x.RoleName).RoleRules();
    }
}

internal sealed class UpdateManagementBoardMemberCommandValidator : AbstractValidator<UpdateManagementBoardMemberCommand>
{
    public UpdateManagementBoardMemberCommandValidator()
    {
        RuleFor(x => x.RoleType).RoleRules();
        RuleFor(x => x.RoleName).RoleRules();
    }
}

internal sealed class CreateManagementBoardMemberCommandHandler(IManagementBoardRepository board, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<CreateManagementBoardMemberCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateManagementBoardMemberCommand command, CancellationToken ct)
    {
        // Ban quản lý chỉ đọc với tài khoản liên kết nông hộ (BQL-AC-02.8) — kể cả khi vai trò có `create`.
        if (scope.IsRestricted)
            return Result.Failure<CreatedIdDto>(ScopeErrors.LinkedAccountReadOnly);

        var created = ManagementBoardMember.Create(command.ProductionGroupId, command.HouseholdId, command.RoleType, command.RoleName);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var member = created.Value;
        var errors = new List<(string, Error)>();

        if (!await board.GroupExistsAsync(command.ProductionGroupId, ct))
            errors.Add(("ProductionGroupId", ManagementBoardErrors.ProductionGroupNotFound));

        var household = await board.FindHouseholdAsync(command.HouseholdId, ct);
        if (household is null)
            errors.Add(("HouseholdId", ManagementBoardErrors.HouseholdNotFound));
        else if (household.ProductionGroupId != command.ProductionGroupId || !household.IsActive)
            errors.Add(("HouseholdId", ManagementBoardErrors.HouseholdNotInGroup));
        else if (await board.MemberExistsAsync(command.ProductionGroupId, command.HouseholdId, ct))
            errors.Add(("HouseholdId", ManagementBoardErrors.MemberExists));

        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        // Lưu sớm: hai lượt cùng gán một hộ thì lượt thua nhận MEMBER_EXISTS thay vì 500 ở commit.
        if (!await board.AddAsync(member, ct))
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("HouseholdId", ManagementBoardErrors.MemberExists));

        audit.Record(CatalogAudit.Of(
            ManagementBoardRules.AuditSlug, CatalogAudit.Create, member.Id, member.RoleName,
            new { productionGroupId = member.ProductionGroupId, householdId = member.HouseholdId, roleType = member.RoleType, roleName = member.RoleName }));
        return Result.Success(new CreatedIdDto(member.Id));
    }
}

internal sealed class UpdateManagementBoardMemberCommandHandler(IManagementBoardRepository board, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<UpdateManagementBoardMemberCommand, Result>
{
    public async Task<Result> Handle(UpdateManagementBoardMemberCommand command, CancellationToken ct)
    {
        var member = await board.FindByIdAsync(command.Id, ct);
        if (member is null)
            return Result.Failure(ManagementBoardErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        board.SetExpectedVersion(member, version);

        var updated = member.SetRole(command.RoleType, command.RoleName);
        if (updated.IsFailure)
            return updated;

        audit.Record(CatalogAudit.Of(
            ManagementBoardRules.AuditSlug, CatalogAudit.Update, member.Id, member.RoleName,
            new { householdId = member.HouseholdId, roleType = member.RoleType, roleName = member.RoleName }));
        return Result.Success();
    }
}

internal sealed class DeleteManagementBoardMemberCommandHandler(IManagementBoardRepository board, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<DeleteManagementBoardMemberCommand, Result>
{
    public async Task<Result> Handle(DeleteManagementBoardMemberCommand command, CancellationToken ct)
    {
        var member = await board.FindByIdAsync(command.Id, ct);
        if (member is null)
            return Result.Failure(ManagementBoardErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        member.Remove();
        audit.Record(CatalogAudit.Of(ManagementBoardRules.AuditSlug, CatalogAudit.Delete, member.Id, member.RoleName, new { householdId = member.HouseholdId }));
        return Result.Success();
    }
}
