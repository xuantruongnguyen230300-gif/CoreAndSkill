using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Households;

// POST /api/v1/nong-nghiep/households — docs/contracts/du-an/households.md §4. Địa chỉ phẳng: ba field như AddressInput (administrative-units.md §3).
public sealed record CreateHouseholdCommand(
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
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/households/{id} — §5. Tài khoản liên kết nông hộ tự sửa hồ sơ của mình: `Code`, `ProductionGroupId`, `UserId`, `IsActive` bị BỎ QUA, giữ giá trị đã lưu.
public sealed record UpdateHouseholdCommand(
    Guid Id,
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
    bool IsActive,
    string? Version) : ICommand;

public sealed record DeleteHouseholdCommand(Guid Id) : ICommand;

// POST /api/v1/nong-nghiep/households/{id}/remove-from-group — §6.
public sealed record RemoveHouseholdFromGroupCommand(Guid Id) : ICommand;

internal sealed class CreateHouseholdCommandValidator : AbstractValidator<CreateHouseholdCommand>
{
    public CreateHouseholdCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.ProductionGroupId).RequiredId();
        this.AddProfileRules(x => x.Phone, x => x.Email, x => x.Gender, x => x.IdNumber, x => x.IdIssuePlace);
        this.AddAddressRules(x => new AddressInput(x.ProvinceCode, x.WardCode, x.AddressDetail));
    }
}

// Tự sửa hồ sơ: `Code`, `ProductionGroupId` bị bỏ qua nên validator KHÔNG đòi (hộ không gửi những ô FE đã ẩn); hai ô đó chỉ bị đòi khi người sửa là nhân viên —
// việc kiểm ấy nằm ở handler vì cần đọc phạm vi.
internal sealed class UpdateHouseholdCommandValidator : AbstractValidator<UpdateHouseholdCommand>
{
    public UpdateHouseholdCommandValidator()
    {
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Code).MaximumLength(CatalogRules.CodeMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        this.AddProfileRules(x => x.Phone, x => x.Email, x => x.Gender, x => x.IdNumber, x => x.IdIssuePlace);
        this.AddAddressRules(x => new AddressInput(x.ProvinceCode, x.WardCode, x.AddressDetail));
    }
}

// Phần kiểm tài khoản liên kết dùng chung ở Thêm và Sửa. Trả lỗi nhập liệu cho khoá `UserId` hay null khi hợp lệ.
internal static class HouseholdAccountCheck
{
    public static async Task<Error?> CheckUserAsync(IUserLookupService users, Guid userId, CancellationToken ct)
    {
        var user = await users.FindByIdAsync(userId, ct);
        if (user is null)
            return HouseholdErrors.AccountNotFound;

        return user.IsLocked ? HouseholdErrors.AccountLocked : null;
    }

    // Nhóm: bắt buộc có và Hoạt động (NH-BR-01). Trả lỗi cho khoá `ProductionGroupId` hay null khi hợp lệ.
    public static async Task<Error?> CheckGroupAsync(IHouseholdRepository households, Guid groupId, CancellationToken ct)
    {
        var state = await households.FindGroupStateAsync(groupId, ct);
        if (state is null)
            return HouseholdErrors.ProductionGroupNotFound;

        return state.IsActive ? null : HouseholdErrors.ProductionGroupInactive;
    }

    public static HouseholdProfile ProfileOf(
        string? phone, string? email, string? gender, DateOnly? dateOfBirth, string? idNumber, string? idIssuePlace, DateOnly? idIssueDate)
        => new(phone, email, gender, dateOfBirth, idNumber, idIssuePlace, idIssueDate);
}

