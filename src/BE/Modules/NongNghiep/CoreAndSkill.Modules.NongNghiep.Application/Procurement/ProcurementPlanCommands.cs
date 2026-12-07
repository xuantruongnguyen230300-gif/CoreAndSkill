using System.Globalization;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Procurement;

// Một dòng đợt thu mua trên dây. `Id` vắng = đợt mới; có = đợt đã có của kế hoạch (giữ id để phiếu thu mua trỏ vào không đứt); đợt đã có mà không gửi lại = bị gỡ (chỉ ở Khởi tạo).
public sealed record ProcurementPeriodInput(
    Guid? Id,
    string? Name,
    DateOnly? StartDate,
    DateOnly? EndDate,
    decimal? ForecastQuantity,
    decimal? PlannedQuantity,
    decimal? UnitPrice,
    Guid ResponsibleUserId);

// Nội dung nhập chung của Thêm và Sửa: lệnh KẾ THỪA bản ghi này (thuộc tính init) để body trên dây bind thẳng vào lệnh và validator dùng chung qua `Include`. Guid vắng là Guid rỗng (validator bắt); ô ngày vắng là null.
public abstract record ProcurementPlanInput
{
    public DateOnly? StartDate { get; init; }

    public DateOnly? EndDate { get; init; }

    public int? DelayDays { get; init; }

    public string? Note { get; init; }

    public IReadOnlyList<ProcurementPeriodInput>? Periods { get; init; }
}

// POST /api/v1/nong-nghiep/procurement-plans — docs/contracts/du-an/procurement-plans.md §4.
public sealed record CreateProcurementPlanCommand : ProcurementPlanInput, ICommand<CreatedIdDto>
{
    public Guid SeasonId { get; init; }
}

// PUT /api/v1/nong-nghiep/procurement-plans/{id} — §5. Không nhận SeasonId (kế hoạch không đổi mùa vụ).
public sealed record UpdateProcurementPlanCommand : ProcurementPlanInput, ICommand
{
    public Guid Id { get; init; }

    public string? Version { get; init; }
}

// PUT /api/v1/nong-nghiep/procurement-plans/{id}/note — §6.
public sealed record UpdateProcurementPlanNoteCommand(Guid Id, string? Note, string? Version) : ICommand;

// POST /api/v1/nong-nghiep/procurement-plans/{id}/confirm — §7.
public sealed record ConfirmProcurementPlanCommand(Guid Id, string? Version) : ICommand;

// POST /api/v1/nong-nghiep/procurement-plans/{id}/complete — §8.
public sealed record CompleteProcurementPlanCommand(Guid Id, string? Version) : ICommand;

// DELETE /api/v1/nong-nghiep/procurement-plans/{id} — §9.
public sealed record DeleteProcurementPlanCommand(Guid Id) : ICommand;

internal sealed class ProcurementPlanInputValidator : AbstractValidator<ProcurementPlanInput>
{
    public ProcurementPlanInputValidator()
    {
        RuleFor(x => x.StartDate).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);
        RuleFor(x => x.EndDate).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);

        RuleFor(x => x.EndDate)
            .Must((model, value) => value is null || model.StartDate is not { } from || value >= from).WithErrorCode(ProcurementDomainErrors.EndBeforeStart.Code);

        RuleFor(x => x.DelayDays).OptionalDays(ProcurementPlan.MaxDelayDays);
        RuleFor(x => x.Note).OptionalText(ProcurementPlan.NoteMaxLength);

        RuleFor(x => x.Periods!)
            .Must(periods => periods is null || periods.Count <= ProcurementPlanRules.MaxPeriods).WithErrorCode(CommonErrors.MaxItems.Code)
            .OverridePropertyName("Periods");

        RuleForEach(x => x.Periods!).SetValidator(new ProcurementPeriodInputValidator());
    }
}

internal sealed class ProcurementPeriodInputValidator : AbstractValidator<ProcurementPeriodInput>
{
    public ProcurementPeriodInputValidator()
    {
        RuleFor(x => x.Name)
            .Cascade(CascadeMode.Stop)
            .Must(name => !string.IsNullOrWhiteSpace(name)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(ProcurementPeriod.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.StartDate).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);
        RuleFor(x => x.EndDate).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code);
        RuleFor(x => x.EndDate)
            .Must((model, value) => value is null || model.StartDate is not { } from || value >= from).WithErrorCode(ProcurementDomainErrors.EndBeforeStart.Code);

        // KHTM-AC-01.7: đợt thiếu người phụ trách bị từ chối, báo đúng dòng, đúng ô.
        RuleFor(x => x.ResponsibleUserId).RequiredId();

