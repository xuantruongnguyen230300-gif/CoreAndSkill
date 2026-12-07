using System.Globalization;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Seasons;

// POST /api/v1/nong-nghiep/seasons — docs/contracts/du-an/seasons.md §5. `Launch = true`: Thêm RỒI Khởi chạy trong một giao dịch (MV-AC-03.2). Guid vắng là Guid rỗng (validator bắt); ô ngày vắng là null.
public sealed record CreateSeasonCommand(
    Guid ProductionGroupId,
    string? Name,
    Guid? CropVarietyId,
    string? ProvinceCode,
    string? SeasonType,
    Guid? MainProductId,
    Guid ProcessId,
    Guid? DiseaseRegulationId,
    DateOnly? StartDate,
    DateOnly? ExpectedEndDate,
    DateOnly? HarvestFrom,
    DateOnly? HarvestTo,
    DateOnly? LastLaunchDate,
    string? Note,
    IReadOnlyList<Guid>? PlotIds,
    bool Launch) : ICommand<CreatedIdDto>, ISeasonContentCommand;

// PUT /api/v1/nong-nghiep/seasons/{id} — §6. `PlotIds` null = giữ nguyên vườn.
public sealed record UpdateSeasonCommand(
    Guid Id,
    Guid ProductionGroupId,
    string? Name,
    Guid? CropVarietyId,
    string? ProvinceCode,
    string? SeasonType,
    Guid? MainProductId,
    Guid ProcessId,
    Guid? DiseaseRegulationId,
    DateOnly? StartDate,
    DateOnly? ExpectedEndDate,
    DateOnly? HarvestFrom,
    DateOnly? HarvestTo,
    DateOnly? LastLaunchDate,
    string? Note,
    IReadOnlyList<Guid>? PlotIds,
    string? Version) : ICommand, ISeasonContentCommand;

// PUT /api/v1/nong-nghiep/seasons/{id}/plots — §7.
public sealed record AssignSeasonPlotsCommand(Guid Id, IReadOnlyList<Guid>? PlotIds, string? Version) : ICommand;

// POST /api/v1/nong-nghiep/seasons/{id}/launch — §10.
public sealed record LaunchSeasonCommand(Guid Id, string? Version) : ICommand<LaunchResultDto>;

// POST /api/v1/nong-nghiep/seasons/{id}/complete — §11.
public sealed record CompleteSeasonCommand(Guid Id, string? Version) : ICommand;

// POST /api/v1/nong-nghiep/seasons/{id}/cancel — §12.
public sealed record CancelSeasonCommand(Guid Id, string? Reason, string? Version) : ICommand;

internal sealed class CreateSeasonCommandValidator : AbstractValidator<CreateSeasonCommand>
{
    public CreateSeasonCommandValidator() => SeasonContentRules.Add(this);
}

internal sealed class UpdateSeasonCommandValidator : AbstractValidator<UpdateSeasonCommand>
{
    public UpdateSeasonCommandValidator() => SeasonContentRules.Add(this);
}

internal sealed class AssignSeasonPlotsCommandValidator : AbstractValidator<AssignSeasonPlotsCommand>
{
    public AssignSeasonPlotsCommandValidator()
    {
        RuleFor(x => x.PlotIds!)
            .Must(ids => ids is not null).WithErrorCode(CommonErrors.Required.Code)
            .MaximumItems(SeasonContentRules.MaxPlots)
            .DistinctItems(id => id);
    }
}

