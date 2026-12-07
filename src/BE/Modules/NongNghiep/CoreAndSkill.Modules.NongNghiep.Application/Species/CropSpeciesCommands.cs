using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Species;

// POST /api/v1/nong-nghiep/crop-species — docs/contracts/du-an/crop-species.md. Cột của đường NHẬP tệp suy từ hàm dựng này (ADR-0158 quyết định 1): CropGroupId là
// cột tra cứu `cropGroupCode`; IsActive và Stages bị loại trừ (bản nhập vào luôn Hoạt động, giai đoạn nhập tay sau — CH-BR-10).
public sealed record CreateCropSpeciesCommand(
    Guid CropGroupId,
    string Code,
    string Name,
    string? ScientificName,
    string YieldUnit,
    string BaseUnit,
    int? GrowthDays,
    int? HarvestDays,
    int? RestDays,
    string? Citation,
    string? Description,
    bool IsActive = true,
    IReadOnlyList<CropSpeciesStageRow>? Stages = null) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/crop-species/{id} — THAY toàn bộ danh sách giai đoạn bằng Stages.
public sealed record UpdateCropSpeciesCommand(
    Guid Id,
    Guid CropGroupId,
    string Code,
    string Name,
    string? ScientificName,
    string YieldUnit,
    string BaseUnit,
    int? GrowthDays,
    int? HarvestDays,
    int? RestDays,
    string? Citation,
    string? Description,
    bool IsActive,
    IReadOnlyList<CropSpeciesStageRow>? Stages,
    string? Version) : ICommand;

public sealed record DeleteCropSpeciesCommand(Guid Id) : ICommand;

internal static class CropSpeciesStageRules
{
    // Trần số dòng, rồi từng dòng: tên bắt buộc ≤ 200, mô tả ≤ 1.000 (LCT-BR-05). Lỗi gắn vào ĐÚNG ô của đúng dòng — khoá fieldErrors dạng
    // Stages[chỉ số từ 0].Name | Description. Viết tay một rule trên cả danh sách để giữ khoá đúng dạng và để MaxLength mang tham số.
    public static IRuleBuilderOptionsConditions<T, IReadOnlyList<CropSpeciesStageRow>> StageRules<T>(
        this IRuleBuilder<T, IReadOnlyList<CropSpeciesStageRow>> rule)
        => rule
            .MaximumItems(CropSpeciesRules.MaxStages)
            .Custom((rows, context) =>
            {
                if (rows is null)
                    return;

                for (var i = 0; i < rows.Count; i++)
                {
                    var row = rows[i];
                    var prefix = $"Stages[{i}]";
                    if (row is null)
                    {
                        Fail(context, prefix, CommonErrors.Required.Code);
                        continue;
                    }

                    if (string.IsNullOrWhiteSpace(row.Name))
                        Fail(context, prefix + ".Name", CommonErrors.Required.Code);
                    else if (row.Name.Length > CropSpeciesRules.StageNameMaxLength)
                        Fail(context, prefix + ".Name", CommonErrors.MaxLength.Code, CropSpeciesRules.StageNameMaxLength);

                    if (row.Description is { Length: > CropSpeciesRules.StageDescriptionMaxLength })
                        Fail(context, prefix + ".Description", CommonErrors.MaxLength.Code, CropSpeciesRules.StageDescriptionMaxLength);
                }
            });

    // Câu hiển thị không nằm ở BE (luật R8): thông điệp của failure chỉ là chính mã; ra dây chỉ có mã và tham số trong allowlist.
    private static void Fail<T>(ValidationContext<T> context, string property, string code, int? maxLength = null)
    {
        var failure = new ValidationFailure(property, code) { ErrorCode = code };
        if (maxLength is { } max)
            failure.FormattedMessagePlaceholderValues = new Dictionary<string, object> { ["MaxLength"] = max };

        context.AddFailure(failure);
    }

    public static IReadOnlyList<CropSpeciesStageInput> ToInputs(IReadOnlyList<CropSpeciesStageRow>? rows)
        => (rows ?? []).Select(row => new CropSpeciesStageInput(row?.Name, row?.Description)).ToList();
}

internal sealed class CreateCropSpeciesCommandValidator : AbstractValidator<CreateCropSpeciesCommand>
{
    public CreateCropSpeciesCommandValidator()
    {
        RuleFor(x => x.CropGroupId).RequiredId();
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.ScientificName).OptionalText(CropSpeciesRules.ScientificNameMaxLength);
        RuleFor(x => x.YieldUnit).YieldUnitRules();
        RuleFor(x => x.BaseUnit).BaseUnitRules();
        RuleFor(x => x.GrowthDays).OptionalDays(CropSpeciesRules.MaxDays);
        RuleFor(x => x.HarvestDays).OptionalDays(CropSpeciesRules.MaxDays);
        RuleFor(x => x.RestDays).OptionalDays(CropSpeciesRules.MaxDays);
        RuleFor(x => x.Citation).OptionalText(CropSpeciesRules.CitationMaxLength);
        RuleFor(x => x.Description).OptionalText(CropSpeciesRules.DescriptionMaxLength);
        RuleFor(x => x.Stages!).StageRules();
    }
}

