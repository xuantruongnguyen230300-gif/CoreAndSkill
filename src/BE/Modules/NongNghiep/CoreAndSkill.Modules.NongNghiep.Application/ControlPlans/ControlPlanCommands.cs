using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.ControlPlans;

public sealed record ControlPlanHouseholdRow(Guid HouseholdId, DateOnly? PlannedDate);

// POST /api/v1/nong-nghiep/control-plans — docs/contracts/du-an/control-plans.md §3. *Lưu nháp*: trạng thái Mới, mã tự sinh. Guid vắng là Guid rỗng, ô ngày vắng là null (validator bắt).
public sealed record CreateControlPlanCommand(
    string Name,
    Guid QuestionSetId,
    string Frequency,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string? Note,
    IReadOnlyList<Guid>? AssessorUserIds,
    IReadOnlyList<ControlPlanHouseholdRow>? Households) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/control-plans/{id} — §4. Còn Mới: sửa mọi ô, THAY danh sách nông hộ. Đã chốt (Chờ đánh giá, Đang đánh giá): chỉ Ghi chú và Người phụ trách, ô khác đổi giá trị là LOCKED.
public sealed record UpdateControlPlanCommand(
    Guid Id,
    string Name,
    Guid QuestionSetId,
    string Frequency,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string? Note,
    IReadOnlyList<Guid>? AssessorUserIds,
    IReadOnlyList<ControlPlanHouseholdRow>? Households,
    string? Version) : ICommand;

// DELETE /api/v1/nong-nghiep/control-plans/{id} — §5. Chỉ kế hoạch còn Mới.
public sealed record DeleteControlPlanCommand(Guid Id) : ICommand;

// POST /api/v1/nong-nghiep/control-plans/{id}/lock — §6. Chốt kế hoạch.
public sealed record LockControlPlanCommand(Guid Id, string? Version) : ICommand;

// POST /api/v1/nong-nghiep/control-plans/{id}/cancel — §7. Hủy kế hoạch.
public sealed record CancelControlPlanCommand(Guid Id, string? Version) : ICommand;

internal static class ControlPlanRowRules
{
    public static void Add<T>(
        AbstractValidator<T> validator,
        Func<T, string> name,
        Func<T, Guid> questionSetId,
        Func<T, string> frequency,
        Func<T, DateOnly?> start,
        Func<T, DateOnly?> end,
        Func<T, string?> note,
        Func<T, IReadOnlyList<Guid>?> assessors)
    {
        validator.RuleFor(x => name(x))
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(ControlPlan.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("Name");

        validator.RuleFor(x => questionSetId(x)).RequiredId().OverridePropertyName("QuestionSetId");

        validator.RuleFor(x => frequency(x))
            .Cascade(CascadeMode.Stop)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .Must(value => ControlFrequencies.Choices.Contains(value)).WithErrorCode(CommonErrors.Format.Code).OverridePropertyName("Frequency");

        validator.RuleFor(x => start(x)).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code).OverridePropertyName("StartDate");
        validator.RuleFor(x => end(x)).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code).OverridePropertyName("EndDate");

        // KS-AC-02.4: kết thúc phải từ ngày bắt đầu trở đi.
        validator.RuleFor(x => end(x))
            .Must((model, value) => value is null || start(model) is not { } from || value >= from).WithErrorCode(ControlPlanDomainErrors.EndBeforeStart.Code).OverridePropertyName("EndDate");

        validator.RuleFor(x => note(x))
            .MaximumLength(ControlPlan.NoteMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("Note");

        // KS-BR-05: ít nhất một người phụ trách.
        validator.RuleFor(x => assessors(x))
            .Must(ids => ids is { Count: > 0 } && ids.Any(id => id != Guid.Empty)).WithErrorCode(CommonErrors.Required.Code).OverridePropertyName("AssessorUserIds");
    }
}

internal sealed class CreateControlPlanCommandValidator : AbstractValidator<CreateControlPlanCommand>
{
    public CreateControlPlanCommandValidator()
        => ControlPlanRowRules.Add(this, x => x.Name, x => x.QuestionSetId, x => x.Frequency, x => x.StartDate, x => x.EndDate, x => x.Note, x => x.AssessorUserIds);
}

