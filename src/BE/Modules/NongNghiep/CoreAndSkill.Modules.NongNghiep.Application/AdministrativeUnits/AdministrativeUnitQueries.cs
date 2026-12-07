using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;

// Hình dạng một tỉnh hay một xã trên dây — card docs/contracts/du-an/administrative-units.md §1, §2. Hai cấp dùng chung MỘT DTO.
public sealed record AdministrativeUnitDto(string Code, string Name);

// GET /api/v1/nong-nghiep/administrative-units/provinces — không phân trang, không tham số.
public sealed record GetProvincesQuery : IQuery<IReadOnlyList<AdministrativeUnitDto>>;

// GET /api/v1/nong-nghiep/administrative-units/provinces/{provinceCode}/wards.
public sealed record GetWardsQuery(string ProvinceCode) : IQuery<IReadOnlyList<AdministrativeUnitDto>>;

public static class AdministrativeUnitErrors
{
    // messageParams.ProvinceCode.
    public static readonly Error ProvinceNotFound = new(
        "NONGNGHIEP.ADMINISTRATIVE_UNIT.PROVINCE_NOT_FOUND",
        "Không tìm thấy tỉnh, thành phố có mã {ProvinceCode}.",
        ErrorType.NotFound);
}

internal sealed class GetProvincesQueryHandler(IAdministrativeUnitCatalog catalog)
    : IRequestHandler<GetProvincesQuery, Result<IReadOnlyList<AdministrativeUnitDto>>>
{
    public Task<Result<IReadOnlyList<AdministrativeUnitDto>>> Handle(GetProvincesQuery query, CancellationToken ct)
    {
        IReadOnlyList<AdministrativeUnitDto> provinces = catalog.GetProvinces()
            .Select(p => new AdministrativeUnitDto(p.Code, p.Name))
            .ToList();

        return Task.FromResult(Result.Success(provinces));
    }
}

internal sealed class GetWardsQueryHandler(IAdministrativeUnitCatalog catalog)
    : IRequestHandler<GetWardsQuery, Result<IReadOnlyList<AdministrativeUnitDto>>>
{
    public Task<Result<IReadOnlyList<AdministrativeUnitDto>>> Handle(GetWardsQuery query, CancellationToken ct)
    {
        var wards = catalog.GetWards(query.ProvinceCode);
        if (wards is null)
        {
            return Task.FromResult(Result.Failure<IReadOnlyList<AdministrativeUnitDto>>(
                AdministrativeUnitErrors.ProvinceNotFound.WithParams(("ProvinceCode", query.ProvinceCode))));
        }

        IReadOnlyList<AdministrativeUnitDto> dtos = wards
            .Select(w => new AdministrativeUnitDto(w.Code, w.Name))
            .ToList();

        return Task.FromResult(Result.Success(dtos));
    }
}
