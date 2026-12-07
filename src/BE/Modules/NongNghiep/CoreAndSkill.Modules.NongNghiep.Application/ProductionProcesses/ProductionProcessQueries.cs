using System.Globalization;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;

// GET /api/v1/nong-nghiep/production-processes — docs/contracts/du-an/production-processes.md §2.
public sealed record GetProductionProcessesListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Status = null,
    Guid? CropSpeciesId = null,
    string? Standard = null,
    string? ProvinceCode = null) : IOrgListQuery, IQuery<PagedList<ProductionProcessDto>>;

// §3.
public sealed record GetProductionProcessByIdQuery(Guid Id) : IQuery<ProductionProcessDto>;

// §8.
public sealed record GetProductionProcessVersionsQuery(Guid Id) : IQuery<IReadOnlyList<ProcessVersionSummaryDto>>;

// §9.
public sealed record GetProductionProcessVersionQuery(Guid Id, int VersionNo) : IQuery<ProductionProcessDto>;

// §12. Không phân trang: thư viện mẫu là danh sách ngắn nằm trong mã.
public sealed record GetProcessSamplesQuery(string? Search = null) : IQuery<IReadOnlyList<ProcessSampleDto>>;

// §13.
public sealed record GetProcessSampleQuery(string? Key) : IQuery<ProcessSampleDto>;

internal sealed class GetProductionProcessesListQueryValidator : OrgListQueryValidator<GetProductionProcessesListQuery>
{
    public GetProductionProcessesListQueryValidator()
        : base(ProductionProcessRules.SortByAllowlist)
    {
        RuleFor(x => x.Status)
            .Must(status => status is null || ProcessStatus.All.Contains(status.Trim().ToUpperInvariant()))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.Standard)
            .Must(standard => standard is null || ProductionStandards.Choices.Contains(standard))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.ProvinceCode).MaximumLength(Domain.Addresses.AdministrativeAddress.CodeMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal sealed class GetProcessSamplesQueryValidator : AbstractValidator<GetProcessSamplesQuery>
{
    public GetProcessSamplesQueryValidator()
        => RuleFor(x => x.Search).MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
}

internal sealed class GetProductionProcessesListQueryHandler(IProductionProcessQueryService processes)
    : IRequestHandler<GetProductionProcessesListQuery, Result<PagedList<ProductionProcessDto>>>
{
    public async Task<Result<PagedList<ProductionProcessDto>>> Handle(GetProductionProcessesListQuery query, CancellationToken ct)
    {
        // `status`, `standard` đã qua validator nên là giá trị hợp lệ (hay null); chuẩn hoá về mã để so đúng cột.
        var status = query.Status?.Trim().ToUpperInvariant();
        string? standard = null;
        if (query.Standard is not null)
            ProductionStandards.Choices.TryNormalize(query.Standard, out standard);

        var criteria = new ProductionProcessSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? ProductionProcessRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText,
            status,
            query.CropSpeciesId,
            standard,
            query.ProvinceCode?.Trim());

        return Result.Success(await processes.SearchAsync(criteria, ct));
    }
}

internal sealed class GetProductionProcessByIdQueryHandler(IProductionProcessQueryService processes)
    : IRequestHandler<GetProductionProcessByIdQuery, Result<ProductionProcessDto>>
{
    public async Task<Result<ProductionProcessDto>> Handle(GetProductionProcessByIdQuery query, CancellationToken ct)
    {
        var process = await processes.FindByIdAsync(query.Id, ct);
        return process is null ? Result.Failure<ProductionProcessDto>(ProductionProcessErrors.NotFound) : Result.Success(process);
    }
}

internal sealed class GetProductionProcessVersionsQueryHandler(IProductionProcessQueryService processes)
    : IRequestHandler<GetProductionProcessVersionsQuery, Result<IReadOnlyList<ProcessVersionSummaryDto>>>
{
    public async Task<Result<IReadOnlyList<ProcessVersionSummaryDto>>> Handle(GetProductionProcessVersionsQuery query, CancellationToken ct)
    {
        if (!await processes.ExistsAsync(query.Id, ct))
            return Result.Failure<IReadOnlyList<ProcessVersionSummaryDto>>(ProductionProcessErrors.NotFound);

        return Result.Success(await processes.GetVersionsAsync(query.Id, ct));
    }
}

internal sealed class GetProductionProcessVersionQueryHandler(IProductionProcessQueryService processes)
    : IRequestHandler<GetProductionProcessVersionQuery, Result<ProductionProcessDto>>
{
    public async Task<Result<ProductionProcessDto>> Handle(GetProductionProcessVersionQuery query, CancellationToken ct)
    {
        if (!await processes.ExistsAsync(query.Id, ct))
            return Result.Failure<ProductionProcessDto>(ProductionProcessErrors.NotFound);

        var version = await processes.FindVersionAsync(query.Id, query.VersionNo, ct);
        return version is null ? Result.Failure<ProductionProcessDto>(ProductionProcessErrors.VersionNotFound) : Result.Success(version);
    }
}

