using System.Globalization;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;

// POST /api/v1/nong-nghiep/production-processes — docs/contracts/du-an/production-processes.md §4 (Lưu nháp). Không có đường nhập tệp.
public sealed record CreateProductionProcessCommand(
    string? Name,
    string? Field,
    Guid CropSpeciesId,
    Guid? CropVarietyId,
    string? Standard,
    IReadOnlyList<string>? ProvinceCodes,
    decimal? ExpectedYield,
    string? YieldUnit,
    int? StructureLevels,
    bool RequireTaskApproval,
    string? Description,
    IReadOnlyList<ProcessStageRow>? Stages,
    IReadOnlyList<ProcessStepRow>? Steps,
    IReadOnlyList<ProcessTaskRow>? Tasks) : IProcessContentCommand, ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/production-processes/{id} — §5: THAY toàn bộ bản đang soạn, kể cả số cấp.
public sealed record UpdateProductionProcessCommand(
    Guid Id,
    string? Name,
    string? Field,
    Guid CropSpeciesId,
    Guid? CropVarietyId,
    string? Standard,
    IReadOnlyList<string>? ProvinceCodes,
    decimal? ExpectedYield,
    string? YieldUnit,
    int? StructureLevels,
    bool RequireTaskApproval,
    string? Description,
    IReadOnlyList<ProcessStageRow>? Stages,
    IReadOnlyList<ProcessStepRow>? Steps,
    IReadOnlyList<ProcessTaskRow>? Tasks,
    string? Version) : IProcessContentCommand, ICommand;

// POST …/{id}/publish — §6.
public sealed record PublishProductionProcessCommand(Guid Id, string? Version) : ICommand<ProcessPublishedDto>;

// POST …/{id}/deactivate — §7.
public sealed record DeactivateProductionProcessCommand(Guid Id, string? Version) : ICommand;

// DELETE …/{id} — §10.
public sealed record DeleteProductionProcessCommand(Guid Id) : ICommand;

// POST …/{id}/duplicate — §11.
public sealed record DuplicateProductionProcessCommand(Guid Id) : ICommand<CreatedIdDto>;

// POST …/library/{key}/copy — §14.
public sealed record CopyProcessSampleCommand(string? Key) : ICommand<CreatedIdDto>;

internal sealed class CreateProductionProcessCommandValidator : AbstractValidator<CreateProductionProcessCommand>
{
    public CreateProductionProcessCommandValidator() => ProcessContentRules.Add(this);
}

internal sealed class UpdateProductionProcessCommandValidator : AbstractValidator<UpdateProductionProcessCommand>
{
    public UpdateProductionProcessCommandValidator() => ProcessContentRules.Add(this);
}

// Chọn tên chưa dùng: `baseName`, rồi `baseName (2)`, `baseName (3)`… — hậu tố chỉ là số nên không mang chữ hiển thị (luật R8). `startAt` = 1 chấp nhận cả `baseName` trơn; `startAt` = 2 bỏ qua nó (nhân bản).
internal static class ProcessNames
{
    private const int MaxTries = 200;

    public static async Task<string?> NextFreeAsync(IProductionProcessRepository processes, string baseName, int startAt, CancellationToken ct)
    {
        for (var n = startAt; n < startAt + MaxTries; n++)
        {
            var candidate = n == 1 ? baseName : $"{baseName} ({n.ToString(CultureInfo.InvariantCulture)})";
            if (candidate.Length > ProductionProcessRules.NameMaxLength)
                candidate = candidate[^ProductionProcessRules.NameMaxLength..];

            if (!await processes.NameTakenAsync(candidate, null, ct))
                return candidate;
        }

        return null;
    }
}