internal sealed class UpdateControlPlanCommandValidator : AbstractValidator<UpdateControlPlanCommand>
{
    public UpdateControlPlanCommandValidator()
        => ControlPlanRowRules.Add(this, x => x.Name, x => x.QuestionSetId, x => x.Frequency, x => x.StartDate, x => x.EndDate, x => x.Note, x => x.AssessorUserIds);
}

// Việc đọc nơi khác dùng chung của Thêm và Sửa: bộ câu hỏi, người phụ trách, nông hộ. Trả lỗi theo khoá ô; rỗng khi hợp lệ.
internal static class ControlPlanChecks
{
    public static async Task<List<(string Path, Error Error)>> CheckAsync(
        IControlPlanRepository plans,
        IUserQueryService users,
        Guid questionSetId,
        bool requireActiveSet,
        IReadOnlyList<Guid> assessorIds,
        IReadOnlyList<ControlPlanHouseholdRow> households,
        IReadOnlySet<Guid> existingHouseholds,
        CancellationToken ct)
    {
        var errors = new List<(string, Error)>();

        var set = await plans.FindQuestionSetAsync(questionSetId, ct);
        if (set is null)
            errors.Add(("QuestionSetId", ControlPlanErrors.QuestionSetNotFound));
        else if (requireActiveSet && !set.IsActive)
            errors.Add(("QuestionSetId", ControlPlanErrors.QuestionSetInactive.WithParams(("Code", set.Code))));

        var distinctAssessors = assessorIds.Where(id => id != Guid.Empty).Distinct().ToList();
        if (distinctAssessors.Count > 0 && distinctAssessors.Count <= ControlPlan.MaxAssessors)
        {
            var found = await users.SearchAsync(new UserSearchCriteria(1, ControlPlan.MaxAssessors, "userName", false, null, null, "active", distinctAssessors), ct);
            if (found.Items.Count != distinctAssessors.Count)
                errors.Add(("AssessorUserIds", ControlPlanErrors.AssessorNotFound));
        }

        // Chỉ nông hộ THÊM MỚI phải đang Hoạt động (KS-BR-07); hộ đã có sẵn trong kế hoạch giữ được dù đã ngừng.
        var added = households.Select(h => h.HouseholdId).Where(id => id != Guid.Empty && !existingHouseholds.Contains(id)).Distinct().ToList();
        if (added.Count > 0)
        {
            var active = await plans.FindActiveHouseholdIdsAsync(added, ct);
            if (active.Count != added.Count)
                errors.Add(("Households", ControlPlanErrors.HouseholdNotFound));
        }

        return errors;
    }

    public static ControlPlanContent ToContent(
        string? name, Guid questionSetId, string? frequency, DateOnly? start, DateOnly? end, string? note, IReadOnlyList<Guid>? assessors, IReadOnlyList<ControlPlanHouseholdRow>? households)
        => new(
            name,
            questionSetId,
            frequency,
            start ?? default,
            end ?? default,
            note,
            assessors ?? [],
            [.. (households ?? []).Select(h => new ControlPlanHouseholdInput(h.HouseholdId, h.PlannedDate))]);
}

