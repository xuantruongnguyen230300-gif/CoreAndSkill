using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Equipment;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Equipment;

// POST /api/v1/nong-nghiep/equipment — docs/contracts/du-an/equipment.md. Cột của đường NHẬP tệp suy từ hàm dựng này (ADR-0158 quyết định 1), theo thứ tự trường của
// form; IsActive bị loại trừ (bản nhập vào luôn Hoạt động).
public sealed record CreateEquipmentCommand(
    string Code,
    string Name,
    string EquipmentClass,
    string Unit,
    string? Description,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/equipment/{id}.
public sealed record UpdateEquipmentCommand(
    Guid Id,
    string Code,
    string Name,
    string EquipmentClass,
    string Unit,
    string? Description,
    bool IsActive,
    string? Version) : ICommand;

public sealed record DeleteEquipmentCommand(Guid Id) : ICommand;

internal sealed class CreateEquipmentCommandValidator : AbstractValidator<CreateEquipmentCommand>
{
    public CreateEquipmentCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.EquipmentClass).RequiredChoice(MaterialChoices.EquipmentClasses);
        RuleFor(x => x.Unit).RequiredChoice(MaterialChoices.EquipmentUnits);
        RuleFor(x => x.Description).OptionalText(EquipmentRules.DescriptionMaxLength);
    }
}

internal sealed class UpdateEquipmentCommandValidator : AbstractValidator<UpdateEquipmentCommand>
{
    public UpdateEquipmentCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.EquipmentClass).RequiredChoice(MaterialChoices.EquipmentClasses);
        RuleFor(x => x.Unit).RequiredChoice(MaterialChoices.EquipmentUnits);
        RuleFor(x => x.Description).OptionalText(EquipmentRules.DescriptionMaxLength);
    }
}

internal sealed class CreateEquipmentCommandHandler(IEquipmentRepository equipment, IAuditTrail audit)
    : IRequestHandler<CreateEquipmentCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateEquipmentCommand command, CancellationToken ct)
    {
        var created = EquipmentItem.Create(command.Code, command.Name, command.EquipmentClass, command.Unit, command.Description, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var entity = created.Value;
        if (await equipment.CodeTakenAsync(entity.Code, null, ct))
            return Result.Failure<CreatedIdDto>(CatalogFailures.CodeTaken("Code", entity.Code));

        await equipment.AddAsync(entity, ct);
        audit.Record(CatalogAudit.Of(EquipmentRules.AuditSlug, CatalogAudit.Create, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name }));
        return Result.Success(new CreatedIdDto(entity.Id));
    }
}

internal sealed class UpdateEquipmentCommandHandler(IEquipmentRepository equipment, IAuditTrail audit)
    : IRequestHandler<UpdateEquipmentCommand, Result>
{
    public async Task<Result> Handle(UpdateEquipmentCommand command, CancellationToken ct)
    {
        var entity = await equipment.FindByIdAsync(command.Id, ct);
        if (entity is null)
            return Result.Failure(EquipmentErrors.NotFound);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        equipment.SetExpectedVersion(entity, version);

        var updated = entity.Update(command.Code, command.Name, command.EquipmentClass, command.Unit, command.Description, command.IsActive);
        if (updated.IsFailure)
            return updated;

        if (await equipment.CodeTakenAsync(entity.Code, entity.Id, ct))
            return Result.Failure(CatalogFailures.CodeTaken("Code", entity.Code));

        audit.Record(CatalogAudit.Of(
            EquipmentRules.AuditSlug, CatalogAudit.Update, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name, isActive = entity.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteEquipmentCommandHandler(IEquipmentRepository equipment, IPriceBankUsage prices, IStockLookup stock, IAuditTrail audit)
    : IRequestHandler<DeleteEquipmentCommand, Result>
{
    public async Task<Result> Handle(DeleteEquipmentCommand command, CancellationToken ct)
    {
        var entity = await equipment.FindByIdAsync(command.Id, ct);
        if (entity is null)
            return Result.Failure(EquipmentErrors.NotFound);

        // CH-BR-07: còn dòng giá ở ngân hàng giá trỏ tới thiết bị thì không xoá; cách thay thế là Ngừng hoạt động. Phiếu kho là Pha 3.
        var priceCount = await prices.CountAsync(DiseaseChoices.PriceEquipment, entity.Id, ct);
        if (priceCount > 0)
            return Result.Failure(EquipmentErrors.InUse.WithParams(("Name", entity.Name), ("PriceCount", priceCount)));

        // CH-BR-07, KHO-BR-12: đã có tồn kho hay dòng chứng từ kho trỏ tới thì không xoá (lõi chứng từ kho, ADR-0180 quyết định 1.2 — mặt hàng đa hình không khoá ngoại).
        var (stockBalances, stockLines) = await stock.CountItemUsageAsync(StockItemTypes.Equipment, entity.Id, ct);
        if (stockBalances + stockLines > 0)
            return Result.Failure(StockErrors.ItemInUse.WithParams(("Name", entity.Name), ("BalanceCount", stockBalances), ("DocumentLineCount", stockLines)));

        entity.Remove();
        audit.Record(CatalogAudit.Of(EquipmentRules.AuditSlug, CatalogAudit.Delete, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name }));
        return Result.Success();
    }
}
