using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionGroups;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.QuestionGroups;

// POST /api/v1/nong-nghiep/question-groups — docs/contracts/du-an/question-groups.md, khuôn catalog.md §3.
public sealed record CreateQuestionGroupCommand(string Code, string Name, string? Description, bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/question-groups/{id}. Version là token đồng thời người dùng đang giữ.
public sealed record UpdateQuestionGroupCommand(Guid Id, string Code, string Name, string? Description, bool IsActive, string? Version) : ICommand;

// DELETE /api/v1/nong-nghiep/question-groups/{id}.
public sealed record DeleteQuestionGroupCommand(Guid Id) : ICommand;

internal sealed class CreateQuestionGroupCommandValidator : AbstractValidator<CreateQuestionGroupCommand>
{
    public CreateQuestionGroupCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Description).OptionalText(QuestionGroupRules.DescriptionMaxLength);
    }
}

internal sealed class UpdateQuestionGroupCommandValidator : AbstractValidator<UpdateQuestionGroupCommand>
{
    public UpdateQuestionGroupCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Description).OptionalText(QuestionGroupRules.DescriptionMaxLength);
    }
}

internal sealed class CreateQuestionGroupCommandHandler(IQuestionGroupRepository groups, IAuditTrail audit)
    : IRequestHandler<CreateQuestionGroupCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateQuestionGroupCommand command, CancellationToken ct)
    {
        var created = QuestionGroup.Create(command.Code, command.Name, command.Description, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var group = created.Value;

        // CH-BR-05: mã duy nhất trong đơn vị trên các bản chưa xoá, không phân biệt hoa thường.
        if (await groups.CodeTakenAsync(group.Code, null, ct))
            return Result.Failure<CreatedIdDto>(CatalogFailures.CodeTaken("Code", group.Code));

        await groups.AddAsync(group, ct);
        audit.Record(CatalogAudit.Of(QuestionGroupRules.AuditSlug, CatalogAudit.Create, group.Id, group.Code, new { code = group.Code, name = group.Name }));
        return Result.Success(new CreatedIdDto(group.Id));
    }
}

internal sealed class UpdateQuestionGroupCommandHandler(IQuestionGroupRepository groups, IAuditTrail audit)
    : IRequestHandler<UpdateQuestionGroupCommand, Result>
{
    public async Task<Result> Handle(UpdateQuestionGroupCommand command, CancellationToken ct)
    {
        var group = await groups.FindByIdAsync(command.Id, ct);
        if (group is null)
            return Result.Failure(QuestionGroupErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        groups.SetExpectedVersion(group, version);

        var updated = group.Update(command.Code, command.Name, command.Description, command.IsActive);
        if (updated.IsFailure)
            return updated;

        if (await groups.CodeTakenAsync(group.Code, group.Id, ct))
            return Result.Failure(CatalogFailures.CodeTaken("Code", group.Code));

        audit.Record(CatalogAudit.Of(
            QuestionGroupRules.AuditSlug, CatalogAudit.Update, group.Id, group.Code, new { code = group.Code, name = group.Name, isActive = group.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteQuestionGroupCommandHandler(IQuestionGroupRepository groups, IAuditTrail audit)
    : IRequestHandler<DeleteQuestionGroupCommand, Result>
{
    public async Task<Result> Handle(DeleteQuestionGroupCommand command, CancellationToken ct)
    {
        var group = await groups.FindByIdAsync(command.Id, ct);
        if (group is null)
            return Result.Failure(QuestionGroupErrors.NotFound);

        // CH-BR-07: nhóm đang nằm trong bộ câu hỏi chưa xoá thì không xoá được; cách thay thế là Ngừng hoạt động.
        var usage = await groups.GetUsageAsync(group.Id, ct);
        if (usage.IsInUse)
        {
            return Result.Failure(QuestionGroupErrors.InUse.WithParams(
                ("Name", group.Name),
                ("SetCount", usage.SetCount),
                ("SetNames", string.Join(", ", usage.SetNames))));
        }

        group.Remove();
        audit.Record(CatalogAudit.Of(QuestionGroupRules.AuditSlug, CatalogAudit.Delete, group.Id, group.Code, new { code = group.Code, name = group.Name }));
        return Result.Success();
    }
}