internal sealed class CreateControlPlanCommandHandler(
    IControlPlanRepository plans, IUserQueryService users, IHouseholdScope scope, IAuditTrail audit, IStockNumbering numbering)
    : IRequestHandler<CreateControlPlanCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateControlPlanCommand command, CancellationToken ct)
    {
        // Tài khoản liên kết nông hộ không lập kế hoạch, kể cả khi vai trò có quyền (ADR-0179).
        if (scope.IsRestricted)
            return Result.Failure<CreatedIdDto>(ScopeErrors.LinkedAccountReadOnly);

        var rows = command.Households ?? [];
        var errors = await ControlPlanChecks.CheckAsync(
            plans, users, command.QuestionSetId, requireActiveSet: true, command.AssessorUserIds ?? [], rows, new HashSet<Guid>(), ct);
        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        var content = ControlPlanChecks.ToContent(
            command.Name, command.QuestionSetId, command.Frequency, command.StartDate, command.EndDate, command.Note, command.AssessorUserIds, rows);

        // Mã `KS-nnnn` từ bộ đếm của module (KS-BR-03), cùng giao dịch của lệnh: hai lượt tạo đồng thời nhận hai số khác nhau, số của kế hoạch đã xoá không cấp lại.
        string code;
        do
        {
            code = await numbering.NextRunningAsync(SequenceKeys.ControlPlan, ControlPlanRules.CodePrefix, ct);
        }
        while (await plans.IsCodeTakenAsync(code, ct));

        var created = ControlPlan.Create(code, content);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(ControlPlanRules.AtField(created.Error!));

        var plan = created.Value;
        await plans.AddAsync(plan, ct);
        audit.Record(CatalogAudit.Of(ControlPlanRules.AuditSlug, CatalogAudit.Create, plan.Id, plan.Code, new { code = plan.Code, name = plan.Name, frequency = plan.Frequency }));
        return Result.Success(new CreatedIdDto(plan.Id));
    }
}

