using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.CropGroups;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.CropGroups;

// POST /api/v1/nong-nghiep/crop-groups — docs/contracts/du-an/crop-groups.md, khuôn catalog.md §3.
public sealed record CreateCropGroupCommand(
    string Code,
    string Name,
    string Field,
    string YieldUnit,
    string BaseUnit,
    string? Description,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/crop-groups/{id} — catalog.md §4. Version là token đồng thời người dùng đang giữ.
public sealed record UpdateCropGroupCommand(
    Guid Id,
    string Code,
    string Name,
    string Field,
    string YieldUnit,
    string BaseUnit,
    string? Description,
    bool IsActive,
    string? Version) : ICommand;

// DELETE /api/v1/nong-nghiep/crop-groups/{id} — catalog.md §5.
public sealed record DeleteCropGroupCommand(Guid Id) : ICommand;

internal sealed class CreateCropGroupCommandValidator : AbstractValidator<CreateCropGroupCommand>
{
    public CreateCropGroupCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Field).FieldRules();
        RuleFor(x => x.YieldUnit).YieldUnitRules();
        RuleFor(x => x.BaseUnit).BaseUnitRules();
        RuleFor(x => x.Description).OptionalText(CropGroupRules.DescriptionMaxLength);
    }
}

internal sealed class UpdateCropGroupCommandValidator : AbstractValidator<UpdateCropGroupCommand>
{
    public UpdateCropGroupCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Field).FieldRules();
        RuleFor(x => x.YieldUnit).YieldUnitRules();
        RuleFor(x => x.BaseUnit).BaseUnitRules();
        RuleFor(x => x.Description).OptionalText(CropGroupRules.DescriptionMaxLength);
    }
}

internal sealed class CreateCropGroupCommandHandler(ICropGroupRepository groups, IAuditTrail audit)
    : IRequestHandler<CreateCropGroupCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateCropGroupCommand command, CancellationToken ct)
    {
        var created = CropGroup.Create(
            command.Code, command.Name, command.Field, command.YieldUnit, command.BaseUnit, command.Description, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var group = created.Value;

        // CH-BR-05: mã duy nhất trong đơn vị trên các bản chưa xoá, không phân biệt hoa thường.
        if (await groups.CodeTakenAsync(group.Code, null, ct))
            return Result.Failure<CreatedIdDto>(CatalogFailures.CodeTaken("Code", group.Code));

        await groups.AddAsync(group, ct);
        audit.Record(CatalogAudit.Of(CropGroupRules.AuditSlug, CatalogAudit.Create, group.Id, group.Code, new { code = group.Code, name = group.Name }));
        return Result.Success(new CreatedIdDto(group.Id));
    }
}

internal sealed class UpdateCropGroupCommandHandler(ICropGroupRepository groups, IAuditTrail audit)
    : IRequestHandler<UpdateCropGroupCommand, Result>
{
    public async Task<Result> Handle(UpdateCropGroupCommand command, CancellationToken ct)
    {
        var group = await groups.FindByIdAsync(command.Id, ct);
        if (group is null)
            return Result.Failure(CropGroupErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        groups.SetExpectedVersion(group, version);

        var updated = group.Update(
            command.Code, command.Name, command.Field, command.YieldUnit, command.BaseUnit, command.Description, command.IsActive);
        if (updated.IsFailure)
            return updated;

        // Mã mới trùng một bản KHÁC. Lỗi thì giao dịch không commit nên các thay đổi chưa lưu ở trên bị bỏ.
        if (await groups.CodeTakenAsync(group.Code, group.Id, ct))
            return Result.Failure(CatalogFailures.CodeTaken("Code", group.Code));

        audit.Record(CatalogAudit.Of(
            CropGroupRules.AuditSlug, CatalogAudit.Update, group.Id, group.Code, new { code = group.Code, name = group.Name, isActive = group.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteCropGroupCommandHandler(ICropGroupRepository groups, IAuditTrail audit)
    : IRequestHandler<DeleteCropGroupCommand, Result>
{
    public async Task<Result> Handle(DeleteCropGroupCommand command, CancellationToken ct)
    {
        var group = await groups.FindByIdAsync(command.Id, ct);
        if (group is null)
            return Result.Failure(CropGroupErrors.NotFound);

        // CH-BR-07: còn loài (hay sản phẩm, dịch bệnh của loài) thuộc nhóm thì không xoá; cách thay thế là Ngừng hoạt động.
        var usage = await groups.GetUsageAsync(group.Id, ct);
        if (usage.IsInUse)
        {
            return Result.Failure(CropGroupErrors.InUse.WithParams(
                ("Name", group.Name),
                ("SpeciesCount", usage.SpeciesCount),
                ("ProductCount", usage.ProductCount),
                ("DiseaseCount", usage.DiseaseCount)));
        }

        group.Remove();
        audit.Record(CatalogAudit.Of(CropGroupRules.AuditSlug, CatalogAudit.Delete, group.Id, group.Code, new { code = group.Code, name = group.Name }));
        return Result.Success();
    }
}
