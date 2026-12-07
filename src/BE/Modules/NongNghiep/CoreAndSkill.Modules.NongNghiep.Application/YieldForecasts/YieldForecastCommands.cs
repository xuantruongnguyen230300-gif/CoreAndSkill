using System.Globalization;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.YieldForecasts;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.YieldForecasts;

// POST /api/v1/nong-nghiep/yield-forecasts — docs/contracts/du-an/yield-forecasts.md §6. Guid vắng là Guid rỗng (validator bắt); ô ngày vắng là null.
public sealed record CreateYieldForecastCommand(Guid SeasonId, string? PeriodType, DateOnly? StartDate, DateOnly? EndDate) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/yield-forecasts/{id} — §7. Không nhận SeasonId (kỳ không đổi mùa vụ).
public sealed record UpdateYieldForecastCommand(Guid Id, string? PeriodType, DateOnly? StartDate, DateOnly? EndDate, string? Version) : ICommand;

// POST /api/v1/nong-nghiep/yield-forecasts/{id}/close — §8.
public sealed record CloseYieldForecastCommand(Guid Id, string? Version) : ICommand;

// PUT /api/v1/nong-nghiep/yield-forecasts/{id}/entries/{householdId} — §9.
public sealed record ReportYieldForecastCommand(Guid Id, Guid HouseholdId, decimal? Quantity) : ICommand;

// Bộ rule của validator Thêm/Sửa kỳ: loại kỳ trong bốn mã, ba ô bắt buộc, kết thúc không sớm hơn bắt đầu (DBSL-AC-01.4, 01.5).
internal static class YieldPeriodRules
{
    public static void Add<T>(AbstractValidator<T> validator, Func<T, string?> periodType, Func<T, DateOnly?> start, Func<T, DateOnly?> end)
    {
        validator.RuleFor(x => periodType(x)!)
            .Cascade(CascadeMode.Stop)
            .Must(type => !string.IsNullOrWhiteSpace(type)).WithErrorCode(CommonErrors.Required.Code)
            .Must(type => YieldPeriodTypes.Choices.Contains(type)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("PeriodType");

        validator.RuleFor(x => start(x)).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code).OverridePropertyName("StartDate");
        validator.RuleFor(x => end(x)).Must(date => date is not null).WithErrorCode(CommonErrors.Required.Code).OverridePropertyName("EndDate");

        validator.RuleFor(x => end(x))
            .Must((model, value) => value is null || start(model) is not { } from || value >= from).WithErrorCode(YieldForecastDomainErrors.EndBeforeStart.Code)
            .OverridePropertyName("EndDate");
    }
}

internal sealed class CreateYieldForecastCommandValidator : AbstractValidator<CreateYieldForecastCommand>
{
    public CreateYieldForecastCommandValidator()
    {
        RuleFor(x => x.SeasonId).RequiredId();
        YieldPeriodRules.Add(this, x => x.PeriodType, x => x.StartDate, x => x.EndDate);
    }
}

internal sealed class UpdateYieldForecastCommandValidator : AbstractValidator<UpdateYieldForecastCommand>
{
    public UpdateYieldForecastCommandValidator() => YieldPeriodRules.Add(this, x => x.PeriodType, x => x.StartDate, x => x.EndDate);
}

internal sealed class ReportYieldForecastCommandValidator : AbstractValidator<ReportYieldForecastCommand>
{
    public ReportYieldForecastCommandValidator()
    {
        RuleFor(x => x.Quantity)
            .Cascade(CascadeMode.Stop)
            .Must(quantity => quantity is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(quantity => YieldForecastEntry.IsValid(quantity!.Value) && decimal.Round(quantity.Value, YieldForecastRules.MaxQuantityDecimals) == quantity.Value)
            .WithErrorCode(CommonErrors.Format.Code);
    }
}

internal static class YieldForecastAudit
{
    public static AuditEntry Of(string action, YieldForecastPeriod period, object? after = null)
        => CatalogAudit.Of(YieldForecastRules.AuditSlug, action, period.Id, period.Name, after ?? new { name = period.Name, startDate = period.StartDate, endDate = period.EndDate });
}

// Việc đọc database dùng chung của Thêm và Sửa kỳ: mùa vụ ở Khởi tạo/Trong mùa vụ, kỳ nằm trong khoảng mùa vụ (DBSL-BR-03), kỳ không chồng kỳ khác. Trả lỗi theo khoá ô; rỗng khi hợp lệ.
internal static class YieldPeriodChecks
{
    public static bool SeasonOpen(YieldSeasonState season) => season.Status is SeasonStatus.Created or SeasonStatus.InSeason;

