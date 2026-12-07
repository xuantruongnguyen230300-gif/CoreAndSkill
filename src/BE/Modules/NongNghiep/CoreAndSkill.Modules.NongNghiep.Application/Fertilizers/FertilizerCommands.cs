using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Fertilizers;

// POST /api/v1/nong-nghiep/fertilizers — docs/contracts/du-an/fertilizers.md. Cột của đường NHẬP tệp suy từ hàm dựng này (ADR-0158 quyết định 1), theo thứ tự trường của
// form: SupplierId là cột tra cứu `supplierCode`; IsActive, Ingredients bị loại trừ (bản nhập vào luôn Hoạt động, bảng thành phần nhập tay sau — CH-BR-10).
public sealed record CreateFertilizerCommand(
    string Code,
    string Name,
    string Class,
    string Unit,
    string? DosageForm,
    string? Color,
    string DistributionForm,
    string OriginCountry,
    Guid SupplierId,
    string? Citation,
    string? Description,
    bool IsActive = true,
    IReadOnlyList<MaterialIngredientRow>? Ingredients = null) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/fertilizers/{id} — THAY toàn bộ danh sách thành phần bằng Ingredients.
public sealed record UpdateFertilizerCommand(
    Guid Id,
    string Code,
    string Name,
    string Class,
    string Unit,
    string? DosageForm,
    string? Color,
    string DistributionForm,
    string OriginCountry,
    Guid SupplierId,
    string? Citation,
    string? Description,
    bool IsActive,
    IReadOnlyList<MaterialIngredientRow>? Ingredients,
    string? Version) : ICommand;

public sealed record DeleteFertilizerCommand(Guid Id) : ICommand;

internal sealed class CreateFertilizerCommandValidator : AbstractValidator<CreateFertilizerCommand>
{
    public CreateFertilizerCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Class).RequiredChoice(MaterialChoices.FertilizerClasses);
        RuleFor(x => x.Unit).RequiredChoice(MaterialChoices.MaterialUnits);
        RuleFor(x => x.DosageForm).OptionalText(FertilizerRules.DosageFormMaxLength);
        RuleFor(x => x.Color).OptionalText(FertilizerRules.ColorMaxLength);
        RuleFor(x => x.DistributionForm).RequiredChoice(MaterialChoices.DistributionForms);
        RuleFor(x => x.OriginCountry).RequiredText(MaterialChoices.OriginMaxLength);
        RuleFor(x => x.SupplierId).RequiredId();
        RuleFor(x => x.Citation).OptionalText(FertilizerRules.CitationMaxLength);
        RuleFor(x => x.Description).OptionalText(FertilizerRules.DescriptionMaxLength);
        RuleFor(x => x.Ingredients!).IngredientRules();
    }
}

internal sealed class UpdateFertilizerCommandValidator : AbstractValidator<UpdateFertilizerCommand>
{
    public UpdateFertilizerCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Class).RequiredChoice(MaterialChoices.FertilizerClasses);
        RuleFor(x => x.Unit).RequiredChoice(MaterialChoices.MaterialUnits);
        RuleFor(x => x.DosageForm).OptionalText(FertilizerRules.DosageFormMaxLength);
        RuleFor(x => x.Color).OptionalText(FertilizerRules.ColorMaxLength);
        RuleFor(x => x.DistributionForm).RequiredChoice(MaterialChoices.DistributionForms);
        RuleFor(x => x.OriginCountry).RequiredText(MaterialChoices.OriginMaxLength);
        RuleFor(x => x.SupplierId).RequiredId();
        RuleFor(x => x.Citation).OptionalText(FertilizerRules.CitationMaxLength);
        RuleFor(x => x.Description).OptionalText(FertilizerRules.DescriptionMaxLength);
        RuleFor(x => x.Ingredients!).IngredientRules();
    }
}

internal sealed class CreateFertilizerCommandHandler(
    IFertilizerRepository fertilizers, IInputSupplierLookup suppliers, IActiveIngredientLookup ingredients, IAuditTrail audit)
    : IRequestHandler<CreateFertilizerCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateFertilizerCommand command, CancellationToken ct)
    {
        var ingredientRows = command.Ingredients ?? [];

        // Gom MỌI lỗi nhập liệu cần đọc database TRƯỚC khi dựng entity: doanh nghiệp (PB-BR-02), từng dòng thành phần, mã trùng (CH-BR-05).
        var errors = new List<(string, Error)>();

        if (await MaterialParentChecks.CheckSupplierAsync(suppliers, command.SupplierId, FertilizerErrors.SupplierNotFound, FertilizerErrors.SupplierInactive, ct) is { } supplierError)
            errors.Add(("SupplierId", supplierError));

        errors.AddRange(await MaterialParentChecks.CheckIngredientsAsync(
            ingredients, ingredientRows, new HashSet<Guid>(), FertilizerErrors.IngredientNotFound, FertilizerErrors.IngredientInactive, FertilizerErrors.IngredientRepeated, ct));

        var code = TextNormalizer.TrimCode(command.Code);
        if (code.Length > 0 && await fertilizers.CodeTakenAsync(code, null, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", code))));

        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        var created = Fertilizer.Create(
            command.Code,
            command.Name,
            command.Class,
            command.Unit,
            command.DosageForm,
            command.Color,
            command.DistributionForm,
            command.OriginCountry,
            command.SupplierId,
            command.Citation,
            command.Description,
            command.IsActive,
            MaterialRules.ToInputs(ingredientRows));
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var entity = created.Value;
        await fertilizers.AddAsync(entity, ct);
        audit.Record(CatalogAudit.Of(FertilizerRules.AuditSlug, CatalogAudit.Create, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name }));
        return Result.Success(new CreatedIdDto(entity.Id));
    }
}

