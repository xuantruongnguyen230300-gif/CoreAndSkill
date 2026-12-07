using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.InputSuppliers;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.InputSuppliers;

// POST /api/v1/nong-nghiep/input-suppliers — docs/contracts/du-an/input-suppliers.md. Không có đường nhập tệp nên không cần loại trừ cột nào.
public sealed record CreateInputSupplierCommand(
    string Code,
    string Name,
    string? Address,
    string? Phone,
    string? TaxCode,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/input-suppliers/{id}.
public sealed record UpdateInputSupplierCommand(
    Guid Id,
    string Code,
    string Name,
    string? Address,
    string? Phone,
    string? TaxCode,
    bool IsActive,
    string? Version) : ICommand;

public sealed record DeleteInputSupplierCommand(Guid Id) : ICommand;

internal static class InputSupplierPhoneRules
{
    // Quá dài là MAX_LENGTH; đủ ngắn mà có ký tự lạ là FORMAT — mỗi ô chỉ ra MỘT mã.
    public static IRuleBuilderOptions<T, string?> PhoneRules<T>(this IRuleBuilderInitial<T, string?> rule)
        => rule
            .Cascade(CascadeMode.Stop)
            .MaximumLength(InputSupplierRules.PhoneMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .Must(InputSupplier.IsValidPhone).WithErrorCode(CommonErrors.Format.Code);
}

internal sealed class CreateInputSupplierCommandValidator : AbstractValidator<CreateInputSupplierCommand>
{
    public CreateInputSupplierCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Address).OptionalText(InputSupplierRules.AddressMaxLength);
        RuleFor(x => x.Phone).PhoneRules();
        RuleFor(x => x.TaxCode).OptionalText(InputSupplierRules.TaxCodeMaxLength);
    }
}

internal sealed class UpdateInputSupplierCommandValidator : AbstractValidator<UpdateInputSupplierCommand>
{
    public UpdateInputSupplierCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Address).OptionalText(InputSupplierRules.AddressMaxLength);
        RuleFor(x => x.Phone).PhoneRules();
        RuleFor(x => x.TaxCode).OptionalText(InputSupplierRules.TaxCodeMaxLength);
    }
}

internal sealed class CreateInputSupplierCommandHandler(IInputSupplierRepository suppliers, IAuditTrail audit)
    : IRequestHandler<CreateInputSupplierCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateInputSupplierCommand command, CancellationToken ct)
    {
        var created = InputSupplier.Create(command.Code, command.Name, command.Address, command.Phone, command.TaxCode, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var entity = created.Value;
        if (await suppliers.CodeTakenAsync(entity.Code, null, ct))
            return Result.Failure<CreatedIdDto>(CatalogFailures.CodeTaken("Code", entity.Code));

        await suppliers.AddAsync(entity, ct);
        audit.Record(CatalogAudit.Of(InputSupplierRules.AuditSlug, CatalogAudit.Create, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name }));
        return Result.Success(new CreatedIdDto(entity.Id));
    }
}

internal sealed class UpdateInputSupplierCommandHandler(IInputSupplierRepository suppliers, IAuditTrail audit)
    : IRequestHandler<UpdateInputSupplierCommand, Result>
{
    public async Task<Result> Handle(UpdateInputSupplierCommand command, CancellationToken ct)
    {
        var entity = await suppliers.FindByIdAsync(command.Id, ct);
        if (entity is null)
            return Result.Failure(InputSupplierErrors.NotFound);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        suppliers.SetExpectedVersion(entity, version);

        var updated = entity.Update(command.Code, command.Name, command.Address, command.Phone, command.TaxCode, command.IsActive);
        if (updated.IsFailure)
            return updated;

        if (await suppliers.CodeTakenAsync(entity.Code, entity.Id, ct))
            return Result.Failure(CatalogFailures.CodeTaken("Code", entity.Code));

        audit.Record(CatalogAudit.Of(
            InputSupplierRules.AuditSlug, CatalogAudit.Update, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name, isActive = entity.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteInputSupplierCommandHandler(IInputSupplierRepository suppliers, IAuditTrail audit)
    : IRequestHandler<DeleteInputSupplierCommand, Result>
{
    public async Task<Result> Handle(DeleteInputSupplierCommand command, CancellationToken ct)
    {
        var entity = await suppliers.FindByIdAsync(command.Id, ct);
        if (entity is null)
            return Result.Failure(InputSupplierErrors.NotFound);

        // CH-BR-07 / DNV-BR-02: còn thuốc hay phân bón trỏ tới thì không xoá; cách thay thế là Ngừng hoạt động.
        var usage = await suppliers.GetUsageAsync(entity.Id, ct);
        if (usage.IsInUse)
        {
            return Result.Failure(InputSupplierErrors.InUse.WithParams(
                ("Name", entity.Name),
                ("PesticideCount", usage.PesticideCount),
                ("FertilizerCount", usage.FertilizerCount)));
        }

        entity.Remove();
        audit.Record(CatalogAudit.Of(InputSupplierRules.AuditSlug, CatalogAudit.Delete, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name }));
        return Result.Success();
    }
}
