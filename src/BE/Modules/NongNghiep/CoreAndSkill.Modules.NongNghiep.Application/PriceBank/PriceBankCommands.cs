using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.PriceBank;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.PriceBank;

// POST /api/v1/nong-nghiep/price-bank — docs/contracts/du-an/price-bank.md §3. UnitPrice nullable: vắng là REQUIRED (NHG-AC-02.5).
public sealed record CreatePriceBankItemCommand(
    string MaterialGroup,
    Guid MaterialId,
    decimal? UnitPrice,
    string? Note,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/price-bank/{id} — chỉ đơn giá, ghi chú, Hoạt động sửa được (NHG-AC-03.2). Version là token đồng thời người dùng đang giữ.
public sealed record UpdatePriceBankItemCommand(
    Guid Id,
    decimal? UnitPrice,
    string? Note,
    bool IsActive,
    string? Version) : ICommand;

public sealed record DeletePriceBankItemCommand(Guid Id) : ICommand;

// Lệnh của đường NHẬP tệp (ADR-0158; card §7). Cột suy từ hàm dựng này: nhóm, MÃ vật tư, đơn giá, ghi chú — tên, phân loại, đơn vị tính, doanh nghiệp suy từ mã (NHG-AC-04.1);
// IsActive bị loại trừ (bản nhập vào luôn Hoạt động). Khác lệnh Thêm ở chỗ nhận MÃ thay vì id vật tư — handler tra mã trong nhóm.
public sealed record ImportPriceBankItemCommand(
    string MaterialGroup,
    string MaterialCode,
    decimal UnitPrice,
    string? Note,
    bool IsActive = true) : ICommand<CreatedIdDto>;

internal static class PriceBankRuleSets
{
    // Đơn giá bắt buộc, số nguyên đồng không âm có trần: vắng là REQUIRED, sai là FORMAT (CH-TB-07).
    public static IRuleBuilderOptions<T, decimal?> PriceRules<T>(this IRuleBuilderInitial<T, decimal?> rule)
        => rule
            .Cascade(CascadeMode.Stop)
            .Must(price => price is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(price => PriceBankItem.IsValidPrice(price!.Value)).WithErrorCode(CommonErrors.Format.Code);

    public static IRuleBuilderOptions<T, decimal> PriceRules<T>(this IRuleBuilderInitial<T, decimal> rule)
        => rule.Must(PriceBankItem.IsValidPrice).WithErrorCode(CommonErrors.Format.Code);

    // Lỗi của ô Vật tư khi THÊM: không có, ngừng hoạt động, đã có giá.
    public static async Task<Error?> CheckMaterialAsync(
        IPriceMaterialReader materials, IPriceBankRepository prices, string materialGroupCode, PriceMaterialRef? material, CancellationToken ct)
    {
        if (material is null)
            return PriceBankErrors.MaterialNotFound;

        if (!material.IsActive)
            return PriceBankErrors.MaterialInactive;

        return await prices.HasPriceAsync(materialGroupCode, material.Id, ct) ? PriceBankErrors.MaterialPriced : null;
    }
}

internal sealed class CreatePriceBankItemCommandValidator : AbstractValidator<CreatePriceBankItemCommand>
{
    public CreatePriceBankItemCommandValidator()
    {
        RuleFor(x => x.MaterialGroup).RequiredChoice(DiseaseChoices.PriceMaterialGroups);
        RuleFor(x => x.MaterialId).RequiredId();
        RuleFor(x => x.UnitPrice).PriceRules();
        RuleFor(x => x.Note).OptionalText(PriceBankRules.NoteMaxLength);
    }
}

internal sealed class UpdatePriceBankItemCommandValidator : AbstractValidator<UpdatePriceBankItemCommand>
{
    public UpdatePriceBankItemCommandValidator()
    {
        RuleFor(x => x.UnitPrice).PriceRules();
        RuleFor(x => x.Note).OptionalText(PriceBankRules.NoteMaxLength);
    }
}

internal sealed class ImportPriceBankItemCommandValidator : AbstractValidator<ImportPriceBankItemCommand>
{
    public ImportPriceBankItemCommandValidator()
    {
        RuleFor(x => x.MaterialGroup).RequiredChoice(DiseaseChoices.PriceMaterialGroups);
        RuleFor(x => x.MaterialCode)
            .Must(code => !string.IsNullOrWhiteSpace(code)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(CatalogRules.CodeMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.UnitPrice).PriceRules();
        RuleFor(x => x.Note).OptionalText(PriceBankRules.NoteMaxLength);
    }
}

internal sealed class CreatePriceBankItemCommandHandler(IPriceBankRepository prices, IPriceMaterialReader materials, IAuditTrail audit)
    : IRequestHandler<CreatePriceBankItemCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreatePriceBankItemCommand command, CancellationToken ct)
    {
        // Validator đã bảo đảm nhóm trong miền và đơn giá có mặt.
        DiseaseChoices.PriceMaterialGroups.TryNormalize(command.MaterialGroup, out var group);

        var material = await materials.FindAsync(group, command.MaterialId, ct);
        if (await PriceBankRuleSets.CheckMaterialAsync(materials, prices, group, material, ct) is { } materialError)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("MaterialId", materialError));

        var created = PriceBankItem.Create(group, command.MaterialId, command.UnitPrice ?? 0, command.Note, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var item = created.Value;
        await prices.AddAsync(item, ct);
        audit.Record(CatalogAudit.Of(PriceBankRules.AuditSlug, CatalogAudit.Create, item.Id, item.MaterialType, new { materialGroup = item.MaterialType, materialId = item.MaterialId, unitPrice = item.UnitPrice }));
        return Result.Success(new CreatedIdDto(item.Id));
    }
}

internal sealed class ImportPriceBankItemCommandHandler(IPriceBankRepository prices, IPriceMaterialReader materials, IAuditTrail audit)
    : IRequestHandler<ImportPriceBankItemCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(ImportPriceBankItemCommand command, CancellationToken ct)
    {
        DiseaseChoices.PriceMaterialGroups.TryNormalize(command.MaterialGroup, out var group);

        // Mã vật tư tra TRONG nhóm đã ghi (NHG-AC-04.3): mã thuộc nhóm khác coi như không có. Lỗi ở cột `materialCode`.
        var material = await materials.FindByCodeAsync(group, command.MaterialCode, ct);
        if (await PriceBankRuleSets.CheckMaterialAsync(materials, prices, group, material, ct) is { } materialError)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("MaterialCode", materialError));

        var created = PriceBankItem.Create(group, material!.Id, command.UnitPrice, command.Note, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var item = created.Value;
        await prices.AddAsync(item, ct);
        audit.Record(CatalogAudit.Of(PriceBankRules.AuditSlug, CatalogAudit.Create, item.Id, item.MaterialType, new { materialGroup = item.MaterialType, materialId = item.MaterialId, unitPrice = item.UnitPrice }));
        return Result.Success(new CreatedIdDto(item.Id));
    }
}

