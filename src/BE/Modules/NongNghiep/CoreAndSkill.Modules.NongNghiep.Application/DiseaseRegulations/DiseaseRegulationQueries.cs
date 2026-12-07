using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.DiseaseRegulations;

// GET /api/v1/nong-nghiep/disease-regulations — docs/contracts/du-an/disease-regulations.md §1. Không có xuất tệp.
public sealed record GetDiseaseRegulationsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    Guid? CropSpeciesId = null,
    Guid? DiseaseId = null,
    string? Standard = null,
    bool? IsActive = null) : IOrgListQuery, IQuery<PagedList<DiseaseRegulationDto>>;

public sealed record GetDiseaseRegulationByIdQuery(Guid Id) : IQuery<DiseaseRegulationDto>;

internal sealed class GetDiseaseRegulationsListQueryValidator : OrgListQueryValidator<GetDiseaseRegulationsListQuery>
{
    public GetDiseaseRegulationsListQueryValidator()
        : base(DiseaseRegulationRules.SortByAllowlist)
    {
        RuleFor(x => x.Standard)
            .Must(standard => standard is null || ProductionStandards.Choices.Contains(standard))
            .WithErrorCode(CommonErrors.Format.Code);
    }
}

internal sealed class GetDiseaseRegulationsListQueryHandler(IDiseaseRegulationQueryService regulations)
    : IRequestHandler<GetDiseaseRegulationsListQuery, Result<PagedList<DiseaseRegulationDto>>>
{
    public async Task<Result<PagedList<DiseaseRegulationDto>>> Handle(GetDiseaseRegulationsListQuery query, CancellationToken ct)
    {
        // `standard` đã qua validator nên là mã hợp lệ (hay null); chuẩn hoá về mã để so đúng cột.
        string? standard = null;
        if (query.Standard is not null)
            ProductionStandards.Choices.TryNormalize(query.Standard, out standard);

        var criteria = new DiseaseRegulationSearchCriteria(
            query.Page,
            query.PageSize,
            query.SortBy ?? DiseaseRegulationRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText,
            query.CropSpeciesId,
            query.DiseaseId,
            standard,
            query.IsActive);

        return Result.Success(await regulations.SearchAsync(criteria, ct));
    }
}

internal sealed class GetDiseaseRegulationByIdQueryHandler(IDiseaseRegulationQueryService regulations)
    : IRequestHandler<GetDiseaseRegulationByIdQuery, Result<DiseaseRegulationDto>>
{
    public async Task<Result<DiseaseRegulationDto>> Handle(GetDiseaseRegulationByIdQuery query, CancellationToken ct)
    {
        var regulation = await regulations.FindByIdAsync(query.Id, ct);
        return regulation is null ? Result.Failure<DiseaseRegulationDto>(DiseaseRegulationErrors.NotFound) : Result.Success(regulation);
    }
}
