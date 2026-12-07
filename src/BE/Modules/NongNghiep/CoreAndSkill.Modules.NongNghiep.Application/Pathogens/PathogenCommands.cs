using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Pathogens;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Pathogens;

// POST /api/v1/nong-nghiep/pathogens — docs/contracts/du-an/pathogens.md, khuôn catalog.md §3. Cột của đường NHẬP tệp suy từ hàm dựng này (ADR-0158 quyết định 1), theo thứ tự trường
// của form: Field và IsActive bị loại trừ (lĩnh vực chỉ một giá trị — nhận mặc định `CROP`; bản nhập vào luôn Hoạt động).
public sealed record CreatePathogenCommand(
    string Code,
    string Name,
    string? ScientificName,
    string PathogenGroup,
    string? Citation,
    string? Description,
    string Field = CatalogUnits.FieldCrop,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/pathogens/{id} — catalog.md §4. Version là token đồng thời người dùng đang giữ.
public sealed record UpdatePathogenCommand(
    Guid Id,
    string Code,
    string Name,
    string? ScientificName,
    string Field,
    string PathogenGroup,
    string? Citation,
    string? Description,
    bool IsActive,
    string? Version) : ICommand;

public sealed record DeletePathogenCommand(Guid Id) : ICommand;

internal sealed class CreatePathogenCommandValidator : AbstractValidator<CreatePathogenCommand>
{
    public CreatePathogenCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.ScientificName).OptionalText(PathogenRules.ScientificNameMaxLength);
        RuleFor(x => x.Field).FieldRules();
        RuleFor(x => x.PathogenGroup).RequiredChoice(DiseaseChoices.PathogenGroups);
        RuleFor(x => x.Citation).OptionalText(PathogenRules.CitationMaxLength);
        RuleFor(x => x.Description).OptionalText(PathogenRules.DescriptionMaxLength);
    }
}

internal sealed class UpdatePathogenCommandValidator : AbstractValidator<UpdatePathogenCommand>
{
    public UpdatePathogenCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.ScientificName).OptionalText(PathogenRules.ScientificNameMaxLength);
        RuleFor(x => x.Field).FieldRules();
        RuleFor(x => x.PathogenGroup).RequiredChoice(DiseaseChoices.PathogenGroups);
        RuleFor(x => x.Citation).OptionalText(PathogenRules.CitationMaxLength);
        RuleFor(x => x.Description).OptionalText(PathogenRules.DescriptionMaxLength);
    }
}

internal sealed class CreatePathogenCommandHandler(IPathogenRepository pathogens, IAuditTrail audit)
    : IRequestHandler<CreatePathogenCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreatePathogenCommand command, CancellationToken ct)
    {
        var created = Pathogen.Create(
            command.Code, command.Name, command.ScientificName, command.Field, command.PathogenGroup, command.Citation, command.Description, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var pathogen = created.Value;

        // CH-BR-05: mã duy nhất trong đơn vị trên các bản chưa xoá, không phân biệt hoa thường.
        if (await pathogens.CodeTakenAsync(pathogen.Code, null, ct))
            return Result.Failure<CreatedIdDto>(CatalogFailures.CodeTaken("Code", pathogen.Code));

        await pathogens.AddAsync(pathogen, ct);
        audit.Record(CatalogAudit.Of(PathogenRules.AuditSlug, CatalogAudit.Create, pathogen.Id, pathogen.Code, new { code = pathogen.Code, name = pathogen.Name }));
        return Result.Success(new CreatedIdDto(pathogen.Id));
    }
}

internal sealed class UpdatePathogenCommandHandler(IPathogenRepository pathogens, IAuditTrail audit)
    : IRequestHandler<UpdatePathogenCommand, Result>
{
    public async Task<Result> Handle(UpdatePathogenCommand command, CancellationToken ct)
    {
        var pathogen = await pathogens.FindByIdAsync(command.Id, ct);
        if (pathogen is null)
            return Result.Failure(PathogenErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        pathogens.SetExpectedVersion(pathogen, version);

        var updated = pathogen.Update(
            command.Code, command.Name, command.ScientificName, command.Field, command.PathogenGroup, command.Citation, command.Description, command.IsActive);
        if (updated.IsFailure)
            return updated;

        if (await pathogens.CodeTakenAsync(pathogen.Code, pathogen.Id, ct))
            return Result.Failure(CatalogFailures.CodeTaken("Code", pathogen.Code));

        audit.Record(CatalogAudit.Of(
            PathogenRules.AuditSlug, CatalogAudit.Update, pathogen.Id, pathogen.Code, new { code = pathogen.Code, name = pathogen.Name, isActive = pathogen.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeletePathogenCommandHandler(IPathogenRepository pathogens, IAuditTrail audit)
    : IRequestHandler<DeletePathogenCommand, Result>
{
    public async Task<Result> Handle(DeletePathogenCommand command, CancellationToken ct)
    {
        var pathogen = await pathogens.FindByIdAsync(command.Id, ct);
        if (pathogen is null)
            return Result.Failure(PathogenErrors.NotFound);

        // CH-BR-07: còn dịch bệnh chọn tác nhân này thì không xoá; cách thay thế là Ngừng hoạt động.
        var usage = await pathogens.GetUsageAsync(pathogen.Id, ct);
        if (usage.IsInUse)
        {
            return Result.Failure(PathogenErrors.InUse.WithParams(
                ("Name", pathogen.Name),
                ("DiseaseCount", usage.DiseaseCount)));
        }

        pathogen.Remove();
        audit.Record(CatalogAudit.Of(PathogenRules.AuditSlug, CatalogAudit.Delete, pathogen.Id, pathogen.Code, new { code = pathogen.Code, name = pathogen.Name }));
        return Result.Success();
    }
}
