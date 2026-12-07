using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Diseases;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Diseases;

// POST /api/v1/nong-nghiep/diseases — docs/contracts/du-an/diseases.md, khuôn catalog.md §3. Cột của đường NHẬP tệp suy từ hàm dựng này (ADR-0158 quyết định 1), theo thứ tự
// trường của form: PathogenId, DiseaseLocationId là cột tra cứu `pathogenCode`, `diseaseLocationCode`; Field, IsActive, SpeciesIds bị loại trừ (lĩnh vực một giá trị — nhận mặc định
// `CROP`; bản nhập vào luôn Hoạt động; loài mắc bệnh nhập tay sau — CH-BR-10).
public sealed record CreateDiseaseCommand(
    string Code,
    string Name,
    string? ScientificName,
    Guid? PathogenId,
    Guid? DiseaseLocationId,
    string? LegalCategory,
    string? Citation,
    string? Description,
    string Field = CatalogUnits.FieldCrop,
    bool IsActive = true,
    IReadOnlyList<Guid>? SpeciesIds = null) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/diseases/{id} — THAY toàn bộ danh sách loài bằng SpeciesIds.
public sealed record UpdateDiseaseCommand(
    Guid Id,
    string Code,
    string Name,
    string? ScientificName,
    string Field,
    Guid? PathogenId,
    Guid? DiseaseLocationId,
    string? LegalCategory,
    string? Citation,
    string? Description,
    bool IsActive,
    IReadOnlyList<Guid>? SpeciesIds,
    string? Version) : ICommand;

public sealed record DeleteDiseaseCommand(Guid Id) : ICommand;

internal static class DiseaseRuleSets
{
    // Id tuỳ chọn: null hợp lệ; Guid rỗng là FORMAT (không phải REQUIRED — ô không bắt buộc).
    public static IRuleBuilderOptions<T, Guid?> OptionalId<T>(this IRuleBuilder<T, Guid?> rule)
        => rule.Must(id => id is null || id != Guid.Empty).WithErrorCode(CommonErrors.Format.Code);

    // Danh sách loài: trần số dòng, rồi từng dòng không rỗng. Lỗi gắn vào ĐÚNG dòng: khoá SpeciesIds[chỉ số từ 0]. Việc "loài có thật, còn Hoạt động, không lặp" cần đọc database — của handler.
    public static IRuleBuilderOptionsConditions<T, IReadOnlyList<Guid>> SpeciesRules<T>(this IRuleBuilder<T, IReadOnlyList<Guid>> rule)
        => rule
            .MaximumItems(DiseaseRules.MaxSpecies)
            .Custom((ids, context) =>
            {
                if (ids is null)
                    return;

                for (var i = 0; i < ids.Count; i++)
                {
                    if (ids[i] == Guid.Empty)
                        MaterialRules.Fail(context, $"SpeciesIds[{i}]", CommonErrors.Required.Code);
                }
            });

