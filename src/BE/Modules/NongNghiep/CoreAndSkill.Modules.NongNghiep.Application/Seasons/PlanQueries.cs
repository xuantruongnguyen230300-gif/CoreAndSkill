using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Seasons;

// GET /api/v1/nong-nghiep/production-plans — docs/contracts/du-an/production-plans.md §1.
public sealed record GetProductionPlansListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    DateOnly? From = null,
    DateOnly? To = null,
    Guid? ProductionGroupId = null) : IOrgListQuery, IQuery<PagedList<ProductionPlanDto>>;

// §2 — dải tổng.
public sealed record GetProductionPlansSummaryQuery(
    string? SearchText = null,
    DateOnly? From = null,
    DateOnly? To = null,
    Guid? ProductionGroupId = null) : IQuery<ProductionPlanSummaryDto>;

// §3.
public sealed record GetProductionPlanByIdQuery(Guid Id) : IQuery<ProductionPlanDto>;

// GET /api/v1/nong-nghiep/cost-plans — docs/contracts/du-an/cost-plans.md §2.
public sealed record GetCostPlansListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    DateOnly? From = null,
    DateOnly? To = null,
    Guid? ProductionGroupId = null,
    Guid? SeasonId = null) : IOrgListQuery, IQuery<PagedList<CostPlanDto>>;

// §3 — dải tổng.
public sealed record GetCostPlansSummaryQuery(
    string? SearchText = null,
    DateOnly? From = null,
    DateOnly? To = null,
    Guid? ProductionGroupId = null,
    Guid? SeasonId = null) : IQuery<CostPlanSummaryDto>;

// §4.
public sealed record GetCostPlanByIdQuery(Guid Id) : IQuery<CostPlanDto>;

// §5 — dòng dự toán.
public sealed record GetCostPlanLinesQuery(
    Guid Id,
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Kind = null) : IOrgListQuery, IQuery<PagedList<CostPlanLineDto>>;

internal sealed class GetProductionPlansListQueryValidator : OrgListQueryValidator<GetProductionPlansListQuery>
{
    public GetProductionPlansListQueryValidator()
        : base(ProductionPlanRules.SortByAllowlist)
        => PlanFilterRules.AddRange(this, x => x.From, x => x.To);
}

internal sealed class GetProductionPlansSummaryQueryValidator : AbstractValidator<GetProductionPlansSummaryQuery>
{
    public GetProductionPlansSummaryQueryValidator()
    {
        RuleFor(x => x.SearchText).MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        PlanFilterRules.AddRange(this, x => x.From, x => x.To);
    }
}

internal sealed class GetCostPlansListQueryValidator : OrgListQueryValidator<GetCostPlansListQuery>
{
    public GetCostPlansListQueryValidator()
        : base(CostPlanRules.SortByAllowlist)
        => PlanFilterRules.AddRange(this, x => x.From, x => x.To);
}

internal sealed class GetCostPlansSummaryQueryValidator : AbstractValidator<GetCostPlansSummaryQuery>
{
    public GetCostPlansSummaryQueryValidator()
    {
        RuleFor(x => x.SearchText).MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        PlanFilterRules.AddRange(this, x => x.From, x => x.To);
    }
}

internal sealed class GetCostPlanLinesQueryValidator : OrgListQueryValidator<GetCostPlanLinesQuery>
{
    public GetCostPlanLinesQueryValidator()
        : base(CostPlanRules.LineSortByAllowlist)
        => RuleFor(x => x.Kind)
            .Must(kind => kind is null || CostKind.All.Contains(kind.Trim().ToUpperInvariant()))
            .WithErrorCode(CommonErrors.Format.Code);
}

internal static class PlanFilterRules
{
    // Khoảng ngày không đảo: `from > to` là DATE_RANGE_INVALID ở khoá `To` (C4).
    public static void AddRange<T>(AbstractValidator<T> validator, Func<T, DateOnly?> from, Func<T, DateOnly?> to)
        => validator.RuleFor(x => to(x))
            .Must((model, value) => value is null || from(model) is not { } start || start <= value).WithErrorCode(CommonErrors.DateRangeInvalid.Code)
            .OverridePropertyName("To");
}

internal sealed class GetProductionPlansListQueryHandler(IProductionPlanQueryService plans)
    : IRequestHandler<GetProductionPlansListQuery, Result<PagedList<ProductionPlanDto>>>
{
    public async Task<Result<PagedList<ProductionPlanDto>>> Handle(GetProductionPlansListQuery query, CancellationToken ct)
        => Result.Success(await plans.SearchAsync(
            new ProductionPlanSearchCriteria(
                query.Page, query.PageSize, query.SortBy ?? ProductionPlanRules.DefaultSortBy, query.SortDescending, query.SearchText, query.From, query.To, query.ProductionGroupId),
            ct));
}

internal sealed class GetProductionPlansSummaryQueryHandler(IProductionPlanQueryService plans)
    : IRequestHandler<GetProductionPlansSummaryQuery, Result<ProductionPlanSummaryDto>>
{
    public async Task<Result<ProductionPlanSummaryDto>> Handle(GetProductionPlansSummaryQuery query, CancellationToken ct)
        => Result.Success(await plans.SummarizeAsync(
            new ProductionPlanSearchCriteria(1, 1, ProductionPlanRules.DefaultSortBy, false, query.SearchText, query.From, query.To, query.ProductionGroupId), ct));
}

