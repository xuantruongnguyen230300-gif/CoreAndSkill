using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

internal sealed class GetClassesListQueryHandler(IClassQueryService classes)
    : IRequestHandler<GetClassesListQuery, Result<PagedList<ClassDto>>>
{
    public async Task<Result<PagedList<ClassDto>>> Handle(GetClassesListQuery query, CancellationToken ct)
    {
        var criteria = new ClassSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? ClassRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText);

        return Result.Success(await classes.SearchAsync(criteria, ct));
    }
}

internal sealed class GetClassByIdQueryHandler(IClassQueryService classes)
    : IRequestHandler<GetClassByIdQuery, Result<ClassDto>>
{
    public async Task<Result<ClassDto>> Handle(GetClassByIdQuery query, CancellationToken ct)
    {
        var found = await classes.FindByIdAsync(query.Id, ct);
        return found is null ? Result.Failure<ClassDto>(ClassErrors.NotFound) : Result.Success(found);
    }
}

internal sealed class GetClassFeesQueryHandler(IClassQueryService classes)
    : IRequestHandler<GetClassFeesQuery, Result<IReadOnlyList<ClassFeeDto>>>
{
    public async Task<Result<IReadOnlyList<ClassFeeDto>>> Handle(GetClassFeesQuery query, CancellationToken ct)
    {
        var fees = await classes.GetFeesAsync(query.ClassId, ct);
        return fees is null ? Result.Failure<IReadOnlyList<ClassFeeDto>>(ClassErrors.NotFound) : Result.Success(fees);
    }
}

internal sealed class GetClassEffectiveFeeQueryHandler(IClassQueryService classes)
    : IRequestHandler<GetClassEffectiveFeeQuery, Result<ClassEffectiveFeeDto>>
{
    public async Task<Result<ClassEffectiveFeeDto>> Handle(GetClassEffectiveFeeQuery query, CancellationToken ct)
    {
        var fees = await classes.GetFeesAsync(query.ClassId, ct);
        if (fees is null)
            return Result.Failure<ClassEffectiveFeeDto>(ClassErrors.NotFound);

        // Validator đã chặn Month vắng, nên `!.Value` luôn có giá trị. LH-BR-05: mức đã nhập ở tháng gần nhất không sau Month.
        return Result.Success(ClassFeeResolver.Resolve(fees, query.Month!.Value));
    }
}