    // Lỗi của ô Tác nhân, Vị trí, từng dòng loài. `alreadyOnRecord`: loài đang có của dịch bệnh (rỗng khi Thêm) — loài ngừng hoạt động chỉ bị từ chối khi MỚI thêm.
    public static async Task<IReadOnlyList<(string, Error)>> CheckParentsAsync(
        IDiseaseRepository diseases,
        Guid? pathogenId,
        bool checkPathogen,
        Guid? locationId,
        bool checkLocation,
        IReadOnlyList<Guid> speciesIds,
        IReadOnlySet<Guid> alreadyOnRecord,
        CancellationToken ct)
    {
        var errors = new List<(string, Error)>();

        if (checkPathogen && pathogenId is { } pathogen)
        {
            var state = await diseases.FindPathogenStateAsync(pathogen, ct);
            if (state is null)
                errors.Add(("PathogenId", DiseaseErrors.PathogenNotFound));
            else if (!state.IsActive)
                errors.Add(("PathogenId", DiseaseErrors.PathogenInactive));
        }

        if (checkLocation && locationId is { } location)
        {
            var state = await diseases.FindLocationStateAsync(location, ct);
            if (state is null)
                errors.Add(("DiseaseLocationId", DiseaseErrors.LocationNotFound));
            else if (!state.IsActive)
                errors.Add(("DiseaseLocationId", DiseaseErrors.LocationInactive));
        }

        if (speciesIds.Count > 0)
        {
            var states = await diseases.FindSpeciesStatesAsync(speciesIds.Where(id => id != Guid.Empty).Distinct().ToList(), ct);
            var seen = new HashSet<Guid>();
            for (var i = 0; i < speciesIds.Count; i++)
            {
                var id = speciesIds[i];
                if (id == Guid.Empty)
                    continue;

                var path = $"SpeciesIds[{i}]";
                if (!states.TryGetValue(id, out var state))
                    errors.Add((path, DiseaseErrors.SpeciesNotFound));
                else if (!state.IsActive && !alreadyOnRecord.Contains(id))
                    errors.Add((path, DiseaseErrors.SpeciesInactive));

                if (!seen.Add(id))
                    errors.Add((path, DiseaseErrors.SpeciesRepeated));
            }
        }

        return errors;
    }
}

internal sealed class CreateDiseaseCommandValidator : AbstractValidator<CreateDiseaseCommand>
{
    public CreateDiseaseCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.ScientificName).OptionalText(DiseaseRules.ScientificNameMaxLength);
        RuleFor(x => x.Field).FieldRules();
        RuleFor(x => x.PathogenId).OptionalId();
        RuleFor(x => x.DiseaseLocationId).OptionalId();
        RuleFor(x => x.LegalCategory).OptionalChoice(DiseaseChoices.LegalCategories);
        RuleFor(x => x.Citation).OptionalText(DiseaseRules.CitationMaxLength);
        RuleFor(x => x.Description).OptionalText(DiseaseRules.DescriptionMaxLength);
        RuleFor(x => x.SpeciesIds!).SpeciesRules();
    }
}

internal sealed class UpdateDiseaseCommandValidator : AbstractValidator<UpdateDiseaseCommand>
{
    public UpdateDiseaseCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.ScientificName).OptionalText(DiseaseRules.ScientificNameMaxLength);
        RuleFor(x => x.Field).FieldRules();
        RuleFor(x => x.PathogenId).OptionalId();
        RuleFor(x => x.DiseaseLocationId).OptionalId();
        RuleFor(x => x.LegalCategory).OptionalChoice(DiseaseChoices.LegalCategories);
        RuleFor(x => x.Citation).OptionalText(DiseaseRules.CitationMaxLength);
        RuleFor(x => x.Description).OptionalText(DiseaseRules.DescriptionMaxLength);
        RuleFor(x => x.SpeciesIds!).SpeciesRules();
    }
}

