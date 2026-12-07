using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Application.Diseases;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Pesticides;

// POST /api/v1/nong-nghiep/pesticides — docs/contracts/du-an/pesticides.md. Cột của đường NHẬP tệp suy từ hàm dựng này (ADR-0158 quyết định 1), theo thứ tự trường của
// form: SupplierId là cột tra cứu `supplierCode`; IsActive, Ingredients, Targets bị loại trừ (bản nhập vào luôn Hoạt động, hai bảng con nhập tay sau — CH-BR-10).
public sealed record CreatePesticideCommand(
    string Code,
    string Name,
    string Class,
    string Unit,
    string? DosageForm,
    string? PackageForm,
    string DistributionForm,
    string OriginCountry,
    Guid SupplierId,
    string? Citation,
    string? Description,
    bool IsActive = true,
    IReadOnlyList<MaterialIngredientRow>? Ingredients = null,
    IReadOnlyList<PesticideTargetRow>? Targets = null) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/pesticides/{id} — THAY toàn bộ hai danh sách dòng bằng Ingredients, Targets.
public sealed record UpdatePesticideCommand(
    Guid Id,
    string Code,
    string Name,
    string Class,
    string Unit,
    string? DosageForm,
    string? PackageForm,
    string DistributionForm,
    string OriginCountry,
    Guid SupplierId,
    string? Citation,
    string? Description,
    bool IsActive,
    IReadOnlyList<MaterialIngredientRow>? Ingredients,
    IReadOnlyList<PesticideTargetRow>? Targets,
    string? Version) : ICommand;

public sealed record DeletePesticideCommand(Guid Id) : ICommand;

internal static class PesticideTargetRules
{
    // Trần số dòng, rồi từng dòng: dịch bệnh bắt buộc, hai số ngày 0…trần (TBV-BR-04). Lỗi gắn vào ĐÚNG ô của đúng dòng — khoá fieldErrors dạng Targets[chỉ số từ 0].DiseaseId |
    // PreHarvestDays | ReentryDays. Việc "nhóm, loài có thật và khớp nhau" cần đọc database — của handler.
    public static IRuleBuilderOptionsConditions<T, IReadOnlyList<PesticideTargetRow>> TargetRules<T>(
        this IRuleBuilder<T, IReadOnlyList<PesticideTargetRow>> rule)
        => rule
            .MaximumItems(PesticideRules.MaxRows)
            .Custom((rows, context) =>
            {
                if (rows is null)
                    return;

                for (var i = 0; i < rows.Count; i++)
                {
                    var row = rows[i];
                    var prefix = $"Targets[{i}]";
                    if (row is null)
                    {
                        MaterialRules.Fail(context, prefix, CommonErrors.Required.Code);
                        continue;
                    }

                    if (row.DiseaseId == Guid.Empty)
                        MaterialRules.Fail(context, prefix + ".DiseaseId", CommonErrors.Required.Code);

                    if (row.PreHarvestDays is { } pre && (pre < 0 || pre > PesticideRules.MaxDays))
                        MaterialRules.Fail(context, prefix + ".PreHarvestDays", CommonErrors.Format.Code);

                    if (row.ReentryDays is { } reentry && (reentry < 0 || reentry > PesticideRules.MaxDays))
                        MaterialRules.Fail(context, prefix + ".ReentryDays", CommonErrors.Format.Code);
                }
            });

    public static IReadOnlyList<PesticideTargetInput> ToInputs(IReadOnlyList<PesticideTargetRow>? rows)
        => (rows ?? [])
            .Select(row => new PesticideTargetInput(row?.CropGroupId, row?.CropSpeciesId, row?.DiseaseId ?? Guid.Empty, row?.PreHarvestDays, row?.ReentryDays))
            .ToList();