internal sealed class CreateProductionProcessCommandHandler(
    IProductionProcessRepository processes,
    IAdministrativeUnitCatalog catalog,
    IPriceMaterialReader materials,
    IAuditTrail audit)
    : IRequestHandler<CreateProductionProcessCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateProductionProcessCommand command, CancellationToken ct)
    {
        var checks = await ProcessContentChecks.CheckAsync(processes, catalog, materials, command, null, ct);
        if (checks.Errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(checks.Errors));

        var created = ProductionProcess.Create(ProcessContentRules.ToInput(command, checks.Species!.BaseUnit));
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var process = created.Value;
        await processes.AddAsync(process, ct);
        audit.Record(CatalogAudit.Of(ProductionProcessRules.AuditSlug, CatalogAudit.Create, process.Id, process.Name, new { name = process.Name, structureLevels = process.StructureLevels }));
        return Result.Success(new CreatedIdDto(process.Id));
    }
}

internal sealed class UpdateProductionProcessCommandHandler(
    IProductionProcessRepository processes,
    IAdministrativeUnitCatalog catalog,
    IPriceMaterialReader materials,
    IAuditTrail audit)
    : IRequestHandler<UpdateProductionProcessCommand, Result>
{
    public async Task<Result> Handle(UpdateProductionProcessCommand command, CancellationToken ct)
    {
        var process = await processes.FindByIdAsync(command.Id, ct);
        if (process is null)
            return Result.Failure(ProductionProcessErrors.NotFound);

        if (!uint.TryParse(command.Version, NumberStyles.None, CultureInfo.InvariantCulture, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        processes.SetExpectedVersion(process, version);

        var checks = await ProcessContentChecks.CheckAsync(processes, catalog, materials, command, process, ct);
        if (checks.Errors.Count > 0)
            return Result.Failure(CatalogFailures.At(checks.Errors));

        var updated = process.UpdateContent(ProcessContentRules.ToInput(command, checks.Species!.BaseUnit));
        if (updated.IsFailure)
            return updated;

        audit.Record(CatalogAudit.Of(
            ProductionProcessRules.AuditSlug, CatalogAudit.Update, process.Id, process.Name,
            new { name = process.Name, status = process.Status, structureLevels = process.StructureLevels, hasUnpublishedChanges = process.HasUnpublishedChanges }));
        return Result.Success();
    }
}

internal sealed class PublishProductionProcessCommandHandler(IProductionProcessRepository processes, IAuditTrail audit)
    : IRequestHandler<PublishProductionProcessCommand, Result<ProcessPublishedDto>>
{
    public async Task<Result<ProcessPublishedDto>> Handle(PublishProductionProcessCommand command, CancellationToken ct)
    {
        var process = await processes.FindByIdAsync(command.Id, ct);
        if (process is null)
            return Result.Failure<ProcessPublishedDto>(ProductionProcessErrors.NotFound);

        if (!uint.TryParse(command.Version, NumberStyles.None, CultureInfo.InvariantCulture, out var version))
            return Result.Failure<ProcessPublishedDto>(CommonErrors.ConcurrencyConflict);

        processes.SetExpectedVersion(process, version);

        // Không còn gì để xuất bản: trả sớm, trước cả chỗ thiếu của cây.
        if (process.Status == ProcessStatus.Active && !process.HasUnpublishedChanges)
            return Result.Failure<ProcessPublishedDto>(ProductionProcessDomainErrors.NothingToPublish);

        var errors = new List<(string, Error)>();

        // Loài ngừng hoạt động SAU lúc lưu: không xuất bản (phiên bản mới mà mùa vụ không chọn được loài là vô nghĩa).
        var species = await processes.FindSpeciesAsync(process.CropSpeciesId, ct);
        if (species is null || !species.IsActive)
            errors.Add(("CropSpeciesId", species is null ? ProductionProcessErrors.CropSpeciesNotFound : ProductionProcessErrors.CropSpeciesInactive));

        errors.AddRange(process.FindPublishIssues().Select(issue => (issue.Path, ProductionProcessErrors.For(issue.Kind))));
        if (errors.Count > 0)
            return Result.Failure<ProcessPublishedDto>(CatalogFailures.At(errors));

        var published = process.Publish();
        if (published.IsFailure)
            return Result.Failure<ProcessPublishedDto>(published.Error!);

        await processes.AddVersionAsync(published.Value, ct);
        audit.Record(CatalogAudit.Of(
            ProductionProcessRules.AuditSlug, "publish", process.Id, process.Name, new { name = process.Name, versionNo = published.Value.VersionNo, totalDays = process.TotalDays }));
        return Result.Success(new ProcessPublishedDto(published.Value.VersionNo));
    }
}

internal sealed class DeactivateProductionProcessCommandHandler(IProductionProcessRepository processes, IAuditTrail audit)
    : IRequestHandler<DeactivateProductionProcessCommand, Result>
{
    public async Task<Result> Handle(DeactivateProductionProcessCommand command, CancellationToken ct)
    {
        var process = await processes.FindByIdAsync(command.Id, ct);
        if (process is null)
            return Result.Failure(ProductionProcessErrors.NotFound);

        if (!uint.TryParse(command.Version, NumberStyles.None, CultureInfo.InvariantCulture, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        processes.SetExpectedVersion(process, version);

        var deactivated = process.Deactivate();
        if (deactivated.IsFailure)
            return deactivated;

        audit.Record(CatalogAudit.Of(ProductionProcessRules.AuditSlug, "deactivate", process.Id, process.Name, new { name = process.Name, publishedVersionNo = process.PublishedVersionNo }));
        return Result.Success();
    }
}

internal sealed class DeleteProductionProcessCommandHandler(IProductionProcessRepository processes, IProductionProcessUsage usage, IAuditTrail audit)
    : IRequestHandler<DeleteProductionProcessCommand, Result>
{
    public async Task<Result> Handle(DeleteProductionProcessCommand command, CancellationToken ct)
    {
        var process = await processes.FindByIdAsync(command.Id, ct);
        if (process is null)
            return Result.Failure(ProductionProcessErrors.NotFound);

        // CH-BR-07 / QT-AC-05.2: mùa vụ đang dùng thì không xoá; cách thay thế là Dừng hoạt động. Nơi dùng là mùa vụ chưa xoá ở mọi trạng thái (SeasonProductionProcessUsage).
        var seasons = await usage.FindSeasonsAsync(process.Id, ct);
        if (seasons.IsInUse)
        {
            return Result.Failure(ProductionProcessErrors.InUse.WithParams(
                ("Name", process.Name),
                ("SeasonCount", seasons.Count.ToString(CultureInfo.InvariantCulture)),
                ("SeasonNames", seasons.NamesForError)));
        }

        process.Remove();
        await processes.RemoveSnapshotsAsync(process.Id, ct);
        audit.Record(CatalogAudit.Of(ProductionProcessRules.AuditSlug, CatalogAudit.Delete, process.Id, process.Name, new { name = process.Name }));
        return Result.Success();
    }
}

internal sealed class DuplicateProductionProcessCommandHandler(IProductionProcessRepository processes, IAuditTrail audit)
    : IRequestHandler<DuplicateProductionProcessCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(DuplicateProductionProcessCommand command, CancellationToken ct)
    {
        var source = await processes.FindByIdAsync(command.Id, ct);
        if (source is null)
            return Result.Failure<CreatedIdDto>(ProductionProcessErrors.NotFound);

        // Bản đang soạn của nguồn sao nguyên văn: dòng không mang id (id mới), tên không trùng. Không kiểm lại loài/vật tư — đó là dữ liệu đã lưu.
        var name = await ProcessNames.NextFreeAsync(processes, source.Name, 2, ct);
        if (name is null)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("Name", ProductionProcessErrors.NameTaken.WithParams(("Name", source.Name))));

        var created = ProductionProcess.Create(ProcessCopies.ContentOf(source, name));
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var copy = created.Value;
        await processes.AddAsync(copy, ct);
        audit.Record(CatalogAudit.Of(ProductionProcessRules.AuditSlug, "duplicate", copy.Id, copy.Name, new { name = copy.Name, sourceId = source.Id }));
        return Result.Success(new CreatedIdDto(copy.Id));
    }
}

internal sealed class CopyProcessSampleCommandHandler(
    IProductionProcessRepository processes,
    IProcessSampleLibrary library,
    IAdministrativeUnitCatalog catalog,
    IAuditTrail audit)
    : IRequestHandler<CopyProcessSampleCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CopyProcessSampleCommand command, CancellationToken ct)
    {
        var sample = library.Find(command.Key);
        if (sample is null)
            return Result.Failure<CreatedIdDto>(ProductionProcessErrors.SampleNotFound);

        var species = await processes.FindSpeciesByLibraryKeyAsync(sample.CropSpeciesLibraryKey, ct);
        if (species is null)
            return Result.Failure<CreatedIdDto>(ProductionProcessErrors.SampleSpeciesMissing.WithParams(("SpeciesName", sample.CropSpeciesName)));

        if (!species.IsActive)
            return Result.Failure<CreatedIdDto>(ProductionProcessErrors.SampleSpeciesInactive.WithParams(("SpeciesName", species.Name)));

        var name = await ProcessNames.NextFreeAsync(processes, sample.Name, 1, ct);
        if (name is null)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("Name", ProductionProcessErrors.NameTaken.WithParams(("Name", sample.Name))));

        // Khu vực = mọi tỉnh của danh mục hành chính ("Chọn tất cả" — card §14).
        var content = new ProcessContentInput(
            name,
            CatalogUnits.FieldCrop,
            species.Id,
            null,
            sample.Standard,
            [.. catalog.GetProvinces().Select(province => province.Code)],
            null,
            null,
            species.BaseUnit,
            sample.StructureLevels,
            false,
            sample.Description,
            sample.Stages,
            sample.Steps,
            sample.Tasks);

        var created = ProductionProcess.Create(content);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var process = created.Value;
        await processes.AddAsync(process, ct);
        audit.Record(CatalogAudit.Of(ProductionProcessRules.AuditSlug, "copy-from-library", process.Id, process.Name, new { name = process.Name, key = sample.Key }));
        return Result.Success(new CreatedIdDto(process.Id));
    }
}