        RuleFor(x => x.ForecastQuantity).Must(IsQuantity).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PlannedQuantity).Must(IsQuantity).WithErrorCode(CommonErrors.Format.Code);

        // KHTM-AC-01.8: đơn giá số nguyên ≥ 0; để trống hợp lệ (KHTM-BR-07).
        RuleFor(x => x.UnitPrice).Must(ProcurementPeriod.IsValidMoney).WithErrorCode(CommonErrors.Format.Code);
    }

    private static bool IsQuantity(decimal? quantity)
        => ProcurementPeriod.IsValidQuantity(quantity)
           && (quantity is null || decimal.Round(quantity.Value, ProcurementPlanRules.MaxQuantityDecimals) == quantity.Value);
}

internal sealed class CreateProcurementPlanCommandValidator : AbstractValidator<CreateProcurementPlanCommand>
{
    public CreateProcurementPlanCommandValidator()
    {
        RuleFor(x => x.SeasonId).RequiredId();
        Include(new ProcurementPlanInputValidator());
    }
}

internal sealed class UpdateProcurementPlanCommandValidator : AbstractValidator<UpdateProcurementPlanCommand>
{
    public UpdateProcurementPlanCommandValidator() => Include(new ProcurementPlanInputValidator());
}

internal sealed class UpdateProcurementPlanNoteCommandValidator : AbstractValidator<UpdateProcurementPlanNoteCommand>
{
    public UpdateProcurementPlanNoteCommandValidator() => RuleFor(x => x.Note).OptionalText(ProcurementPlan.NoteMaxLength);
}

internal static class ProcurementPlanAudit
{
    public static AuditEntry Of(string action, ProcurementPlan plan, object? after = null)
        => CatalogAudit.Of(ProcurementPlanRules.AuditSlug, action, plan.Id, plan.Name, after ?? new { name = plan.Name, status = plan.Status, startDate = plan.StartDate, endDate = plan.EndDate });
}

// Version của kế hoạch đi trên dây như của mùa vụ: chuỗi số; sai là CORE.CONCURRENCY.CONFLICT.
internal static class ProcurementVersion
{
    public static bool TryParse(string? version, out uint value)
        => uint.TryParse(version, NumberStyles.None, CultureInfo.InvariantCulture, out value);
}

// Việc đọc database dùng chung của Thêm và Sửa: đợt nằm trong thời gian kế hoạch (KHTM-BR-03), người phụ trách có thật. Trả lỗi theo khoá ô; rỗng khi hợp lệ.
internal static class ProcurementPeriodChecks
{
    public static async Task<List<(string, Error)>> CheckAsync(
        IUserLookupService users, DateOnly planStart, DateOnly planEnd, IReadOnlyList<ProcurementPeriodInput> periods, CancellationToken ct)
    {
        var errors = new List<(string, Error)>();

        var responsibleIds = periods.Select(p => p.ResponsibleUserId).Distinct().ToList();
        var found = responsibleIds.Count == 0 ? [] : await users.FindByIdsAsync(responsibleIds, ct);
        var valid = found.Where(u => !u.IsLocked).Select(u => u.Id).ToHashSet();

        for (var i = 0; i < periods.Count; i++)
        {
            var period = periods[i];
            if (period.StartDate!.Value < planStart || period.EndDate!.Value > planEnd)
            {
                errors.Add(($"Periods[{i}].StartDate", ProcurementPlanErrors.PeriodOutOfPlan.WithParams(
                    ("Name", period.Name?.Trim() ?? string.Empty),
                    ("From", ProcurementPlanRules.ToIso(planStart)),
                    ("To", ProcurementPlanRules.ToIso(planEnd)))));
            }

            if (!valid.Contains(period.ResponsibleUserId))
                errors.Add(($"Periods[{i}].ResponsibleUserId", ProcurementPlanErrors.ResponsibleNotFound));
        }

        return errors;
    }

    public static ProcurementPeriodContent ContentOf(ProcurementPeriodInput input)
        => new(input.Name, input.StartDate!.Value, input.EndDate!.Value, input.ForecastQuantity, input.PlannedQuantity, input.UnitPrice, input.ResponsibleUserId);

    public static ProcurementPlanContent ContentOf(ProcurementPlanInput input)
        => new(input.StartDate!.Value, input.EndDate!.Value, input.DelayDays, input.Note);
}