    // Lỗi của từng dòng đối tượng: nhóm / loài không có, loài không thuộc nhóm, dịch bệnh không có hay ngừng hoạt động. `diseasesOnRecord`: dịch bệnh đang có ở các dòng của thuốc (rỗng khi
    // Thêm) — dịch bệnh ngừng hoạt động chỉ bị từ chối khi MỚI thêm vào thuốc (cùng luật hoạt chất, card §1).
    public static async Task<IReadOnlyList<(string, Error)>> CheckAsync(
        IPesticideRepository pesticides, IDiseaseLookup diseases, IReadOnlySet<Guid> diseasesOnRecord, IReadOnlyList<PesticideTargetRow> rows, CancellationToken ct)
    {
        var errors = new List<(string, Error)>();
        if (rows.Count == 0)
            return errors;

        var diseaseStates = await diseases.FindStatesAsync(rows.Where(row => row.DiseaseId != Guid.Empty).Select(row => row.DiseaseId).Distinct().ToList(), ct);

        var groupIds = rows.Where(row => row.CropGroupId is { } id && id != Guid.Empty).Select(row => row.CropGroupId!.Value).Distinct().ToList();
        var speciesIds = rows.Where(row => row.CropSpeciesId is { } id && id != Guid.Empty).Select(row => row.CropSpeciesId!.Value).Distinct().ToList();

        var existingGroups = groupIds.Count == 0 ? new HashSet<Guid>() : await pesticides.FindExistingCropGroupIdsAsync(groupIds, ct);
        var speciesGroups = speciesIds.Count == 0 ? new Dictionary<Guid, Guid>() : await pesticides.FindCropSpeciesGroupsAsync(speciesIds, ct);

        for (var i = 0; i < rows.Count; i++)
        {
            var row = rows[i];
            if (row.DiseaseId != Guid.Empty)
            {
                if (!diseaseStates.TryGetValue(row.DiseaseId, out var diseaseState))
                    errors.Add(($"Targets[{i}].DiseaseId", PesticideErrors.DiseaseNotFound));
                else if (!diseaseState.IsActive && !diseasesOnRecord.Contains(row.DiseaseId))
                    errors.Add(($"Targets[{i}].DiseaseId", PesticideErrors.DiseaseInactive));
            }

            var groupFound = true;
            if (row.CropGroupId is { } groupId && groupId != Guid.Empty && !existingGroups.Contains(groupId))
            {
                errors.Add(($"Targets[{i}].CropGroupId", PesticideErrors.CropGroupNotFound));
                groupFound = false;
            }

            if (row.CropSpeciesId is { } speciesId && speciesId != Guid.Empty)
            {
                if (!speciesGroups.TryGetValue(speciesId, out var speciesGroupId))
                    errors.Add(($"Targets[{i}].CropSpeciesId", PesticideErrors.CropSpeciesNotFound));
                else if (groupFound && row.CropGroupId is { } chosenGroup && chosenGroup != Guid.Empty && chosenGroup != speciesGroupId)
                    errors.Add(($"Targets[{i}].CropSpeciesId", PesticideErrors.TargetSpeciesNotInGroup));
            }
        }

        return errors;
    }
}

internal sealed class CreatePesticideCommandValidator : AbstractValidator<CreatePesticideCommand>
{
    public CreatePesticideCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Class).RequiredChoice(MaterialChoices.PesticideClasses);
        RuleFor(x => x.Unit).RequiredChoice(MaterialChoices.MaterialUnits);
        RuleFor(x => x.DosageForm).OptionalText(PesticideRules.DosageFormMaxLength);
        RuleFor(x => x.PackageForm).OptionalChoice(MaterialChoices.PackageForms);
        RuleFor(x => x.DistributionForm).RequiredChoice(MaterialChoices.DistributionForms);
        RuleFor(x => x.OriginCountry).RequiredText(MaterialChoices.OriginMaxLength);
        RuleFor(x => x.SupplierId).RequiredId();
        RuleFor(x => x.Citation).OptionalText(PesticideRules.CitationMaxLength);
        RuleFor(x => x.Description).OptionalText(PesticideRules.DescriptionMaxLength);
        RuleFor(x => x.Ingredients!).IngredientRules();
        RuleFor(x => x.Targets!).TargetRules();
    }
}