internal sealed class GetProcessSamplesQueryHandler(IProcessSampleLibrary library)
    : IRequestHandler<GetProcessSamplesQuery, Result<IReadOnlyList<ProcessSampleDto>>>
{
    public Task<Result<IReadOnlyList<ProcessSampleDto>>> Handle(GetProcessSamplesQuery query, CancellationToken ct)
    {
        var needle = TextFolding.Fold(TextNormalizer.CollapseWhitespace(query.Search));

        IReadOnlyList<ProcessSampleDto> items = [.. library.All
            .Where(sample => needle.Length == 0 || TextFolding.Fold(sample.Name).Contains(needle, StringComparison.Ordinal))
            .OrderBy(sample => sample.Name, StringComparer.Create(CultureInfo.GetCultureInfo("vi-VN"), ignoreCase: false))
            .ThenBy(sample => sample.Key, StringComparer.Ordinal)
            .Select(sample => ProcessSampleViews.Summary(sample))];

        return Task.FromResult(Result.Success(items));
    }
}

internal sealed class GetProcessSampleQueryHandler(IProcessSampleLibrary library)
    : IRequestHandler<GetProcessSampleQuery, Result<ProcessSampleDto>>
{
    public Task<Result<ProcessSampleDto>> Handle(GetProcessSampleQuery query, CancellationToken ct)
    {
        var sample = library.Find(query.Key);
        return Task.FromResult(sample is null
            ? Result.Failure<ProcessSampleDto>(ProductionProcessErrors.SampleNotFound)
            : Result.Success(ProcessSampleViews.Detail(sample)));
    }
}

// Dựng DTO của một mẫu từ đầu vào miền: số thứ tự, số ngày, đếm — cùng công thức với ProcessTree (P2-Q19) nhưng trên đầu vào thuần (mẫu không phải entity). Id của dòng mẫu là rỗng.
internal static class ProcessSampleViews
{
    public static ProcessSampleDto Summary(ProcessSample sample) => Build(sample, includeTree: false);

    public static ProcessSampleDto Detail(ProcessSample sample) => Build(sample, includeTree: true);

    private static ProcessSampleDto Build(ProcessSample sample, bool includeTree)
    {
        var tasks = sample.AllTasks().ToList();
        var totalDays = tasks.Select(task => task.EndDay ?? 0).DefaultIfEmpty(0).Max();
        var stepCount = sample.Steps.Count + sample.Stages.Sum(stage => stage.Steps.Count);

        IReadOnlyList<ProcessStageDto>? stages = null;
        IReadOnlyList<ProcessStepDto>? steps = null;
        IReadOnlyList<ProcessTaskDto>? treeTasks = null;
        if (includeTree)
        {
            switch (sample.StructureLevels)
            {
                case 3:
                    stages = [.. sample.Stages.Select((stage, i) => StageOf(stage, (i + 1).ToString(CultureInfo.InvariantCulture)))];
                    break;
                case 2:
                    steps = [.. sample.Steps.Select((step, i) => StepOf(step, (i + 1).ToString(CultureInfo.InvariantCulture)))];
                    break;
                default:
                    treeTasks = [.. sample.Tasks.Select((task, i) => TaskOf(task, (i + 1).ToString(CultureInfo.InvariantCulture)))];
                    break;
            }
        }

        return new ProcessSampleDto(
            sample.Key, sample.Name, sample.CropSpeciesName, sample.CropSpeciesLibraryKey, sample.Standard, sample.StructureLevels,
            totalDays, sample.Stages.Count, stepCount, tasks.Count, sample.Description, stages, steps, treeTasks);
    }

    private static ProcessStageDto StageOf(ProcessStageInput stage, string number)
    {
        var dated = stage.Steps.SelectMany(step => step.Tasks).Where(task => task.StartDay is not null && task.EndDay is not null).ToList();
        var days = dated.Count == 0 ? 0 : dated.Max(task => task.EndDay!.Value) - dated.Min(task => task.StartDay!.Value) + 1;
        return new ProcessStageDto(Guid.Empty, number, stage.Name ?? string.Empty, days, [.. stage.Steps.Select((step, i) => StepOf(step, $"{number}.{i + 1}"))]);
    }

    private static ProcessStepDto StepOf(ProcessStepInput step, string number)
        => new(Guid.Empty, number, step.Name ?? string.Empty, [.. step.Tasks.Select((task, i) => TaskOf(task, $"{number}.{i + 1}"))]);

    private static ProcessTaskDto TaskOf(ProcessTaskInput task, string number)
        => new(
            Guid.Empty, number, task.Name ?? string.Empty, task.Instruction, task.IsRequired, task.NeedsTechnicalCheck, task.NeedsApproval, task.IsRecurring,
            task.StartDay, task.EndDay, task.LaborCostType, task.LaborNorm, []);
}
