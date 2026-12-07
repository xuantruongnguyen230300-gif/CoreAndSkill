using System.Globalization;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Species;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.DiseaseRegulations;

// POST /api/v1/nong-nghiep/disease-regulations — docs/contracts/du-an/disease-regulations.md §3. Không có đường nhập tệp; tệp đính kèm chưa có. Guid vắng là Guid rỗng (validator bắt).
public sealed record CreateDiseaseRegulationCommand(
    string? Name,
    string? Field,
    Guid CropSpeciesId,
    Guid? DiseaseId,
    string? Standard,
    string? Description,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/disease-regulations/{id} — §4. Không có `IsActive`: đổi trạng thái là lệnh riêng, quyền riêng (§5).
public sealed record UpdateDiseaseRegulationCommand(
    Guid Id,
    string? Name,
    string? Field,
    Guid CropSpeciesId,
    Guid? DiseaseId,
    string? Standard,
    string? Description,
    string? Version) : ICommand;

// PUT /api/v1/nong-nghiep/disease-regulations/{id}/status — §5.
public sealed record SetDiseaseRegulationStatusCommand(Guid Id, bool? IsActive, string? Version) : ICommand;

public sealed record DeleteDiseaseRegulationCommand(Guid Id) : ICommand;

// Bộ rule chung của lệnh Thêm và Sửa. Mỗi chuỗi rule dừng ở lỗi đầu tiên để một ô chỉ ra MỘT mã.
internal static class DiseaseRegulationRuleSet
{
    public static void AddFieldRules<T>(
        AbstractValidator<T> validator,
        Func<T, string?> name,
        Func<T, string?> field,
        Func<T, Guid> cropSpeciesId,
        Func<T, Guid?> diseaseId,
        Func<T, string?> standard,
        Func<T, string?> description)
    {
        validator.RuleFor(x => name(x)!)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(DiseaseRegulationRules.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Name");

        validator.RuleFor(x => field(x)!)
            .Cascade(CascadeMode.Stop)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .Must(value => CatalogUnits.TryNormalizeField(value, out _)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Field");

        validator.RuleFor(x => cropSpeciesId(x)).RequiredId().OverridePropertyName("CropSpeciesId");

        validator.RuleFor(x => diseaseId(x))
            .Must(value => value is null || value != Guid.Empty).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("DiseaseId");

        // Tiêu chuẩn tuỳ chọn: vắng/rỗng hợp lệ; có thì phải là một trong 22 mã.
        validator.RuleFor(x => standard(x))
            .Must(value => string.IsNullOrWhiteSpace(value) || ProductionStandards.Choices.Contains(value)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Standard");

        validator.RuleFor(x => description(x)!)
            .Cascade(CascadeMode.Stop)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(DiseaseRegulationRules.DescriptionMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Description");
    }
}

internal sealed class CreateDiseaseRegulationCommandValidator : AbstractValidator<CreateDiseaseRegulationCommand>
{
    public CreateDiseaseRegulationCommandValidator()
        => DiseaseRegulationRuleSet.AddFieldRules(this, x => x.Name, x => x.Field, x => x.CropSpeciesId, x => x.DiseaseId, x => x.Standard, x => x.Description);
}

internal sealed class UpdateDiseaseRegulationCommandValidator : AbstractValidator<UpdateDiseaseRegulationCommand>
{
    public UpdateDiseaseRegulationCommandValidator()
        => DiseaseRegulationRuleSet.AddFieldRules(this, x => x.Name, x => x.Field, x => x.CropSpeciesId, x => x.DiseaseId, x => x.Standard, x => x.Description);
}

internal sealed class SetDiseaseRegulationStatusCommandValidator : AbstractValidator<SetDiseaseRegulationStatusCommand>
{
    public SetDiseaseRegulationStatusCommandValidator()
        => RuleFor(x => x.IsActive).Must(value => value is not null).WithErrorCode(CommonErrors.Required.Code);
}

// Phần kiểm tên, loài, dịch bệnh dùng chung ở Thêm và Sửa. Trả các lỗi theo khoá ô; rỗng khi hợp lệ. `existing` null ở lệnh Thêm: loài, dịch bệnh phải còn Hoạt động.
// Ở lệnh Sửa, Ngừng hoạt động chỉ bị từ chối khi ĐỔI sang.
internal static class DiseaseRegulationParents
{
    public static async Task<List<(string, Error)>> CheckAsync(
        IDiseaseRegulationRepository regulations,
        ICropSpeciesLookup species,
        string? name,
        Guid cropSpeciesId,
        Guid? diseaseId,
        DiseaseRegulation? existing,
        CancellationToken ct)
    {
        var errors = new List<(string, Error)>();

        var normalizedName = TextNormalizer.CollapseWhitespace(name);
        if (normalizedName.Length > 0 && await regulations.NameTakenAsync(normalizedName, existing?.Id, ct))
            errors.Add(("Name", DiseaseRegulationErrors.NameTaken.WithParams(("Name", normalizedName))));

        var speciesState = await species.FindAsync(cropSpeciesId, ct);
        if (speciesState is null)
            errors.Add(("CropSpeciesId", DiseaseRegulationErrors.CropSpeciesNotFound));
        else if (!speciesState.IsActive && existing?.CropSpeciesId != cropSpeciesId)
            errors.Add(("CropSpeciesId", DiseaseRegulationErrors.CropSpeciesInactive));

        if (diseaseId is { } id)
        {
            var disease = await regulations.FindDiseaseAsync(id, ct);
            if (disease is null)
                errors.Add(("DiseaseId", DiseaseRegulationErrors.DiseaseNotFound));
            else if (!disease.IsActive && existing?.DiseaseId != id)
                errors.Add(("DiseaseId", DiseaseRegulationErrors.DiseaseInactive));
        }

        return errors;
    }
}

internal sealed class CreateDiseaseRegulationCommandHandler(
    IDiseaseRegulationRepository regulations,
    IHouseholdScope scope,
    ICropSpeciesLookup species,
    IAuditTrail audit)
    : IRequestHandler<CreateDiseaseRegulationCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateDiseaseRegulationCommand command, CancellationToken ct)
    {
        // Nông hộ chỉ đọc quy định (QD-AC-02.5) — kể cả khi vai trò có `create`.
        if (scope.IsRestricted)
            return Result.Failure<CreatedIdDto>(ScopeErrors.LinkedAccountReadOnly);

        var errors = await DiseaseRegulationParents.CheckAsync(regulations, species, command.Name, command.CropSpeciesId, command.DiseaseId, null, ct);
        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        var created = DiseaseRegulation.Create(command.Name, command.Field, command.CropSpeciesId, command.DiseaseId, command.Standard, command.Description, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var regulation = created.Value;
        await regulations.AddAsync(regulation, ct);
        audit.Record(CatalogAudit.Of(DiseaseRegulationRules.AuditSlug, CatalogAudit.Create, regulation.Id, regulation.Name, new { name = regulation.Name, isActive = regulation.IsActive }));
        return Result.Success(new CreatedIdDto(regulation.Id));
    }
}

internal sealed class UpdateDiseaseRegulationCommandHandler(
    IDiseaseRegulationRepository regulations,
    IHouseholdScope scope,
    ICropSpeciesLookup species,
    IAuditTrail audit)
    : IRequestHandler<UpdateDiseaseRegulationCommand, Result>
{
    public async Task<Result> Handle(UpdateDiseaseRegulationCommand command, CancellationToken ct)
    {
        var regulation = await regulations.FindByIdAsync(command.Id, ct);
        if (regulation is null)
            return Result.Failure(DiseaseRegulationErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!uint.TryParse(command.Version, NumberStyles.None, CultureInfo.InvariantCulture, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        regulations.SetExpectedVersion(regulation, version);

        var errors = await DiseaseRegulationParents.CheckAsync(regulations, species, command.Name, command.CropSpeciesId, command.DiseaseId, regulation, ct);
        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        var updated = regulation.Update(command.Name, command.Field, command.CropSpeciesId, command.DiseaseId, command.Standard, command.Description);
        if (updated.IsFailure)
            return updated;

        audit.Record(CatalogAudit.Of(DiseaseRegulationRules.AuditSlug, CatalogAudit.Update, regulation.Id, regulation.Name, new { name = regulation.Name, isActive = regulation.IsActive }));
        return Result.Success();
    }
}

internal sealed class SetDiseaseRegulationStatusCommandHandler(IDiseaseRegulationRepository regulations, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<SetDiseaseRegulationStatusCommand, Result>
{
    public async Task<Result> Handle(SetDiseaseRegulationStatusCommand command, CancellationToken ct)
    {
        var regulation = await regulations.FindByIdAsync(command.Id, ct);
        if (regulation is null)
            return Result.Failure(DiseaseRegulationErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!uint.TryParse(command.Version, NumberStyles.None, CultureInfo.InvariantCulture, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        regulations.SetExpectedVersion(regulation, version);

        // Ngừng hoạt động quy định đang được mùa vụ chọn được phép (QD-AC-03.3): mùa vụ đã chọn giữ nguyên.
        regulation.SetActive(command.IsActive ?? regulation.IsActive);
        audit.Record(CatalogAudit.Of(DiseaseRegulationRules.AuditSlug, "update-status", regulation.Id, regulation.Name, new { name = regulation.Name, isActive = regulation.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteDiseaseRegulationCommandHandler(
    IDiseaseRegulationRepository regulations,
    IDiseaseRegulationUsage usage,
    IHouseholdScope scope,
    IAuditTrail audit)
    : IRequestHandler<DeleteDiseaseRegulationCommand, Result>
{
    public async Task<Result> Handle(DeleteDiseaseRegulationCommand command, CancellationToken ct)
    {
        var regulation = await regulations.FindByIdAsync(command.Id, ct);
        if (regulation is null)
            return Result.Failure(DiseaseRegulationErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        // CH-BR-07 / QD-AC-03.2: mùa vụ đang chọn thì không xoá; cách thay thế là Ngừng hoạt động. Nơi dùng là mùa vụ chưa xoá ở mọi trạng thái (SeasonDiseaseRegulationUsage).
        var seasons = await usage.FindSeasonsAsync(regulation.Id, ct);
        if (seasons.IsInUse)
        {
            return Result.Failure(DiseaseRegulationErrors.InUse.WithParams(
                ("Name", regulation.Name),
                ("SeasonCount", seasons.Count.ToString(CultureInfo.InvariantCulture)),
                ("SeasonNames", seasons.NamesForError)));
        }

        regulation.Remove();
        audit.Record(CatalogAudit.Of(DiseaseRegulationRules.AuditSlug, CatalogAudit.Delete, regulation.Id, regulation.Name, new { name = regulation.Name }));
        return Result.Success();
    }
}
