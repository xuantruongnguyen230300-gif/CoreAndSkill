using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.Species;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.ProductionGroups;

// POST /api/v1/nong-nghiep/production-groups — docs/contracts/du-an/production-groups.md §3. Không có đường nhập tệp (P1-Q29). Kinh độ, vĩ độ là `decimal?` để vắng
// thành REQUIRED; ảnh chưa có (P1-Q36).
public sealed record CreateProductionGroupCommand(
    string Code,
    string Name,
    string Field,
    string Standard,
    Guid CropSpeciesId,
    Guid MainProductId,
    string? PlantingAreaCode,
    bool IsPublic,
    decimal? Longitude,
    decimal? Latitude,
    string ProvinceCode,
    string WardCode,
    string? AddressDetail,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// PUT /api/v1/nong-nghiep/production-groups/{id} — §4. Không có `Code`: mã khoá sau khi tạo (NSX-BR-02).
public sealed record UpdateProductionGroupCommand(
    Guid Id,
    string Name,
    string Field,
    string Standard,
    Guid CropSpeciesId,
    Guid MainProductId,
    string? PlantingAreaCode,
    bool IsPublic,
    decimal? Longitude,
    decimal? Latitude,
    string ProvinceCode,
    string WardCode,
    string? AddressDetail,
    bool IsActive,
    string? Version) : ICommand;

public sealed record DeleteProductionGroupCommand(Guid Id) : ICommand;

// Bộ rule chung của lệnh Thêm và Sửa (trừ Mã). Mỗi chuỗi rule dừng ở lỗi đầu tiên để một ô chỉ ra MỘT mã.
internal static class ProductionGroupRuleSet
{
    public static void AddFieldRules<T>(
        AbstractValidator<T> validator,
        Func<T, string> name,
        Func<T, string> field,
        Func<T, string> standard,
        Func<T, Guid> cropSpeciesId,
        Func<T, Guid> mainProductId,
        Func<T, string?> plantingAreaCode,
        Func<T, decimal?> longitude,
        Func<T, decimal?> latitude,
        Func<T, AddressInput> address,
        Func<T, string?> addressDetail)
    {
        validator.RuleFor(x => name(x)).NameRules().OverridePropertyName("Name");

        validator.RuleFor(x => field(x))
            .Cascade(CascadeMode.Stop)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .Must(value => CatalogUnits.TryNormalizeField(value, out _)).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Field");

        validator.RuleFor(x => standard(x))
            .Cascade(CascadeMode.Stop)
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .Must(ProductionStandards.Choices.Contains).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Standard");

        validator.RuleFor(x => cropSpeciesId(x)).RequiredId().OverridePropertyName("CropSpeciesId");
        validator.RuleFor(x => mainProductId(x)).RequiredId().OverridePropertyName("MainProductId");

        validator.RuleFor(x => plantingAreaCode(x))
            .MaximumLength(ProductionGroupRules.PlantingAreaCodeMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("PlantingAreaCode");

        validator.RuleFor(x => longitude(x))
            .Cascade(CascadeMode.Stop)
            .Must(value => value is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(value => value is >= -180m and <= 180m).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Longitude");

        validator.RuleFor(x => latitude(x))
            .Cascade(CascadeMode.Stop)
            .Must(value => value is not null).WithErrorCode(CommonErrors.Required.Code)
            .Must(value => value is >= -90m and <= 90m).WithErrorCode(CommonErrors.Format.Code)
            .OverridePropertyName("Latitude");

        validator.AddAddressRules(address);

        // Địa chỉ chi tiết BẮT BUỘC ở nhóm (NSX-BR-11) — AddAddressRules chỉ đòi tối đa 200 ký tự.
        validator.RuleFor(x => addressDetail(x))
            .Must(value => !string.IsNullOrWhiteSpace(value)).WithErrorCode(CommonErrors.Required.Code)
            .OverridePropertyName("AddressDetail");
    }
}

internal sealed class CreateProductionGroupCommandValidator : AbstractValidator<CreateProductionGroupCommand>
{
    public CreateProductionGroupCommandValidator()
    {
        RuleFor(x => x.Code).CodeRules();
        ProductionGroupRuleSet.AddFieldRules(
            this, x => x.Name, x => x.Field, x => x.Standard, x => x.CropSpeciesId, x => x.MainProductId, x => x.PlantingAreaCode, x => x.Longitude, x => x.Latitude,
            x => new AddressInput(x.ProvinceCode, x.WardCode, x.AddressDetail), x => x.AddressDetail);
    }
}

internal sealed class UpdateProductionGroupCommandValidator : AbstractValidator<UpdateProductionGroupCommand>
{
    public UpdateProductionGroupCommandValidator()
    {
        ProductionGroupRuleSet.AddFieldRules(
            this, x => x.Name, x => x.Field, x => x.Standard, x => x.CropSpeciesId, x => x.MainProductId, x => x.PlantingAreaCode, x => x.Longitude, x => x.Latitude,
            x => new AddressInput(x.ProvinceCode, x.WardCode, x.AddressDetail), x => x.AddressDetail);
    }
}

// Phần kiểm loài và sản phẩm chính dùng chung ở Thêm và Sửa. Trả các lỗi theo khoá ô; rỗng khi hợp lệ.
internal static class ProductionGroupParents
{
    public static async Task<List<(string, Error)>> CheckAsync(
        ICropSpeciesLookup species,
        IProductionGroupRepository groups,
        Guid cropSpeciesId,
        Guid mainProductId,
        bool checkSpeciesActive,
        bool checkProductActive,
        CancellationToken ct)
    {
        var errors = new List<(string, Error)>();

        var speciesState = await species.FindAsync(cropSpeciesId, ct);
        if (speciesState is null)
            errors.Add(("CropSpeciesId", ProductionGroupErrors.CropSpeciesNotFound));
        else if (checkSpeciesActive && !speciesState.IsActive)
            errors.Add(("CropSpeciesId", ProductionGroupErrors.CropSpeciesInactive));

        var product = await groups.FindMainProductAsync(mainProductId, ct);
        if (product is null)
            errors.Add(("MainProductId", ProductionGroupErrors.MainProductNotFound));
        else if (product.CropSpeciesId != cropSpeciesId)
            errors.Add(("MainProductId", ProductionGroupErrors.MainProductNotOfSpecies));
        else if (checkProductActive && !product.IsActive)
            errors.Add(("MainProductId", ProductionGroupErrors.MainProductInactive));

        return errors;
    }
}

internal sealed class CreateProductionGroupCommandHandler(
    IProductionGroupRepository groups,
    IHouseholdScope scope,
    ICropSpeciesLookup species,
    IAdministrativeUnitCatalog catalog,
    IAuditTrail audit)
    : IRequestHandler<CreateProductionGroupCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateProductionGroupCommand command, CancellationToken ct)
    {
        // Nhóm chỉ đọc với tài khoản liên kết nông hộ (NSX-AC-05.2) — kể cả khi vai trò có `create`.
        if (scope.IsRestricted)
            return Result.Failure<CreatedIdDto>(ScopeErrors.LinkedAccountReadOnly);

        var address = AddressResolver.Resolve(new AddressInput(command.ProvinceCode, command.WardCode, command.AddressDetail), catalog);
        if (address.IsFailure)
            return Result.Failure<CreatedIdDto>(address.Error!);

        var created = ProductionGroup.Create(
            command.Code, command.Name, command.Field, command.Standard, command.CropSpeciesId, command.MainProductId, command.PlantingAreaCode,
            command.IsPublic, command.Longitude ?? 0m, command.Latitude ?? 0m, address.Value, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var group = created.Value;
        var errors = await ProductionGroupParents.CheckAsync(species, groups, command.CropSpeciesId, command.MainProductId, true, true, ct);

        if (await groups.CodeTakenAsync(group.Code, null, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", group.Code))));

        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        await groups.AddAsync(group, ct);
        audit.Record(CatalogAudit.Of(ProductionGroupRules.AuditSlug, CatalogAudit.Create, group.Id, group.Code, new { code = group.Code, name = group.Name, standard = group.Standard }));
        return Result.Success(new CreatedIdDto(group.Id));
    }
}

internal sealed class UpdateProductionGroupCommandHandler(
    IProductionGroupRepository groups,
    IHouseholdScope scope,
    ICropSpeciesLookup species,
    IAdministrativeUnitCatalog catalog,
    IAuditTrail audit)
    : IRequestHandler<UpdateProductionGroupCommand, Result>
{
    public async Task<Result> Handle(UpdateProductionGroupCommand command, CancellationToken ct)
    {
        var group = await groups.FindByIdAsync(command.Id, ct);
        if (group is null)
            return Result.Failure(ProductionGroupErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        groups.SetExpectedVersion(group, version);

        var address = AddressResolver.Resolve(new AddressInput(command.ProvinceCode, command.WardCode, command.AddressDetail), catalog, group.Address);
        if (address.IsFailure)
            return Result.Failure(address.Error!);

        var speciesChanged = group.CropSpeciesId != command.CropSpeciesId;
        var productChanged = group.MainProductId != command.MainProductId;

        var updated = group.Update(
            command.Name, command.Field, command.Standard, command.CropSpeciesId, command.MainProductId, command.PlantingAreaCode,
            command.IsPublic, command.Longitude ?? 0m, command.Latitude ?? 0m, address.Value, command.IsActive);
        if (updated.IsFailure)
            return updated;

        // Loài, sản phẩm Ngừng hoạt động chỉ bị từ chối khi ĐỔI sang nó; còn "sản phẩm thuộc loài" luôn kiểm.
        var errors = await ProductionGroupParents.CheckAsync(species, groups, command.CropSpeciesId, command.MainProductId, speciesChanged, productChanged || speciesChanged, ct);
        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        audit.Record(CatalogAudit.Of(
            ProductionGroupRules.AuditSlug, CatalogAudit.Update, group.Id, group.Code, new { code = group.Code, name = group.Name, isActive = group.IsActive, standard = group.Standard }));
        return Result.Success();
    }
}

internal sealed class DeleteProductionGroupCommandHandler(IProductionGroupRepository groups, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<DeleteProductionGroupCommand, Result>
{
    public async Task<Result> Handle(DeleteProductionGroupCommand command, CancellationToken ct)
    {
        var group = await groups.FindByIdAsync(command.Id, ct);
        if (group is null)
            return Result.Failure(ProductionGroupErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        // CH-BR-07 / NSX-BR-09: còn nông hộ trỏ tới thì không xoá; cách thay thế là Ngừng hoạt động. Mùa vụ, kế hoạch, phiếu, kho là các pha sau.
        var householdCount = await groups.CountHouseholdsAsync(group.Id, ct);
        if (householdCount > 0)
            return Result.Failure(ProductionGroupErrors.InUse.WithParams(("Name", group.Name), ("HouseholdCount", householdCount)));

        group.Remove();
        audit.Record(CatalogAudit.Of(ProductionGroupRules.AuditSlug, CatalogAudit.Delete, group.Id, group.Code, new { code = group.Code, name = group.Name }));
        return Result.Success();
    }
}
