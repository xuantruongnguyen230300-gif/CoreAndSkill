using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.QuestionSets;

public sealed record QuestionSetItemRow(Guid QuestionId, string? Level);

public sealed record QuestionSetGroupRow(Guid QuestionGroupId, int? Weight, IReadOnlyList<QuestionSetItemRow>? Items);

// POST /api/v1/nong-nghiep/question-sets — docs/contracts/du-an/question-sets.md §3. Cấu trúc nhóm → câu gửi nguyên cả cây.
public sealed record CreateQuestionSetCommand(
    string Code,
    string Name,
    string ControlType,
    int? PassThreshold,
    string ScoringMethod,
    string? Note,
    IReadOnlyList<QuestionSetGroupRow>? Groups,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/question-sets/{id} — §4. THAY cả cây. Version là token đồng thời.
public sealed record UpdateQuestionSetCommand(
    Guid Id,
    string Code,
    string Name,
    string ControlType,
    int? PassThreshold,
    string ScoringMethod,
    string? Note,
    IReadOnlyList<QuestionSetGroupRow>? Groups,
    bool IsActive,
    string? Version) : ICommand;

// DELETE /api/v1/nong-nghiep/question-sets/{id} — §5.
public sealed record DeleteQuestionSetCommand(Guid Id) : ICommand;

internal static class QuestionSetRowRules
{
    public static void Add<T>(
        AbstractValidator<T> validator,
        Func<T, string> code,
        Func<T, string> name,
        Func<T, string> controlType,
        Func<T, int?> threshold,
        Func<T, string> method,
        Func<T, string?> note)
    {
        validator.RuleFor(x => code(x)).CodeRules().OverridePropertyName("Code");
        validator.RuleFor(x => name(x)).NameRules().OverridePropertyName("Name");

        validator.RuleFor(x => controlType(x))
            .Cascade(CascadeMode.Stop)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .Must(value => ControlTypes.Choices.Contains(value)).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("ControlType");

        validator.RuleFor(x => method(x))
            .Cascade(CascadeMode.Stop)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .Must(value => ScoringMethods.Choices.Contains(value)).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("ScoringMethod");

        // BCH-TB-02: ngưỡng đạt bắt buộc, số nguyên 0–100.
        validator.RuleFor(x => threshold(x))
            .Cascade(CascadeMode.Stop)
            .Must(value => value is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(value => value is >= 0 and <= 100).WithErrorCode(QuestionSetDomainErrors.ThresholdInvalid.Code).OverridePropertyName("PassThreshold");

        validator.RuleFor(x => note(x))
            .MaximumLength(QuestionSet.NoteMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("Note");
    }
}

internal sealed class CreateQuestionSetCommandValidator : AbstractValidator<CreateQuestionSetCommand>
{
    public CreateQuestionSetCommandValidator() => QuestionSetRowRules.Add(this, x => x.Code, x => x.Name, x => x.ControlType, x => x.PassThreshold, x => x.ScoringMethod, x => x.Note);
}

internal sealed class UpdateQuestionSetCommandValidator : AbstractValidator<UpdateQuestionSetCommand>
{
    public UpdateQuestionSetCommandValidator() => QuestionSetRowRules.Add(this, x => x.Code, x => x.Name, x => x.ControlType, x => x.PassThreshold, x => x.ScoringMethod, x => x.Note);
}

internal static class QuestionSetMapping
{
    public static QuestionSetContent ToContent(
        string? code, string? name, string? controlType, int? threshold, string? method, string? note, bool isActive, IReadOnlyList<QuestionSetGroupRow>? groups)
        => new(
            code,
            name,
            controlType,
            threshold,
            method,
            note,
            isActive,
            [.. (groups ?? []).Select(g => new QuestionSetGroupInput(g.QuestionGroupId, g.Weight, [.. (g.Items ?? []).Select(i => new QuestionSetItemInput(i.QuestionId, i.Level))]))]);

    // Tra trạng thái nhóm, câu của MỌI id trong yêu cầu rồi kiểm cấu trúc — trả lỗi theo khoá; rỗng khi hợp lệ.
    public static async Task<List<(string Path, Error Error)>> CheckStructureAsync(
        IQuestionSetRepository sets,
        string? method,
        IReadOnlyList<QuestionSetGroupRow>? groups,
        IReadOnlySet<Guid> alreadyGroups,
        IReadOnlySet<Guid> alreadyQuestions,
        CancellationToken ct)
    {
        var rows = groups ?? [];
        var groupIds = rows.Select(g => g.QuestionGroupId).Where(id => id != Guid.Empty).Distinct().ToList();
        var questionIds = rows.SelectMany(g => g.Items ?? []).Select(i => i.QuestionId).Where(id => id != Guid.Empty).Distinct().ToList();

        var groupStates = await sets.FindGroupStatesAsync(groupIds, ct);
        var questionStates = await sets.FindQuestionStatesAsync(questionIds, ct);

        return QuestionSetStructureChecker.Check(method, rows, groupStates, questionStates, alreadyGroups, alreadyQuestions);
    }
}

internal sealed class CreateQuestionSetCommandHandler(IQuestionSetRepository sets, IAuditTrail audit)
    : IRequestHandler<CreateQuestionSetCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateQuestionSetCommand command, CancellationToken ct)
    {
        var errors = await QuestionSetMapping.CheckStructureAsync(
            sets, command.ScoringMethod, command.Groups, new HashSet<Guid>(), new HashSet<Guid>(), ct);
        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        var content = QuestionSetMapping.ToContent(
            command.Code, command.Name, command.ControlType, command.PassThreshold, command.ScoringMethod, command.Note, command.IsActive, command.Groups);
        var created = QuestionSet.Create(content);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(QuestionSetRules.AtField(created.Error!));

        var set = created.Value;

        // CH-BR-05: mã duy nhất trong đơn vị trên các bản chưa xoá, không phân biệt hoa thường.
        if (await sets.CodeTakenAsync(set.Code, null, ct))
            return Result.Failure<CreatedIdDto>(CatalogFailures.CodeTaken("Code", set.Code));

        await sets.AddAsync(set, ct);
        audit.Record(CatalogAudit.Of(QuestionSetRules.AuditSlug, CatalogAudit.Create, set.Id, set.Code, new { code = set.Code, name = set.Name, controlType = set.ControlType, scoringMethod = set.ScoringMethod }));
        return Result.Success(new CreatedIdDto(set.Id));
    }
}

internal sealed class UpdateQuestionSetCommandHandler(IQuestionSetRepository sets, IAuditTrail audit)
    : IRequestHandler<UpdateQuestionSetCommand, Result>
{
    public async Task<Result> Handle(UpdateQuestionSetCommand command, CancellationToken ct)
    {
        var set = await sets.FindByIdAsync(command.Id, ct);
        if (set is null)
            return Result.Failure(QuestionSetErrors.NotFound);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        sets.SetExpectedVersion(set, version);

        var content = QuestionSetMapping.ToContent(
            command.Code, command.Name, command.ControlType, command.PassThreshold, command.ScoringMethod, command.Note, command.IsActive, command.Groups);

        // BCH-AC-04.2, BCH-BR-06: bộ gắn kế hoạch đã chốt — chỉ Tên, Ghi chú, Hoạt động. Ô khác đổi giá trị là LOCKED.
        if (await sets.IsLockedAsync(set.Id, ct))
        {
            var requested = QuestionSet.SignatureOfContent(content);
            if (requested.IsFailure)
                return Result.Failure(QuestionSetRules.AtField(requested.Error!));

            if (requested.Value != set.LockedSignature())
                return Result.Failure(QuestionSetErrors.Locked);

            var lockedUpdate = set.UpdateLocked(command.Name, command.Note, command.IsActive);
            if (lockedUpdate.IsFailure)
                return Result.Failure(QuestionSetRules.AtField(lockedUpdate.Error!));
        }
        else
        {
            // Nhóm, câu bộ ĐÃ có được giữ dù đã Ngừng hoạt động; chỉ cái THÊM MỚI mới phải Hoạt động.
            var liveGroups = set.Groups.Where(g => !g.IsDeleted).ToList();
            var alreadyGroups = liveGroups.Select(g => g.QuestionGroupId).ToHashSet();
            var alreadyQuestions = liveGroups.SelectMany(g => g.Items.Where(i => !i.IsDeleted)).Select(i => i.QuestionId).ToHashSet();

            var errors = await QuestionSetMapping.CheckStructureAsync(
                sets, command.ScoringMethod, command.Groups, alreadyGroups, alreadyQuestions, ct);
            if (errors.Count > 0)
                return Result.Failure(CatalogFailures.At(errors));

            var updated = set.Update(content);
            if (updated.IsFailure)
                return Result.Failure(QuestionSetRules.AtField(updated.Error!));

            if (await sets.CodeTakenAsync(set.Code, set.Id, ct))
                return Result.Failure(CatalogFailures.CodeTaken("Code", set.Code));
        }

        audit.Record(CatalogAudit.Of(
            QuestionSetRules.AuditSlug, CatalogAudit.Update, set.Id, set.Code, new { code = set.Code, name = set.Name, isActive = set.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteQuestionSetCommandHandler(IQuestionSetRepository sets, IAuditTrail audit)
    : IRequestHandler<DeleteQuestionSetCommand, Result>
{
    public async Task<Result> Handle(DeleteQuestionSetCommand command, CancellationToken ct)
    {
        var set = await sets.FindByIdAsync(command.Id, ct);
        if (set is null)
            return Result.Failure(QuestionSetErrors.NotFound);

        // CH-BR-07, BCH-AC-04.3: bộ gắn kế hoạch bất kỳ (kể cả Mới) thì không xoá được; cách thay thế là Ngừng hoạt động. Nhóm và câu gốc KHÔNG bị xoá theo (BCH-AC-04.5).
        var usage = await sets.GetUsageAsync(set.Id, ct);
        if (usage.IsInUse)
        {
            return Result.Failure(QuestionSetErrors.InUse.WithParams(
                ("Name", set.Name),
                ("PlanCount", usage.PlanCount),
                ("PlanNames", string.Join(", ", usage.PlanNames))));
        }

        set.Remove();
        audit.Record(CatalogAudit.Of(QuestionSetRules.AuditSlug, CatalogAudit.Delete, set.Id, set.Code, new { code = set.Code, name = set.Name }));
        return Result.Success();
    }
}