internal sealed class CreateProcurementPlanCommandHandler(
    IProcurementPlanRepository plans, IProcurementLookup lookup, IUserLookupService users, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<CreateProcurementPlanCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateProcurementPlanCommand command, CancellationToken ct)
    {
        // Tài khoản liên kết nông hộ chỉ ĐỌC kế hoạch của nhóm mình (KHTM-AC-01.14), kể cả khi vai trò có quyền.
        if (scope.IsRestricted)
            return Result.Failure<CreatedIdDto>(ScopeErrors.LinkedAccountReadOnly);

        var season = await lookup.FindSeasonAsync(command.SeasonId, ct);
        if (season is null)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("SeasonId", ProcurementPlanErrors.SeasonNotFound));

        if (season.Status == SeasonStatus.Cancelled)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("SeasonId", ProcurementPlanErrors.SeasonInvalidStatus.WithParams(("Status", season.Status))));

        if (season.MainProductId is not { } productId)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("SeasonId", ProcurementPlanErrors.SeasonNoProduct));

        var periods = command.Periods ?? [];
        var content = ProcurementPeriodChecks.ContentOf(command);
        var errors = await ProcurementPeriodChecks.CheckAsync(users, content.StartDate, content.EndDate, periods, ct);
        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        var forecastPeriodId = await lookup.FindLatestForecastPeriodIdAsync(season.Id, ct);
        var created = ProcurementPlan.Create(season.Id, season.ProductionGroupId, productId, forecastPeriodId, season.Name, content);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var plan = created.Value;
        await plans.AddPlanAsync(plan, ct);

        for (var i = 0; i < periods.Count; i++)
        {
            var period = ProcurementPeriod.Create(plan.Id, plan.ProductionGroupId, ProcurementPeriodChecks.ContentOf(periods[i]), i);
            if (period.IsFailure)
                return Result.Failure<CreatedIdDto>(CatalogFailures.At($"Periods[{i}].Name", period.Error!));

            await plans.AddPeriodAsync(period.Value, ct);
        }

        audit.Record(ProcurementPlanAudit.Of(CatalogAudit.Create, plan, new { name = plan.Name, seasonId = plan.SeasonId, periodCount = periods.Count }));
        return Result.Success(new CreatedIdDto(plan.Id));
    }
}