    public static async Task<List<(string, Error)>> CheckRangeAsync(
        IYieldForecastRepository forecasts, YieldSeasonState season, DateOnly start, DateOnly end, Guid? excludePeriodId, CancellationToken ct)
    {
        var errors = new List<(string, Error)>();

        if (start < season.StartDate || end > season.ExpectedEndDate)
        {
            errors.Add(("StartDate", YieldForecastErrors.PeriodOutOfSeason.WithParams(
                ("From", season.StartDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)),
                ("To", season.ExpectedEndDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)))));
            return errors;
        }

        var overlap = await forecasts.FindOverlapAsync(season.Id, start, end, excludePeriodId, ct);
        if (overlap is not null)
            errors.Add(("StartDate", YieldForecastErrors.PeriodOverlap.WithParams(("Name", overlap.Name))));

        return errors;
    }
}

internal sealed class CreateYieldForecastCommandHandler(IYieldForecastRepository forecasts, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<CreateYieldForecastCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateYieldForecastCommand command, CancellationToken ct)
    {
        // Tài khoản liên kết nông hộ không thêm kỳ (màn 60), kể cả khi vai trò có quyền.
        if (scope.IsRestricted)
            return Result.Failure<CreatedIdDto>(ScopeErrors.LinkedAccountReadOnly);

        var season = await forecasts.FindSeasonAsync(command.SeasonId, ct);
        if (season is null)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("SeasonId", YieldForecastErrors.SeasonNotFound));

        if (!YieldPeriodChecks.SeasonOpen(season))
            return Result.Failure<CreatedIdDto>(CatalogFailures.At("SeasonId", YieldForecastErrors.SeasonInvalidStatus.WithParams(("Status", season.Status))));

        var start = command.StartDate!.Value;
        var end = command.EndDate!.Value;
        var errors = await YieldPeriodChecks.CheckRangeAsync(forecasts, season, start, end, null, ct);
        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        var created = YieldForecastPeriod.Create(season.Id, season.ProductionGroupId, season.Name, new YieldPeriodContent(command.PeriodType, start, end));
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var period = created.Value;
        await forecasts.AddPeriodAsync(period, ct);
        audit.Record(YieldForecastAudit.Of(CatalogAudit.Create, period, new { name = period.Name, seasonId = period.SeasonId, periodType = period.PeriodType }));

        return Result.Success(new CreatedIdDto(period.Id));
    }
}