internal sealed class UpdatePesticideCommandValidator : AbstractValidator<UpdatePesticideCommand>
{
    public UpdatePesticideCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Class).RequiredChoice(MaterialChoices.PesticideClasses);
        RuleFor(x => x.Unit).RequiredChoice(MaterialChoices.MaterialUnits);
        RuleFor(x => x.DosageForm).OptionalText(PesticideRules.DosageFormMaxLength);
        RuleFor(x => x.PackageForm).OptionalChoice(MaterialChoices.PackageForms);
        RuleFor(x => x.DistributionForm).RequiredChoice(MaterialChoices.DistributionForms);
        RuleFor(x => x.OriginCountry).RequiredText(MaterialChoices.OriginMaxLength);
        RuleFor(x => x.SupplierId).RequiredId();
        RuleFor(x => x.Citation).OptionalText(PesticideRules.CitationMaxLength);
        RuleFor(x => x.Description).OptionalText(PesticideRules.DescriptionMaxLength);
        RuleFor(x => x.Ingredients!).IngredientRules();
        RuleFor(x => x.Targets!).TargetRules();
    }
}

internal sealed class CreatePesticideCommandHandler(
    IPesticideRepository pesticides, IInputSupplierLookup suppliers, IActiveIngredientLookup ingredients, IDiseaseLookup diseases, IAuditTrail audit)
    : IRequestHandler<CreatePesticideCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreatePesticideCommand command, CancellationToken ct)
    {
        var ingredientRows = command.Ingredients ?? [];
        var targetRows = command.Targets ?? [];

        // Gom MỌI lỗi nhập liệu cần đọc database TRƯỚC khi dựng entity để FE hiện đủ một lượt (kể cả hoạt chất lặp, mà factory cũng chặn bằng mã chung): doanh nghiệp
        // (TBV-BR-02), từng dòng hoạt chất, từng dòng đối tượng, mã trùng (CH-BR-05).
        var errors = new List<(string, Error)>();

        if (await MaterialParentChecks.CheckSupplierAsync(suppliers, command.SupplierId, PesticideErrors.SupplierNotFound, PesticideErrors.SupplierInactive, ct) is { } supplierError)
            errors.Add(("SupplierId", supplierError));

        errors.AddRange(await MaterialParentChecks.CheckIngredientsAsync(
            ingredients, ingredientRows, new HashSet<Guid>(), PesticideErrors.IngredientNotFound, PesticideErrors.IngredientInactive, PesticideErrors.IngredientRepeated, ct));
        errors.AddRange(await PesticideTargetRules.CheckAsync(pesticides, diseases, new HashSet<Guid>(), targetRows, ct));

        var code = TextNormalizer.TrimCode(command.Code);
        if (code.Length > 0 && await pesticides.CodeTakenAsync(code, null, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", code))));

        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        var created = Pesticide.Create(
            command.Code,
            command.Name,
            command.Class,
            command.Unit,
            command.DosageForm,
            command.PackageForm,
            command.DistributionForm,
            command.OriginCountry,
            command.SupplierId,
            command.Citation,
            command.Description,
            command.IsActive,
            MaterialRules.ToInputs(ingredientRows),
            PesticideTargetRules.ToInputs(targetRows));
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var entity = created.Value;
        await pesticides.AddAsync(entity, ct);
        audit.Record(CatalogAudit.Of(PesticideRules.AuditSlug, CatalogAudit.Create, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name }));
        return Result.Success(new CreatedIdDto(entity.Id));
    }
}