internal sealed class CancelSeasonCommandValidator : AbstractValidator<CancelSeasonCommand>
{
    public CancelSeasonCommandValidator()
    {
        RuleFor(x => x.Reason!)
            .Must(reason => !string.IsNullOrWhiteSpace(reason)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(SeasonRules.CancelReasonMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Reason");
    }
}

// Đọc token đồng thời của body; sai là CORE.CONCURRENCY.CONFLICT (card §6 — `version` vắng, không đọc được hay lệch).
internal static class SeasonVersion
{
    public static bool TryParse(string? version, out uint value)
        => uint.TryParse(version, NumberStyles.None, CultureInfo.InvariantCulture, out value);
}

internal static class SeasonAudit
{
    public const string Launch = "launch";
    public const string Complete = "complete";
    public const string Cancel = "cancel";
    public const string Assign = "assign";

    public static AuditEntry Of(string action, Season season, object? after = null)
        => CatalogAudit.Of(SeasonRules.AuditSlug, action, season.Id, season.Name, after ?? new { name = season.Name, status = season.Status });
}

// Phần dùng chung của Thêm-kèm-Khởi chạy và lệnh Khởi chạy: biến điều kiện thiếu thành lỗi, ghi công việc và hai kế hoạch.
internal static class SeasonLaunchWriter
{
    public static async Task<Result<LaunchResultDto>> ApplyAsync(
        Season season,
        IReadOnlyList<SeasonPlotState> plots,
        LaunchPreparation preparation,
        ISeasonLaunchRepository launch,
        DateTimeOffset now,
        DateOnly today,
        CancellationToken ct)
    {
        // Thiếu điều kiện (trừ vườn bị giữ) là LAUNCH_NOT_READY với mọi mã thiếu một lượt (MV-TB-02).
        var notReady = preparation.Blockers.Where(b => b.Code != SeasonRules.BlockerPlotHeld).Select(b => b.Code).Distinct().ToList();
        if (notReady.Count > 0)
            return Result.Failure<LaunchResultDto>(SeasonErrors.LaunchNotReady.WithParams(("Reasons", string.Join(',', notReady))));

        // Vườn bị mùa vụ khác giữ là lỗi của dòng vườn đó (C10: PLOT_HELD ở khối vườn).
        if (preparation.Holds.Count > 0)
        {
            var errors = new List<(string, Error)>();
            foreach (var hold in preparation.Holds)
            {
                var index = plots.ToList().FindIndex(p => p.PlotId == hold.PlotId);
                var name = index >= 0 ? plots[index].PlotName : string.Empty;
                errors.Add(($"PlotIds[{Math.Max(index, 0)}]", SeasonErrors.PlotHeld.WithParams(
                    ("PlotName", name), ("SeasonName", hold.SeasonName), ("EndDate", hold.EndDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)))));
            }

            return Result.Failure<LaunchResultDto>(CatalogFailures.At(errors));
        }

        var plan = preparation.Plan!;
        var launched = season.Launch(now, today);
        if (launched.IsFailure)
            return Result.Failure<LaunchResultDto>(launched.Error!);

        var tasks = new List<SeasonTask>(plan.Tasks.Count);
        foreach (var planned in plan.Tasks)
        {
            var task = SeasonTask.CreateFromTemplate(
                season.Id, planned.HouseholdId, planned.PlotId, planned.TemplateId, planned.Name, planned.Instruction,
                planned.IsRequired, planned.NeedsTechnicalCheck, planned.NeedsApproval, planned.PlannedStart, planned.PlannedEnd);
            if (task.IsFailure)
                return Result.Failure<LaunchResultDto>(task.Error!);

            tasks.Add(task.Value);
        }

        await launch.AddTasksAsync(tasks, ct);

        var productionPlan = ProductionPlan.Create(season.Id, season.ProductionGroupId, season.Name);
        if (productionPlan.IsFailure)
            return Result.Failure<LaunchResultDto>(productionPlan.Error!);

        await launch.AddProductionPlanAsync(productionPlan.Value, ct);

        var costPlan = CostPlan.Create(season.Id, season.ProductionGroupId, season.Name, plan.Totals);
        if (costPlan.IsFailure)
            return Result.Failure<LaunchResultDto>(costPlan.Error!);

        var lines = new List<CostPlanLine>(plan.Lines.Count);
        foreach (var line in plan.Lines)
        {
            var created = CostPlanLine.Create(costPlan.Value.Id, line.TemplateId, line.TaskName, line.PlotId, line.Kind, line.Quantity, line.Amount, line.MissingPriceCount);
            if (created.IsFailure)
                return Result.Failure<LaunchResultDto>(created.Error!);

            lines.Add(created.Value);
        }

        await launch.AddCostPlanAsync(costPlan.Value, lines, ct);

        return Result.Success(new LaunchResultDto(plan.Tasks.Count, plan.PlotCount, plan.HouseholdCount, plan.Totals.MissingPriceItemCount));
    }
}

internal sealed class CreateSeasonCommandHandler(
    ISeasonRepository seasons,
    ISeasonLaunchRepository launch,
    ILaborRateSource laborRates,
    IAdministrativeUnitCatalog catalog,
    IHouseholdScope scope,
    IPermissionChecker permissions,
    ICurrentUser user,
    TimeProvider time,
    IAuditTrail audit)
    : IRequestHandler<CreateSeasonCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateSeasonCommand command, CancellationToken ct)
    {
        // Tài khoản liên kết nông hộ chỉ ĐỌC (ADR-0179), kể cả khi vai trò có quyền thêm.
        if (scope.IsRestricted)
            return Result.Failure<CreatedIdDto>(ScopeErrors.LinkedAccountReadOnly);

        var plotIds = command.PlotIds ?? [];
        if (plotIds.Count > 0 && !await SeasonPermissionGuard.HasAsync(permissions, user, NongNghiepPermissions.SeasonsAssign, ct))
            return Result.Failure<CreatedIdDto>(CommonErrors.Forbidden);

        if (command.Launch && !await SeasonPermissionGuard.HasAsync(permissions, user, NongNghiepPermissions.SeasonsLaunch, ct))
            return Result.Failure<CreatedIdDto>(CommonErrors.Forbidden);

        var resolved = await SeasonReferences.ResolveAsync(seasons, catalog, command, null, ct);
        var errors = resolved.Errors.ToList();

        IReadOnlyList<SeasonPlotState> plots = [];
        if (resolved.Group is not null && command.StartDate is { } start && command.ExpectedEndDate is { } end && end >= start)
        {
            var checkedPlots = await SeasonPlotRules.CheckAsync(seasons, resolved.Group.Id, plotIds, new HashSet<Guid>(), start, end, null, ct);
            plots = checkedPlots.Plots;
            errors.AddRange(checkedPlots.Errors);
        }

        if (errors.Count > 0 || resolved.Content is null)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        var created = Season.Create(resolved.Content);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var season = created.Value;
        await seasons.AddAsync(season, ct);

        var rows = new List<SeasonPlot>(plots.Count);
        foreach (var plot in plots)
        {
            var row = SeasonPlot.Create(season.Id, plot.HouseholdId, plot.PlotId);
            if (row.IsFailure)
                return Result.Failure<CreatedIdDto>(row.Error!);

            rows.Add(row.Value);
        }

        await seasons.AddPlotsAsync(rows, ct);
        audit.Record(SeasonAudit.Of(CatalogAudit.Create, season, new { name = season.Name, productionGroupId = season.ProductionGroupId, plotCount = rows.Count }));

        if (command.Launch)
        {
            var now = time.GetUtcNow();
            var today = SeasonLaunching.Today(time);
            var preparation = await SeasonLaunching.PrepareAsync(season, plots, seasons, launch, laborRates, today, ct);
            var launched = await SeasonLaunchWriter.ApplyAsync(season, plots, preparation, launch, now, today, ct);
            if (launched.IsFailure)
                return Result.Failure<CreatedIdDto>(launched.Error!);

            audit.Record(SeasonAudit.Of(SeasonAudit.Launch, season, new { name = season.Name, taskCount = launched.Value.TaskCount, plotCount = launched.Value.PlotCount }));
        }

        return Result.Success(new CreatedIdDto(season.Id));
    }
}