internal sealed class UpdateFertilizerCommandHandler(
    IFertilizerRepository fertilizers, IInputSupplierLookup suppliers, IActiveIngredientLookup ingredients, IAuditTrail audit)
    : IRequestHandler<UpdateFertilizerCommand, Result>
{
    public async Task<Result> Handle(UpdateFertilizerCommand command, CancellationToken ct)
    {
        var entity = await fertilizers.FindByIdAsync(command.Id, ct);
        if (entity is null)
            return Result.Failure(FertilizerErrors.NotFound);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        fertilizers.SetExpectedVersion(entity, version);

        var ingredientRows = command.Ingredients ?? [];

        // Doanh nghiệp đang gắn và thành phần đang có — giữ nguyên thì cha Ngừng hoạt động vẫn qua được; bản kế thừa có doanh nghiệp trống thì lần sửa đầu buộc điền.
        var supplierChanged = entity.SupplierId != command.SupplierId;
        var alreadyOnRecord = entity.Ingredients.Where(row => !row.IsDeleted).Select(row => row.ActiveIngredientId).ToHashSet();

        var errors = new List<(string, Error)>();

        if (supplierChanged
            && await MaterialParentChecks.CheckSupplierAsync(suppliers, command.SupplierId, FertilizerErrors.SupplierNotFound, FertilizerErrors.SupplierInactive, ct) is { } supplierError)
        {
            errors.Add(("SupplierId", supplierError));
        }

        errors.AddRange(await MaterialParentChecks.CheckIngredientsAsync(
            ingredients, ingredientRows, alreadyOnRecord, FertilizerErrors.IngredientNotFound, FertilizerErrors.IngredientInactive, FertilizerErrors.IngredientRepeated, ct));

        var code = TextNormalizer.TrimCode(command.Code);
        if (code.Length > 0 && await fertilizers.CodeTakenAsync(code, entity.Id, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", code))));

        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        var updated = entity.Update(
            command.Code,
            command.Name,
            command.Class,
            command.Unit,
            command.DosageForm,
            command.Color,
            command.DistributionForm,
            command.OriginCountry,
            command.SupplierId,
            command.Citation,
            command.Description,
            command.IsActive,
            MaterialRules.ToInputs(ingredientRows));
        if (updated.IsFailure)
            return updated;

        audit.Record(CatalogAudit.Of(
            FertilizerRules.AuditSlug, CatalogAudit.Update, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name, isActive = entity.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteFertilizerCommandHandler(IFertilizerRepository fertilizers, IPriceBankUsage prices, IStockLookup stock, IAuditTrail audit)
    : IRequestHandler<DeleteFertilizerCommand, Result>
{
    public async Task<Result> Handle(DeleteFertilizerCommand command, CancellationToken ct)
    {
        var entity = await fertilizers.FindByIdAsync(command.Id, ct);
        if (entity is null)
            return Result.Failure(FertilizerErrors.NotFound);

        // CH-BR-07: còn dòng giá ở ngân hàng giá trỏ tới phân bón thì không xoá; cách thay thế là Ngừng hoạt động. Phiếu kho, công việc là Pha 2–3.
        var priceCount = await prices.CountAsync(DiseaseChoices.PriceFertilizer, entity.Id, ct);
        if (priceCount > 0)
            return Result.Failure(FertilizerErrors.InUse.WithParams(("Name", entity.Name), ("PriceCount", priceCount)));

        // CH-BR-07, KHO-BR-12: đã có tồn kho hay dòng chứng từ kho trỏ tới thì không xoá (lõi chứng từ kho, ADR-0180 quyết định 1.2 — mặt hàng đa hình không khoá ngoại).
        var (stockBalances, stockLines) = await stock.CountItemUsageAsync(StockItemTypes.Fertilizer, entity.Id, ct);
        if (stockBalances + stockLines > 0)
            return Result.Failure(StockErrors.ItemInUse.WithParams(("Name", entity.Name), ("BalanceCount", stockBalances), ("DocumentLineCount", stockLines)));

        entity.Remove();
        audit.Record(CatalogAudit.Of(FertilizerRules.AuditSlug, CatalogAudit.Delete, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name }));
        return Result.Success();
    }
}