internal sealed class UpdateYieldForecastCommandHandler(IYieldForecastRepository forecasts, IHouseholdScope scope, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<UpdateYieldForecastCommand, Result>
{
    public async Task<Result> Handle(UpdateYieldForecastCommand command, CancellationToken ct)
    {
        var period = await forecasts.FindPeriodByIdAsync(command.Id, ct);
        if (period is null)
            return Result.Failure(YieldForecastErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!YieldVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        forecasts.SetExpectedVersion(period, version);

        var today = SeasonLaunching.Today(time);
        var status = period.StatusOn(today);
        if (status == YieldPeriodStatus.Closed)
            return Result.Failure(YieldForecastDomainErrors.InvalidStatus.WithParams(("Status", status)));

        var season = await forecasts.FindSeasonAsync(period.SeasonId, ct);
        if (season is null || !YieldPeriodChecks.SeasonOpen(season))
            return Result.Failure(YieldForecastErrors.SeasonInvalidStatus.WithParams(("Status", season?.Status ?? string.Empty)));

        var content = new YieldPeriodContent(command.PeriodType, command.StartDate!.Value, command.EndDate!.Value);

        // Đang diễn ra: chỉ ngày kết thúc đổi được (P2-Q30). Ô khác đổi giá trị là FIELD_LOCKED.
        if (status == YieldPeriodStatus.Running)
        {
            var locked = period.LockedFieldsChangedBy(content).Select(field => (field, YieldForecastErrors.FieldLocked)).ToList();
            if (locked.Count > 0)
                return Result.Failure(CatalogFailures.At(locked));
        }

        var start = status == YieldPeriodStatus.Running ? period.StartDate : content.StartDate;
        var errors = await YieldPeriodChecks.CheckRangeAsync(forecasts, season, start, content.EndDate, period.Id, ct);
        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        var updated = period.Update(season.Name, content, today);
        if (updated.IsFailure)
            return updated;

        audit.Record(YieldForecastAudit.Of(CatalogAudit.Update, period));
        return Result.Success();
    }
}

// Version của kỳ dự báo đi trên dây như của mùa vụ: chuỗi số; sai là CORE.CONCURRENCY.CONFLICT.
internal static class YieldVersion
{
    public static bool TryParse(string? version, out uint value)
        => uint.TryParse(version, NumberStyles.None, CultureInfo.InvariantCulture, out value);
}

internal sealed class CloseYieldForecastCommandHandler(IYieldForecastRepository forecasts, IHouseholdScope scope, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<CloseYieldForecastCommand, Result>
{
    public async Task<Result> Handle(CloseYieldForecastCommand command, CancellationToken ct)
    {
        var period = await forecasts.FindPeriodByIdAsync(command.Id, ct);
        if (period is null)
            return Result.Failure(YieldForecastErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!YieldVersion.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        forecasts.SetExpectedVersion(period, version);

        var closed = period.Close(time.GetUtcNow(), SeasonLaunching.Today(time));
        if (closed.IsFailure)
            return closed;

        audit.Record(YieldForecastAudit.Of(YieldForecastRules.CloseAction, period));
        return Result.Success();
    }
}

internal sealed class ReportYieldForecastCommandHandler(IYieldForecastRepository forecasts, IHouseholdScope scope, TimeProvider time, IAuditTrail audit)
    : IRequestHandler<ReportYieldForecastCommand, Result>
{
    public async Task<Result> Handle(ReportYieldForecastCommand command, CancellationToken ct)
    {
        var period = await forecasts.FindPeriodByIdAsync(command.Id, ct);
        if (period is null)
            return Result.Failure(YieldForecastErrors.NotFound);

        // Tài khoản liên kết chỉ nhập số của hộ mình; hộ khác như không tồn tại (DBSL-BR-09).
        if (scope.IsRestricted && command.HouseholdId != scope.HouseholdId)
            return Result.Failure(YieldForecastErrors.HouseholdNotFound);

        var status = period.StatusOn(SeasonLaunching.Today(time));
        if (status == YieldPeriodStatus.Closed)
            return Result.Failure(YieldForecastDomainErrors.InvalidStatus.WithParams(("Status", status)));

        var season = await forecasts.FindSeasonAsync(period.SeasonId, ct);
        if (season is null || !YieldPeriodChecks.SeasonOpen(season))
            return Result.Failure(YieldForecastErrors.SeasonInvalidStatus.WithParams(("Status", season?.Status ?? string.Empty)));

        if (!await forecasts.HouseholdHasPlotInSeasonAsync(period.SeasonId, command.HouseholdId, ct))
            return Result.Failure(YieldForecastErrors.HouseholdNotFound);

        var quantity = command.Quantity!.Value;
        var entry = await forecasts.FindEntryAsync(period.Id, command.HouseholdId, ct);
        if (entry is null)
        {
            var created = YieldForecastEntry.Create(period.Id, command.HouseholdId, quantity);
            if (created.IsFailure)
                return Result.Failure(created.Error!);

            await forecasts.AddEntryAsync(created.Value, ct);
        }
        else
        {
            var set = entry.SetQuantity(quantity);
            if (set.IsFailure)
                return set;
        }

        audit.Record(YieldForecastAudit.Of(YieldForecastRules.ReportAction, period, new { name = period.Name, householdId = command.HouseholdId, quantity }));
        return Result.Success();
    }
}