internal sealed class UpdateProcurementPlanCommandHandler(
    IProcurementPlanRepository plans, IProcurementLookup lookup, IUserLookupService users, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<UpdateProcurementPlanCommand, Result>
{
    public async Task<Result> Handle(UpdateProcurementPlanCommand command, CancellationToken ct)
    {
        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        var plan = await plans.FindPlanByIdAsync(command.Id, ct);
        if (plan is null)
            return Result.Failure(ProcurementPlanErrors.NotFound);

        if (!ProcurementVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        plans.SetExpectedVersion(plan, version);

        // Đã chốt thì không sửa (KHTM-BR-05) — chỉ ghi chú, đi đường riêng. Kiểm trước để trả đúng lý do thay vì lỗi ô.
        if (plan.Status != ProcurementPlanStatus.Created)
            return Result.Failure(ProcurementDomainErrors.InvalidStatus.WithParams(("Status", plan.Status)));

        var season = await lookup.FindSeasonAsync(plan.SeasonId, ct);
        if (season is null)
            return Result.Failure(ProcurementPlanErrors.SeasonNotFound);

        var inputs = command.Periods ?? [];
        var content = ProcurementPeriodChecks.ContentOf(command);
        var errors = await ProcurementPeriodChecks.CheckAsync(users, content.StartDate, content.EndDate, inputs, ct);

        var existing = await plans.FindPeriodsAsync(plan.Id, ct);
        var byId = existing.ToDictionary(p => p.Id);
        for (var i = 0; i < inputs.Count; i++)
        {
            if (inputs[i].Id is { } periodId && !byId.ContainsKey(periodId))
                errors.Add(($"Periods[{i}].Id", ProcurementPlanErrors.PeriodNotFound));
        }

        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        var forecastPeriodId = await lookup.FindLatestForecastPeriodIdAsync(plan.SeasonId, ct);
        var updated = plan.Update(forecastPeriodId, season.Name, content);
        if (updated.IsFailure)
            return updated;

        // Đối chiếu đợt: có id thì sửa, không id thì thêm, đợt cũ không được gửi lại thì gỡ (xoá mềm). Ở Khởi tạo chưa có phiếu thu mua nào trỏ vào đợt (phiếu cần kế hoạch Đang tiến hành).
        var kept = new HashSet<Guid>();
        for (var i = 0; i < inputs.Count; i++)
        {
            var periodContent = ProcurementPeriodChecks.ContentOf(inputs[i]);
            if (inputs[i].Id is { } id)
            {
                kept.Add(id);
                var changed = byId[id].Update(periodContent, i);
                if (changed.IsFailure)
                    return Result.Failure(CatalogFailures.At($"Periods[{i}].Name", changed.Error!));
            }
            else
            {
                var added = ProcurementPeriod.Create(plan.Id, plan.ProductionGroupId, periodContent, i);
                if (added.IsFailure)
                    return Result.Failure(CatalogFailures.At($"Periods[{i}].Name", added.Error!));

                await plans.AddPeriodAsync(added.Value, ct);
            }
        }

        foreach (var period in existing.Where(p => !kept.Contains(p.Id)))
            period.Remove();

        audit.Record(ProcurementPlanAudit.Of(CatalogAudit.Update, plan));
        return Result.Success();
    }
}

internal sealed class UpdateProcurementPlanNoteCommandHandler(IProcurementPlanRepository plans, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<UpdateProcurementPlanNoteCommand, Result>
{
    public async Task<Result> Handle(UpdateProcurementPlanNoteCommand command, CancellationToken ct)
    {
        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        var plan = await plans.FindPlanByIdAsync(command.Id, ct);
        if (plan is null)
            return Result.Failure(ProcurementPlanErrors.NotFound);

        if (!ProcurementVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        plans.SetExpectedVersion(plan, version);

        var updated = plan.UpdateNote(command.Note);
        if (updated.IsFailure)
            return updated;

        audit.Record(ProcurementPlanAudit.Of(ProcurementPlanRules.NoteAction, plan));
        return Result.Success();
    }
}

internal sealed class ConfirmProcurementPlanCommandHandler(IProcurementPlanRepository plans, IHouseholdScope scope, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<ConfirmProcurementPlanCommand, Result>
{
    public async Task<Result> Handle(ConfirmProcurementPlanCommand command, CancellationToken ct)
    {
        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        var plan = await plans.FindPlanByIdAsync(command.Id, ct);
        if (plan is null)
            return Result.Failure(ProcurementPlanErrors.NotFound);

        if (!ProcurementVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        plans.SetExpectedVersion(plan, version);

        var periods = await plans.FindPeriodsAsync(plan.Id, ct);
        var confirmed = plan.Confirm(time.GetUtcNow(), periods);
        if (confirmed.IsFailure)
            return confirmed;

        audit.Record(ProcurementPlanAudit.Of(ProcurementPlanRules.ConfirmAction, plan));
        return Result.Success();
    }
}

internal sealed class CompleteProcurementPlanCommandHandler(IProcurementPlanRepository plans, IHouseholdScope scope, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<CompleteProcurementPlanCommand, Result>
{
    public async Task<Result> Handle(CompleteProcurementPlanCommand command, CancellationToken ct)
    {
        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        var plan = await plans.FindPlanByIdAsync(command.Id, ct);
        if (plan is null)
            return Result.Failure(ProcurementPlanErrors.NotFound);

        if (!ProcurementVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        plans.SetExpectedVersion(plan, version);

        var completed = plan.Complete(time.GetUtcNow());
        if (completed.IsFailure)
            return completed;

        audit.Record(ProcurementPlanAudit.Of(ProcurementPlanRules.CompleteAction, plan));
        return Result.Success();
    }
}

internal sealed class DeleteProcurementPlanCommandHandler(IProcurementPlanRepository plans, IProcurementLookup lookup, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<DeleteProcurementPlanCommand, Result>
{
    public async Task<Result> Handle(DeleteProcurementPlanCommand command, CancellationToken ct)
    {
        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        var plan = await plans.FindPlanByIdAsync(command.Id, ct);
        if (plan is null)
            return Result.Failure(ProcurementPlanErrors.NotFound);

        // KHTM-AC-02.6: kế hoạch đã có phiếu thu mua (kể cả nháp) không xoá được. Chưa có phiếu thì xoá được ở mọi trạng thái, kể cả đã chốt (KHTM-BR-05 chỉ chặn đã dùng).
        var used = await lookup.CountPurchaseOrdersOfPlanAsync(plan.Id, ct);
        if (used > 0)
            return Result.Failure(ProcurementPlanErrors.InUse.WithParams(("Count", used.ToString(CultureInfo.InvariantCulture))));

        foreach (var period in await plans.FindPeriodsAsync(plan.Id, ct))
            period.Remove();

        plan.Remove();
        audit.Record(ProcurementPlanAudit.Of(CatalogAudit.Delete, plan, new { name = plan.Name }));
        return Result.Success();
    }
}
