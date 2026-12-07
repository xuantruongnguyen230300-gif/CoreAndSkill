using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseLocations;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.DiseaseLocations;

// POST /api/v1/nong-nghiep/disease-locations — docs/contracts/du-an/disease-locations.md, khuôn catalog.md §3. Cột của đường NHẬP tệp suy từ hàm dựng này (ADR-0158 quyết định 1):
// code, name, description; IsActive bị loại trừ (bản nhập vào luôn Hoạt động).
public sealed record CreateDiseaseLocationCommand(
    string Code,
    string Name,
    string? Description,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/disease-locations/{id} — catalog.md §4. Version là token đồng thời người dùng đang giữ.
public sealed record UpdateDiseaseLocationCommand(
    Guid Id,
    string Code,
    string Name,
    string? Description,
    bool IsActive,
    string? Version) : ICommand;

public sealed record DeleteDiseaseLocationCommand(Guid Id) : ICommand;

internal sealed class CreateDiseaseLocationCommandValidator : AbstractValidator<CreateDiseaseLocationCommand>
{
    public CreateDiseaseLocationCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Description).OptionalText(DiseaseLocationRules.DescriptionMaxLength);
    }
}

internal sealed class UpdateDiseaseLocationCommandValidator : AbstractValidator<UpdateDiseaseLocationCommand>
{
    public UpdateDiseaseLocationCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Description).OptionalText(DiseaseLocationRules.DescriptionMaxLength);
    }
}

internal sealed class CreateDiseaseLocationCommandHandler(IDiseaseLocationRepository locations, IAuditTrail audit)
    : IRequestHandler<CreateDiseaseLocationCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateDiseaseLocationCommand command, CancellationToken ct)
    {
        var created = DiseaseLocation.Create(command.Code, command.Name, command.Description, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var location = created.Value;

        // CH-BR-05: mã duy nhất trong đơn vị trên các bản chưa xoá, không phân biệt hoa thường.
        if (await locations.CodeTakenAsync(location.Code, null, ct))
            return Result.Failure<CreatedIdDto>(CatalogFailures.CodeTaken("Code", location.Code));

        await locations.AddAsync(location, ct);
        audit.Record(CatalogAudit.Of(DiseaseLocationRules.AuditSlug, CatalogAudit.Create, location.Id, location.Code, new { code = location.Code, name = location.Name }));
        return Result.Success(new CreatedIdDto(location.Id));
    }
}

internal sealed class UpdateDiseaseLocationCommandHandler(IDiseaseLocationRepository locations, IAuditTrail audit)
    : IRequestHandler<UpdateDiseaseLocationCommand, Result>
{
    public async Task<Result> Handle(UpdateDiseaseLocationCommand command, CancellationToken ct)
    {
        var location = await locations.FindByIdAsync(command.Id, ct);
        if (location is null)
            return Result.Failure(DiseaseLocationErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        locations.SetExpectedVersion(location, version);

        var updated = location.Update(command.Code, command.Name, command.Description, command.IsActive);
        if (updated.IsFailure)
            return updated;

        if (await locations.CodeTakenAsync(location.Code, location.Id, ct))
            return Result.Failure(CatalogFailures.CodeTaken("Code", location.Code));

        audit.Record(CatalogAudit.Of(
            DiseaseLocationRules.AuditSlug, CatalogAudit.Update, location.Id, location.Code, new { code = location.Code, name = location.Name, isActive = location.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteDiseaseLocationCommandHandler(IDiseaseLocationRepository locations, IAuditTrail audit)
    : IRequestHandler<DeleteDiseaseLocationCommand, Result>
{
    public async Task<Result> Handle(DeleteDiseaseLocationCommand command, CancellationToken ct)
    {
        var location = await locations.FindByIdAsync(command.Id, ct);
        if (location is null)
            return Result.Failure(DiseaseLocationErrors.NotFound);

        // CH-BR-07: còn dịch bệnh chọn vị trí này thì không xoá; cách thay thế là Ngừng hoạt động. Nhật ký dịch bệnh (Pha 2) thêm nơi dùng sau.
        var usage = await locations.GetUsageAsync(location.Id, ct);
        if (usage.IsInUse)
        {
            return Result.Failure(DiseaseLocationErrors.InUse.WithParams(
                ("Name", location.Name),
                ("DiseaseCount", usage.DiseaseCount)));
        }

        location.Remove();
        audit.Record(CatalogAudit.Of(DiseaseLocationRules.AuditSlug, CatalogAudit.Delete, location.Id, location.Code, new { code = location.Code, name = location.Name }));
        return Result.Success();
    }
}