internal sealed class CreateDiseaseCommandHandler(IDiseaseRepository diseases, IAuditTrail audit)
    : IRequestHandler<CreateDiseaseCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateDiseaseCommand command, CancellationToken ct)
    {
        var speciesIds = command.SpeciesIds ?? [];

        // Gom MỌI lỗi nhập liệu cần đọc database TRƯỚC khi dựng entity để FE hiện đủ một lượt: tác nhân, vị trí, từng dòng loài, mã trùng (CH-BR-05).
        var errors = new List<(string, Error)>();
        errors.AddRange(await DiseaseRuleSets.CheckParentsAsync(
            diseases, command.PathogenId, true, command.DiseaseLocationId, true, speciesIds, new HashSet<Guid>(), ct));

        var code = TextNormalizer.TrimCode(command.Code);
        if (code.Length > 0 && await diseases.CodeTakenAsync(code, null, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", code))));

        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        var created = Disease.Create(
            command.Code,
            command.Name,
            command.ScientificName,
            command.Field,
            command.PathogenId,
            command.DiseaseLocationId,
            command.LegalCategory,
            command.Citation,
            command.Description,
            command.IsActive,
            speciesIds);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var disease = created.Value;
        await diseases.AddAsync(disease, ct);
        audit.Record(CatalogAudit.Of(DiseaseRules.AuditSlug, CatalogAudit.Create, disease.Id, disease.Code, new { code = disease.Code, name = disease.Name }));
        return Result.Success(new CreatedIdDto(disease.Id));
    }
}

internal sealed class UpdateDiseaseCommandHandler(IDiseaseRepository diseases, IAuditTrail audit)
    : IRequestHandler<UpdateDiseaseCommand, Result>
{
    public async Task<Result> Handle(UpdateDiseaseCommand command, CancellationToken ct)
    {
        var disease = await diseases.FindByIdAsync(command.Id, ct);
        if (disease is null)
            return Result.Failure(DiseaseErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        diseases.SetExpectedVersion(disease, version);

        var speciesIds = command.SpeciesIds ?? [];

        // Tác nhân, vị trí, loài đang gắn — giữ nguyên thì bản ghi cha Ngừng hoạt động vẫn qua được (chỉ kiểm khi ĐỔI hay MỚI thêm).
        var pathogenChanged = disease.PathogenId != command.PathogenId;
        var locationChanged = disease.DiseaseLocationId != command.DiseaseLocationId;
        var alreadyOnRecord = disease.Species.Where(row => !row.IsDeleted).Select(row => row.CropSpeciesId).ToHashSet();

        var errors = new List<(string, Error)>();
        errors.AddRange(await DiseaseRuleSets.CheckParentsAsync(
            diseases, command.PathogenId, pathogenChanged, command.DiseaseLocationId, locationChanged, speciesIds, alreadyOnRecord, ct));

        var code = TextNormalizer.TrimCode(command.Code);
        if (code.Length > 0 && await diseases.CodeTakenAsync(code, disease.Id, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", code))));

        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        var updated = disease.Update(
            command.Code,
            command.Name,
            command.ScientificName,
            command.Field,
            command.PathogenId,
            command.DiseaseLocationId,
            command.LegalCategory,
            command.Citation,
            command.Description,
            command.IsActive,
            speciesIds);
        if (updated.IsFailure)
            return updated;

        audit.Record(CatalogAudit.Of(
            DiseaseRules.AuditSlug, CatalogAudit.Update, disease.Id, disease.Code, new { code = disease.Code, name = disease.Name, isActive = disease.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteDiseaseCommandHandler(IDiseaseRepository diseases, IAuditTrail audit)
    : IRequestHandler<DeleteDiseaseCommand, Result>
{
    public async Task<Result> Handle(DeleteDiseaseCommand command, CancellationToken ct)
    {
        var disease = await diseases.FindByIdAsync(command.Id, ct);
        if (disease is null)
            return Result.Failure(DiseaseErrors.NotFound);

        // CH-BR-07: còn thuốc bảo vệ thực vật có đối tượng phòng trừ là dịch bệnh này thì không xoá; cách thay thế là Ngừng hoạt động.
        // Quy định xử lý dịch bệnh và nhật ký dịch bệnh (Pha 2) cũng là nơi dùng: còn bản ghi chưa xoá trỏ tới thì không xoá.
        var usage = await diseases.GetUsageAsync(disease.Id, ct);
        if (usage.IsInUse)
        {
            return Result.Failure(DiseaseErrors.InUse.WithParams(
                ("Name", disease.Name),
                ("PesticideCount", usage.PesticideCount),
                ("DiseaseRegulationCount", usage.DiseaseRegulationCount),
                ("DiseaseDiaryCount", usage.DiseaseDiaryCount)));
        }

        disease.Remove();
        audit.Record(CatalogAudit.Of(DiseaseRules.AuditSlug, CatalogAudit.Delete, disease.Id, disease.Code, new { code = disease.Code, name = disease.Name }));
        return Result.Success();
    }
}