// Chi tiết = hàng kế hoạch + cây quy trình ĐÃ CHỐT (đọc qua dịch vụ của Quy trình sản xuất) + vườn của mùa vụ + ngày dự kiến theo công việc mẫu (P2-Q53).
internal sealed class GetProductionPlanByIdQueryHandler(
    IProductionPlanQueryService plans, ISeasonQueryService seasons, IProductionProcessQueryService processes)
    : IRequestHandler<GetProductionPlanByIdQuery, Result<ProductionPlanDto>>
{
    public async Task<Result<ProductionPlanDto>> Handle(GetProductionPlanByIdQuery query, CancellationToken ct)
    {
        var plan = await plans.FindByIdAsync(query.Id, ct);
        if (plan is null)
            return Result.Failure<ProductionPlanDto>(ProductionPlanErrors.NotFound);

        var process = await processes.FindVersionAsync(plan.ProcessId, plan.ProcessVersionNo, ct);
        var season = await seasons.FindByIdAsync(plan.SeasonId, ct);

        return Result.Success(plan with
        {
            Process = process,
            Plots = season?.Plots ?? [],
            TaskDates = process is null ? [] : TaskDatesOf(process, plan.StartDate),
        });
    }

    // Duyệt mọi công việc của cây (ba, hai hay một cấp) và dựng ngày thật từ ngày tương đối.
    private static List<PlanTaskDateDto> TaskDatesOf(ProductionProcessDto process, DateOnly seasonStart)
    {
        IEnumerable<ProcessTaskDto> tasks =
        [
            .. process.Stages?.SelectMany(stage => stage.Steps).SelectMany(step => step.Tasks) ?? [],
            .. process.Steps?.SelectMany(step => step.Tasks) ?? [],
            .. process.Tasks ?? [],
        ];

        return [.. tasks.Select(task => new PlanTaskDateDto(
            task.Id,
            SeasonTask.DayToDate(seasonStart, task.StartDay ?? 1),
            SeasonTask.DayToDate(seasonStart, task.EndDay ?? task.StartDay ?? 1)))];
    }
}

internal sealed class GetCostPlansListQueryHandler(ICostPlanQueryService plans)
    : IRequestHandler<GetCostPlansListQuery, Result<PagedList<CostPlanDto>>>
{
    public async Task<Result<PagedList<CostPlanDto>>> Handle(GetCostPlansListQuery query, CancellationToken ct)
        => Result.Success(await plans.SearchAsync(
            new CostPlanSearchCriteria(
                query.Page, query.PageSize, query.SortBy ?? CostPlanRules.DefaultSortBy, query.SortDescending, query.SearchText, query.From, query.To, query.ProductionGroupId, query.SeasonId),
            ct));
}

internal sealed class GetCostPlansSummaryQueryHandler(ICostPlanQueryService plans)
    : IRequestHandler<GetCostPlansSummaryQuery, Result<CostPlanSummaryDto>>
{
    public async Task<Result<CostPlanSummaryDto>> Handle(GetCostPlansSummaryQuery query, CancellationToken ct)
        => Result.Success(await plans.SummarizeAsync(
            new CostPlanSearchCriteria(1, 1, CostPlanRules.DefaultSortBy, false, query.SearchText, query.From, query.To, query.ProductionGroupId, query.SeasonId), ct));
}

internal sealed class GetCostPlanByIdQueryHandler(ICostPlanQueryService plans)
    : IRequestHandler<GetCostPlanByIdQuery, Result<CostPlanDto>>
{
    public async Task<Result<CostPlanDto>> Handle(GetCostPlanByIdQuery query, CancellationToken ct)
    {
        var plan = await plans.FindByIdAsync(query.Id, ct);
        return plan is null ? Result.Failure<CostPlanDto>(CostPlanErrors.NotFound) : Result.Success(plan);
    }
}

internal sealed class GetCostPlanLinesQueryHandler(ICostPlanQueryService plans)
    : IRequestHandler<GetCostPlanLinesQuery, Result<PagedList<CostPlanLineDto>>>
{
    public async Task<Result<PagedList<CostPlanLineDto>>> Handle(GetCostPlanLinesQuery query, CancellationToken ct)
    {
        // Kế hoạch phải có (và trong phạm vi) — không thì 404 của kế hoạch, không phải danh sách rỗng.
        if (await plans.FindByIdAsync(query.Id, ct) is null)
            return Result.Failure<PagedList<CostPlanLineDto>>(CostPlanErrors.NotFound);

        var criteria = new CostPlanLineCriteria(
            query.Id, query.Page, query.PageSize, query.SortBy ?? CostPlanRules.DefaultLineSortBy, query.SortDescending, query.SearchText, query.Kind?.Trim().ToUpperInvariant());
        return Result.Success(await plans.SearchLinesAsync(criteria, ct));
    }
}