internal sealed class UpdatePesticideCommandHandler(
    IPesticideRepository pesticides, IInputSupplierLookup suppliers, IActiveIngredientLookup ingredients, IDiseaseLookup diseases, IAuditTrail audit)
    : IRequestHandler<UpdatePesticideCommand, Result>
{
    public async Task<Result> Handle(UpdatePesticideCommand command, CancellationToken ct)
    {
        var entity = await pesticides.FindByIdAsync(command.Id, ct);
        if (entity is null)
            return Result.Failure(PesticideErrors.NotFound);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        pesticides.SetExpectedVersion(entity, version);

        var ingredientRows = command.Ingredients ?? [];
        var targetRows = command.Targets ?? [];

        // Doanh nghiệp đang gắn và hoạt chất đang có — giữ nguyên thì cha Ngừng hoạt động vẫn qua được. Bản kế thừa từ thư viện có doanh nghiệp trống: lần sửa đầu buộc
        // điền, tức là đổi từ trống sang có — cũng đi nhánh "đổi".
        var supplierChanged = entity.SupplierId != command.SupplierId;
        var alreadyOnRecord = entity.Ingredients.Where(row => !row.IsDeleted).Select(row => row.ActiveIngredientId).ToHashSet();
        var diseasesOnRecord = entity.Targets.Where(row => !row.IsDeleted).Select(row => row.DiseaseId).ToHashSet();

        var errors = new List<(string, Error)>();

        if (supplierChanged
            && await MaterialParentChecks.CheckSupplierAsync(suppliers, command.SupplierId, PesticideErrors.SupplierNotFound, PesticideErrors.SupplierInactive, ct) is { } supplierError)
        {
            errors.Add(("SupplierId", supplierError));
        }

        errors.AddRange(await MaterialParentChecks.CheckIngredientsAsync(
            ingredients, ingredientRows, alreadyOnRecord, PesticideErrors.IngredientNotFound, PesticideErrors.IngredientInactive, PesticideErrors.IngredientRepeated, ct));
        errors.AddRange(await PesticideTargetRules.CheckAsync(pesticides, diseases, diseasesOnRecord, targetRows, ct));

        var code = TextNormalizer.TrimCode(command.Code);
        if (code.Length > 0 && await pesticides.CodeTakenAsync(code, entity.Id, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", code))));

        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        var updated = entity.Update(
            command.Code,
            command.Name,
            command.Class,
            command.Unit,
            command.DosageForm,
            command.PackageForm,
            command.DistributionForm,
            command.OriginCountry,
            command.SupplierId,
            command.Citation,
            command.Description,
            command.IsActive,
            MaterialRules.ToInputs(ingredientRows),
            PesticideTargetRules.ToInputs(targetRows));
        if (updated.IsFailure)
            return updated;

        audit.Record(CatalogAudit.Of(
            PesticideRules.AuditSlug, CatalogAudit.Update, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name, isActive = entity.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeletePesticideCommandHandler(IPesticideRepository pesticides, IPriceBankUsage prices, IStockLookup stock, IAuditTrail audit)
    : IRequestHandler<DeletePesticideCommand, Result>
{
    public async Task<Result> Handle(DeletePesticideCommand command, CancellationToken ct)
    {
        var entity = await pesticides.FindByIdAsync(command.Id, ct);
        if (entity is null)
            return Result.Failure(PesticideErrors.NotFound);

        // CH-BR-07: còn dòng giá ở ngân hàng giá trỏ tới thuốc thì không xoá; cách thay thế là Ngừng hoạt động. Phiếu kho, công việc, quy trình, quy định xử lý dịch bệnh là Pha 2–3.
        var priceCount = await prices.CountAsync(DiseaseChoices.PricePesticide, entity.Id, ct);
        if (priceCount > 0)
            return Result.Failure(PesticideErrors.InUse.WithParams(("Name", entity.Name), ("PriceCount", priceCount)));

        // CH-BR-07, KHO-BR-12: đã có tồn kho hay dòng chứng từ kho trỏ tới thì không xoá (lõi chứng từ kho, ADR-0180 quyết định 1.2 — mặt hàng đa hình không khoá ngoại).
        var (stockBalances, stockLines) = await stock.CountItemUsageAsync(StockItemTypes.Pesticide, entity.Id, ct);
        if (stockBalances + stockLines > 0)
            return Result.Failure(StockErrors.ItemInUse.WithParams(("Name", entity.Name), ("BalanceCount", stockBalances), ("DocumentLineCount", stockLines)));

        entity.Remove();
        audit.Record(CatalogAudit.Of(PesticideRules.AuditSlug, CatalogAudit.Delete, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name }));
        return Result.Success();
    }
}