internal sealed class UpdateSeasonCommandHandler(
    ISeasonRepository seasons,
    IAdministrativeUnitCatalog catalog,
    IHouseholdScope scope,
    IPermissionChecker permissions,
    ICurrentUser user,
    IAuditTrail audit)
    : IRequestHandler<UpdateSeasonCommand, Result>
{
    public async Task<Result> Handle(UpdateSeasonCommand command, CancellationToken ct)
    {
        var season = await seasons.FindByIdAsync(command.Id, ct);
        if (season is null)
            return Result.Failure(SeasonErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!SeasonVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        seasons.SetExpectedVersion(season, version);

        if (season.Status is not (SeasonStatus.Created or SeasonStatus.InSeason))
            return Result.Failure(SeasonDomainErrors.InvalidStatus.WithParams(("Status", season.Status)));

        // Thứ tự vườn hiện có theo chi tiết mùa vụ (mã nông hộ rồi mã vườn) — khoá lỗi `PlotIds[i]` khi danh sách không được gửi lên dùng đúng thứ tự này; thứ tự theo id dòng không ổn định (UUID cùng mili giây).
        var currentIds = (await seasons.GetSeasonPlotsAsync(season.Id, ct)).Select(p => p.PlotId).ToList();
        var requestedIds = command.PlotIds;
        var plotsChanged = requestedIds is not null && !requestedIds.ToHashSet().SetEquals(currentIds);

        if (plotsChanged && !await SeasonPermissionGuard.HasAsync(permissions, user, NongNghiepPermissions.SeasonsAssign, ct))
            return Result.Failure(CommonErrors.Forbidden);

        return season.Status == SeasonStatus.Created
            ? await UpdateCreatedAsync(season, command, currentIds, plotsChanged, ct)
            : await UpdateInSeasonAsync(season, command, currentIds, plotsChanged, ct);
    }

    // Khởi tạo: sửa mọi ô, ghim lại quy trình, đổi tập vườn (MV-AC-05.1).
    private async Task<Result> UpdateCreatedAsync(Season season, UpdateSeasonCommand command, IReadOnlyList<Guid> currentIds, bool plotsChanged, CancellationToken ct)
    {
        var resolved = await SeasonReferences.ResolveAsync(seasons, catalog, command, season, ct);
        var errors = resolved.Errors.ToList();

        var finalIds = command.PlotIds ?? currentIds;
        IReadOnlyList<SeasonPlotState> plots = [];
        if (resolved.Group is not null && command.StartDate is { } start && command.ExpectedEndDate is { } end && end >= start)
        {
            var checkedPlots = await SeasonPlotRules.CheckAsync(seasons, resolved.Group.Id, finalIds, currentIds.ToHashSet(), start, end, season.Id, ct);
            plots = checkedPlots.Plots;
            errors.AddRange(checkedPlots.Errors);
        }

        if (errors.Count > 0 || resolved.Content is null)
            return Result.Failure(CatalogFailures.At(errors));

        var updated = season.Update(resolved.Content);
        if (updated.IsFailure)
            return updated;

        if (plotsChanged)
            await SeasonPlotWriter.ReplaceAsync(seasons, season, await seasons.GetSeasonPlotRowsAsync(season.Id, ct), plots, ct);

        audit.Record(SeasonAudit.Of(CatalogAudit.Update, season, new { name = season.Name, status = season.Status, plotCount = plotsChanged ? plots.Count : currentIds.Count }));
        return Result.Success();
    }

    // Trong mùa vụ: chỉ ngày kết thúc dự kiến, thu hoạch dự kiến, ghi chú đổi được; ô khác đổi giá trị là FIELD_LOCKED (MV-AC-05.2). Kéo dài ngày kết thúc phải không làm vườn chồng mùa vụ khác.
    private async Task<Result> UpdateInSeasonAsync(Season season, UpdateSeasonCommand command, IReadOnlyList<Guid> currentIds, bool plotsChanged, CancellationToken ct)
    {
        if (command.StartDate is not { } start || command.ExpectedEndDate is not { } end || command.HarvestFrom is not { } harvestFrom
            || command.HarvestTo is not { } harvestTo || command.LastLaunchDate is not { } lastLaunch)
        {
            // Validator đã báo REQUIRED; tới đây chỉ khi lối gọi bỏ qua validator.
            return Result.Failure(SeasonDomainErrors.ContentInvalid);
        }

        // Nội dung dựng từ body để so với giá trị đang lưu; loài, quy trình đã ghim, tiêu chuẩn lấy từ chính mùa vụ (không nhận từ body).
        var content = new SeasonContent(
            command.ProductionGroupId, command.Name, season.CropSpeciesId, command.CropVarietyId, command.ProvinceCode, command.SeasonType, command.MainProductId,
            command.ProcessId, season.ProcessVersionNo, season.Standard, command.DiseaseRegulationId, start, end, harvestFrom, harvestTo, lastLaunch, command.Note);

        var locked = season.LockedFieldsChangedBy(content).Select(field => (field, SeasonErrors.FieldLocked)).ToList();
        if (plotsChanged)
            locked.Add(("PlotIds", SeasonErrors.FieldLocked));

        if (locked.Count > 0)
            return Result.Failure(CatalogFailures.At(locked));

        if (end > season.ExpectedEndDate && currentIds.Count > 0)
        {
            var holds = await seasons.FindHoldsAsync([.. currentIds], season.StartDate, end, season.Id, ct);
            if (holds.Count > 0)
            {
                var states = (await seasons.FindPlotsAsync(currentIds.ToList(), ct)).ToDictionary(p => p.PlotId);
                var errors = holds.Select(hold => (
                    $"PlotIds[{currentIds.ToList().IndexOf(hold.PlotId)}]",
                    SeasonErrors.PlotHeld.WithParams(
                        ("PlotName", states.TryGetValue(hold.PlotId, out var plot) ? plot.PlotName : string.Empty),
                        ("SeasonName", hold.SeasonName),
                        ("EndDate", hold.EndDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture))))).ToList();
                return Result.Failure(CatalogFailures.At(errors));
            }
        }

        var updated = season.Update(content);
        if (updated.IsFailure)
            return updated;

        audit.Record(SeasonAudit.Of(CatalogAudit.Update, season, new { name = season.Name, status = season.Status, expectedEndDate = season.ExpectedEndDate }));
        return Result.Success();
    }
}

