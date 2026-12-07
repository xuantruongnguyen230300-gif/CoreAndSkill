using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Application.Species;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.CropVarieties;

// POST /api/v1/nong-nghiep/crop-varieties — docs/contracts/du-an/crop-varieties.md. Cột của đường NHẬP tệp suy từ hàm dựng này (ADR-0158 quyết định 1):
// CropSpeciesId là cột tra cứu `cropSpeciesCode`; IsActive bị loại trừ (bản nhập vào luôn Hoạt động).
public sealed record CreateCropVarietyCommand(
    Guid CropSpeciesId,
    string Code,
    string Name,
    string Unit,
    string? Description,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/crop-varieties/{id}.
public sealed record UpdateCropVarietyCommand(
    Guid Id,
    Guid CropSpeciesId,
    string Code,
    string Name,
    string Unit,
    string? Description,
    bool IsActive,
    string? Version) : ICommand;

public sealed record DeleteCropVarietyCommand(Guid Id) : ICommand;

internal sealed class CreateCropVarietyCommandValidator : AbstractValidator<CreateCropVarietyCommand>
{
    public CreateCropVarietyCommandValidator()
    {
        RuleFor(x => x.CropSpeciesId).RequiredId();
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Unit).YieldUnitRules();
        RuleFor(x => x.Description).OptionalText(CropVarietyRules.DescriptionMaxLength);
    }
}

internal sealed class UpdateCropVarietyCommandValidator : AbstractValidator<UpdateCropVarietyCommand>
{
    public UpdateCropVarietyCommandValidator()
    {
        RuleFor(x => x.CropSpeciesId).RequiredId();
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Unit).YieldUnitRules();
        RuleFor(x => x.Description).OptionalText(CropVarietyRules.DescriptionMaxLength);
    }
}

internal static class CropVarietyParent
{
    // Lỗi của ô Loài; null khi hợp lệ.
    public static async Task<Error?> CheckAsync(ICropSpeciesLookup lookup, Guid cropSpeciesId, CancellationToken ct)
    {
        var state = await lookup.FindAsync(cropSpeciesId, ct);
        if (state is null)
            return CropVarietyErrors.CropSpeciesNotFound;

        return state.IsActive ? null : CropVarietyErrors.CropSpeciesInactive;
    }
}

internal sealed class CreateCropVarietyCommandHandler(ICropVarietyRepository varieties, ICropSpeciesLookup species, IAuditTrail audit)
    : IRequestHandler<CreateCropVarietyCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateCropVarietyCommand command, CancellationToken ct)
    {
        var created = CropVariety.Create(command.CropSpeciesId, command.Code, command.Name, command.Unit, command.Description, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var variety = created.Value;
        var errors = new List<(string, Error)>();

        if (await CropVarietyParent.CheckAsync(species, command.CropSpeciesId, ct) is { } parentError)
            errors.Add(("CropSpeciesId", parentError));

        if (await varieties.CodeTakenAsync(variety.Code, null, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", variety.Code))));

        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        await varieties.AddAsync(variety, ct);
        audit.Record(CatalogAudit.Of(CropVarietyRules.AuditSlug, CatalogAudit.Create, variety.Id, variety.Code, new { code = variety.Code, name = variety.Name }));
        return Result.Success(new CreatedIdDto(variety.Id));
    }
}

internal sealed class UpdateCropVarietyCommandHandler(ICropVarietyRepository varieties, ICropSpeciesLookup species, IAuditTrail audit)
    : IRequestHandler<UpdateCropVarietyCommand, Result>
{
    public async Task<Result> Handle(UpdateCropVarietyCommand command, CancellationToken ct)
    {
        var variety = await varieties.FindByIdAsync(command.Id, ct);
        if (variety is null)
            return Result.Failure(CropVarietyErrors.NotFound);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        varieties.SetExpectedVersion(variety, version);

        var speciesChanged = variety.CropSpeciesId != command.CropSpeciesId;

        var updated = variety.Update(command.CropSpeciesId, command.Code, command.Name, command.Unit, command.Description, command.IsActive);
        if (updated.IsFailure)
            return updated;

        var errors = new List<(string, Error)>();

        // Loài Ngừng hoạt động chỉ bị từ chối khi ĐỔI sang nó.
        if (speciesChanged && await CropVarietyParent.CheckAsync(species, command.CropSpeciesId, ct) is { } parentError)
            errors.Add(("CropSpeciesId", parentError));

        if (await varieties.CodeTakenAsync(variety.Code, variety.Id, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", variety.Code))));

        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        audit.Record(CatalogAudit.Of(
            CropVarietyRules.AuditSlug, CatalogAudit.Update, variety.Id, variety.Code, new { code = variety.Code, name = variety.Name, isActive = variety.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteCropVarietyCommandHandler(ICropVarietyRepository varieties, IPriceBankUsage prices, IProductionProcessRepository processes, IStockLookup stock, IAuditTrail audit)
    : IRequestHandler<DeleteCropVarietyCommand, Result>
{
    public async Task<Result> Handle(DeleteCropVarietyCommand command, CancellationToken ct)
    {
        var variety = await varieties.FindByIdAsync(command.Id, ct);
        if (variety is null)
            return Result.Failure(CropVarietyErrors.NotFound);

        // CH-BR-07: còn dòng giá ở ngân hàng giá trỏ tới giống thì không xoá; cách thay thế là Ngừng hoạt động. Mùa vụ, phiếu kho là các pha sau; quy trình sản xuất (pha 2) đếm qua IProductionProcessRepository.
        var priceCount = await prices.CountAsync(DiseaseChoices.PriceCropVariety, variety.Id, ct);
        var processCount = await processes.CountUsingVarietyAsync(variety.Id, ct);
        if (priceCount > 0 || processCount > 0)
            return Result.Failure(CropVarietyErrors.InUse.WithParams(("Name", variety.Name), ("PriceCount", priceCount), ("ProductionProcessCount", processCount)));

        // CH-BR-07, KHO-BR-12: đã có tồn kho hay dòng chứng từ kho trỏ tới thì không xoá (lõi chứng từ kho, ADR-0180 quyết định 1.2 — mặt hàng đa hình không khoá ngoại).
        var (stockBalances, stockLines) = await stock.CountItemUsageAsync(StockItemTypes.CropVariety, variety.Id, ct);
        if (stockBalances + stockLines > 0)
            return Result.Failure(StockErrors.ItemInUse.WithParams(("Name", variety.Name), ("BalanceCount", stockBalances), ("DocumentLineCount", stockLines)));

        variety.Remove();
        audit.Record(CatalogAudit.Of(CropVarietyRules.AuditSlug, CatalogAudit.Delete, variety.Id, variety.Code, new { code = variety.Code, name = variety.Name }));
        return Result.Success();
    }
}
