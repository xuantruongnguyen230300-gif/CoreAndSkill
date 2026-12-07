using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Domain.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.ActiveIngredients;

// POST /api/v1/nong-nghiep/active-ingredients — docs/contracts/du-an/active-ingredients.md. Cột của đường NHẬP tệp suy từ hàm dựng này (ADR-0158 quyết định 1), theo thứ
// tự trường của form: IsActive bị loại trừ (bản nhập vào luôn Hoạt động).
public sealed record CreateActiveIngredientCommand(
    string Code,
    string Name,
    string? MaterialGroup,
    string? MaterialClass,
    string? Citation,
    string? ControlStatus,
    string? Description,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/active-ingredients/{id}.
public sealed record UpdateActiveIngredientCommand(
    Guid Id,
    string Code,
    string Name,
    string? MaterialGroup,
    string? MaterialClass,
    string? Citation,
    string? ControlStatus,
    string? Description,
    bool IsActive,
    string? Version) : ICommand;

public sealed record DeleteActiveIngredientCommand(Guid Id) : ICommand;

internal static class ActiveIngredientCommandRules
{
    // Phân loại thuộc đúng nhóm đã chọn; chưa chọn nhóm thì không có phân loại (HC-BR-02). Trống là hợp lệ.
    public static bool ClassBelongsToGroup(string? materialGroup, string? materialClass)
    {
        if (string.IsNullOrWhiteSpace(materialClass))
            return true;

        var groupCode = MaterialChoices.MaterialGroups.TryNormalize(materialGroup, out var normalized) ? normalized : null;
        var allowed = MaterialChoices.ClassesOf(groupCode);
        return allowed is not null && allowed.TryNormalize(materialClass, out _);
    }
}

internal sealed class CreateActiveIngredientCommandValidator : AbstractValidator<CreateActiveIngredientCommand>
{
    public CreateActiveIngredientCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.MaterialGroup).OptionalChoice(MaterialChoices.MaterialGroups);
        RuleFor(x => x.MaterialClass).Must((command, materialClass) => ActiveIngredientCommandRules.ClassBelongsToGroup(command.MaterialGroup, materialClass))
            .WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.Citation).OptionalText(ActiveIngredientRules.CitationMaxLength);
        RuleFor(x => x.ControlStatus).OptionalChoice(MaterialChoices.ControlStatuses);
        RuleFor(x => x.Description).OptionalText(ActiveIngredientRules.DescriptionMaxLength);
    }
}

internal sealed class UpdateActiveIngredientCommandValidator : AbstractValidator<UpdateActiveIngredientCommand>
{
    public UpdateActiveIngredientCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.MaterialGroup).OptionalChoice(MaterialChoices.MaterialGroups);
        RuleFor(x => x.MaterialClass).Must((command, materialClass) => ActiveIngredientCommandRules.ClassBelongsToGroup(command.MaterialGroup, materialClass))
            .WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.Citation).OptionalText(ActiveIngredientRules.CitationMaxLength);
        RuleFor(x => x.ControlStatus).OptionalChoice(MaterialChoices.ControlStatuses);
        RuleFor(x => x.Description).OptionalText(ActiveIngredientRules.DescriptionMaxLength);
    }
}

internal sealed class CreateActiveIngredientCommandHandler(IActiveIngredientRepository ingredients, IAuditTrail audit)
    : IRequestHandler<CreateActiveIngredientCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateActiveIngredientCommand command, CancellationToken ct)
    {
        var created = ActiveIngredient.Create(
            command.Code,
            command.Name,
            command.MaterialGroup,
            command.MaterialClass,
            command.Citation,
            command.ControlStatus,
            command.Description,
            command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var entity = created.Value;

        // CH-BR-05: mã trùng một bản chưa xoá của đơn vị, không phân biệt hoa thường.
        if (await ingredients.CodeTakenAsync(entity.Code, null, ct))
            return Result.Failure<CreatedIdDto>(CatalogFailures.CodeTaken("Code", entity.Code));

        await ingredients.AddAsync(entity, ct);
        audit.Record(CatalogAudit.Of(ActiveIngredientRules.AuditSlug, CatalogAudit.Create, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name }));
        return Result.Success(new CreatedIdDto(entity.Id));
    }
}

internal sealed class UpdateActiveIngredientCommandHandler(IActiveIngredientRepository ingredients, IAuditTrail audit)
    : IRequestHandler<UpdateActiveIngredientCommand, Result>
{
    public async Task<Result> Handle(UpdateActiveIngredientCommand command, CancellationToken ct)
    {
        var entity = await ingredients.FindByIdAsync(command.Id, ct);
        if (entity is null)
            return Result.Failure(ActiveIngredientErrors.NotFound);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        ingredients.SetExpectedVersion(entity, version);

        var updated = entity.Update(
            command.Code,
            command.Name,
            command.MaterialGroup,
            command.MaterialClass,
            command.Citation,
            command.ControlStatus,
            command.Description,
            command.IsActive);
        if (updated.IsFailure)
            return updated;

        if (await ingredients.CodeTakenAsync(entity.Code, entity.Id, ct))
            return Result.Failure(CatalogFailures.CodeTaken("Code", entity.Code));

        audit.Record(CatalogAudit.Of(
            ActiveIngredientRules.AuditSlug, CatalogAudit.Update, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name, isActive = entity.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteActiveIngredientCommandHandler(IActiveIngredientRepository ingredients, IPriceBankUsage prices, IAuditTrail audit)
    : IRequestHandler<DeleteActiveIngredientCommand, Result>
{
    public async Task<Result> Handle(DeleteActiveIngredientCommand command, CancellationToken ct)
    {
        var entity = await ingredients.FindByIdAsync(command.Id, ct);
        if (entity is null)
            return Result.Failure(ActiveIngredientErrors.NotFound);

        // CH-BR-07: còn thuốc, phân bón chọn hoạt chất này hay dòng giá ở ngân hàng giá trỏ tới nó thì không xoá; cách thay thế là Ngừng hoạt động.
        var usage = await ingredients.GetUsageAsync(entity.Id, ct);
        var priceCount = await prices.CountAsync(DiseaseChoices.PriceActiveIngredient, entity.Id, ct);
        if (usage.IsInUse || priceCount > 0)
        {
            return Result.Failure(ActiveIngredientErrors.InUse.WithParams(
                ("Name", entity.Name),
                ("PesticideCount", usage.PesticideCount),
                ("FertilizerCount", usage.FertilizerCount),
                ("PriceCount", priceCount)));
        }

        entity.Remove();
        audit.Record(CatalogAudit.Of(ActiveIngredientRules.AuditSlug, CatalogAudit.Delete, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name }));
        return Result.Success();
    }
}
