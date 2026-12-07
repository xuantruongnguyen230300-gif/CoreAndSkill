using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Tasks;

// GET /api/v1/nong-nghiep/tasks — docs/contracts/du-an/tasks.md §2. `Status` lặp được (HOẶC).
public sealed record GetTasksListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    IReadOnlyList<string>? Status = null,
    Guid? SeasonId = null,
    Guid? PlotId = null,
    Guid? HouseholdId = null,
    Guid? ProductionGroupId = null,
    DateOnly? PlannedFrom = null,
    DateOnly? PlannedTo = null,
    DateOnly? DoneFrom = null,
    DateOnly? DoneTo = null) : IOrgListQuery, IQuery<PagedList<TaskDto>>;

// §3 — số đếm, cùng bộ lọc §2 trừ trạng thái (không phân trang, không sắp xếp).
public sealed record GetTasksSummaryQuery(
    string? SearchText = null,
    string? Source = null,
    Guid? SeasonId = null,
    Guid? PlotId = null,
    Guid? HouseholdId = null,
    Guid? ProductionGroupId = null,
    DateOnly? PlannedFrom = null,
    DateOnly? PlannedTo = null,
    DateOnly? DoneFrom = null,
    DateOnly? DoneTo = null) : IQuery<TaskSummaryDto>;

// §4.
public sealed record GetTaskByIdQuery(Guid Id) : IQuery<TaskDto>;

// Quy tắc lọc chung của danh sách và số đếm: nguồn trong hai mã, hai khoảng ngày không đảo (C4).
internal static class TaskFilterRules
{
    public static void Add<T>(
        AbstractValidator<T> validator,
        Func<T, string?> source,
        Func<T, string?> searchText,
        Func<T, DateOnly?> plannedFrom,
        Func<T, DateOnly?> plannedTo,
        Func<T, DateOnly?> doneFrom,
        Func<T, DateOnly?> doneTo)
    {
        validator.RuleFor(x => source(x))
            .Must(value => string.IsNullOrWhiteSpace(value) || TaskSource.All.Contains(value.Trim().ToUpperInvariant()))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Source");

        validator.RuleFor(x => searchText(x))
            .MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("SearchText");

        validator.RuleFor(x => plannedTo(x))
            .Must((model, value) => value is null || plannedFrom(model) is not { } start || start <= value).WithErrorCode(CommonErrors.DateRangeInvalid.Code)
            .OverridePropertyName("PlannedTo");

        validator.RuleFor(x => doneTo(x))
            .Must((model, value) => value is null || doneFrom(model) is not { } start || start <= value).WithErrorCode(CommonErrors.DateRangeInvalid.Code)
            .OverridePropertyName("DoneTo");
    }

    public static string? NormalizeSource(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim().ToUpperInvariant();

    public static IReadOnlyList<string> NormalizeStatuses(IReadOnlyList<string>? values)
        => values is null ? [] : [.. values.Select(v => v.Trim().ToUpperInvariant()).Distinct()];
}

internal sealed class GetTasksListQueryValidator : OrgListQueryValidator<GetTasksListQuery>
{
    public GetTasksListQueryValidator()
        : base(TaskRules.SortByAllowlist)
    {
        TaskFilterRules.Add(this, x => x.Source, x => x.SearchText, x => x.PlannedFrom, x => x.PlannedTo, x => x.DoneFrom, x => x.DoneTo);

        RuleFor(x => x.Status!)
            .Must(values => values is null || values.All(v => TaskRules.StatusFilters.Contains(v?.Trim().ToUpperInvariant() ?? string.Empty)))
            .WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Status");
    }
}

internal sealed class GetTasksSummaryQueryValidator : AbstractValidator<GetTasksSummaryQuery>
{
    public GetTasksSummaryQueryValidator()
        => TaskFilterRules.Add(this, x => x.Source, x => x.SearchText, x => x.PlannedFrom, x => x.PlannedTo, x => x.DoneFrom, x => x.DoneTo);
}

internal sealed class GetTasksListQueryHandler(ITaskQueryService tasks, TimeProvider time)
    : IRequestHandler<GetTasksListQuery, Result<PagedList<TaskDto>>>
{
    public async Task<Result<PagedList<TaskDto>>> Handle(GetTasksListQuery query, CancellationToken ct)
    {
        var criteria = new TaskSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? TaskRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText,
            TaskFilterRules.NormalizeSource(query.Source),
            TaskFilterRules.NormalizeStatuses(query.Status),
            query.SeasonId,
            query.PlotId,
            query.HouseholdId,
            query.ProductionGroupId,
            query.PlannedFrom,
            query.PlannedTo,
            query.DoneFrom,
            query.DoneTo,
            SeasonLaunching.Today(time));

        return Result.Success(await tasks.SearchAsync(criteria, ct));
    }
}

internal sealed class GetTasksSummaryQueryHandler(ITaskQueryService tasks, TimeProvider time)
    : IRequestHandler<GetTasksSummaryQuery, Result<TaskSummaryDto>>
{
    public async Task<Result<TaskSummaryDto>> Handle(GetTasksSummaryQuery query, CancellationToken ct)
    {
        var criteria = new TaskSearchCriteria(
            1,
            1,
            TaskRules.DefaultSortBy,
            false,
            query.SearchText,
            TaskFilterRules.NormalizeSource(query.Source),
            [],
            query.SeasonId,
            query.PlotId,
            query.HouseholdId,
            query.ProductionGroupId,
            query.PlannedFrom,
            query.PlannedTo,
            query.DoneFrom,
            query.DoneTo,
            SeasonLaunching.Today(time));

        return Result.Success(await tasks.SummarizeAsync(criteria, ct));
    }
}

internal sealed class GetTaskByIdQueryHandler(ITaskQueryService tasks, TimeProvider time)
    : IRequestHandler<GetTaskByIdQuery, Result<TaskDto>>
{
    public async Task<Result<TaskDto>> Handle(GetTaskByIdQuery query, CancellationToken ct)
    {
        var task = await tasks.FindByIdAsync(query.Id, SeasonLaunching.Today(time), ct);
        return task is null ? Result.Failure<TaskDto>(TaskErrors.NotFound) : Result.Success(task);
    }
}
