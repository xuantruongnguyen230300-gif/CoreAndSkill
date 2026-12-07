using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Stock;

// Kho — docs/contracts/du-an/material-warehouses.md. Mọi lệnh nhận `ItemKind` do controller cố định.

public static class WarehouseErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.WAREHOUSE.NOT_FOUND", "Không tìm thấy kho.", ErrorType.NotFound);

    // KHO-TB-05. messageParams.Code.
    public static readonly Error CodeTaken = new(
        "NONGNGHIEP.WAREHOUSE.CODE_TAKEN", "Mã kho {Code} đã được dùng.", ErrorType.BusinessRule);

    // KHO-BR-12, VTKH-AC-02.6. messageParams: Name, BalanceCount, DocumentLineCount.
    public static readonly Error InUse = new(
        "NONGNGHIEP.WAREHOUSE.IN_USE", "Kho {Name} đã có tồn hay chứng từ ({BalanceCount} dòng tồn, {DocumentLineCount} dòng chứng từ) nên không xoá được.", ErrorType.BusinessRule);

    public static readonly Error ProductionGroupNotFound = new(
        "NONGNGHIEP.WAREHOUSE.PRODUCTION_GROUP_NOT_FOUND", "Không tìm thấy nhóm sản xuất.", ErrorType.BusinessRule);

    // NSKH-TB-01. Kho nhóm sản xuất khi công tắc chưa bật trong cấu hình kho nông sản.
    public static readonly Error GroupWarehouseDisabled = new(
        "NONGNGHIEP.WAREHOUSE.GROUP_WAREHOUSE_DISABLED", "Kho nhóm sản xuất chưa được bật trong cấu hình kho.", ErrorType.BusinessRule);

    public static readonly Error ResponsibleNotFound = new(
        "NONGNGHIEP.WAREHOUSE.RESPONSIBLE_NOT_FOUND", "Không tìm thấy người dùng phụ trách.", ErrorType.BusinessRule);
}

public static class WarehouseRules
{
    public static readonly IReadOnlyList<string> SortByAllowlist = ["code", "name", "isActive", "createdAt"];

    public const string DefaultSortBy = "code";

    public const string AuditSlug = "warehouse";
}

public sealed record GetWarehousesListQuery(
    string ItemKind = StockItemKinds.Material,
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    bool? IsActive = null,
    Guid? ResponsibleUserId = null,
    Guid? ProductionGroupId = null) : IOrgListQuery, IQuery<PagedList<WarehouseDto>>;

public sealed record GetWarehouseByIdQuery(string ItemKind, Guid Id) : IQuery<WarehouseDto>;

public sealed record GetWarehouseBalancesQuery(
    string ItemKind, Guid WarehouseId, string? ItemType, Guid? ItemId, string? LotNo, Guid? SeasonId, bool PositiveOnly = true, Guid? GradeId = null) : IQuery<IReadOnlyList<StockBalanceDto>>;

public sealed record CreateWarehouseCommand(
    string ItemKind,
    string? Code,
    string? Name,
    Guid? ProductionGroupId,
    string? ProvinceCode,
    string? WardCode,
    string? AddressDetail,
    Guid? ResponsibleUserId,
    decimal? AreaM2,
    decimal? CapacityTons,
    string? Description,
    bool IsActive = true) : ICommand<CreatedIdDto>;

public sealed record UpdateWarehouseCommand(
    string ItemKind,
    Guid Id,
    string? Name,
    string? ProvinceCode,
    string? WardCode,
    string? AddressDetail,
    Guid? ResponsibleUserId,
    decimal? AreaM2,
    decimal? CapacityTons,
    string? Description,
    bool IsActive,
    string? Version) : ICommand;

public sealed record DeleteWarehouseCommand(string ItemKind, Guid Id) : ICommand;

internal sealed class GetWarehousesListQueryValidator : OrgListQueryValidator<GetWarehousesListQuery>
{
    public GetWarehousesListQueryValidator()
        : base(WarehouseRules.SortByAllowlist)
    {
    }
}

internal sealed class GetWarehousesListQueryHandler(IWarehouseQueryService warehouses)
    : IRequestHandler<GetWarehousesListQuery, Result<PagedList<WarehouseDto>>>
{
    public async Task<Result<PagedList<WarehouseDto>>> Handle(GetWarehousesListQuery query, CancellationToken ct)
        => Result.Success(await warehouses.SearchAsync(
            new WarehouseSearchCriteria(
                query.ItemKind, query.Page, query.PageSize, query.SortBy ?? WarehouseRules.DefaultSortBy, query.SortDescending, query.SearchText, query.IsActive,
                query.ResponsibleUserId, query.ProductionGroupId),
            ct));
}

