using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

internal sealed class GetReceivablesListQueryHandler(IReceivableQueryService receivables)
    : IRequestHandler<GetReceivablesListQuery, Result<PagedList<ReceivableDto>>>
{
    public async Task<Result<PagedList<ReceivableDto>>> Handle(GetReceivablesListQuery query, CancellationToken ct)
    {
        // Validator đã chặn mã trạng thái lạ nên TryParse ở đây luôn thành công.
        ReceivableStatusFilter.TryParse(query.Status, out var statuses);

        // Không gửi sortBy thì sắp theo tháng GIẢM dần (màn Học phí); gửi sortBy thì theo đúng sortDescending của request.
        var sortBy = query.SortBy ?? ReceivableRules.DefaultSortBy;
        var sortDescending = query.SortBy is null ? ReceivableRules.DefaultSortDescending : query.SortDescending;

        var criteria = new ReceivableSearchCriteria(
            query.Page,
            query.PageSize,
            sortBy,
            sortDescending,
            new ReceivableFilter(query.SearchText, query.Month, query.ClassId, query.StudentId, statuses));

        return Result.Success(await receivables.SearchAsync(criteria, ct));
    }
}

internal sealed class GetReceivableTotalsQueryHandler(IReceivableQueryService receivables)
    : IRequestHandler<GetReceivableTotalsQuery, Result<ReceivableTotalsDto>>
{
    public async Task<Result<ReceivableTotalsDto>> Handle(GetReceivableTotalsQuery query, CancellationToken ct)
    {
        ReceivableStatusFilter.TryParse(query.Status, out var statuses);

        var filter = new ReceivableFilter(query.SearchText, query.Month, query.ClassId, query.StudentId, statuses);
        return Result.Success(await receivables.GetTotalsAsync(filter, ct));
    }
}

internal sealed class GetTopDebtorsQueryHandler(IReceivableQueryService receivables)
    : IRequestHandler<GetTopDebtorsQuery, Result<IReadOnlyList<TopDebtorDto>>>
{
    public async Task<Result<IReadOnlyList<TopDebtorDto>>> Handle(GetTopDebtorsQuery query, CancellationToken ct)
        => Result.Success(await receivables.GetTopDebtorsAsync(ReceivableRules.TopDebtorsLimit, ct));
}

internal sealed class GetReceivableByIdQueryHandler(IReceivableQueryService receivables)
    : IRequestHandler<GetReceivableByIdQuery, Result<ReceivableDto>>
{
    public async Task<Result<ReceivableDto>> Handle(GetReceivableByIdQuery query, CancellationToken ct)
    {
        var found = await receivables.FindByIdAsync(query.Id, ct);
        return found is null ? Result.Failure<ReceivableDto>(ReceivableErrors.NotFound) : Result.Success(found);
    }
}

internal sealed class GetReceivablePaymentsQueryHandler(IReceivableQueryService receivables)
    : IRequestHandler<GetReceivablePaymentsQuery, Result<IReadOnlyList<PaymentDto>>>
{
    public async Task<Result<IReadOnlyList<PaymentDto>>> Handle(GetReceivablePaymentsQuery query, CancellationToken ct)
    {
        var payments = await receivables.GetPaymentsAsync(query.ReceivableId, ct);
        return payments is null
            ? Result.Failure<IReadOnlyList<PaymentDto>>(ReceivableErrors.NotFound)
            : Result.Success(payments);
    }
}

internal sealed class GetReceivableClassOptionsQueryHandler(IReceivableQueryService receivables)
    : IRequestHandler<GetReceivableClassOptionsQuery, Result<IReadOnlyList<ReceivableClassOptionDto>>>
{
    public async Task<Result<IReadOnlyList<ReceivableClassOptionDto>>> Handle(
        GetReceivableClassOptionsQuery query, CancellationToken ct)
        => Result.Success(await receivables.GetClassOptionsAsync(ct));
}

internal sealed class GetReceivableStudentOptionsQueryHandler(IReceivableQueryService receivables)
    : IRequestHandler<GetReceivableStudentOptionsQuery, Result<IReadOnlyList<ReceivableStudentOptionDto>>>
{
    public async Task<Result<IReadOnlyList<ReceivableStudentOptionDto>>> Handle(
        GetReceivableStudentOptionsQuery query, CancellationToken ct)
        => Result.Success(await receivables.SearchStudentOptionsAsync(query.SearchText, query.Limit, ct));
}