internal sealed class UpdatePriceBankItemCommandHandler(IPriceBankRepository prices, IAuditTrail audit)
    : IRequestHandler<UpdatePriceBankItemCommand, Result>
{
    public async Task<Result> Handle(UpdatePriceBankItemCommand command, CancellationToken ct)
    {
        var item = await prices.FindByIdAsync(command.Id, ct);
        if (item is null)
            return Result.Failure(PriceBankErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        prices.SetExpectedVersion(item, version);

        // Sửa đè, không lưu giá cũ (NHG-BR-02). Vật tư đã ngừng vẫn sửa được dòng giá (không kiểm vật tư).
        var updated = item.Update(command.UnitPrice ?? 0, command.Note, command.IsActive);
        if (updated.IsFailure)
            return updated;

        audit.Record(CatalogAudit.Of(
            PriceBankRules.AuditSlug, CatalogAudit.Update, item.Id, item.MaterialType, new { materialGroup = item.MaterialType, materialId = item.MaterialId, unitPrice = item.UnitPrice, isActive = item.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeletePriceBankItemCommandHandler(IPriceBankRepository prices, IAuditTrail audit)
    : IRequestHandler<DeletePriceBankItemCommand, Result>
{
    public async Task<Result> Handle(DeletePriceBankItemCommand command, CancellationToken ct)
    {
        var item = await prices.FindByIdAsync(command.Id, ct);
        if (item is null)
            return Result.Failure(PriceBankErrors.NotFound);

        // CH-BR-07 không áp ở dòng giá: chỉ xoá mềm; vật tư vẫn còn ở danh mục (NHG-AC-03.4).
        item.Remove();
        audit.Record(CatalogAudit.Of(PriceBankRules.AuditSlug, CatalogAudit.Delete, item.Id, item.MaterialType, new { materialGroup = item.MaterialType, materialId = item.MaterialId }));
        return Result.Success();
    }
}