internal sealed class GetWarehouseByIdQueryHandler(IWarehouseQueryService warehouses) : IRequestHandler<GetWarehouseByIdQuery, Result<WarehouseDto>>
{
    public async Task<Result<WarehouseDto>> Handle(GetWarehouseByIdQuery query, CancellationToken ct)
    {
        var warehouse = await warehouses.FindByIdAsync(query.ItemKind, query.Id, ct);
        return warehouse is null ? Result.Failure<WarehouseDto>(WarehouseErrors.NotFound) : Result.Success(warehouse);
    }
}

internal sealed class GetWarehouseBalancesQueryValidator : AbstractValidator<GetWarehouseBalancesQuery>
{
    public GetWarehouseBalancesQueryValidator()
    {
        RuleFor(x => x.ItemType!)
            .Must(t => StockItemTypes.All.Contains(t)).WithErrorCode(CommonErrors.Format.Code)
            .When(x => x.ItemType is not null)
            .OverridePropertyName("ItemType");
        RuleFor(x => x.LotNo)
            .MaximumLength(StockDocumentLine.LotNoMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("LotNo");
    }
}

internal sealed class GetWarehouseBalancesQueryHandler(IWarehouseQueryService warehouses)
    : IRequestHandler<GetWarehouseBalancesQuery, Result<IReadOnlyList<StockBalanceDto>>>
{
    public async Task<Result<IReadOnlyList<StockBalanceDto>>> Handle(GetWarehouseBalancesQuery query, CancellationToken ct)
    {
        var balances = await warehouses.ListBalancesAsync(query.ItemKind, query.WarehouseId, query.ItemType, query.ItemId, query.LotNo, query.SeasonId, query.GradeId, query.PositiveOnly, ct);
        return balances is null ? Result.Failure<IReadOnlyList<StockBalanceDto>>(WarehouseErrors.NotFound) : Result.Success(balances);
    }
}

// Bộ rule chung của Thêm và Sửa — bắt buộc theo kiểu kho (vật lý / ảo) là việc của handler vì kiểu do cấu hình quyết định.
internal static class WarehouseRuleSet
{
    public static void AddFieldRules<T>(
        AbstractValidator<T> validator,
        Func<T, string?> name,
        Func<T, string?> provinceCode,
        Func<T, string?> wardCode,
        Func<T, string?> addressDetail,
        Func<T, decimal?> area,
        Func<T, decimal?> capacity,
        Func<T, string?> description)
    {
        validator.RuleFor(x => name(x)!)
            .Must(n => !string.IsNullOrWhiteSpace(n)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(CatalogRules.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("Name");

        validator.RuleFor(x => provinceCode(x)).MaximumLength(AdministrativeAddress.CodeMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("ProvinceCode");
        validator.RuleFor(x => wardCode(x)).MaximumLength(AdministrativeAddress.CodeMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("WardCode");
        validator.RuleFor(x => addressDetail(x)).MaximumLength(AdministrativeAddress.DetailMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("AddressDetail");
        validator.RuleFor(x => description(x)).MaximumLength(Warehouse.DescriptionMaxLength).WithErrorCode(CommonErrors.MaxLength.Code).OverridePropertyName("Description");

        foreach (var (selector, field) in new (Func<T, decimal?>, string)[] { (area, "AreaM2"), (capacity, "CapacityTons") })
        {
            validator.RuleFor(x => selector(x))
                .Must(v => v is null || (v > 0m && v <= Warehouse.MaxMeasure && decimal.Round(v.Value, 2) == v.Value))
                .WithErrorCode(CommonErrors.Format.Code)
                .OverridePropertyName(field);
        }
    }

    // Kho vật lý bắt buộc địa chỉ, người phụ trách, diện tích, sức chứa (VTKH-BR-01); kho ảo không (VTKH-BR-05). Trả lỗi theo khoá ô.
    public static List<(string, Error)> RequiredForPhysical(
        string warehouseType, string? provinceCode, string? wardCode, string? addressDetail, Guid? responsible, decimal? area, decimal? capacity)
    {
        var errors = new List<(string, Error)>();
        if (warehouseType != WarehouseTypes.Physical)
            return errors;

        if (string.IsNullOrWhiteSpace(provinceCode))
            errors.Add(("ProvinceCode", CommonErrors.Required));

        if (string.IsNullOrWhiteSpace(wardCode))
            errors.Add(("WardCode", CommonErrors.Required));

        if (string.IsNullOrWhiteSpace(addressDetail))
            errors.Add(("AddressDetail", CommonErrors.Required));

        if (responsible is null || responsible == Guid.Empty)
            errors.Add(("ResponsibleUserId", CommonErrors.Required));

        if (area is null)
            errors.Add(("AreaM2", CommonErrors.Required));

        if (capacity is null)
            errors.Add(("CapacityTons", CommonErrors.Required));

        return errors;
    }
}

internal sealed class CreateWarehouseCommandValidator : AbstractValidator<CreateWarehouseCommand>
{
    public CreateWarehouseCommandValidator()
    {
        RuleFor(x => x.Code).MaximumLength(CatalogRules.CodeMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        WarehouseRuleSet.AddFieldRules(this, x => x.Name, x => x.ProvinceCode, x => x.WardCode, x => x.AddressDetail, x => x.AreaM2, x => x.CapacityTons, x => x.Description);
    }
}

internal sealed class UpdateWarehouseCommandValidator : AbstractValidator<UpdateWarehouseCommand>
{
    public UpdateWarehouseCommandValidator()
        => WarehouseRuleSet.AddFieldRules(this, x => x.Name, x => x.ProvinceCode, x => x.WardCode, x => x.AddressDetail, x => x.AreaM2, x => x.CapacityTons, x => x.Description);
}

internal sealed class CreateWarehouseCommandHandler(
    IWarehouseRepository warehouses,
    IWarehouseConfigStore configs,
    IStockNumbering numbering,
    IStockLookup lookup,
    IAdministrativeUnitCatalog catalog,
    IUserLookupService users,
    IHouseholdScope scope,
    IAuditTrail audit)
    : IRequestHandler<CreateWarehouseCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateWarehouseCommand command, CancellationToken ct)
    {
        // Kho là bản ghi cấp nhóm — tài khoản liên kết nông hộ chỉ đọc (ADR-0179).
        if (scope.IsRestricted)
            return Result.Failure<CreatedIdDto>(ScopeErrors.LinkedAccountReadOnly);

        var config = (await configs.LoadAsync(command.ItemKind, ct)).Config;
        var type = command.ProductionGroupId is not null ? WarehouseTypes.Virtual : config.CompanyWarehouseType;
        var errors = WarehouseRuleSet.RequiredForPhysical(type, command.ProvinceCode, command.WardCode, command.AddressDetail, command.ResponsibleUserId, command.AreaM2, command.CapacityTons);

        // Kho nhóm sản xuất của kho nông sản chỉ thêm khi công tắc bật (NSKH-BR-03).
        if (command.ItemKind == StockItemKinds.Produce && command.ProductionGroupId is not null && !config.UseGroupWarehouse)
            errors.Add(("ProductionGroupId", WarehouseErrors.GroupWarehouseDisabled));

        // Mã: `AUTO` thì server cấp (không nhận `code` của người gọi); `MANUAL` thì bắt buộc và duy nhất.
        string? code = null;
        if (config.WarehouseCodeMode == NumberingChoices.CodeManual)
        {
            if (string.IsNullOrWhiteSpace(command.Code))
                errors.Add(("Code", CommonErrors.Required));
            else if (await warehouses.CodeTakenAsync(command.ItemKind, command.Code.Trim(), null, ct))
                errors.Add(("Code", WarehouseErrors.CodeTaken.WithParams(("Code", command.Code.Trim()))));
            else
                code = command.Code;
        }

        if (command.ProductionGroupId is { } groupId && await lookup.FindProductionGroupNameAsync(groupId, ct) is null)
            errors.Add(("ProductionGroupId", WarehouseErrors.ProductionGroupNotFound));

        var user = await CheckResponsibleAsync(users, command.ResponsibleUserId, errors, ct);

        AdministrativeAddress? address = null;
        if (!string.IsNullOrWhiteSpace(command.ProvinceCode) || !string.IsNullOrWhiteSpace(command.WardCode))
        {
            var resolved = AddressResolver.Resolve(new AddressInput(command.ProvinceCode ?? string.Empty, command.WardCode ?? string.Empty, command.AddressDetail), catalog);
            if (resolved.IsFailure)
                errors.Add(AddressErrorKey(resolved.Error!));
            else
                address = resolved.Value;
        }

        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        code ??= await numbering.NextWarehouseCodeAsync(command.ItemKind, config, ct);

        var created = Warehouse.Create(
            command.ItemKind, code, command.Name, type, command.ProductionGroupId, address, user, command.AreaM2, command.CapacityTons, command.Description, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var warehouse = created.Value;
        await warehouses.AddAsync(warehouse, ct);
        audit.Record(CatalogAudit.Of(WarehouseRules.AuditSlug, CatalogAudit.Create, warehouse.Id, warehouse.Code, new { code = warehouse.Code, name = warehouse.Name, itemKind = warehouse.ItemKind }));
        return Result.Success(new CreatedIdDto(warehouse.Id));
    }

    internal static async Task<Guid?> CheckResponsibleAsync(IUserLookupService users, Guid? userId, List<(string, Error)> errors, CancellationToken ct)
    {
        if (userId is null || userId == Guid.Empty)
            return null;

        if (await users.FindByIdAsync(userId.Value, ct) is null)
        {
            errors.Add(("ResponsibleUserId", WarehouseErrors.ResponsibleNotFound));
            return null;
        }

        return userId;
    }

    internal static (string, Error) AddressErrorKey(Error error)
        => (error.Code == AddressErrors.WardNotInProvince.Code ? "WardCode" : "ProvinceCode", error);
}

internal sealed class UpdateWarehouseCommandHandler(
    IWarehouseRepository warehouses,
    IAdministrativeUnitCatalog catalog,
    IUserLookupService users,
    IHouseholdScope scope,
    IAuditTrail audit)
    : IRequestHandler<UpdateWarehouseCommand, Result>
{
    public async Task<Result> Handle(UpdateWarehouseCommand command, CancellationToken ct)
    {
        var warehouse = await warehouses.FindByIdAsync(command.ItemKind, command.Id, ct);
        if (warehouse is null)
            return Result.Failure(WarehouseErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        warehouses.SetExpectedVersion(warehouse, version);

        var errors = WarehouseRuleSet.RequiredForPhysical(
            warehouse.WarehouseType, command.ProvinceCode, command.WardCode, command.AddressDetail, command.ResponsibleUserId, command.AreaM2, command.CapacityTons);

        var responsible = command.ResponsibleUserId == warehouse.ResponsibleUserId
            ? command.ResponsibleUserId
            : await CreateWarehouseCommandHandler.CheckResponsibleAsync(users, command.ResponsibleUserId, errors, ct);

        AdministrativeAddress? address = null;
        if (!string.IsNullOrWhiteSpace(command.ProvinceCode) || !string.IsNullOrWhiteSpace(command.WardCode))
        {
            // Địa chỉ đã lưu mà người dùng không đổi thì giữ nguyên tên đã chụp (DCH-AC-02.2).
            var current = warehouse.ProvinceCode is null
                ? null
                : AdministrativeAddress.Create(warehouse.ProvinceCode, warehouse.ProvinceName, warehouse.WardCode, warehouse.WardName, warehouse.AddressDetail).Value;

            var resolved = AddressResolver.Resolve(new AddressInput(command.ProvinceCode ?? string.Empty, command.WardCode ?? string.Empty, command.AddressDetail), catalog, current);
            if (resolved.IsFailure)
                errors.Add(CreateWarehouseCommandHandler.AddressErrorKey(resolved.Error!));
            else
                address = resolved.Value;
        }

        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        var updated = warehouse.Update(command.Name, address, responsible, command.AreaM2, command.CapacityTons, command.Description, command.IsActive);
        if (updated.IsFailure)
            return updated;

        audit.Record(CatalogAudit.Of(WarehouseRules.AuditSlug, CatalogAudit.Update, warehouse.Id, warehouse.Code, new { code = warehouse.Code, name = warehouse.Name, isActive = warehouse.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteWarehouseCommandHandler(IWarehouseRepository warehouses, IHouseholdScope scope, IAuditTrail audit)
    : IRequestHandler<DeleteWarehouseCommand, Result>
{
    public async Task<Result> Handle(DeleteWarehouseCommand command, CancellationToken ct)
    {
        var warehouse = await warehouses.FindByIdAsync(command.ItemKind, command.Id, ct);
        if (warehouse is null)
            return Result.Failure(WarehouseErrors.NotFound);

        if (scope.IsRestricted)
            return Result.Failure(ScopeErrors.LinkedAccountReadOnly);

        var (balances, lines) = await warehouses.CountUsageAsync(warehouse.Id, ct);
        if (balances > 0 || lines > 0)
            return Result.Failure(WarehouseErrors.InUse.WithParams(("Name", warehouse.Name), ("BalanceCount", balances), ("DocumentLineCount", lines)));

        warehouse.Remove();
        audit.Record(CatalogAudit.Of(WarehouseRules.AuditSlug, CatalogAudit.Delete, warehouse.Id, warehouse.Code, new { code = warehouse.Code, name = warehouse.Name }));
        return Result.Success();
    }
}