internal sealed class CreateHouseholdCommandHandler(
    IHouseholdRepository households,
    IHouseholdScope scope,
    IAdministrativeUnitCatalog catalog,
    IUserLookupService users,
    IAuditTrail audit)
    : IRequestHandler<CreateHouseholdCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateHouseholdCommand command, CancellationToken ct)
    {
        // Tài khoản liên kết nông hộ không tự thêm nông hộ (NH-AC-05.13, ADR-0179 quyết định 5): phạm vi theo liên kết, không theo vai trò.
        if (scope.IsRestricted)
            return Result.Failure<CreatedIdDto>(ScopeErrors.LinkedAccountReadOnly);

        var address = AddressResolver.Resolve(new AddressInput(command.ProvinceCode, command.WardCode, command.AddressDetail), catalog);
        if (address.IsFailure)
            return Result.Failure<CreatedIdDto>(address.Error!);

        var created = Household.Create(
            command.Code,
            command.Name,
            HouseholdAccountCheck.ProfileOf(command.Phone, command.Email, command.Gender, command.DateOfBirth, command.IdNumber, command.IdIssuePlace, command.IdIssueDate),
            command.ProductionGroupId,
            address.Value,
            command.UserId,
            command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var household = created.Value;
        var errors = new List<(string, Error)>();

        if (await HouseholdAccountCheck.CheckGroupAsync(households, command.ProductionGroupId, ct) is { } groupError)
            errors.Add(("ProductionGroupId", groupError));

        if (await households.CodeTakenAsync(household.Code, null, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", household.Code))));

        if (command.UserId is { } userId && await HouseholdAccountCheck.CheckUserAsync(users, userId, ct) is { } userError)
            errors.Add(("UserId", userError));

        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        if (command.UserId is { } linkedUser && await households.UserLinkedElsewhereAsync(linkedUser, null, ct))
            return Result.Failure<CreatedIdDto>(HouseholdErrors.AccountTaken);

        await households.AddAsync(household, ct);

        // Lưu sớm: hai lượt cùng liên kết một người dùng (hay cùng mã) thì lượt thua nhận lỗi đúng mã thay vì 500 ở commit.
        var conflict = await households.SaveEarlyAsync(ct);
        if (conflict != HouseholdSaveConflict.None)
            return Result.Failure<CreatedIdDto>(ErrorOf(conflict, household.Code));

        audit.Record(CatalogAudit.Of(
            HouseholdRules.AuditSlug, CatalogAudit.Create, household.Id, household.Code,
            new { code = household.Code, name = household.Name, productionGroupId = household.ProductionGroupId, userId = household.UserId }));
        return Result.Success(new CreatedIdDto(household.Id));
    }

    internal static Error ErrorOf(HouseholdSaveConflict conflict, string code)
        => conflict == HouseholdSaveConflict.Account
            ? HouseholdErrors.AccountTaken
            : CatalogFailures.CodeTaken("Code", code);
}

internal sealed class UpdateHouseholdCommandHandler(
    IHouseholdRepository households,
    IHouseholdScope scope,
    IAdministrativeUnitCatalog catalog,
    IUserLookupService users,
    IAuditTrail audit)
    : IRequestHandler<UpdateHouseholdCommand, Result>
{
    public async Task<Result> Handle(UpdateHouseholdCommand command, CancellationToken ct)
    {
        // Bản nạp qua bộ lọc phạm vi: nông hộ của hộ khác ra NotFound, không cần nhánh riêng (ADR-0179 quyết định 5.2).
        var household = await households.FindByIdAsync(command.Id, ct);
        if (household is null)
            return Result.Failure(HouseholdErrors.NotFound);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        households.SetExpectedVersion(household, version);

        var address = AddressResolver.Resolve(
            new AddressInput(command.ProvinceCode, command.WardCode, command.AddressDetail), catalog, household.Address);
        if (address.IsFailure)
            return Result.Failure(address.Error!);

        var profile = HouseholdAccountCheck.ProfileOf(
            command.Phone, command.Email, command.Gender, command.DateOfBirth, command.IdNumber, command.IdIssuePlace, command.IdIssueDate);

        // Tự sửa hồ sơ của mình (NH-AC-05.12, P1-Q34): chỉ thông tin cá nhân và địa chỉ; mã, nhóm, tài khoản, Hoạt động giữ như đã lưu.
        if (scope.IsRestricted)
        {
            var own = household.UpdateOwnProfile(command.Name, profile, address.Value);
            if (own.IsFailure)
                return own;

            audit.Record(CatalogAudit.Of(HouseholdRules.AuditSlug, CatalogAudit.Update, household.Id, household.Code, new { code = household.Code, name = household.Name, self = true }));
            return Result.Success();
        }

        if (command.ProductionGroupId == Guid.Empty)
            return Result.Failure(CatalogFailures.At("ProductionGroupId", CommonErrors.Required));

        if (string.IsNullOrWhiteSpace(command.Code))
            return Result.Failure(CatalogFailures.At("Code", CommonErrors.Required));

        var groupChanged = household.ProductionGroupId != command.ProductionGroupId;
        var userChanged = household.UserId != command.UserId;
        var wasActive = household.IsActive;

        var updated = household.Update(command.Code, command.Name, profile, command.ProductionGroupId, address.Value, command.UserId, command.IsActive);
        if (updated.IsFailure)
            return updated;

        var errors = new List<(string, Error)>();

        // Nhóm Ngừng hoạt động chỉ bị từ chối khi ĐỔI sang nó (hay khi hộ đang `—` được gán lại).
        if (groupChanged && await HouseholdAccountCheck.CheckGroupAsync(households, command.ProductionGroupId, ct) is { } groupError)
            errors.Add(("ProductionGroupId", groupError));

        if (await households.CodeTakenAsync(household.Code, household.Id, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", household.Code))));

        // Tài khoản không đổi so với đã lưu thì bỏ qua kiểm "có trong đơn vị / không khoá" — tài khoản đã bị xoá ở Core không chặn sửa ô khác (NH-AC-05.14).
        if (userChanged && command.UserId is { } userId && await HouseholdAccountCheck.CheckUserAsync(users, userId, ct) is { } userError)
            errors.Add(("UserId", userError));

        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        if (command.UserId is { } linkedUser && await households.UserLinkedElsewhereAsync(linkedUser, household.Id, ct))
            return Result.Failure(HouseholdErrors.AccountTaken);

        // BQL-AC-02.7: hộ ngừng hoạt động hay đổi nhóm thì dòng ban quản lý ở nhóm cũ bị gỡ hẳn, cùng giao dịch.
        if (groupChanged || (wasActive && !household.IsActive))
            await households.RemoveBoardMembershipsAsync(household.Id, ct);

        var conflict = await households.SaveEarlyAsync(ct);
        if (conflict != HouseholdSaveConflict.None)
            return Result.Failure(CreateHouseholdCommandHandler.ErrorOf(conflict, household.Code));

        audit.Record(CatalogAudit.Of(
            HouseholdRules.AuditSlug, CatalogAudit.Update, household.Id, household.Code,
            new { code = household.Code, name = household.Name, isActive = household.IsActive, productionGroupId = household.ProductionGroupId, userId = household.UserId }));
        return Result.Success();
    }
}

internal sealed class DeleteHouseholdCommandHandler(IHouseholdRepository households, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<DeleteHouseholdCommand, Result>
{
    public async Task<Result> Handle(DeleteHouseholdCommand command, CancellationToken ct)
    {
        var household = await households.FindByIdAsync(command.Id, ct);
        if (household is null)
            return Result.Failure(HouseholdErrors.NotFound);

        // NH-AC-05.13: tài khoản liên kết không tự xoá, kể cả khi vai trò có `delete`.
        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        // CH-BR-07 / NH-BR-09: còn vườn hay chức vụ ban quản lý thì không xoá; cách thay thế là Ngừng hoạt động. Mùa vụ, công việc, nhật ký, phiếu là các pha sau.
        var usage = await households.GetUsageAsync(household.Id, ct);
        if (usage.IsInUse)
        {
            return Result.Failure(HouseholdErrors.InUse.WithParams(
                ("Name", household.Name),
                ("PlotCount", usage.PlotCount),
                ("BoardMemberCount", usage.BoardMemberCount)));
        }

        household.Remove();
        audit.Record(CatalogAudit.Of(HouseholdRules.AuditSlug, CatalogAudit.Delete, household.Id, household.Code, new { code = household.Code, name = household.Name }));
        return Result.Success();
    }
}

internal sealed class RemoveHouseholdFromGroupCommandHandler(IHouseholdRepository households, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<RemoveHouseholdFromGroupCommand, Result>
{
    public async Task<Result> Handle(RemoveHouseholdFromGroupCommand command, CancellationToken ct)
    {
        var household = await households.FindByIdAsync(command.Id, ct);
        if (household is null)
            return Result.Failure(HouseholdErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (household.ProductionGroupId is null)
            return Result.Failure(HouseholdErrors.NotInGroup);

        household.RemoveFromGroup();
        await households.RemoveBoardMembershipsAsync(household.Id, ct);

        audit.Record(CatalogAudit.Of(HouseholdRules.AuditSlug, "remove-from-group", household.Id, household.Code, new { code = household.Code, name = household.Name }));
        return Result.Success();
    }
}
