using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Seasons;

// GET /api/v1/nong-nghiep/seasons — docs/contracts/du-an/seasons.md §2. `Status` lặp được (HOẶC).
public sealed record GetSeasonsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    IReadOnlyList<string>? Status = null,
    Guid? ProductionGroupId = null,
    DateOnly? From = null,
    DateOnly? To = null) : IOrgListQuery, IQuery<PagedList<SeasonDto>>;

// §3 — dải tổng, cùng bộ lọc §2 (không phân trang, không sắp xếp).
public sealed record GetSeasonsSummaryQuery(
    string? SearchText = null,
    IReadOnlyList<string>? Status = null,
    Guid? ProductionGroupId = null,
    DateOnly? From = null,
    DateOnly? To = null) : IQuery<SeasonSummaryDto>;

// §4.
public sealed record GetSeasonByIdQuery(Guid Id) : IQuery<SeasonDto>;

// §8 — hộp chọn vườn.
public sealed record GetSeasonPlotOptionsQuery(
    Guid ProductionGroupId = default,
    Guid? SeasonId = null,
    DateOnly? StartDate = null,
    DateOnly? EndDate = null,
    string? SearchText = null,
    bool? Selectable = null,
    int Page = 1,
    int PageSize = 20) : IQuery<PagedList<SeasonPlotOptionDto>>;

// §9 — xem trước khởi chạy.
public sealed record GetSeasonLaunchPreviewQuery(Guid Id) : IQuery<LaunchPreviewDto>;

// Quy tắc lọc chung của danh sách và dải tổng: trạng thái trong bốn mã, khoảng ngày không đảo (C4).
internal static class SeasonFilterRules
{
    public static void Add<T>(AbstractValidator<T> validator, Func<T, IReadOnlyList<string>?> status, Func<T, DateOnly?> from, Func<T, DateOnly?> to, Func<T, string?> searchText)
    {
        validator.RuleFor(x => status(x)!)
            .Must(values => values is null || values.All(v => SeasonStatus.All.Contains(v?.Trim().ToUpperInvariant() ?? string.Empty)))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Status");

        validator.RuleFor(x => searchText(x))
            .MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("SearchText");

        validator.RuleFor(x => to(x))
            .Must((model, value) => value is null || from(model) is not { } start || start <= value).WithErrorCode(CommonErrors.DateRangeInvalid.Code)
            .OverridePropertyName("To");
    }

    // Trạng thái đã chuẩn hoá về mã (đã qua validator), bỏ trùng.
    public static IReadOnlyList<string> NormalizeStatuses(IReadOnlyList<string>? values)
        => values is null ? [] : [.. values.Select(v => v.Trim().ToUpperInvariant()).Distinct()];
}

internal sealed class GetSeasonsListQueryValidator : OrgListQueryValidator<GetSeasonsListQuery>
{
    public GetSeasonsListQueryValidator()
        : base(SeasonRules.SortByAllowlist)
        => SeasonFilterRules.Add(this, x => x.Status, x => x.From, x => x.To, x => x.SearchText);
}

internal sealed class GetSeasonsSummaryQueryValidator : AbstractValidator<GetSeasonsSummaryQuery>
{
    public GetSeasonsSummaryQueryValidator()
        => SeasonFilterRules.Add(this, x => x.Status, x => x.From, x => x.To, x => x.SearchText);
}