internal sealed class UpdateControlPlanCommandHandler(
    IControlPlanRepository plans, IUserQueryService users, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<UpdateControlPlanCommand, Result>
{
    public async Task<Result> Handle(UpdateControlPlanCommand command, CancellationToken ct)
    {
        var plan = await plans.FindByIdAsync(command.Id, ct);
        if (plan is null)
            return Result.Failure(ControlPlanErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        // Thiếu hoặc không đọc được token thì coi như lệch: 409, không ghi gì (06-concurrency-control.md §6.3 luật 3).
        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        plans.SetExpectedVersion(plan, version);

        var rows = command.Households ?? [];
        var existingHouseholds = plan.Households.Where(h => !h.IsDeleted).Select(h => h.HouseholdId).ToHashSet();

        if (plan.Status == ControlPlanStatus.New)
        {
            var errors = await ControlPlanChecks.CheckAsync(
                plans, users, command.QuestionSetId, requireActiveSet: command.QuestionSetId != plan.QuestionSetId, command.AssessorUserIds ?? [], rows, existingHouseholds, ct);
            if (errors.Count > 0)
                return Result.Failure(CatalogFailures.At(errors));

            var content = ControlPlanChecks.ToContent(
                command.Name, command.QuestionSetId, command.Frequency, command.StartDate, command.EndDate, command.Note, command.AssessorUserIds, rows);
            var updated = plan.UpdateDraft(content);
            if (updated.IsFailure)
                return Result.Failure(ControlPlanRules.AtField(updated.Error!));
        }
        else if (plan.Status is ControlPlanStatus.Pending or ControlPlanStatus.InProgress)
        {
            // KS-AC-04.3: ô khác Ghi chú và Người phụ trách đổi giá trị là LOCKED.
            if (LockedFieldsChanged(plan, command, rows))
                return Result.Failure(ControlPlanErrors.Locked);

            var errors = await ControlPlanChecks.CheckAsync(
                plans, users, plan.QuestionSetId, requireActiveSet: false, command.AssessorUserIds ?? [], [], existingHouseholds, ct);
            if (errors.Count > 0)
                return Result.Failure(CatalogFailures.At(errors));

            var updated = plan.UpdateOpen(command.Note, command.AssessorUserIds ?? []);
            if (updated.IsFailure)
                return Result.Failure(ControlPlanRules.AtField(updated.Error!));
        }
        else
        {
            // KS-AC-05.3: Hoàn thành, Hủy — không sửa.
            return Result.Failure(ControlPlanDomainErrors.InvalidStatus.WithParams(("Status", plan.Status)));
        }

        audit.Record(CatalogAudit.Of(ControlPlanRules.AuditSlug, CatalogAudit.Update, plan.Id, plan.Code, new { code = plan.Code, name = plan.Name, status = plan.Status }));
        return Result.Success();
    }

    private static bool LockedFieldsChanged(ControlPlan plan, UpdateControlPlanCommand command, IReadOnlyList<ControlPlanHouseholdRow> rows)
    {
        if (!ControlFrequencies.Choices.TryNormalize(command.Frequency, out var frequency) || frequency != plan.Frequency)
            return true;

        if (command.QuestionSetId != plan.QuestionSetId || command.StartDate != plan.StartDate || command.EndDate != plan.EndDate)
            return true;

        if (TextNormalizer.CollapseWhitespace(command.Name) != plan.Name)
            return true;

        var live = plan.Households.Where(h => !h.IsDeleted).ToDictionary(h => h.HouseholdId, h => h.PlannedDate);
        var wanted = rows.GroupBy(r => r.HouseholdId).ToDictionary(g => g.Key, g => g.First().PlannedDate);
        return live.Count != wanted.Count || wanted.Any(pair => !live.TryGetValue(pair.Key, out var date) || date != pair.Value);
    }
}

internal sealed class DeleteControlPlanCommandHandler(IControlPlanRepository plans, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<DeleteControlPlanCommand, Result>
{
    public async Task<Result> Handle(DeleteControlPlanCommand command, CancellationToken ct)
    {
        var plan = await plans.FindByIdAsync(command.Id, ct);
        if (plan is null)
            return Result.Failure(ControlPlanErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        // KS-AC-05.5, CH-TB-06: kế hoạch đã chốt không xoá, gợi ý Hủy.
        var removed = plan.Remove();
        if (removed.IsFailure)
            return Result.Failure(ControlPlanErrors.InUse.WithParams(("Name", plan.Name)));

        audit.Record(CatalogAudit.Of(ControlPlanRules.AuditSlug, CatalogAudit.Delete, plan.Id, plan.Code, new { code = plan.Code, name = plan.Name }));
        return Result.Success();
    }
}

internal sealed class LockControlPlanCommandHandler(IControlPlanRepository plans, IHouseholdScope scope, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<LockControlPlanCommand, Result>
{
    public async Task<Result> Handle(LockControlPlanCommand command, CancellationToken ct)
    {
        var plan = await plans.FindByIdAsync(command.Id, ct);
        if (plan is null)
            return Result.Failure(ControlPlanErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        plans.SetExpectedVersion(plan, version);

        // KS-AC-04.4: bộ câu hỏi phải còn Hoạt động lúc chốt.
        var set = await plans.FindQuestionSetAsync(plan.QuestionSetId, ct);
        if (set is null)
            return Result.Failure(CatalogFailures.At("QuestionSetId", ControlPlanErrors.QuestionSetNotFound));

        if (!set.IsActive)
            return Result.Failure(CatalogFailures.At("QuestionSetId", ControlPlanErrors.QuestionSetInactive.WithParams(("Code", set.Code))));

        var locked = plan.Lock(time.GetUtcNow());
        if (locked.IsFailure)
            return locked;

        // KS-AC-04.1: mỗi nông hộ một phiếu `Chưa làm`.
        var assessments = plan.Households.Where(h => !h.IsDeleted).Select(h => ControlAssessment.Create(plan.Id, h.HouseholdId)).ToList();
        await plans.AddAssessmentsAsync(assessments, ct);

        audit.Record(CatalogAudit.Of(ControlPlanRules.AuditSlug, "lock", plan.Id, plan.Code, new { code = plan.Code, households = assessments.Count }));
        return Result.Success();
    }
}

internal sealed class CancelControlPlanCommandHandler(IControlPlanRepository plans, IHouseholdScope scope, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<CancelControlPlanCommand, Result>
{
    public async Task<Result> Handle(CancelControlPlanCommand command, CancellationToken ct)
    {
        var plan = await plans.FindByIdAsync(command.Id, ct);
        if (plan is null)
            return Result.Failure(ControlPlanErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        plans.SetExpectedVersion(plan, version);

        var cancelled = plan.Cancel(time.GetUtcNow());
        if (cancelled.IsFailure)
            return cancelled;

        audit.Record(CatalogAudit.Of(ControlPlanRules.AuditSlug, "cancel", plan.Id, plan.Code, new { code = plan.Code }));
        return Result.Success();
    }
}