internal sealed class UpdateCropSpeciesCommandValidator : AbstractValidator<UpdateCropSpeciesCommand>
{
    public UpdateCropSpeciesCommandValidator()
    {
        RuleFor(x => x.CropGroupId).RequiredId();
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.ScientificName).OptionalText(CropSpeciesRules.ScientificNameMaxLength);
        RuleFor(x => x.YieldUnit).YieldUnitRules();
        RuleFor(x => x.BaseUnit).BaseUnitRules();
        RuleFor(x => x.GrowthDays).OptionalDays(CropSpeciesRules.MaxDays);
        RuleFor(x => x.HarvestDays).OptionalDays(CropSpeciesRules.MaxDays);
        RuleFor(x => x.RestDays).OptionalDays(CropSpeciesRules.MaxDays);
        RuleFor(x => x.Citation).OptionalText(CropSpeciesRules.CitationMaxLength);
        RuleFor(x => x.Description).OptionalText(CropSpeciesRules.DescriptionMaxLength);
        RuleFor(x => x.Stages!).StageRules();
    }
}

internal sealed class CreateCropSpeciesCommandHandler(ICropSpeciesRepository species, IAuditTrail audit)
    : IRequestHandler<CreateCropSpeciesCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateCropSpeciesCommand command, CancellationToken ct)
    {
        var created = CropSpecies.Create(
            command.CropGroupId,
            command.Code,
            command.Name,
            command.ScientificName,
            command.YieldUnit,
            command.BaseUnit,
            command.GrowthDays,
            command.HarvestDays,
            command.RestDays,
            command.Citation,
            command.Description,
            command.IsActive,
            CropSpeciesStageRules.ToInputs(command.Stages));
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var entity = created.Value;

        // Gom MỌI lỗi nhập liệu cần đọc database để FE hiện đủ một lượt: nhóm không hợp lệ (LCT-BR-01) và mã trùng (CH-BR-05).
        var errors = new List<(string, Error)>();

        var group = await species.FindCropGroupStateAsync(command.CropGroupId, ct);
        if (group is null)
            errors.Add(("CropGroupId", CropSpeciesErrors.CropGroupNotFound));
        else if (!group.IsActive)
            errors.Add(("CropGroupId", CropSpeciesErrors.CropGroupInactive));

        if (await species.CodeTakenAsync(entity.Code, null, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", entity.Code))));

        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        await species.AddAsync(entity, ct);
        audit.Record(CatalogAudit.Of(CropSpeciesRules.AuditSlug, CatalogAudit.Create, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name }));
        return Result.Success(new CreatedIdDto(entity.Id));
    }
}

internal sealed class UpdateCropSpeciesCommandHandler(ICropSpeciesRepository species, IAuditTrail audit)
    : IRequestHandler<UpdateCropSpeciesCommand, Result>
{
    public async Task<Result> Handle(UpdateCropSpeciesCommand command, CancellationToken ct)
    {
        var entity = await species.FindByIdAsync(command.Id, ct);
        if (entity is null)
            return Result.Failure(CropSpeciesErrors.NotFound);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        species.SetExpectedVersion(entity, version);

        var groupChanged = entity.CropGroupId != command.CropGroupId;

        var updated = entity.Update(
            command.CropGroupId,
            command.Code,
            command.Name,
            command.ScientificName,
            command.YieldUnit,
            command.BaseUnit,
            command.GrowthDays,
            command.HarvestDays,
            command.RestDays,
            command.Citation,
            command.Description,
            command.IsActive,
            CropSpeciesStageRules.ToInputs(command.Stages));
        if (updated.IsFailure)
            return updated;

        var errors = new List<(string, Error)>();

        // Nhóm Ngừng hoạt động chỉ bị từ chối khi ĐỔI sang nó — giữ nguyên nhóm đang gắn thì sửa được các ô khác (card crop-species.md §1).
        if (groupChanged)
        {
            var group = await species.FindCropGroupStateAsync(command.CropGroupId, ct);
            if (group is null)
                errors.Add(("CropGroupId", CropSpeciesErrors.CropGroupNotFound));
            else if (!group.IsActive)
                errors.Add(("CropGroupId", CropSpeciesErrors.CropGroupInactive));
        }

        if (await species.CodeTakenAsync(entity.Code, entity.Id, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", entity.Code))));

        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        audit.Record(CatalogAudit.Of(
            CropSpeciesRules.AuditSlug, CatalogAudit.Update, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name, isActive = entity.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteCropSpeciesCommandHandler(ICropSpeciesRepository species, IAuditTrail audit)
    : IRequestHandler<DeleteCropSpeciesCommand, Result>
{
    public async Task<Result> Handle(DeleteCropSpeciesCommand command, CancellationToken ct)
    {
        var entity = await species.FindByIdAsync(command.Id, ct);
        if (entity is null)
            return Result.Failure(CropSpeciesErrors.NotFound);

        // CH-BR-07: còn giống, sản phẩm, dịch bệnh hay nhóm sản xuất trỏ tới loài thì không xoá; cách thay thế là Ngừng hoạt động.
        var usage = await species.GetUsageAsync(entity.Id, ct);
        if (usage.IsInUse)
        {
            return Result.Failure(CropSpeciesErrors.InUse.WithParams(
                ("Name", entity.Name),
                ("VarietyCount", usage.VarietyCount),
                ("ProductCount", usage.ProductCount),
                ("DiseaseCount", usage.DiseaseCount),
                ("ProductionGroupCount", usage.ProductionGroupCount),
                ("ProductionProcessCount", usage.ProductionProcessCount),
                ("DiseaseRegulationCount", usage.DiseaseRegulationCount)));
        }

        entity.Remove();
        audit.Record(CatalogAudit.Of(CropSpeciesRules.AuditSlug, CatalogAudit.Delete, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name }));
        return Result.Success();
    }
}
