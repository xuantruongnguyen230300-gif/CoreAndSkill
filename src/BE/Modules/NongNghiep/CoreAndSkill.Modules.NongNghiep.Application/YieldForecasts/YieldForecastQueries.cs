using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.YieldForecasts;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.YieldForecasts;

// GET /api/v1/nong-nghiep/yield-forecasts — docs/contracts/du-an/yield-forecasts.md §2. `PeriodType`, `Status` lặp được (HOẶC).
public sealed record GetYieldForecastsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = true,
    string? SearchText = null,
    IReadOnlyList<string>? PeriodType = null,
    IReadOnlyList<string>? Status = null,
    Guid? ProductionGroupId = null,
    Guid? SeasonId = null,
    DateOnly? From = null,
    DateOnly? To = null) : IOrgListQuery, IQuery<PagedList<YieldForecastDto>>;

// §3 — dải tổng, cùng bộ lọc §2 (không phân trang, không sắp xếp).
public sealed record GetYieldForecastsSummaryQuery(
    string? SearchText = null,
    IReadOnlyList<string>? PeriodType = null,
    IReadOnlyList<string>? Status = null,
    Guid? ProductionGroupId = null,
    Guid? SeasonId = null,
    DateOnly? From = null,
    DateOnly? To = null) : IQuery<YieldForecastSummaryDto>;

// §4.
public sealed record GetYieldForecastByIdQuery(Guid Id) : IQuery<YieldForecastDto>;

// §5 — dự báo theo nông hộ của một kỳ.
public sealed record GetYieldForecastEntriesQuery(Guid Id, int Page = 1, int PageSize = 20, string? SearchText = null) : IQuery<PagedList<YieldEntryDto>>;

// Quy tắc lọc chung của danh sách và dải tổng: loại kỳ trong bốn mã, trạng thái trong ba mã, khoảng ngày không đảo (C4).
internal static class YieldFilterRules
{
    public static void Add<T>(
        AbstractValidator<T> validator,
        Func<T, IReadOnlyList<string>?> periodType,
        Func<T, IReadOnlyList<string>?> status,
        Func<T, DateOnly?> from,
        Func<T, DateOnly?> to,
        Func<T, string?> searchText)
    {
        validator.RuleFor(x => periodType(x)!)
            .Must(values => values is null || values.All(v => YieldPeriodTypes.Choices.Contains(v)))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("PeriodType");

        validator.RuleFor(x => status(x)!)
            .Must(values => values is null || values.All(v => YieldPeriodStatus.All.Contains(v?.Trim().ToUpperInvariant() ?? string.Empty)))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Status");

        validator.RuleFor(x => searchText(x))
            .MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("SearchText");

        validator.RuleFor(x => to(x))
            .Must((model, value) => value is null || from(model) is not { } start || start <= value).WithErrorCode(CommonErrors.DateRangeInvalid.Code)
            .OverridePropertyName("To");
    }

    // Loại kỳ đã chuẩn hoá về mã (đã qua validator), bỏ trùng.
    public static IReadOnlyList<string> NormalizePeriodTypes(IReadOnlyList<string>? values)
        => values is null
            ? []
            : [.. values.Select(v => YieldPeriodTypes.Choices.TryNormalize(v, out var code) ? code : v).Distinct()];

    public static IReadOnlyList<string> NormalizeStatuses(IReadOnlyList<string>? values)
        => values is null ? [] : [.. values.Select(v => v.Trim().ToUpperInvariant()).Distinct()];
}

internal sealed class GetYieldForecastsListQueryValidator : OrgListQueryValidator<GetYieldForecastsListQuery>
{
    public GetYieldForecastsListQueryValidator()
        : base(YieldForecastRules.SortByAllowlist)
        => YieldFilterRules.Add(this, x => x.PeriodType, x => x.Status, x => x.From, x => x.To, x => x.SearchText);
}

internal sealed class GetYieldForecastsSummaryQueryValidator : AbstractValidator<GetYieldForecastsSummaryQuery>
{
    public GetYieldForecastsSummaryQueryValidator()
        => YieldFilterRules.Add(this, x => x.PeriodType, x => x.Status, x => x.From, x => x.To, x => x.SearchText);
}

internal sealed class GetYieldForecastEntriesQueryValidator : AbstractValidator<GetYieldForecastEntriesQuery>
{
    public GetYieldForecastEntriesQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal sealed class GetYieldForecastsListQueryHandler(IYieldForecastQueryService forecasts, TimeProvider time)
    : IRequestHandler<GetYieldForecastsListQuery, Result<PagedList<YieldForecastDto>>>
{
    public async Task<Result<PagedList<YieldForecastDto>>> Handle(GetYieldForecastsListQuery query, CancellationToken ct)
    {
        var criteria = new YieldForecastSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? YieldForecastRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText,
            YieldFilterRules.NormalizePeriodTypes(query.PeriodType),
            YieldFilterRules.NormalizeStatuses(query.Status),
            query.ProductionGroupId,
            query.SeasonId,
            query.From,
            query.To,
            SeasonLaunching.Today(time));

        return Result.Success(await forecasts.SearchAsync(criteria, ct));
    }
}

internal sealed class GetYieldForecastsSummaryQueryHandler(IYieldForecastQueryService forecasts, TimeProvider time)
    : IRequestHandler<GetYieldForecastsSummaryQuery, Result<YieldForecastSummaryDto>>
{
    public async Task<Result<YieldForecastSummaryDto>> Handle(GetYieldForecastsSummaryQuery query, CancellationToken ct)
    {
        var criteria = new YieldForecastSearchCriteria(
            1,
            1,
            YieldForecastRules.DefaultSortBy,
            true,
            query.SearchText,
            YieldFilterRules.NormalizePeriodTypes(query.PeriodType),
            YieldFilterRules.NormalizeStatuses(query.Status),
            query.ProductionGroupId,
            query.SeasonId,
            query.From,
            query.To,
            SeasonLaunching.Today(time));

        return Result.Success(await forecasts.SummarizeAsync(criteria, ct));
    }
}

internal sealed class GetYieldForecastByIdQueryHandler(IYieldForecastQueryService forecasts, TimeProvider time)
    : IRequestHandler<GetYieldForecastByIdQuery, Result<YieldForecastDto>>
{
    public async Task<Result<YieldForecastDto>> Handle(GetYieldForecastByIdQuery query, CancellationToken ct)
    {
        var period = await forecasts.FindByIdAsync(query.Id, SeasonLaunching.Today(time), ct);
        return period is null ? Result.Failure<YieldForecastDto>(YieldForecastErrors.NotFound) : Result.Success(period);
    }
}

internal sealed class GetYieldForecastEntriesQueryHandler(IYieldForecastQueryService forecasts)
    : IRequestHandler<GetYieldForecastEntriesQuery, Result<PagedList<YieldEntryDto>>>
{
    public async Task<Result<PagedList<YieldEntryDto>>> Handle(GetYieldForecastEntriesQuery query, CancellationToken ct)
    {
        var page = await forecasts.SearchEntriesAsync(query.Id, query.Page, query.PageSize, query.SearchText, ct);
        return page is null ? Result.Failure<PagedList<YieldEntryDto>>(YieldForecastErrors.NotFound) : Result.Success(page);
    }
}