// Dựng đầu vào miền từ bản đang soạn của một quy trình đã có (nhân bản). Dòng không mang id nên thành dòng mới.
internal static class ProcessCopies
{
    public static ProcessContentInput ContentOf(ProductionProcess source, string name)
    {
        var roots = ProcessTree.Build(source.StructureLevels, source.Items.Where(item => item.VersionNo == 0));

        return new ProcessContentInput(
            name,
            source.Field,
            source.CropSpeciesId,
            source.CropVarietyId,
            source.Standard,
            [.. source.ProvinceCodes],
            source.ExpectedYield,
            source.YieldUnit,
            source.BaseUnit,
            source.StructureLevels,
            source.RequireTaskApproval,
            source.Description,
            source.StructureLevels == 3 ? [.. roots.Select(StageOf)] : [],
            source.StructureLevels == 2 ? [.. roots.Select(StepOf)] : [],
            source.StructureLevels == 1 ? [.. roots.Select(TaskOf)] : []);
    }

    private static ProcessStageInput StageOf(ProcessNode node) => new(null, node.Item.Name, [.. node.Children.Select(StepOf)]);

    private static ProcessStepInput StepOf(ProcessNode node) => new(null, node.Item.Name, [.. node.Children.Select(TaskOf)]);

    private static ProcessTaskInput TaskOf(ProcessNode node)
    {
        var item = node.Item;
        return new ProcessTaskInput(
            null, item.Name, item.Instruction, item.IsRequired, item.NeedsTechnicalCheck, item.NeedsApproval, item.IsRecurring,
            item.StartDay, item.EndDay, item.LaborCostType, item.LaborNorm, [.. item.Materials]);
    }
}