internal sealed class GetSeasonPlotOptionsQueryValidator : AbstractValidator<GetSeasonPlotOptionsQuery>
{
    public GetSeasonPlotOptionsQueryValidator()
    {
        RuleFor(x => x.ProductionGroupId).RequiredId();
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal sealed class GetSeasonsListQueryHandler(ISeasonQueryService seasons)
    : IRequestHandler<GetSeasonsListQuery, Result<PagedList<SeasonDto>>>
{
    public async Task<Result<PagedList<SeasonDto>>> Handle(GetSeasonsListQuery query, CancellationToken ct)
    {
        var criteria = new SeasonSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? SeasonRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText,
            SeasonFilterRules.NormalizeStatuses(query.Status),
            query.ProductionGroupId,
            query.From,
            query.To);

        return Result.Success(await seasons.SearchAsync(criteria, ct));
    }
}

internal sealed class GetSeasonsSummaryQueryHandler(ISeasonQueryService seasons)
    : IRequestHandler<GetSeasonsSummaryQuery, Result<SeasonSummaryDto>>
{
    public async Task<Result<SeasonSummaryDto>> Handle(GetSeasonsSummaryQuery query, CancellationToken ct)
    {
        var criteria = new SeasonSearchCriteria(
            1, 1, SeasonRules.DefaultSortBy, false, query.SearchText, SeasonFilterRules.NormalizeStatuses(query.Status), query.ProductionGroupId, query.From, query.To);

        return Result.Success(await seasons.SummarizeAsync(criteria, ct));
    }
}

internal sealed class GetSeasonByIdQueryHandler(ISeasonQueryService seasons)
    : IRequestHandler<GetSeasonByIdQuery, Result<SeasonDto>>
{
    public async Task<Result<SeasonDto>> Handle(GetSeasonByIdQuery query, CancellationToken ct)
    {
        var season = await seasons.FindByIdAsync(query.Id, ct);
        return season is null ? Result.Failure<SeasonDto>(SeasonErrors.NotFound) : Result.Success(season);
    }
}

internal sealed class GetSeasonPlotOptionsQueryHandler(ISeasonQueryService seasons, ISeasonRepository repository, IHouseholdScope scope)
    : IRequestHandler<GetSeasonPlotOptionsQuery, Result<PagedList<SeasonPlotOptionDto>>>
{
    public async Task<Result<PagedList<SeasonPlotOptionDto>>> Handle(GetSeasonPlotOptionsQuery query, CancellationToken ct)
    {
        if (scope.IsRestricted)
            return Result.Failure<PagedList<SeasonPlotOptionDto>>(ScopeErrors.LinkedAccountReadOnly);

        if (await repository.FindGroupAsync(query.ProductionGroupId, ct) is null)
            return Result.Failure<PagedList<SeasonPlotOptionDto>>(ProductionGroupErrors.NotFound);

        var criteria = new SeasonPlotOptionsCriteria(
            query.Page, query.PageSize, query.ProductionGroupId, query.SeasonId, query.StartDate, query.EndDate, query.SearchText, query.Selectable);
        return Result.Success(await seasons.SearchPlotOptionsAsync(criteria, ct));
    }
}

internal sealed class GetSeasonLaunchPreviewQueryHandler(
    ISeasonRepository seasons,
    ISeasonLaunchRepository launch,
    ILaborRateSource laborRates,
    IHouseholdScope scope,
    TimeProvider time)
    : IRequestHandler<GetSeasonLaunchPreviewQuery, Result<LaunchPreviewDto>>
{
    public async Task<Result<LaunchPreviewDto>> Handle(GetSeasonLaunchPreviewQuery query, CancellationToken ct)
    {
        var season = await seasons.FindByIdAsync(query.Id, ct);
        if (season is null)
            return Result.Failure<LaunchPreviewDto>(SeasonErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure<LaunchPreviewDto>(ScopeErrors.LinkedAccountReadOnly);

        var processName = await seasons.GetProcessNameAsync(season.ProcessId, ct);

        if (season.Status != SeasonStatus.Created)
        {
            IReadOnlyList<LaunchBlockerDto> invalid = [SeasonLaunching.Blocker(SeasonRules.BlockerInvalidStatus, ("Status", season.Status))];
            return Result.Success(new LaunchPreviewDto(
                false, invalid, season.ProcessId, processName, season.ProcessVersionNo, 0, 0, 0, 0, 0m, season.LastLaunchDate, 0, 0, 0));
        }

        var plots = await seasons.GetSeasonPlotsAsync(season.Id, ct);
        var preparation = await SeasonLaunching.PrepareAsync(season, plots, seasons, launch, laborRates, SeasonLaunching.Today(time), ct);
        var plan = preparation.Plan;

        return Result.Success(new LaunchPreviewDto(
            preparation.Blockers.Count == 0,
            preparation.Blockers,
            season.ProcessId,
            processName,
            season.ProcessVersionNo,
            plan?.TemplateCount ?? 0,
            plots.Count,
            plots.Select(p => p.HouseholdId).Distinct().Count(),
            plan?.Tasks.Count ?? 0,
            plots.Sum(p => p.AreaHa),
            season.LastLaunchDate,
            plan?.MissingPriceMaterialCount ?? 0,
            plan?.Totals.MissingPriceItemCount ?? 0,
            plan?.Totals.MissingLaborRateCount ?? 0));
    }
}