internal static class SeasonPlotWriter
{
    public static async Task ReplaceAsync(ISeasonRepository seasons, Season season, IReadOnlyList<SeasonPlot> currentRows, IReadOnlyList<SeasonPlotState> plots, CancellationToken ct)
    {
        var wanted = plots.ToDictionary(p => p.PlotId);
        foreach (var row in currentRows.Where(r => !wanted.ContainsKey(r.PlotId)))
            row.Remove();

        var have = currentRows.Select(r => r.PlotId).ToHashSet();
        var added = new List<SeasonPlot>();
        foreach (var plot in plots.Where(p => !have.Contains(p.PlotId)))
        {
            var row = SeasonPlot.Create(season.Id, plot.HouseholdId, plot.PlotId);
            if (row.IsSuccess)
                added.Add(row.Value);
        }

        await seasons.AddPlotsAsync(added, ct);
    }
}

internal sealed class AssignSeasonPlotsCommandHandler(ISeasonRepository seasons, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<AssignSeasonPlotsCommand, Result>
{
    public async Task<Result> Handle(AssignSeasonPlotsCommand command, CancellationToken ct)
    {
        var season = await seasons.FindByIdAsync(command.Id, ct);
        if (season is null)
            return Result.Failure(SeasonErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!SeasonVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        seasons.SetExpectedVersion(season, version);

        // MV-AC-02.5: sau khởi chạy không đổi vườn.
        if (season.Status != SeasonStatus.Created)
            return Result.Failure(SeasonDomainErrors.InvalidStatus.WithParams(("Status", season.Status)));

        var currentRows = await seasons.GetSeasonPlotRowsAsync(season.Id, ct);
        var finalIds = command.PlotIds ?? [];
        var checkedPlots = await SeasonPlotRules.CheckAsync(
            seasons, season.ProductionGroupId, finalIds, currentRows.Select(r => r.PlotId).ToHashSet(), season.StartDate, season.ExpectedEndDate, season.Id, ct);
        if (checkedPlots.Errors.Count > 0)
            return Result.Failure(CatalogFailures.At(checkedPlots.Errors));

        await SeasonPlotWriter.ReplaceAsync(seasons, season, currentRows, checkedPlots.Plots, ct);

        // Lệnh này không đổi cột nào của mùa vụ; SetExpectedVersion ở trên đã đánh dấu dòng mùa vụ đổi nên lượt ghi vẫn UPDATE nó và so token đồng thời — hai người cùng gán không dẫm nhau.
        audit.Record(SeasonAudit.Of(SeasonAudit.Assign, season, new { name = season.Name, plotCount = checkedPlots.Plots.Count }));
        return Result.Success();
    }
}

internal sealed class LaunchSeasonCommandHandler(
    ISeasonRepository seasons,
    ISeasonLaunchRepository launch,
    ILaborRateSource laborRates,
    IHouseholdScope scope,
    TimeProvider time,
    IAuditTrail audit)
    : IRequestHandler<LaunchSeasonCommand, Result<LaunchResultDto>>
{
    public async Task<Result<LaunchResultDto>> Handle(LaunchSeasonCommand command, CancellationToken ct)
    {
        var season = await seasons.FindByIdAsync(command.Id, ct);
        if (season is null)
            return Result.Failure<LaunchResultDto>(SeasonErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure<LaunchResultDto>(ScopeErrors.LinkedAccountReadOnly);

        if (!SeasonVersion.TryParse(command.Version, out var version))
            return Result.Failure<LaunchResultDto>(CommonErrors.ConcurrencyConflict);

        seasons.SetExpectedVersion(season, version);

        if (season.Status != SeasonStatus.Created)
            return Result.Failure<LaunchResultDto>(SeasonDomainErrors.InvalidStatus.WithParams(("Status", season.Status)));

        var plots = await seasons.GetSeasonPlotsAsync(season.Id, ct);
        var today = SeasonLaunching.Today(time);
        var preparation = await SeasonLaunching.PrepareAsync(season, plots, seasons, launch, laborRates, today, ct);
        var result = await SeasonLaunchWriter.ApplyAsync(season, plots, preparation, launch, time.GetUtcNow(), today, ct);
        if (result.IsFailure)
            return result;

        audit.Record(SeasonAudit.Of(
            SeasonAudit.Launch, season,
            new { name = season.Name, taskCount = result.Value.TaskCount, plotCount = result.Value.PlotCount, missingPriceItemCount = result.Value.MissingPriceItemCount }));
        return result;
    }
}

internal sealed class CompleteSeasonCommandHandler(ISeasonRepository seasons, IHouseholdScope scope, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<CompleteSeasonCommand, Result>
{
    public async Task<Result> Handle(CompleteSeasonCommand command, CancellationToken ct)
    {
        var season = await seasons.FindByIdAsync(command.Id, ct);
        if (season is null)
            return Result.Failure(SeasonErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!SeasonVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        seasons.SetExpectedVersion(season, version);

        if (season.Status != SeasonStatus.InSeason)
            return Result.Failure(SeasonDomainErrors.InvalidStatus.WithParams(("Status", season.Status)));

        // MV-AC-04.4, 04.8: chỉ việc BẮT BUỘC chưa xong mới chặn; việc không bắt buộc còn lại không cản và không cảnh báo.
        var open = await seasons.CountOpenRequiredTasksAsync(season.Id, ct);
        if (open > 0)
            return Result.Failure(SeasonErrors.RequiredTasksOpen.WithParams(("Count", open.ToString(CultureInfo.InvariantCulture))));

        var completed = season.Complete(time.GetUtcNow());
        if (completed.IsFailure)
            return completed;

        audit.Record(SeasonAudit.Of(SeasonAudit.Complete, season));
        return Result.Success();
    }
}

internal sealed class CancelSeasonCommandHandler(ISeasonRepository seasons, IHouseholdScope scope, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<CancelSeasonCommand, Result>
{
    public async Task<Result> Handle(CancelSeasonCommand command, CancellationToken ct)
    {
        var season = await seasons.FindByIdAsync(command.Id, ct);
        if (season is null)
            return Result.Failure(SeasonErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!SeasonVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        seasons.SetExpectedVersion(season, version);

        var cancelled = season.Cancel(command.Reason, time.GetUtcNow());
        if (cancelled.IsFailure)
            return cancelled;

        audit.Record(SeasonAudit.Of(SeasonAudit.Cancel, season, new { name = season.Name, reason = season.CancelReason }));
        return Result.Success();
    }
}
